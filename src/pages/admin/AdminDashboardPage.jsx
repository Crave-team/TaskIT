import AppLayout from '../../components/layout/AppLayout';
import AdminInsights from '../../components/admin/AdminInsights';
import { useAdminLookups } from '../../components/admin/useAdminLookups';
import { useTasks } from '../../context/TaskContext';
import { useAuth } from '../../context/AuthContext';
import { useGroups } from '../../context/GroupContext';

/**
 * Super-admin Dashboard: the totals for EVERYTHING on the site — every
 * individual user's and every team's projects and tasks — plus how many users
 * and teams exist. (Members keep their own personal Dashboard.)
 */
export default function AdminDashboardPage() {
  const { allTasks, everyProject } = useTasks();
  const { accounts } = useAuth();
  const { groups } = useGroups();
  const { taskOwner, scopeOf } = useAdminLookups();

  return (
    <AppLayout title="Dashboard" subtitle="Totals for the whole site — all users and all teams">
      <AdminInsights tasks={allTasks} projects={everyProject} accounts={accounts} groups={groups} ownerOf={taskOwner} scopeLabel={scopeOf} />
    </AppLayout>
  );
}
