import { useMemo } from 'react';
import { usePersistedState } from '../hooks/usePersistedState';
import { ChevronLeft, ChevronRight, CalendarDays, List, Flag, Bell } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import TaskModal from '../components/tasks/TaskModal';
import AddEventModal from '../components/calendar/AddEventModal';
import DayModal from '../components/calendar/DayModal';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { PRIORITY_META, toLocalISODate } from '../data/mockData';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const priorityDot = { low: 'bg-sage-500', medium: 'bg-amber-500', high: 'bg-coral-500' };

// Local alias: every date cell/key on this page is built from this one
// timezone-safe formatter (see mockData.js) so "today" and every click
// always resolve to the calendar day actually shown, not a UTC-shifted one.
const toISODate = toLocalISODate;

/**
 * Calendar page: a month grid showing tasks and project milestones on
 * their due dates, plus an agenda list for scanning what's due day by day
 * or week by week — the PPT's Calendar visualization module.
 */
export default function CalendarPage() {
  const { tasks, projects, reminders } = useTasks();
  // The admin's calendar is for reminders only; members plan tasks and reminders.
  const canAddTasks = useAuth().currentUser?.accountRole !== 'admin';
  // The view, the month being looked at and every open window survive a refresh.
  const [view, setView] = usePersistedState('calendar.view', 'month');
  const [cursorISO, setCursorISO] = usePersistedState('calendar.cursor', () => new Date().toISOString());
  const cursor = useMemo(() => new Date(cursorISO), [cursorISO]);
  const setCursor = (date) => setCursorISO(date.toISOString());
  const [selectedDate, setSelectedDate] = usePersistedState('calendar.selectedDate', null);
  const [dayOpen, setDayOpen] = usePersistedState('calendar.dayOpen', false);
  const [addEventOpen, setAddEventOpen] = usePersistedState('calendar.addEventOpen', false);
  const [modalOpen, setModalOpen] = usePersistedState('calendar.modalOpen', false);
  // Only used to edit; new tasks are made in AddEventModal. Kept as ids and looked up, so a refresh can restore them.
  const [editingTaskId, setEditingTaskId] = usePersistedState('calendar.editingTaskId', null);
  const [editingReminderId, setEditingReminderId] = usePersistedState('calendar.editingReminderId', null);
  const editingTask = editingTaskId ? tasks.find((t) => t.id === editingTaskId) || null : null;
  const editingReminder = editingReminderId ? reminders.find((r) => r.id === editingReminderId) || null : null;

  const milestoneEvents = useMemo(
    () =>
      projects.flatMap((p) =>
        (p.milestones || []).map((m) => ({ ...m, projectName: p.name, isMilestone: true }))
      ),
    [projects]
  );

  const eventsByDate = useMemo(() => {
    const map = {};
    const ensure = (date) => (map[date] ||= { tasks: [], milestones: [], reminders: [] });
    tasks.forEach((t) => {
      ensure(t.dueDate).tasks.push(t);
    });
    milestoneEvents.forEach((m) => {
      ensure(m.date).milestones.push(m);
    });
    reminders.forEach((r) => {
      if (r.date) ensure(r.date).reminders.push(r);
    });
    return map;
  }, [tasks, milestoneEvents, reminders]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = toISODate(new Date());

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const changeMonth = (delta) => setCursor(new Date(year, month + delta, 1));

  const agendaDays = useMemo(() => {
    const out = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      out.push(d);
    }
    return out;
  }, []);

  // Clicking a date opens that day's sheet: everything scheduled on it, with
  // view / edit / delete on each item and an "Add" button for new ones.
  // Editors and the add form hand focus back to the sheet when they close.
  const openDay = (dateStr) => {
    setSelectedDate(dateStr);
    setDayOpen(true);
  };
  const startAdd = () => {
    setEditingReminderId(null);
    setDayOpen(false);
    setAddEventOpen(true);
  };
  const startEditTask = (task) => {
    setEditingTaskId(task.id);
    setDayOpen(false);
    setModalOpen(true);
  };
  const startEditReminder = (reminder) => {
    setEditingReminderId(reminder.id);
    setDayOpen(false);
    setAddEventOpen(true);
  };
  const backToDay = () => setDayOpen(true);

  return (
    <AppLayout title="Calendar" subtitle={canAddTasks ? 'Deadlines and milestones by day, week, or month' : 'Your reminders by day, week, or month'}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center bg-white dark:bg-surface-darkcard border border-ink-500/15 dark:border-white/10 rounded-lg p-1">
            <button
              onClick={() => setView('month')}
              aria-pressed={view === 'month'}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-fluid-xs font-medium transition-colors ${
                view === 'month' ? 'bg-brand-700 text-white' : 'text-ink-500 hover:bg-ink-500/8 dark:hover:bg-white/5'
              }`}
            >
              <CalendarDays size={15} /> Month
            </button>
            <button
              onClick={() => setView('agenda')}
              aria-pressed={view === 'agenda'}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-fluid-xs font-medium transition-colors ${
                view === 'agenda' ? 'bg-brand-700 text-white' : 'text-ink-500 hover:bg-ink-500/8 dark:hover:bg-white/5'
              }`}
            >
              <List size={15} /> Agenda (next 2 weeks)
            </button>
          </div>

          {view === 'month' && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="p-1.5 rounded-lg text-ink-500 hover:bg-ink-500/10 dark:hover:bg-white/10"
              >
                <ChevronLeft size={17} />
              </button>
              <span className="font-display font-semibold text-fluid-sm text-ink-900 dark:text-white w-32 text-center">
                {firstOfMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
              </span>
              <button
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="p-1.5 rounded-lg text-ink-500 hover:bg-ink-500/10 dark:hover:bg-white/10"
              >
                <ChevronRight size={17} />
              </button>
              <Button variant="secondary" size="sm" onClick={() => setCursor(new Date())}>Today</Button>
            </div>
          )}
        </div>

        {view === 'month' ? (
          <div className="bg-surface-card dark:bg-surface-darkcard border border-ink-500/10 dark:border-white/10 shadow-soft rounded-xl overflow-hidden">
            <div className="grid grid-cols-7 border-b border-ink-500/10 dark:border-white/10">
              {WEEKDAYS.map((w) => (
                <div key={w} className="px-2 py-2 text-center text-fluid-xs font-semibold text-ink-500 uppercase tracking-wide">
                  {w}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {cells.map((date, i) => {
                if (!date) return <div key={`empty-${i}`} className="min-h-[90px] sm:min-h-[110px] border-b border-r border-ink-500/8 dark:border-white/8" />;
                const dateStr = toISODate(date);
                const events = eventsByDate[dateStr];
                const isToday = dateStr === todayStr;
                return (
                  <button
                    key={dateStr}
                    data-tour={isToday ? 'calendar-today-cell' : undefined}
                    onClick={() => openDay(dateStr)}
                    aria-label={`Open ${date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}`}
                    className={`min-h-[90px] sm:min-h-[110px] border-b border-r border-ink-500/8 dark:border-white/8 p-1.5 sm:p-2 text-left align-top hover:bg-ink-500/5 dark:hover:bg-white/5 transition-colors ${
                      selectedDate === dateStr ? 'bg-brand-500/8' : ''
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-fluid-xs font-medium ${
                        isToday ? 'bg-brand-700 text-white' : 'text-ink-700 dark:text-ink-300'
                      }`}
                    >
                      {date.getDate()}
                    </span>
                    <div className="mt-1 space-y-0.5">
                      {events?.milestones.slice(0, 1).map((m) => (
                        <div key={m.id} className="flex items-center gap-1 text-fluid-xs text-amber-600 truncate">
                          <Flag size={10} className="shrink-0" /> {m.title}
                        </div>
                      ))}
                      {events?.reminders.slice(0, 1).map((r) => (
                        <div key={r.id} className="flex items-center gap-1 text-fluid-xs text-sage-600 truncate">
                          <Bell size={10} className="shrink-0" /> {r.title}
                        </div>
                      ))}
                      {events?.tasks.slice(0, 2).map((t) => (
                        <div key={t.id} className="text-fluid-xs truncate text-ink-700 dark:text-ink-300 flex items-center gap-1">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${priorityDot[t.priority]}`} />
                          {t.title}
                        </div>
                      ))}
                      {events && events.tasks.length > 2 && (
                        <p className="text-fluid-xs text-ink-500">+{events.tasks.length - 2} more</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {agendaDays.map((d) => {
              const dateStr = toISODate(d);
              const events = eventsByDate[dateStr];
              const isToday = dateStr === todayStr;
              if (!events) return null;
              return (
                <div key={dateStr} className="bg-surface-card dark:bg-surface-darkcard border border-ink-500/10 dark:border-white/10 shadow-soft rounded-xl p-4">
                  <button
                    type="button"
                    onClick={() => openDay(dateStr)}
                    className={`flex items-center gap-1 text-fluid-sm font-semibold mb-2 hover:underline underline-offset-2 ${isToday ? 'text-brand-600' : 'text-ink-900 dark:text-white'}`}
                    title="Open this day to view, edit or delete items"
                  >
                    {d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                    {isToday && ' · Today'}
                    <ChevronRight size={14} className="text-ink-500" />
                  </button>
                  <ul className="space-y-2">
                    {events.milestones.map((m) => (
                      <li key={m.id} className="flex items-center gap-2 text-fluid-sm text-amber-600">
                        <Flag size={14} /> {m.title} <span className="text-ink-500 text-fluid-xs">· {m.projectName}</span>
                      </li>
                    ))}
                    {events.reminders.map((r) => (
                      <li key={r.id} className="flex items-center gap-2 text-fluid-sm text-sage-600">
                        <Bell size={14} /> {r.title}
                        {r.time && <span className="text-ink-500 text-fluid-xs">· {r.time}</span>}
                      </li>
                    ))}
                    {events.tasks.map((t) => (
                      <li key={t.id} className="flex items-center gap-2 text-fluid-sm text-ink-700 dark:text-ink-300">
                        <Badge tone={PRIORITY_META[t.priority].color}>{PRIORITY_META[t.priority].label}</Badge>
                        {t.title}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            {agendaDays.every((d) => !eventsByDate[toISODate(d)]) && (
              <EmptyState icon={CalendarDays} title="Nothing due in the next two weeks" description="You're ahead of schedule." />
            )}
          </div>
        )}
      </div>

      <DayModal
        open={dayOpen}
        onClose={() => setDayOpen(false)}
        dateStr={selectedDate}
        events={selectedDate ? eventsByDate[selectedDate] : undefined}
        onAdd={startAdd}
        onEditTask={startEditTask}
        onEditReminder={startEditReminder}
        canAddTasks={canAddTasks}
      />

      <AddEventModal
        open={addEventOpen}
        onClose={() => {
          setAddEventOpen(false);
          setEditingReminderId(null);
          backToDay();
        }}
        dateStr={selectedDate}
        reminder={editingReminder}
        allowTasks={canAddTasks}
      />

      <TaskModal
        open={modalOpen && Boolean(editingTask)}
        onClose={() => {
          setModalOpen(false);
          setEditingTaskId(null);
          backToDay();
        }}
        task={editingTask}
        defaultDueDate={selectedDate}
      />
    </AppLayout>
  );
}
