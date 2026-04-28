const KEY = 'sql-practice/progress/v1';

interface ProgressData {
  solved: string[];
  attempts: Record<string, string>;
}

function load(): ProgressData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { solved: [], attempts: {} };
    const parsed = JSON.parse(raw) as ProgressData;
    return {
      solved: Array.isArray(parsed.solved) ? parsed.solved : [],
      attempts: parsed.attempts ?? {},
    };
  } catch {
    return { solved: [], attempts: {} };
  }
}

function save(data: ProgressData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* quota or disabled — ignore */
  }
}

export function getSolved(): Set<string> {
  return new Set(load().solved);
}

export function isSolved(id: string): boolean {
  return load().solved.includes(id);
}

export function markSolved(id: string) {
  const data = load();
  if (!data.solved.includes(id)) {
    data.solved.push(id);
    save(data);
  }
}

export function getAttempt(id: string): string | undefined {
  return load().attempts[id];
}

export function saveAttempt(id: string, sql: string) {
  const data = load();
  data.attempts[id] = sql;
  save(data);
}
