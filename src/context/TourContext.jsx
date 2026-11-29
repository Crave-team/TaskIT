import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

const TourContext = createContext(null);

/**
 * Ordered steps for the guided product tour. Each step either targets a
 * DOM element (via `selector`, matched with document.querySelector) on a
 * given `route`, or has no target and is shown as a centered intro/outro
 * card. ProductTour navigates to a step's route automatically before
 * measuring its target.
 */
export const TOUR_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to TaskIT 👋',
    body: "Let's take a quick tour of where everything lives — each step highlights the exact button it talks about. Use Next (or the → key) to move on, or skip any time. You can replay this from your profile menu.",
    placement: 'center',
  },
  {
    id: 'nav-dashboard',
    route: '/dashboard',
    selector: '[data-tour="nav-dashboard"]',
    title: 'Dashboard',
    body: 'Your personal overview: open tasks, priorities, deadlines and project progress. It only covers your own My Workspace — each team has its own reports.',
    placement: 'left',
  },
  {
    id: 'nav-tasks',
    route: '/dashboard',
    selector: '[data-tour="nav-tasks"]',
    title: 'My Workspace',
    body: 'Your private projects and tasks live here. Open a project to see its tasks as a Kanban board or list.',
    placement: 'left',
  },
  {
    id: 'new-project',
    route: '/tasks',
    selector: '[data-tour="new-project"]',
    title: 'Start with a project',
    body: 'Click New project to group related tasks together. Then open it and add tasks with due dates, subtasks, files and a time tracker.',
    placement: 'bottom',
  },
  {
    id: 'projects-view',
    route: '/tasks',
    selector: '[data-tour="projects-view"]',
    title: 'Grid or Gantt',
    body: 'Switch between project cards and a Gantt timeline that shows every task as a bar from creation to due date.',
    placement: 'bottom',
  },
  {
    id: 'nav-team',
    route: '/tasks',
    selector: '[data-tour="nav-team"]',
    title: 'Team',
    body: 'Work together here: team chat, shared projects, announcements, and each team’s own reports.',
    placement: 'left',
  },
  {
    id: 'team-create',
    route: '/team',
    selector: '[data-tour="team-create"]',
    title: 'Create a team',
    body: 'Create a team and you become its owner. Share its invite link or code — people who use it send a request that you approve from the Members tab.',
    placement: 'bottom',
  },
  {
    id: 'team-join',
    route: '/team',
    selector: '[data-tour="team-join"]',
    title: 'Join a team',
    body: 'Got an invite code or link? Enter it here to ask to join. A group admin approves your request.',
    placement: 'bottom',
  },
  {
    id: 'team-hub',
    route: '/team',
    selector: '[data-tour="team-hub"]',
    title: 'Inside a team',
    body: 'Open a team to find Chat, Projects (cards or Gantt), Announcements, Reports and Members. Group admins also get Assign task: create tasks, auto-share them evenly, and review work.',
    placement: 'top',
  },
  {
    id: 'team-flow',
    route: '/team',
    selector: '[data-tour="team-hub"]',
    title: 'How team tasks move',
    body: 'Members work in To Do → In Progress, then Turn in (files are optional). The task waits in To Review — you can undo until then. A group admin approves it to Done, or returns it to In Progress with feedback.',
    placement: 'top',
  },
  {
    id: 'nav-calendar',
    route: '/team',
    selector: '[data-tour="nav-calendar"]',
    title: 'Calendar',
    body: 'Every deadline and milestone laid out by day. Click the calendar icon any time, or jump there now.',
    placement: 'bottom',
  },
  {
    id: 'calendar-date',
    route: '/calendar',
    selector: '[data-tour="calendar-today-cell"]',
    title: 'Plan any date',
    body: 'Click a date to see what is scheduled, edit or delete it, and add a task or reminder for that day.',
    placement: 'top',
  },
  {
    id: 'global-search',
    route: '/calendar',
    selector: '[data-tour="global-search"]',
    title: 'Search everything',
    body: 'Find pages, projects, tasks and teams from anywhere. It forgives typos, and ↑ ↓ + Enter jumps straight to a result.',
    placement: 'bottom',
  },
  {
    id: 'notifications',
    route: '/calendar',
    selector: '[data-tour="notif-bell"]',
    title: 'Notifications',
    body: 'Assignments, turn-ins, approvals and returns, mentions and deadlines land here. If a task goes overdue you also get a warning pop-up.',
    placement: 'bottom',
  },
  {
    id: 'profile',
    route: '/calendar',
    selector: '[data-tour="profile-avatar"]',
    title: 'Profile & settings',
    body: 'Edit your profile, change your password, switch light/dark mode, replay this tour, or log out from here.',
    placement: 'bottom',
  },
  {
    id: 'done',
    title: "You're all set! 🎉",
    body: 'Create your first project or join a team to get going. You can replay this tour anytime from the profile menu.',
    placement: 'center',
  },
];

export function TourProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, markTourDone } = useAuth();

  // The guided tour is a member feature: admin accounts never see it.
  const isAdmin = currentUser?.accountRole === 'admin';

  const step = TOUR_STEPS[stepIndex] || null;

  // Whenever the active step changes, hop to the route it needs (if any).
  useEffect(() => {
    if (!open || !step) return;
    if (step.route && location.pathname !== step.route) {
      navigate(step.route);
    }
    // Only re-run when the step itself changes, not on every navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, step]);

  const start = useCallback(() => {
    if (isAdmin) return;
    setStepIndex(0);
    setOpen(true);
  }, [isAdmin]);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  // Finishing or skipping marks the tour as seen for THIS account, so it only auto-starts
  // once for a new account (it can always be replayed from the profile menu).
  const finish = useCallback(() => {
    setOpen(false);
    if (currentUser) markTourDone(currentUser.id);
  }, [currentUser, markTourDone]);

  const next = useCallback(() => {
    if (stepIndex >= TOUR_STEPS.length - 1) finish();
    else setStepIndex(stepIndex + 1);
  }, [stepIndex, finish]);

  const prev = useCallback(() => {
    setStepIndex((i) => Math.max(0, i - 1));
  }, []);

  const skip = useCallback(() => {
    finish();
  }, [finish]);

  /** Auto-launches the tour for an account that has not seen it yet (brand-new sign-ups). */
  const maybeAutoStart = useCallback(() => {
    if (!currentUser?.tourPending || isAdmin) return;
    setStepIndex(0);
    setOpen(true);
  }, [currentUser, isAdmin]);

  // Logging out (or switching account) while the tour is open closes it.
  const userId = currentUser?.id ?? null;
  useEffect(() => {
    if (!userId || isAdmin) setOpen(false);
  }, [userId, isAdmin]);

  const value = useMemo(
    () => ({
      open,
      step,
      stepIndex,
      totalSteps: TOUR_STEPS.length,
      start,
      close,
      finish,
      next,
      prev,
      skip,
      maybeAutoStart,
    }),
    [open, step, stepIndex, start, close, finish, next, prev, skip, maybeAutoStart]
  );

  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export function useTour() {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error('useTour must be used within a TourProvider');
  return ctx;
}
