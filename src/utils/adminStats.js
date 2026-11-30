import { PRIORITY_META } from '../data/mockData';

/**
 * Pure helpers behind the super-admin analytics (Dashboard, My Workspace and
 * Team overview pages). They take plain arrays of tasks/projects, so the same
 * numbers can be computed for "everything", "individual only" or "teams only".
 */

const pad = (n) => String(n).padStart(2, '0');

/** 'YYYY-MM' for a date string ('2026-10-09') or an ISO timestamp (local month). */
export function monthKeyOf(value) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value.slice(0, 7);
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

/**
 * The `count` months ending `monthsAhead` months from now (0 = ending this
 * month). Each is `{ key: 'YYYY-MM', label: 'Oct' }` (label gets a 2-digit year
 * when the span is longer than 6 months so it stays unambiguous).
 */
export function monthWindow(count, monthsAhead = 0, now = new Date()) {
  const out = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() + monthsAhead - i, 1);
    const label = d.toLocaleDateString(undefined, { month: 'short' }) + (count > 6 ? ` ${String(d.getFullYear()).slice(2)}` : '');
    out.push({ key: `${d.getFullYear()}-${pad(d.getMonth() + 1)}`, label });
  }
  return out;
}

/** A project's deadline: its own date, else its latest milestone, else none. */
export function projectDeadline(project) {
  if (project.dueDate) return project.dueDate;
  const dates = (project.milestones || []).map((m) => m.date).filter(Boolean).sort();
  return dates.length ? dates[dates.length - 1] : null;
}

/** Tasks and projects created in each month of the window. */
export function createdPerMonth(tasks, projects, months) {
  return months.map((m) => ({
    month: m.label,
    Tasks: tasks.filter((t) => monthKeyOf(t.createdAt) === m.key).length,
    Projects: projects.filter((p) => monthKeyOf(p.createdAt) === m.key).length,
  }));
}

/** Tasks and projects whose deadline falls in each month of the window. */
export function deadlinesPerMonth(tasks, projects, months) {
  return months.map((m) => ({
    month: m.label,
    Tasks: tasks.filter((t) => monthKeyOf(t.dueDate) === m.key).length,
    Projects: projects.filter((p) => monthKeyOf(projectDeadline(p)) === m.key).length,
  }));
}

/** Task and project counts per priority level (projects without one count as Medium). */
export function priorityCounts(tasks, projects) {
  return Object.entries(PRIORITY_META).map(([key, meta]) => ({
    level: meta.label,
    Tasks: tasks.filter((t) => t.priority === key).length,
    Projects: projects.filter((p) => (p.priority || 'medium') === key).length,
  }));
}

/** Minutes a person spent on a task: tracked time, else creation → completion. */
export function taskMinutes(task) {
  const tracked = (task.timeEntries || []).reduce((sum, e) => sum + (e.minutes || 0), 0);
  if (tracked > 0) return tracked;
  if (task.completedAt && task.createdAt) {
    return Math.max(1, Math.round((new Date(task.completedAt) - new Date(task.createdAt)) / 60000));
  }
  return 0;
}

/** Finished tasks with the time it took, newest first, plus the average. */
export function finishStats(tasks) {
  const rows = tasks
    .filter((t) => t.status === 'done')
    .map((t) => ({ task: t, minutes: taskMinutes(t), finishedAt: t.completedAt || t.turnIn?.approvedAt || t.turnIn?.at || null }))
    .sort((a, b) => (b.finishedAt || '').localeCompare(a.finishedAt || ''));
  const timed = rows.filter((r) => r.minutes > 0);
  const average = timed.length ? Math.round(timed.reduce((s, r) => s + r.minutes, 0) / timed.length) : 0;
  return { rows, average, timedCount: timed.length };
}

/** "45m", "2h 15m", "3d 4h" — whichever reads best. */
export function formatDuration(minutes) {
  if (!minutes || minutes < 1) return '—';
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 1440) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  }
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  return h ? `${d}d ${h}h` : `${d}d`;
}

/** Whole-number percentage, 0 when there is nothing to divide by. */
export const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

/** The four summary tiles shown beside the "created per month" graph. */
export function summaryTiles(tasks, projects, now = new Date()) {
  const thisMonth = monthKeyOf(`${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`);
  const tasksThisMonth = tasks.filter((t) => monthKeyOf(t.createdAt) === thisMonth).length;
  const projectsThisMonth = projects.filter((p) => monthKeyOf(p.createdAt) === thisMonth).length;
  const tasksDone = tasks.filter((t) => t.status === 'done').length;
  const projectsDone = projects.filter((p) => p.status === 'completed').length;
  return [
    { key: 'tasks', label: 'Total tasks', value: tasks.length, percent: pct(tasksDone, tasks.length), note: 'completed' },
    { key: 'projects', label: 'Total projects', value: projects.length, percent: pct(projectsDone, projects.length), note: 'completed' },
    { key: 'tasksNew', label: 'Tasks created this month', value: tasksThisMonth, percent: pct(tasksThisMonth, tasks.length), note: 'of all tasks' },
    { key: 'projectsNew', label: 'Projects created this month', value: projectsThisMonth, percent: pct(projectsThisMonth, projects.length), note: 'of all projects' },
  ];
}
