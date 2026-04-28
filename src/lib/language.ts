export type Language = 'postgres' | 'mysql';

const KEY = 'sql-practice/language';

export function loadLanguage(): Language {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'mysql' || v === 'postgres') return v;
  } catch {
    /* ignore */
  }
  return 'postgres';
}

export function saveLanguage(lang: Language) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* ignore */
  }
}

export const LANGUAGE_LABELS: Record<Language, string> = {
  postgres: 'PostgreSQL',
  mysql: 'MySQL',
};

/** Monaco editor language identifier. Monaco ships both `sql` and `mysql`. */
export const MONACO_LANG: Record<Language, string> = {
  postgres: 'sql',
  mysql: 'mysql',
};
