import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, ArrowLeft } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import FilterBar from '../components/tasks/FilterBar';
import KanbanBoard from '../components/tasks/KanbanBoard';
import TaskListView from '../components/tasks/TaskListView';
import TaskModal from '../components/tasks/TaskModal';
import Button from '../components/common/Button';
import { usePersistedState } from '../hooks/usePersistedState';
import ProjectsView from '../components/projects/ProjectsView';
import { useTasks } from '../context/TaskContext';

const colorDot = { brand: 'bg-brand-500', coral: 'bg-coral-500', sage: 'bg-sage-500', amber: 'bg-amber-500' };

/**
 * Task Workspace is a two-level drill-down:
 *   1. /tasks                → your projects (cards + Gantt)
 *   2. /tasks?project=<id>   → that project's tasks (Kanban / List)
 * Clicking a project opens its tasks; the back button returns to all
 * projects. If the header search box is used while on the projects level,
 * matching tasks are shown across every project instead.
 */
export default function WorkspacePage() {
  const { filteredTasks, tasks, allProjects, filters, resetFilters } = useTasks();
  const [searchParams, setSearchParams] = useSearchParams();
  const projectId = searchParams.get('project');
  // Team projects/tasks live in the Team hub; this page is personal only.
  const project = allProjects.find((p) => p.id === projectId && !p.groupId) || null;
  const searching = !project && filters.search.trim() !== '';
  const showTasks = Boolean(project) || searching;

  // Kept across a refresh: the board/list choice and the task window (which task, or a new one in which column).
  const [view, setView] = usePersistedState('workspace.view', 'kanban');
  const [modalOpen, setModalOpen] = usePersistedState('workspace.modalOpen', false);
  const [editingTaskId, setEditingTaskId] = usePersistedState('workspace.editingTaskId', null);
  const [defaultStatus, setDefaultStatus] = usePersistedState('workspace.defaultStatus', 'todo');
  const editingTask = editingTaskId ? tasks.find((t) => t.id === editingTaskId && !t.groupId) || null : null;
  // A window for a task that no longer exists must not turn into a blank "new task" window.
  const taskWindowOpen = modalOpen && (!editingTaskId || Boolean(editingTask));

  const tasksShown = project ? filteredTasks.filter((t) => t.projectId === project.id) : filteredTasks;

  const openProject = (id) => {
    resetFilters();
    setSearchParams({ project: id });
  };
  const backToProjects = () => {
    resetFilters();
    setSearchParams({});
  };

  const openCreate = (status = 'todo') => {
    setEditingTaskId(null);
    setDefaultStatus(status);
    setModalOpen(true);
  };
  const openEdit = (task) => {
    setEditingTaskId(task.id);
    setModalOpen(true);
  };

  // ?task=<id> (from search, reminders, notifications) opens that task's editor on arrival. The id is taken out of the
  // address straight away (the open window is remembered across a refresh by `usePersistedState`, not by the address).
  useEffect(() => {
    const id = searchParams.get('task');
    if (!id) return;
    const linked = tasks.find((t) => t.id === id && !t.groupId);
    if (linked) openEdit(linked);
    const next = new URLSearchParams(searchParams);
    next.delete('task');
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const title = project ? project.name : 'My Workspace';
  const subtitle = showTasks
    ? `${tasksShown.length} task${tasksShown.length === 1 ? '' : 's'} ${project ? 'in this project' : 'found'}`
    : 'Pick a project to see its tasks';

  return (
    <AppLayout title={title} subtitle={subtitle}>
      <div className="space-y-5">
        {showTasks ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={backToProjects}
                className="inline-flex items-center gap-2 rounded-full border border-ink-500/15 dark:border-white/10 bg-white dark:bg-surface-darkcard shadow-soft px-3.5 py-1.5 text-fluid-xs font-medium text-ink-700 dark:text-ink-300 hover:bg-ink-500/5 dark:hover:bg-white/5 transition-colors"
              >
                <ArrowLeft size={14} /> All projects
              </button>
              {project && (
                <span className="inline-flex items-center gap-2 text-fluid-xs text-ink-500">
                  <span className={`w-2.5 h-2.5 rounded-full ${colorDot[project.color] || colorDot.brand}`} />
                  {project.name}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <FilterBar view={view} onViewChange={setView} hideProject={Boolean(project)} />
              <Button
                variant="primary"
                icon={<Plus size={16} />}
                onClick={() => openCreate('todo')}
                className="hidden sm:inline-flex shrink-0"
              >
                New task
              </Button>
            </div>

            <Button
              variant="primary"
              icon={<Plus size={16} />}
              onClick={() => openCreate('todo')}
              className="sm:hidden w-full"
            >
              New task
            </Button>

            {view === 'kanban' ? (
              <KanbanBoard tasks={tasksShown} onCardClick={openEdit} onAddClick={openCreate} />
            ) : (
              <TaskListView tasks={tasksShown} onRowClick={openEdit} />
            )}
          </>
        ) : (
          <ProjectsView onViewTasks={openProject} />
        )}
      </div>

      <TaskModal
        open={taskWindowOpen}
        onClose={() => setModalOpen(false)}
        task={editingTask}
        defaultStatus={defaultStatus}
        defaultProjectId={project?.id ?? null}
      />
    </AppLayout>
  );
}
