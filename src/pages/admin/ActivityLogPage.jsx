import { useEffect, useMemo } from 'react';
import { usePersistedState } from '../../hooks/usePersistedState';
import { Search } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Badge from '../../components/common/Badge';
import { useTasks } from '../../context/TaskContext';
import { useApi } from '../../context/ApiContext';

const SCOPES = [
  { key: 'all', label: 'All' },
  { key: 'workspace', label: 'My Workspace' },
  { key: 'team', label: 'Team' },
  { key: 'account', label: 'Account' },
  { key: 'other', label: 'Other' },
];
const scopeMeta = { workspace: { label: 'My Workspace', tone: 'brand' }, team: { label: 'Team', tone: 'amber' }, account: { label: 'Account', tone: 'neutral' }, other: { label: 'Other', tone: 'neutral' } };

const stamp = (iso) => new Date(iso).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' });

/**
 * Admin-only Activity Log: everything every user did or opened, newest first,
 * with the exact date and time, and a mark for whether it happened in a team or
 * in someone's My Workspace (sign-ins and other pages are marked separately).
 */
export default function ActivityLogPage() {
  const { allActivityLog, canLoadMoreActivity, loadMoreActivity } = useTasks();
  const { refresh } = useApi();
  const [scope, setScope] = usePersistedState('adminActivity.scope', 'all');
  const [who, setWho] = usePersistedState('adminActivity.who', 'all');
  const [query, setQuery] = usePersistedState('adminActivity.query', '');

  // Show the latest entries every time the page is opened (page visits are logged without a refresh).
  useEffect(() => { refresh(); }, [refresh]);

  const people = useMemo(() => [...new Set(allActivityLog.map((l) => l.actor))].sort(), [allActivityLog]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allActivityLog.filter((l) =>
      (scope === 'all' || l.scope === scope) &&
      (who === 'all' || l.actor === who) &&
      (!q || `${l.actor} ${l.action} ${l.target}`.toLowerCase().includes(q))
    );
  }, [allActivityLog, scope, who, query]);

  return (
    <AppLayout title="Activity Log" subtitle="What every user opened and did, with the date and time">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by area">
            {SCOPES.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setScope(s.key)}
                aria-pressed={scope === s.key}
                className={`rounded-full px-3.5 py-1.5 text-fluid-xs font-medium transition-colors ${scope === s.key ? 'bg-brand-700 text-white' : 'bg-ink-500/8 dark:bg-white/8 text-ink-700 dark:text-ink-300 hover:bg-brand-500/15'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <select
            value={who}
            onChange={(e) => setWho(e.target.value)}
            aria-label="Filter by user"
            className="text-fluid-sm bg-white dark:bg-surface-darkcard border border-ink-500/15 dark:border-white/10 rounded-lg pl-3 text-ink-900 dark:text-white focus:outline-none"
          >
            <option value="all">All users</option>
            {people.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <div className="flex items-center gap-2 text-ink-500 bg-ink-500/5 dark:bg-white/5 border border-ink-500/10 dark:border-white/10 rounded-full px-3 py-1.5 w-full sm:w-64 sm:ml-auto">
            <Search size={14} className="shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the log…"
              aria-label="Search the log"
              className="w-full bg-transparent text-fluid-xs text-ink-900 dark:text-white placeholder:text-ink-500 !border-0 !shadow-none !outline-none !h-auto !min-h-0"
            />
          </div>
        </div>

        <div className="bg-surface-card dark:bg-surface-darkcard border border-ink-500/10 dark:border-white/10 shadow-soft rounded-xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[210px_minmax(0,1fr)_120px] gap-3 px-4 py-2.5 border-b border-ink-500/10 dark:border-white/10 text-fluid-xs font-semibold text-ink-500 uppercase tracking-wide">
            <span>Date &amp; time</span>
            <span>Activity</span>
            <span>Where</span>
          </div>
          <ul className="divide-y divide-ink-500/8 dark:divide-white/8">
            {rows.map((log) => {
              const meta = scopeMeta[log.scope] || scopeMeta.other;
              return (
                <li key={log.id} className="grid grid-cols-1 md:grid-cols-[210px_minmax(0,1fr)_120px] gap-1 md:gap-3 md:items-center px-4 py-3">
                  <span className="text-fluid-xs text-ink-500">{stamp(log.createdAt)}</span>
                  <p className="text-fluid-sm text-ink-700 dark:text-ink-300 min-w-0">
                    <span className="font-medium text-ink-900 dark:text-white">{log.actor}</span> {log.action}{' '}
                    <span className="font-medium text-ink-900 dark:text-white">{log.target}</span>
                  </p>
                  <div><Badge tone={meta.tone}>{meta.label}</Badge></div>
                </li>
              );
            })}
            {rows.length === 0 && (
              <li className="px-4 py-10 text-center text-fluid-sm text-ink-500">
                {allActivityLog.length === 0 ? 'No activity recorded yet.' : 'Nothing matches those filters.'}
              </li>
            )}
          </ul>
        </div>
        {canLoadMoreActivity && (
          <div className="flex justify-center">
            <button onClick={loadMoreActivity} className="rounded-full bg-ink-500/8 dark:bg-white/8 px-4 py-1.5 text-fluid-xs font-medium text-ink-700 dark:text-ink-300 hover:bg-brand-500/15 transition-colors">
              Load older activity
            </button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
