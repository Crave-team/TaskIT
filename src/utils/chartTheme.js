/**
 * Theme-aware inline style objects for Recharts tooltips/labels. Recharts
 * reads these via plain inline styles (contentStyle/labelStyle), which
 * can't follow Tailwind's `dark:` variants, so components must pick the
 * right object themselves based on the current theme from ThemeContext.
 */

export function chartTooltipStyle(theme) {
  const dark = theme === 'dark';
  return {
    background: dark ? '#15181D' : '#FFFFFF',
    border: dark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(26,29,36,0.12)',
    borderRadius: 10,
    fontSize: 13,
    color: dark ? '#F3F4F6' : '#1A1D24',
    boxShadow: dark ? 'none' : '0 4px 16px rgba(26,29,36,0.08)',
  };
}

export function chartTooltipLabelStyle(theme) {
  return { color: theme === 'dark' ? '#A0A6B1' : '#6B7280' };
}

export function chartTooltipItemStyle(theme) {
  return { color: theme === 'dark' ? '#F3F4F6' : '#1A1D24' };
}

export function chartCursorFill(theme) {
  return theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(26,29,36,0.06)';
}
