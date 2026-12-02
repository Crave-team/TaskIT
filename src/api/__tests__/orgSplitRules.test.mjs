import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_CHILDREN_PER_TASK, MAX_SPLIT_DEPTH, MAX_SPLIT_ROWS,
  canSplitTask, isRealDate, isUnitInside, splitFields, splitProgress, validateSplit,
} from '../services/orgSplitRules.js';

// org: Studio (top) > Design (u2) > Web (u3);  Studio > Ops (u4)
const unit = (id, path, orgId = 'o1') => [id, { id, orgId, path }];
const units = new Map([unit('u1', []), unit('u2', ['u1']), unit('u3', ['u1', 'u2']), unit('u4', ['u1']), unit('x1', [], 'o2')]);
const members = new Map([
  ['ana', { role: 'member', unitId: 'u2', unitRole: 'member' }],
  ['bo', { role: 'member', unitId: 'u3', unitRole: 'member' }],
  ['cy', { role: 'member', unitId: 'u4', unitRole: 'member' }],
]);
const parent = { id: 't1', unitId: 'u2', projectId: 'p1', dueDate: '2026-12-31', status: 'todo', reviewState: 'none', splitDepth: 0 };
const row = (extra = {}) => ({ title: 'Wireframes', dueDate: '2026-12-20', ...extra });
const check = (over = {}) => validateSplit({ parent, rows: [row()], unitsById: units, membersByUserId: members, ...over });
const fields = (problems) => problems.map((p) => `${p.index}:${p.field}`);

test('isRealDate accepts real dates only', () => {
  assert.equal(isRealDate('2026-12-20'), true);
  assert.equal(isRealDate('2026-02-31'), false);
  assert.equal(isRealDate('2026-1-5'), false);
  assert.equal(isRealDate(20261220), false);
});

test('isUnitInside: itself and descendants, not siblings or ancestors', () => {
  assert.equal(isUnitInside(units.get('u2'), 'u2'), true);
  assert.equal(isUnitInside(units.get('u3'), 'u2'), true);
  assert.equal(isUnitInside(units.get('u4'), 'u2'), false);
  assert.equal(isUnitInside(units.get('u1'), 'u2'), false);
  assert.equal(isUnitInside(units.get('u2'), null), false);
});

test('canSplitTask: owner, leader/assistant of the unit or an ancestor; nobody else', () => {
  const task = units.get('u3');
  assert.equal(canSplitTask({ role: 'owner', unitId: null, unitRole: null }, task), true);
  assert.equal(canSplitTask({ role: 'member', unitId: 'u3', unitRole: 'leader' }, task), true);
  assert.equal(canSplitTask({ role: 'member', unitId: 'u2', unitRole: 'assistant' }, task), true);
  assert.equal(canSplitTask({ role: 'member', unitId: 'u3', unitRole: 'member' }, task), false);
  assert.equal(canSplitTask({ role: 'manager', unitId: null, unitRole: null }, task), false);
  assert.equal(canSplitTask({ role: 'member', unitId: 'u4', unitRole: 'leader' }, task), false); // sibling branch
  assert.equal(canSplitTask({ role: 'member', unitId: 'u3', unitRole: 'leader' }, units.get('u2')), false); // leader of a child cannot split the parent's task
  assert.equal(canSplitTask(null, task), false);
});

test('a valid split into the own unit, a sub-unit and a person passes', () => {
  const rows = [row(), row({ unitId: 'u3' }), row({ unitId: 'u3', assigneeId: 'bo' }), row({ assigneeId: 'ana' })];
  assert.deepEqual(check({ rows }), []);
});

test('rejects work for a sibling unit, a parent unit or another organization', () => {
  for (const unitId of ['u4', 'u1', 'x1', 'missing']) {
    assert.deepEqual(fields(check({ rows: [row({ unitId })] })), ['0:unitId'], unitId);
  }
});

test('assignee must belong to the receiving unit', () => {
  assert.deepEqual(fields(check({ rows: [row({ assigneeId: 'cy' })] })), ['0:assigneeId']);
  assert.deepEqual(fields(check({ rows: [row({ unitId: 'u3', assigneeId: 'ana' })] })), ['0:assigneeId']);
  assert.deepEqual(fields(check({ rows: [row({ assigneeId: 'nobody' })] })), ['0:assigneeId']);
});

test('title and due date rules, including the parent deadline', () => {
  assert.deepEqual(fields(check({ rows: [row({ title: '   ' })] })), ['0:title']);
  assert.deepEqual(fields(check({ rows: [row({ title: 'x'.repeat(201) })] })), ['0:title']);
  assert.deepEqual(fields(check({ rows: [row({ dueDate: '2026-02-31' })] })), ['0:dueDate']);
  assert.deepEqual(fields(check({ rows: [row({ dueDate: '2027-01-01' })] })), ['0:dueDate']);
  assert.deepEqual(check({ rows: [row({ dueDate: '2026-12-31' })] }), []); // same day is fine
});

test('request-level limits', () => {
  assert.deepEqual(fields(check({ rows: [] })), ['null:rows']);
  assert.deepEqual(fields(check({ rows: Array.from({ length: MAX_SPLIT_ROWS + 1 }, () => row()) })), ['null:rows']);
  assert.deepEqual(fields(check({ existingChildCount: MAX_CHILDREN_PER_TASK })), ['null:rows']);
  assert.deepEqual(check({ existingChildCount: MAX_CHILDREN_PER_TASK - 1 }), []);
});

test('parent must be in a unit, unfinished and not too deep', () => {
  assert.deepEqual(fields(check({ parent: { ...parent, unitId: null } })), ['null:parent']);
  assert.deepEqual(fields(check({ parent: { ...parent, status: 'done' } })), ['null:parent']);
  assert.deepEqual(fields(check({ parent: { ...parent, reviewState: 'approved' } })), ['null:parent']);
  assert.deepEqual(fields(check({ parent: { ...parent, splitDepth: MAX_SPLIT_DEPTH } })), ['null:parent']);
  assert.deepEqual(check({ parent: { ...parent, splitDepth: MAX_SPLIT_DEPTH - 1 } }), []);
});

test('splitFields links the child to its parent and project', () => {
  assert.deepEqual(splitFields(parent, row()), { unitId: 'u2', assigneeId: null, parentTaskId: 't1', splitDepth: 1, projectId: 'p1' });
  assert.deepEqual(splitFields({ ...parent, splitDepth: 2 }, row({ unitId: 'u3', assigneeId: 'bo' })),
    { unitId: 'u3', assigneeId: 'bo', parentTaskId: 't1', splitDepth: 3, projectId: 'p1' });
});

test('splitProgress rolls the parts up', () => {
  assert.deepEqual(splitProgress([]), { total: 0, finished: 0, open: 0, percent: 0, canComplete: true });
  const parts = [{ status: 'done' }, { reviewState: 'approved', status: 'review' }, { status: 'review', reviewState: 'submitted' }];
  assert.deepEqual(splitProgress(parts), { total: 3, finished: 2, open: 1, percent: 67, canComplete: false });
  assert.equal(splitProgress(parts.slice(0, 2)).canComplete, true);
});
