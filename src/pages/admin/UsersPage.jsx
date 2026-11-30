import { useMemo, useState } from 'react';
import { usePersistedState } from '../../hooks/usePersistedState';
import { Trash2, ArrowUpCircle, ArrowDownCircle, Ban, CheckCircle, Search, Check } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';

const joined = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—');

/** The part of an email before the @ — what people usually mean by a "username". */
const usernameOf = (account) => account.email.split('@')[0];

/**
 * Admin-only "Users" page (formerly the Admin Panel): every account on the
 * site with a search box (email, user ID or username) and the ban, delete and
 * promote/demote controls. System Settings and the Activity Log are their own
 * menu items now.
 */
export default function UsersPage() {
  const { currentUser, accounts, setAccountRole, removeAccount, setAccountStatus } = useAuth();
  const [query, setQuery] = usePersistedState('adminUsers.query', '');
  const [confirmId, setConfirmId] = useState(null);

  /** The auth service deletes the account AND everything that depended on it (teams, tasks, reminders...). */
  const deleteAccount = (account) => {
    removeAccount(account.id);
    setConfirmId(null);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return accounts;
    return accounts.filter((a) =>
      [a.email, a.id, a.name, usernameOf(a)].some((field) => field.toLowerCase().includes(q))
    );
  }, [accounts, query]);

  const adminCount = accounts.filter((a) => a.accountRole === 'admin').length;
  const bannedCount = accounts.filter((a) => a.status === 'suspended').length;

  return (
    <AppLayout title="Users" subtitle={`${accounts.length} account${accounts.length === 1 ? '' : 's'} · ${adminCount} admin${adminCount === 1 ? '' : 's'} · ${bannedCount} banned`}>
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-ink-500 bg-ink-500/5 dark:bg-white/5 border border-ink-500/10 dark:border-white/10 rounded-full px-4 py-2 w-full max-w-md">
          <Search size={15} className="shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by email, user ID or username…"
            aria-label="Search users"
            className="w-full bg-transparent text-fluid-sm text-ink-900 dark:text-white placeholder:text-ink-500 !border-0 !shadow-none !outline-none !h-auto !min-h-0"
          />
        </div>

        <div className="bg-surface-card dark:bg-surface-darkcard border border-ink-500/10 dark:border-white/10 shadow-soft rounded-xl overflow-hidden">
          <div className="hidden lg:grid grid-cols-[1.1fr_1.3fr_1fr_80px_90px_100px_170px] gap-3 px-4 py-2.5 border-b border-ink-500/10 dark:border-white/10 text-fluid-xs font-semibold text-ink-500 uppercase tracking-wide">
            <span>Username</span>
            <span>Email</span>
            <span>User ID</span>
            <span>Role</span>
            <span>Status</span>
            <span>Joined</span>
            <span>Actions</span>
          </div>
          <ul className="divide-y divide-ink-500/8 dark:divide-white/8">
            {filtered.map((account) => {
              const isSelf = account.id === currentUser.id;
              const isLastAdmin = account.accountRole === 'admin' && adminCount <= 1;
              const suspended = account.status === 'suspended';
              return (
                <li key={account.id} className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.3fr_1fr_80px_90px_100px_170px] gap-1.5 lg:gap-3 lg:items-center px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-fluid-sm font-medium text-ink-900 dark:text-white truncate">
                      {account.name} {isSelf && <span className="text-ink-500 font-normal">(you)</span>}
                    </p>
                    <p className="text-fluid-xs text-ink-500 truncate">@{usernameOf(account)}</p>
                  </div>
                  <p className="text-fluid-xs text-ink-500 truncate">{account.email}</p>
                  <p className="text-fluid-xs text-ink-500 truncate font-mono">{account.id}</p>
                  <div>
                    <Badge tone={account.accountRole === 'admin' ? 'brand' : 'neutral'}>{account.accountRole === 'admin' ? 'Admin' : 'Member'}</Badge>
                  </div>
                  <div>
                    <Badge tone={suspended ? 'coral' : 'sage'}>{suspended ? 'Banned' : 'Active'}</Badge>
                  </div>
                  <p className="text-fluid-xs text-ink-500">{joined(account.createdAt)}</p>
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={isSelf || isLastAdmin}
                      onClick={() => setAccountRole(account.id, account.accountRole === 'admin' ? 'user' : 'admin')}
                      title={isSelf ? "You can't change your own role" : isLastAdmin ? 'At least one admin is required' : account.accountRole === 'admin' ? 'Demote to member' : 'Promote to admin'}
                      aria-label={account.accountRole === 'admin' ? `Demote ${account.name}` : `Promote ${account.name}`}
                      className="p-1.5 rounded-md text-ink-500 hover:bg-ink-500/10 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      {account.accountRole === 'admin' ? <ArrowDownCircle size={16} /> : <ArrowUpCircle size={16} />}
                    </button>
                    <button
                      disabled={isSelf}
                      onClick={() => setAccountStatus(account.id, suspended ? 'active' : 'suspended')}
                      title={isSelf ? "You can't ban your own account" : suspended ? 'Unban account' : 'Ban account'}
                      aria-label={suspended ? `Unban ${account.name}` : `Ban ${account.name}`}
                      className={`p-1.5 rounded-md hover:bg-ink-500/10 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors ${suspended ? 'text-sage-600' : 'text-amber-600'}`}
                    >
                      {suspended ? <CheckCircle size={16} /> : <Ban size={16} />}
                    </button>
                    {confirmId === account.id ? (
                      <>
                        <button
                          onClick={() => deleteAccount(account)}
                          aria-label={`Confirm deleting ${account.name}`}
                          className="inline-flex items-center gap-1 rounded-full bg-coral-500 text-white text-fluid-xs font-semibold px-2.5 py-1 hover:bg-coral-600 transition-colors"
                        >
                          <Check size={12} /> Delete
                        </button>
                        <button
                          onClick={() => setConfirmId(null)}
                          className="rounded-full text-fluid-xs font-medium px-2 py-1 text-ink-700 dark:text-ink-300 hover:bg-ink-500/10 dark:hover:bg-white/10 transition-colors"
                        >
                          Keep
                        </button>
                      </>
                    ) : (
                      <button
                        disabled={isSelf}
                        onClick={() => setConfirmId(account.id)}
                        title={isSelf ? "You can't remove your own account" : 'Delete account'}
                        aria-label={`Delete ${account.name}`}
                        className="p-1.5 rounded-md text-coral-600 hover:bg-coral-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-4 py-8 text-center text-fluid-sm text-ink-500">No users match your search.</li>
            )}
          </ul>
        </div>
      </div>
    </AppLayout>
  );
}
