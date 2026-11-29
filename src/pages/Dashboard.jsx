import { useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import HeroStat from '../components/dashboard/HeroStat';
import PriorityBreakdown from '../components/dashboard/PriorityBreakdown';
import UpcomingDeadlines from '../components/dashboard/UpcomingDeadlines';
import GettingStarted from '../components/dashboard/GettingStarted';
import RecentActivity from '../components/dashboard/RecentActivity';
import ProjectsOverview from '../components/dashboard/ProjectsOverview';
import { useTasks } from '../context/TaskContext';
import { useProfile } from '../context/ProfileContext';
import { useTour } from '../context/TourContext';
import { useAuth } from '../context/AuthContext';
import { KanbanSquare } from 'lucide-react';

/**
 * Landing page of the app: a first-look onboarding card, a hero stat with
 * a 7-day due-date trend, a priority breakdown chart, upcoming deadlines,
 * project progress, and recent workspace activity.
 */
export default function Dashboard() {
  // The dashboard covers My Workspace only (personal projects + tasks). Team work and
  // team reports live inside each team.
  const { personalTasks: tasks, projects } = useTasks();
  const { currentUser } = useAuth();
  const { profile } = useProfile();
  const firstName = profile.name.split(' ')[0];
  const { maybeAutoStart } = useTour();

  // A brand-new account gets the guided tour the first time it lands here; it never
  // auto-starts again once it has been finished or skipped (see TourContext).
  useEffect(() => {
    if (!currentUser?.tourPending) return undefined;
    const timer = setTimeout(() => maybeAutoStart(), 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.tourPending]);

  return (
    <AppLayout title="Dashboard" subtitle={`Welcome back, ${firstName} — here's your personal workspace today`}>
      <div className="space-y-5">
        <GettingStarted />

        <p className="flex items-center gap-2 text-fluid-xs text-ink-500 -mb-2">
          <KanbanSquare size={14} className="text-brand-600" />
          Showing your <strong className="font-semibold text-ink-700 dark:text-ink-300">My Workspace</strong> projects and tasks. Each team has its own reports inside the Team page.
        </p>

        <HeroStat tasks={tasks} projects={projects} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <PriorityBreakdown tasks={tasks} />
          <UpcomingDeadlines tasks={tasks} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ProjectsOverview />
          <RecentActivity />
        </div>
      </div>
    </AppLayout>
  );
}
