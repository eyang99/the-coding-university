export type Theme = 'light' | 'dark';

const KEY = 'sql-practice/theme';

export function loadTheme(): Theme {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'light' || v === 'dark') return v;
  } catch {
    /* ignore */
  }
  // Default to LIGHT — paper/parchment ledger aesthetic.
  return 'light';
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* ignore */
  }
}
