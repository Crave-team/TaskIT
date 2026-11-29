import { useState } from 'react';
import { usePersistedState } from '../hooks/usePersistedState';
import { Sun, Moon, Bell, Lock, User, ShieldCheck } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Switch from '../components/common/Switch';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import EditProfileModal from '../components/settings/EditProfileModal';
import ChangePasswordModal from '../components/settings/ChangePasswordModal';
import Avatar from '../components/common/Avatar';
import { useTheme } from '../context/ThemeContext';
import { useEmailCodeConfig } from '../hooks/useEmailCodeConfig';
import { useProfile } from '../context/ProfileContext';
import { useAuth, DEFAULT_PREFS } from '../context/AuthContext';
import { useApi } from '../context/ApiContext';

/**
 * Settings page: profile summary (with a working edit modal), appearance
 * (light/dark mode), notification preferences, and security — all controls
 * here are wired to real state, not decorative.
 */
export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { profile } = useProfile();

  const [editProfileOpen, setEditProfileOpen] = usePersistedState('settings.editProfileOpen', false);
  const [changePasswordOpen, setChangePasswordOpen] = usePersistedState('settings.changePasswordOpen', false);
  const { currentUser, updateAccount, systemSettings } = useAuth();
  const isAdmin = currentUser?.accountRole === 'admin';

  // Saved on the account itself, so these survive leaving the page and logging out.
  // Two-step sign-in = a 6-digit code emailed after the password. The server may require it for everyone (then it is
  // locked on), or leave it to each person; it can only be turned ON where TaskIT can actually send email.
  const emailCodes = useEmailCodeConfig();
  // Admins follow System Settings → "Require 2FA for admins"; members follow the server-wide rule.
  const codesRequired = isAdmin ? Boolean(systemSettings?.require2fa) : emailCodes.required;
  const twoFactorEnabled = codesRequired || Boolean(currentUser?.twoFactor);
  const twoFactorLocked = codesRequired || (!emailCodes.available && !twoFactorEnabled);
  const twoFactorHint = codesRequired
    ? `A 6-digit code is emailed to you every time you sign in. Required ${isAdmin ? 'for admins in System Settings' : 'on this server'}.`
    : emailCodes.available
      ? 'Require a 6-digit code emailed to you when signing in'
      : 'Not available here: TaskIT needs its server and a mail account to email codes.';
  const setTwoFactorEnabled = (on) => updateAccount(currentUser.id, { twoFactor: on });
  const { notify } = useApi();
  const saved = { ...DEFAULT_PREFS, ...(currentUser?.prefs || {}) };
  // A switch moves at once and is locked until the server has answered: otherwise it only moved after the round trip
  // (it looked broken on a slow connection) and a second click in that gap sent the wrong value. If the save is
  // refused, the switch drops back to what the server has and the reason is shown.
  const [pendingPrefs, setPendingPrefs] = useState({});
  const notifications = { ...saved, ...pendingPrefs };
  const toggleNotification = async (key) => {
    if (key in pendingPrefs) return;
    const value = !notifications[key];
    setPendingPrefs((p) => ({ ...p, [key]: value }));
    try {
      const result = await updateAccount(currentUser.id, { prefs: { ...saved, [key]: value } });
      if (!result.success) notify(result.error);
    } finally {
      setPendingPrefs((p) => {
        const { [key]: _done, ...rest } = p;
        return rest;
      });
    }
  };

  const notificationItems = [
    {
      key: 'dueReminders',
      label: 'Due-date reminders',
      desc: isAdmin ? 'Pop-ups for your calendar reminders, the day before and on the day they are due' : 'Pop-ups for tasks and reminders due today or tomorrow, and for tasks that are overdue',
    },
    { key: 'dailyDigest', label: 'Daily digest', desc: 'Once a day, a summary in your notification bell of what is overdue and due soon' },
    ...(isAdmin ? [] : [{ key: 'mentions', label: 'Mentions & comments', desc: 'Show a notification when someone mentions me on a task' }]),
  ];

  return (
    <AppLayout title="Settings" subtitle="Manage your profile and preferences">
      <div className="max-w-2xl space-y-5">
        {/* Profile */}
        <section className="bg-surface-card dark:bg-surface-darkcard border border-ink-500/10 dark:border-white/10 shadow-soft rounded-xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <User size={17} className="text-brand-600" />
            <h2 className="font-display font-semibold text-fluid-lg text-ink-900 dark:text-white">Profile</h2>
          </div>
          <div className="flex items-center gap-4">
            <Avatar profile={profile} size={56} />
            <div className="min-w-0">
              <p className="font-medium text-fluid-base text-ink-900 dark:text-white">{profile.name}</p>
              <p className="text-fluid-sm text-ink-500 truncate">{profile.email}</p>
              <p className="text-fluid-xs text-ink-500 mt-0.5">{profile.role}</p>
            </div>
          </div>
          <div className="flex gap-2 mt-5">
            <Button variant="secondary" size="sm" onClick={() => setEditProfileOpen(true)}>
              Edit profile
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setChangePasswordOpen(true)}>
              Change password
            </Button>
          </div>
        </section>

        {/* Appearance */}
        <section className="bg-surface-card dark:bg-surface-darkcard border border-ink-500/10 dark:border-white/10 shadow-soft rounded-xl p-5 sm:p-6">
          <h2 className="font-display font-semibold text-fluid-lg text-ink-900 dark:text-white mb-4">Appearance</h2>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-ink-500/10 flex items-center justify-center shrink-0">
                {theme === 'dark' ? (
                  <Moon size={16} className="text-ink-700 dark:text-ink-300" />
                ) : (
                  <Sun size={16} className="text-ink-700" />
                )}
              </div>
              <div>
                <p className="text-fluid-sm font-medium text-ink-900 dark:text-white">Dark mode</p>
                <p className="text-fluid-xs text-ink-500">Switch between light and dark themes</p>
              </div>
            </div>
            <Switch
              checked={theme === 'dark'}
              onChange={toggleTheme}
              label="Toggle dark mode"
            />
          </div>
        </section>

        {/* Notifications */}
        <section className="bg-surface-card dark:bg-surface-darkcard border border-ink-500/10 dark:border-white/10 shadow-soft rounded-xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Bell size={17} className="text-brand-600" />
            <h2 className="font-display font-semibold text-fluid-lg text-ink-900 dark:text-white">Notifications</h2>
          </div>
          <div className="divide-y divide-ink-500/8 dark:divide-white/8">
            {notificationItems.map((item) => (
              <div key={item.key} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div className="pr-4 min-w-0">
                  <p className="flex items-center gap-2 text-fluid-sm font-medium text-ink-900 dark:text-white">
                    {item.label}
                  </p>
                  <p className="text-fluid-xs text-ink-500">{item.desc}</p>
                </div>
                <Switch
                  checked={notifications[item.key]}
                  onChange={() => toggleNotification(item.key)}
                  label={item.label}
                  disabled={item.key in pendingPrefs}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Security */}
        <section className="bg-surface-card dark:bg-surface-darkcard border border-ink-500/10 dark:border-white/10 shadow-soft rounded-xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-1">
            <Lock size={17} className="text-brand-600" />
            <h2 className="font-display font-semibold text-fluid-lg text-ink-900 dark:text-white">Security</h2>
          </div>
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-3 min-w-0 pr-4">
              <div className="w-9 h-9 rounded-lg bg-ink-500/10 flex items-center justify-center shrink-0">
                <ShieldCheck size={16} className="text-ink-700 dark:text-ink-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-fluid-sm font-medium text-ink-900 dark:text-white">Two-factor authentication</p>
                  <Badge tone={twoFactorEnabled ? 'sage' : 'neutral'}>
                    {twoFactorEnabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
                <p className="text-fluid-xs text-ink-500">{twoFactorHint}</p>
              </div>
            </div>
            <Switch
              checked={twoFactorEnabled}
              onChange={setTwoFactorEnabled}
              disabled={twoFactorLocked}
              label="Toggle two-factor authentication"
            />
          </div>
        </section>
      </div>

      <EditProfileModal open={editProfileOpen} onClose={() => setEditProfileOpen(false)} />
      <ChangePasswordModal open={changePasswordOpen} onClose={() => setChangePasswordOpen(false)} />
    </AppLayout>
  );
}
