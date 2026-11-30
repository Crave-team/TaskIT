import { useState } from 'react';
import { ShieldCheck, Clock, Lock } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Switch from '../../components/common/Switch';
import { useAuth } from '../../context/AuthContext';

function ToggleRow({ icon: Icon, title, description, checked, onChange, disabled = false }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5 border-b border-ink-500/8 dark:border-white/8 last:border-b-0">
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-ink-500/8 dark:bg-white/8 flex items-center justify-center shrink-0 mt-0.5">
          <Icon size={15} className="text-ink-700 dark:text-ink-300" />
        </div>
        <div className="min-w-0">
          <p className="text-fluid-sm font-medium text-ink-900 dark:text-white">{title}</p>
          <p className="text-fluid-xs text-ink-500 mt-0.5">{description}</p>
        </div>
      </div>
      <div className="shrink-0 mt-1">
        <Switch checked={checked} onChange={onChange} label={title} disabled={disabled} />
      </div>
    </div>
  );
}

function SystemSettingsTab() {
  // Kept in AuthContext so the choices survive leaving the page, and so the ones that really
  // do something (session timeout, deadline alerts) are acted on across the whole app.
  const { systemSettings, updateSystemSettings } = useAuth();

  // A change shows at once and is locked until the server has answered. Without this a switch only moved after the round
  // trip (over a second on a remote database), so it looked broken, and a second click in that gap sent the wrong value.
  // If the server refuses the change, the value drops back to what the server has.
  const [pending, setPending] = useState({});
  const change = async (key, value) => {
    setPending((p) => ({ ...p, [key]: value }));
    try {
      await updateSystemSettings({ [key]: value });
    } finally {
      setPending((p) => {
        const { [key]: _done, ...rest } = p;
        return rest;
      });
    }
  };
  const { require2fa, notifyDeadlines, sessionTimeout } = { ...systemSettings, ...pending };
  const setRequire2fa = (v) => change('require2fa', v);
  const setNotifyDeadlines = (v) => change('notifyDeadlines', v);
  const setSessionTimeout = (v) => change('sessionTimeout', v);

  const selectClass =
    'text-fluid-sm bg-white dark:bg-surface-dark border border-ink-500/15 dark:border-white/10 rounded-lg px-2.5 py-1.5 text-ink-900 dark:text-white focus:outline-none';

  return (
    <div className="space-y-5">
      <div className="bg-surface-card dark:bg-surface-darkcard border border-ink-500/10 dark:border-white/10 shadow-soft rounded-xl p-5">
        <h3 className="font-display font-semibold text-fluid-base text-ink-900 dark:text-white mb-1">Security</h3>
        <p className="text-fluid-xs text-ink-500 mb-2">Encryption at rest and in transit is enabled by default for every workspace.</p>
        <div>
          <ToggleRow
            icon={Lock}
            title="Require 2FA for admins"
            description="On: admins must enter a 6-digit code emailed to them after their password. Off: admins sign in with just their password, unless they turned on their own code in Settings."
            checked={require2fa}
            onChange={setRequire2fa}
            disabled={'require2fa' in pending}
          />
          <div className="flex items-center justify-between gap-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-ink-500/8 dark:bg-white/8 flex items-center justify-center shrink-0">
                <Clock size={15} className="text-ink-700 dark:text-ink-300" />
              </div>
              <div>
                <p className="text-fluid-sm font-medium text-ink-900 dark:text-white">Session timeout</p>
                <p className="text-fluid-xs text-ink-500 mt-0.5">Sign people out automatically after this long without activity.</p>
              </div>
            </div>
            <select value={sessionTimeout} onChange={(e) => setSessionTimeout(e.target.value)} className={selectClass}>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="480">8 hours</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-surface-card dark:bg-surface-darkcard border border-ink-500/10 dark:border-white/10 shadow-soft rounded-xl p-5">
        <h3 className="font-display font-semibold text-fluid-base text-ink-900 dark:text-white mb-1">Notifications</h3>
        <ToggleRow
          icon={ShieldCheck}
          title="Deadline & overdue alerts"
          description="Show the due-tomorrow and overdue pop-ups. Turn off to silence them for everyone."
          checked={notifyDeadlines}
          onChange={setNotifyDeadlines}
          disabled={'notifyDeadlines' in pending}
        />
      </div>
    </div>
  );
}


/**
 * Admin-only System Settings (security and workspace-wide notifications).
 * It used to be a tab inside the Admin Panel; it is now its own menu item.
 */
export default function SystemSettingsPage() {
  return (
    <AppLayout title="System Settings" subtitle="Security and workspace-wide notifications">
      <SystemSettingsTab />
    </AppLayout>
  );
}
