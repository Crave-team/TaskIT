# Organization module: splitting work between units

Status: the rules are implemented as pure functions in `src/api/services/orgSplitRules.js` and tested
(`src/api/__tests__/orgSplitRules.test.mjs`, part of `npm run test:api`). Nothing in the running app calls them yet:
the services still use `groups`. They are wired in during Step 3 of `ORGANIZATION_DATA_MODEL.md`.

## What it does

A unit that holds a task (`tasks.unitId`) can divide it into smaller tasks for its own unit, for any unit below it,
or for a person in the receiving unit. Each part can be divided again, up to 4 levels. This is how an organization
built by its owner works: the top unit receives a project, its leader splits it among sub-units, and each sub-unit
leader splits their part among their people.

## Rules

| # | Rule |
|---|------|
| 1 | Who may divide a task: the organization Owner, or a Leader / Assistant of the task's unit or of any unit above it. Managers cannot (they only handle the deadline queue). |
| 2 | Work only flows down: a part goes to the task's unit or a unit below it, in the same organization. Never sideways or up. |
| 3 | A person can be named only if they belong to the unit that receives the part. With no person, the part waits for that unit's Leader or Assistant to assign or divide it further. |
| 4 | A part cannot be due after its parent. |
| 5 | A finished task (`status = done` or `reviewState = approved`) cannot be divided. |
| 6 | Limits: 20 parts per request, 50 parts per task, 4 levels deep, 200-character titles. |
| 7 | Parts stay in the parent's project. Progress of the parent = parts finished / parts total (`splitProgress`). |
| 8 | A parent with open parts cannot be submitted for review (`splitProgress(...).canComplete` must be true). |

## Data changes for Step 3 (not applied yet)

| Collection | Change |
|-----------|--------|
| `tasks` | New `parentTaskId` (ref, default null) and `splitDepth` (number, default 0). Index `{ parentTaskId }`. |

## Service flow for Step 3 (`splitTask`)

1. Load the actor's `orgMembers` row and the parent task; check `canSplitTask(member, parentUnit)`.
2. Load the organization's units and members, count existing parts, call `validateSplit`; return its problems as a 400.
3. In one transaction, insert one task per row from `splitFields(parent, row)` plus title, due date and defaults;
   notify each assignee; write an activity entry.
4. Submitting a parent calls `splitProgress` over its parts and refuses while `canComplete` is false.

## Decisions to confirm

- Rule 1 lets Assistants divide work. If you want only Leaders to do so, remove `'assistant'` from `SPLIT_UNIT_ROLES`.
- Rule 8 blocks submission while parts are open. The alternative is to let the Leader submit anyway and show the open parts to the reviewer.
- When a part's unit is deleted or the assignee leaves, the part goes back to that unit's Leader (to be decided with the unit-deletion rules in Step 3).
