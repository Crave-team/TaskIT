/**
 * Local-calendar date helpers. `Date#toISOString()` converts to UTC, which
 * shifts the day for anyone ahead of/behind UTC, so these use the local
 * year/month/day instead.
 */

/** Formats a Date as a local `YYYY-MM-DD` string. */
export function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Parses `YYYY-MM-DD` into a Date at local midnight (no UTC shift). */
export function parseISODate(str) {
  if (!str) return null;
  const [y, m, d] = str.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}
