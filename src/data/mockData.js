/**
 * @file Realistic mock data for the Task Management System.
 * In a real application this would come from an API; here it seeds the
 * client-side TaskContext so every view has believable content to render.
 */

/**
 * Formats a Date using its LOCAL calendar date as YYYY-MM-DD. Deliberately
 * avoids `d.toISOString().slice(0, 10)`, which converts to UTC first — for
 * any timezone ahead of UTC that silently rolls local midnight back to the
 * previous day (and for timezones behind UTC, forward), causing exactly
 * the kind of "I clicked the 3rd but got the 2nd" bug this app must not have.
 */
const toLocalISODate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
const todayISO = () => toLocalISODate(new Date());
const addDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toLocalISODate(d);
};

/** @type {import('../types').Project[]} */
export const mockProjects = [];

/** @type {import('../types').Task[]} */
export const mockTasks = [];

export const STATUS_META = {
  'todo': { label: 'To Do' },
  'in-progress': { label: 'In Progress' },
  'review': { label: 'In Review' },
  'done': { label: 'Done' },
};

/** Team boards word the review column as "To Review" (a turned-in task waiting for a group admin). */
export const TEAM_STATUS_META = {
  ...STATUS_META,
  review: { label: 'To Review' },
};

export const PRIORITY_META = {
  low: { label: 'Low', color: 'sage' },
  medium: { label: 'Medium', color: 'amber' },
  high: { label: 'High', color: 'coral' },
};

export const PROJECT_STATUS_META = {
  planning: { label: 'Planning', tone: 'neutral' },
  active: { label: 'Active', tone: 'brand' },
  'on-hold': { label: 'On Hold', tone: 'amber' },
  completed: { label: 'Completed', tone: 'sage' },
};

export const RECURRENCE_META = {
  none: 'Does not repeat',
  daily: 'Repeats daily',
  weekly: 'Repeats weekly',
  monthly: 'Repeats monthly',
};

export const ATTACHMENT_TYPE_META = {
  pdf: { label: 'PDF' },
  docx: { label: 'Word' },
  xlsx: { label: 'Excel' },
  image: { label: 'Image' },
  zip: { label: 'Archive' },
  other: { label: 'File' },
};


/**
 * Mock groups: user-created teams, distinct from the site's single
 * admin/developer account. `ownerId` is the account that created the
 * group and acts as its group admin (can kick members, add members
 * directly, and manage tasks); everyone else in `memberIds` is a regular
 * member. `visibility` controls whether the group is browsable/joinable
 * by anyone ('public') or invite-only via code/link/direct-add ('private').
 */
export const mockGroups = [];


/**
 * Seed chat messages (flat, oldest first when sorted). `replyTo` points at
 * another message id; `reactions` maps account id → emoji.
 */
export const mockTeamMessages = [];

/** Seed notifications so the notification center isn't empty on first load. */
export const mockNotifications = [];

/** Seed activity log entries: an audit trail of actions taken in the workspace. */
export const mockActivityLog = [];

/** Seed team announcements, posted by admins and visible to everyone. */
export const mockAnnouncements = [];

/** Seed calendar reminders: personal date-anchored notes, separate from tasks/announcements. */
export const mockReminders = [];

export { todayISO, addDays, toLocalISODate };

/** Team announcements start empty — group admins post them. */
export const mockTeamAnnouncements = [];
