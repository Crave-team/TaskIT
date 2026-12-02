/**
 * Rules for splitting work inside an organization: a unit that holds a task divides it into smaller tasks for its
 * own unit, its sub-units or its people. Pure functions only (no database, no clock), so the services of the
 * Organization module can share them and tests can run without a server.
 *
 * Units are plain documents `{ id, orgId, path }` where `path` lists the ancestor ids from the top down.
 * Members are `{ role, unitId, unitRole }` as stored in `orgMembers`.
 */

/** Levels of child tasks allowed below a root task. Bounds the tree even when a unit splits work inside itself. */
export const MAX_SPLIT_DEPTH = 4;
export const MAX_CHILDREN_PER_TASK = 50;
/** Rows accepted by one split request. */
export const MAX_SPLIT_ROWS = 20;
export const MAX_TITLE_LENGTH = 200;

// Managers are deliberately absent: they only handle the deadline queue (decision 1 of ORGANIZATION_DATA_MODEL.md).
const SPLIT_UNIT_ROLES = ['leader', 'assistant'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar date written YYYY-MM-DD (rejects 2026-02-31). */
export function isRealDate(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** True when `unit` is the ancestor itself or sits anywhere below it. */
export const isUnitInside = (unit, ancestorId) =>
  Boolean(unit) && Boolean(ancestorId) && (unit.id === ancestorId || (unit.path || []).includes(ancestorId));

/**
 * Who may split a task that belongs to `taskUnit`: the organization Owner, or a Leader / Assistant of that unit or
 * of any unit above it (they are responsible for the work below them).
 */
export function canSplitTask(member, taskUnit) {
  if (!member || !taskUnit) return false;
  if (member.role === 'owner') return true;
  return SPLIT_UNIT_ROLES.includes(member.unitRole) && isUnitInside(taskUnit, member.unitId);
}

/** The unit a new child task goes to: the one named in the row, otherwise the parent's own unit. */
export const targetUnitId = (parent, row) => row?.unitId || parent.unitId;

/**
 * Checks a split request and returns a list of problems (empty = valid): `{ index, field, message }`, where `index`
 * is the row number or null for a problem with the request as a whole.
 *
 * @param {object} input
 * @param {object} input.parent                 the task being divided (`unitId`, `dueDate`, `status`, `reviewState`, `splitDepth`)
 * @param {object[]} input.rows                 `{ title, dueDate, unitId?, assigneeId? }`
 * @param {Map<string, object>} input.unitsById units of the organization
 * @param {Map<string, object>} input.membersByUserId organization members, by user id
 * @param {number} [input.existingChildCount]   children the parent already has
 */
export function validateSplit({ parent, rows, unitsById, membersByUserId, existingChildCount = 0 }) {
  const problems = [];
  const add = (index, field, message) => problems.push({ index, field, message });

  const parentUnit = parent?.unitId ? unitsById.get(parent.unitId) : null;
  if (!parentUnit) {
    add(null, 'parent', 'This task is not assigned to a unit, so it cannot be divided.');
    return problems;
  }
  if (parent.status === 'done' || parent.reviewState === 'approved') add(null, 'parent', 'A finished task cannot be divided.');
  if ((parent.splitDepth ?? 0) >= MAX_SPLIT_DEPTH) add(null, 'parent', `Tasks can be divided at most ${MAX_SPLIT_DEPTH} levels deep.`);

  if (!Array.isArray(rows) || rows.length === 0) {
    add(null, 'rows', 'Add at least one task.');
    return problems;
  }
  if (rows.length > MAX_SPLIT_ROWS) {
    add(null, 'rows', `Create at most ${MAX_SPLIT_ROWS} tasks at once.`);
    return problems;
  }
  if (existingChildCount + rows.length > MAX_CHILDREN_PER_TASK) {
    add(null, 'rows', `A task can have at most ${MAX_CHILDREN_PER_TASK} parts.`);
  }

  rows.forEach((row, index) => {
    const title = typeof row?.title === 'string' ? row.title.trim() : '';
    if (!title) add(index, 'title', 'Give the task a title.');
    else if (title.length > MAX_TITLE_LENGTH) add(index, 'title', `Keep the title under ${MAX_TITLE_LENGTH} characters.`);

    if (!isRealDate(row?.dueDate)) add(index, 'dueDate', 'Pick a valid due date.');
    else if (isRealDate(parent.dueDate) && row.dueDate > parent.dueDate) add(index, 'dueDate', 'A part cannot be due after the task it belongs to.');

    const unitId = targetUnitId(parent, row);
    const unit = unitsById.get(unitId);
    if (!unit || unit.orgId !== parentUnit.orgId || !isUnitInside(unit, parent.unitId)) {
      add(index, 'unitId', 'Work can only be given to this unit or a unit below it.');
      return;
    }
    if (row.assigneeId) {
      const member = membersByUserId.get(row.assigneeId);
      if (!member || member.unitId !== unitId) add(index, 'assigneeId', 'The person must belong to the unit that receives the task.');
    }
  });
  return problems;
}

/** The fields a child task gets from its parent and row. The caller adds title, due date and the rest. */
export const splitFields = (parent, row) => ({
  unitId: targetUnitId(parent, row),
  assigneeId: row?.assigneeId || null,
  parentTaskId: parent.id,
  splitDepth: (parent.splitDepth ?? 0) + 1,
  projectId: parent.projectId,
});

const isFinished = (task) => task.status === 'done' || task.reviewState === 'approved';

/** How far the parts of a task are. A task that was never divided can always be completed. */
export function splitProgress(children) {
  const total = children.length;
  const finished = children.filter(isFinished).length;
  return {
    total,
    finished,
    open: total - finished,
    percent: total ? Math.round((finished / total) * 100) : 0,
    canComplete: finished === total,
  };
}
