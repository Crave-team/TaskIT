import { useMemo } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import AdminInsights from '../../components/admin/AdminInsights';
import AdminTable from '../../components/admin/AdminTable';
import Badge from '../../components/common/Badge';
import { useAdminLookups } from '../../components/admin/useAdminLookups';
import { useTasks } from '../../context/TaskContext';
import { PRIORITY_META, STATUS_META, PROJECT_STATUS_META } from '../../data/mockData';
import { projectDeadline } from '../../utils/adminStats';

const fmtDate = (d) => (d ? new Date(d.length > 10 ? d : `${d}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—');

/**
 * Super-admin "My Workspace": every project and task that individual users
 * created in their own My Workspace (team work is on the Team page), with the
 * same graphs as the Dashboard minus the users/teams totals.
 */
export default function AdminWorkspacePage() {
  const { allTasks, everyProject } = useTasks();
  const { accountName, projectName, taskOwner } = useAdminLookups();

  const tasks = useMemo(() => allTasks.filter((t) => !t.groupId), [allTasks]);
  const projects = useMemo(() => everyProject.filter((p) => !p.groupId), [everyProject]);

  const projectColumns = [
    { key: 'name', label: 'Project', render: (p) => <span className="font-medium text-ink-900 dark:text-white">{p.name}</span> },
    { key: 'owner', label: 'Created by', render: (p) => accountName(p.ownerId) },
    { key: 'status', label: 'Status', render: (p) => <Badge tone={(PROJECT_STATUS_META[p.status] || PROJECT_STATUS_META.planning).tone}>{(PROJECT_STATUS_META[p.status] || PROJECT_STATUS_META.planning).label}</Badge> },
    { key: 'priority', label: 'Priority', render: (p) => <Badge tone={PRIORITY_META[p.priority || 'medium'].color}>{PRIORITY_META[p.priority || 'medium'].label}</Badge> },
    { key: 'tasks', label: 'Tasks', render: (p) => tasks.filter((t) => t.projectId === p.id).length },
    { key: 'deadline', label: 'Deadline', render: (p) => fmtDate(projectDeadline(p)), className: 'whitespace-nowrap' },
    { key: 'created', label: 'Created', render: (p) => fmtDate(p.createdAt), className: 'whitespace-nowrap' },
  ];
  const taskColumns = [
    { key: 'title', label: 'Task', render: (t) => <span className="font-medium text-ink-900 dark:text-white">{t.title}</span> },
    { key: 'owner', label: 'Created by', render: (t) => taskOwner(t) },
    { key: 'project', label: 'Project', render: (t) => projectName(t.projectId) },
    { key: 'status', label: 'Status', render: (t) => <Badge tone={t.status === 'done' ? 'sage' : 'neutral'}>{STATUS_META[t.status]?.label ?? t.status}</Badge> },
    { key: 'priority', label: 'Priority', render: (t) => <Badge tone={PRIORITY_META[t.priority].color}>{PRIORITY_META[t.priority].label}</Badge> },
    { key: 'due', label: 'Due', render: (t) => fmtDate(t.dueDate), className: 'whitespace-nowrap' },
    { key: 'created', label: 'Created', render: (t) => fmtDate(t.createdAt), className: 'whitespace-nowrap' },
  ];

  return (
    <AppLayout title="My Workspace" subtitle="Every project and task users created in their own workspace">
      <div className="space-y-5">
        <AdminInsights tasks={tasks} projects={projects} ownerOf={taskOwner} scopeLabel={() => 'My Workspace'} />
        <AdminTable
          title="Projects"
          rows={projects}
          columns={projectColumns}
          searchText={(p) => `${p.name} ${accountName(p.ownerId)}`}
          empty="No one has created a project in My Workspace yet."
        />
        <AdminTable
          title="Tasks"
          rows={tasks}
          columns={taskColumns}
          searchText={(t) => `${t.title} ${taskOwner(t)} ${projectName(t.projectId)}`}
          empty="No one has created a task in My Workspace yet."
        />
      </div>
    </AppLayout>
  );
}
