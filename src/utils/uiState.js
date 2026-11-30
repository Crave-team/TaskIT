import { onSessionChange } from '../api/clientSession.js';

/**
 * "Refresh keeps where I was": the state of forms, dialogs and views is mirrored into this tab's sessionStorage as it
 * changes, and handed back to the components that ask for it right after a page load.
 *
 * Two rules keep this from ever showing stale text:
 *  - A saved value is only used for the page load that follows the refresh, and only until the person first touches
 *    the page (or a short while passes). Opening a form later in the same visit always starts from its normal defaults.
 *  - Everything is wiped whenever this tab signs in, signs out or switches account, so nothing carries over between
 *    people. It also disappears with the tab, like the session itself.
 *
 * Never save secrets here: passwords, emailed codes and invite codes use plain `useState`.
 */
const PREFIX = 'taskit.ui.';
const RESTORE_WINDOW_MS = 20000;

const store = () => {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null; // storage blocked by the browser
  }
};

function readAll() {
  const found = new Map();
  const s = store();
  if (!s) return found;
  try {
    for (let i = 0; i < s.length; i += 1) {
      const k = s.key(i);
      if (k?.startsWith(PREFIX)) found.set(k.slice(PREFIX.length), s.getItem(k));
    }
  } catch {
    // unreadable storage: nothing to restore
  }
  return found;
}

// What was saved when this page loaded. Frozen here, so the first writes of the new page cannot overwrite it.
let snapshot = readAll();

function expire() {
  snapshot = new Map();
}

if (typeof window !== 'undefined' && snapshot.size > 0) {
  for (const type of ['pointerdown', 'keydown', 'touchstart']) window.addEventListener(type, expire, { capture: true, once: true });
  setTimeout(expire, RESTORE_WINDOW_MS);
}

/** `{ found: true, value }` if `key` was saved before the refresh and may still be restored. */
export function readRestored(key) {
  if (!snapshot.has(key)) return { found: false };
  try {
    return { found: true, value: JSON.parse(snapshot.get(key)) };
  } catch {
    return { found: false };
  }
}

/** Mirrors `value` into sessionStorage (`undefined` removes it). Failures are ignored: this is a convenience. */
export function saveState(key, value) {
  const s = store();
  if (!s) return;
  try {
    if (value === undefined) s.removeItem(PREFIX + key);
    else s.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // storage full or blocked
  }
}

/** Forgets everything saved by this tab, now and for the next refresh. */
export function clearSavedState() {
  const s = store();
  expire();
  if (!s) return;
  try {
    for (const key of readAll().keys()) s.removeItem(PREFIX + key);
  } catch {
    // nothing more to do
  }
}

onSessionChange(clearSavedState);

/** Test hook: pretend the page just loaded with whatever is in storage now. */
export function reloadSnapshotForTests() {
  snapshot = readAll();
}
