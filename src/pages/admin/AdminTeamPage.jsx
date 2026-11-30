import { useMemo, useState } from 'react';
import { Trash2, Globe2, Lock } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import AdminInsights from '../../components/admin/AdminInsights';
import AdminTable from '../../components/admin/AdminTable';
import Badge from '../../components/common/Badge';
import { useAdminLookups } from '../../components/admin/useAdminLookups';
import { useTasks } from '../../context/TaskContext';
import { useGroups } from '../../context/GroupContext';
import { PRIORITY_META, TEAM_STATUS_META, PROJECT_STATUS_META } from '../../data/mockData';
import { projectDeadline } from '../../utils/adminStats';

const fmtDate = (d) => (d ? new Date(d.length > 10 ? d : `${d}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—');

/**
 * Super-admin "Team": every team's projects and tasks together — the same
 * graphs as My Workspace but for team work — and the list of all teams, where
 * the admin can disband one (bypassing the usual "only the group admin can").
 */
export default function AdminTeamPage() {
  const { allTasks, everyProject } = useTasks();
  const { groups, deleteGroup } = useGroups();
  const { accountName, teamName, projectName, taskOwner } = useAdminLookups();
  const [confirmId, setConfirmId] = useState(null);

  const tasks = useMemo(() => allTasks.filter((t) => t.groupId), [allTasks]);
  const projects = useMemo(() => everyProject.filter((p) => p.groupId), [everyProject]);

  const teamColumns = [
    { key: 'name', label: 'Team', render: (g) => <span className="font-medium text-ink-900 dark:text-white">{g.name}</span> },
    { key: 'admin', label: 'Group admin', render: (g) => accountName(g.ownerId) },
    { key: 'members', label: 'Members', render: (g) => g.memberIds.length },
    { key: 'projects', label: 'Projects', render: (g) => projects.filter((p) => p.groupId === g.id).length },
    { key: 'tasks', label: 'Tasks', render: (g) => tasks.filter((t) => t.groupId === g.id).length },
    {
      key: 'vis', label: 'Visibility',
      render: (g) => (
        <Badge tone={g.visibility === 'public' ? 'brand' : 'neutral'}>
          {g.visibility === 'public' ? <Globe2 size={11} /> : <Lock size={11} />} {g.visibility === 'public' ? 'Public' : 'Private'}
        </Badge>
      ),
    },
    {
      key: 'actions', label: 'Actions',
      render: (g) => (
        <button
          onClick={() => {
            if (confirmId !== g.id) return setConfirmId(g.id);
            deleteGroup(g.id);
            setConfirmId(null);
          }}
          onBlur={() => setConfirmId((id) => (id === g.id ? null : id))}
          title="Disband team"
          className="flex items-center gap-1.5 text-fluid-xs font-medium text-coral-600 hover:bg-coral-500/10 rounded-md px-2 py-1.5 transition-colors whitespace-nowrap"
        >
          <Trash2 size={14} /> {confirmId === g.id ? 'Confirm disband' : 'Disband'}
        </button>
      ),
    },
  ];
  const projectColumns = [
    { key: 'name', label: 'Project', render: (p) => <span className="font-medium text-ink-900 dark:text-white">{p.name}</span> },
    { key: 'team', label: 'Team', render: (p) => teamName(p.groupId) },
    { key: 'status', label: 'Status', render: (p) => <Badge tone={(PROJECT_STATUS_META[p.status] || PROJECT_STATUS_META.planning).tone}>{(PROJECT_STATUS_META[p.status] || PROJECT_STATUS_META.planning).label}</Badge> },
    { key: 'priority', label: 'Priority', render: (p) => <Badge tone={PRIORITY_META[p.priority || 'medium'].color}>{PRIORITY_META[p.priority || 'medium'].label}</Badge> },
    { key: 'tasks', label: 'Tasks', render: (p) => tasks.filter((t) => t.projectId === p.id).length },
    { key: 'deadline', label: 'Deadline', render: (p) => fmtDate(projectDeadline(p)), className: 'whitespace-nowrap' },
    { key: 'created', label: 'Created', render: (p) => fmtDate(p.createdAt), className: 'whitespace-nowrap' },
  ];
  const taskColumns = [
    { key: 'title', label: 'Task', render: (t) => <span className="font-medium text-ink-900 dark:text-white">{t.title}</span> },
    { key: 'team', label: 'Team', render: (t) => teamName(t.groupId) },
    { key: 'project', label: 'Project', render: (t) => projectName(t.projectId) },
    { key: 'assignee', label: 'Assigned to', render: (t) => taskOwner(t) },
    { key: 'status', label: 'Status', render: (t) => <Badge tone={t.status === 'done' ? 'sage' : 'neutral'}>{TEAM_STATUS_META[t.status]?.label ?? t.status}</Badge> },
    { key: 'priority', label: 'Priority', render: (t) => <Badge tone={PRIORITY_META[t.priority].color}>{PRIORITY_META[t.priority].label}</Badge> },
    { key: 'due', label: 'Due', render: (t) => fmtDate(t.dueDate), className: 'whitespace-nowrap' },
  ];

  return (
    <AppLayout title="Team" subtitle="Every team's projects and tasks together">
      <div className="space-y-5">
        <AdminInsights tasks={tasks} projects={projects} ownerOf={taskOwner} scopeLabel={(t) => `Team · ${teamName(t.groupId)}`} />
        <AdminTable title="Teams" rows={groups} columns={teamColumns} searchText={(g) => `${g.name} ${accountName(g.ownerId)}`} empty="No teams have been created yet." />
        <AdminTable title="Projects" rows={projects} columns={projectColumns} searchText={(p) => `${p.name} ${teamName(p.groupId)}`} empty="No team has a project yet." />
        <AdminTable title="Tasks" rows={tasks} columns={taskColumns} searchText={(t) => `${t.title} ${teamName(t.groupId)} ${taskOwner(t)}`} empty="No team task has been created yet." />
      </div>
    </AppLayout>
  );
}
