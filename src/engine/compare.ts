import type { CompareOpts, CompareOutcome, ResultSet } from './types';

const NUMERIC_EPSILON = 1e-9;

function normalize(value: unknown): unknown {
  if (value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'boolean') return value;
  return value;
}

function cellsEqual(a: unknown, b: unknown): boolean {
  const na = normalize(a);
  const nb = normalize(b);
  if (na === null || nb === null) return na === nb;
  if (typeof na === 'number' && typeof nb === 'number') {
    if (Number.isNaN(na) && Number.isNaN(nb)) return true;
    return Math.abs(na - nb) <= NUMERIC_EPSILON;
  }
  if (typeof na === 'number' || typeof nb === 'number') {
    const fa = Number(na);
    const fb = Number(nb);
    if (!Number.isNaN(fa) && !Number.isNaN(fb)) {
      return Math.abs(fa - fb) <= NUMERIC_EPSILON;
    }
  }
  if (typeof na === 'bigint' || typeof nb === 'bigint') {
    return String(na) === String(nb);
  }
  return String(na) === String(nb);
}

function rowsEqual(a: unknown[], b: unknown[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (!cellsEqual(a[i], b[i])) return false;
  }
  return true;
}

function rowKey(row: unknown[]): string {
  return JSON.stringify(
    row.map((v) => {
      const n = normalize(v);
      if (typeof n === 'number') return Number(n.toFixed(9));
      return n;
    })
  );
}

export function compare(
  actual: ResultSet,
  expected: ResultSet,
  opts: CompareOpts
): CompareOutcome {
  if (actual.columns.length !== expected.columns.length) {
    return {
      ok: false,
      reason: `Column count mismatch: got ${actual.columns.length}, expected ${expected.columns.length}.`,
    };
  }
  if (actual.rows.length !== expected.rows.length) {
    return {
      ok: false,
      reason: `Row count mismatch: got ${actual.rows.length}, expected ${expected.rows.length}.`,
    };
  }

  let actualRows = actual.rows;
  let expectedRows = expected.rows;

  if (!opts.orderMatters) {
    actualRows = [...actual.rows].sort((a, b) => rowKey(a).localeCompare(rowKey(b)));
    expectedRows = [...expected.rows].sort((a, b) => rowKey(a).localeCompare(rowKey(b)));
  }

  const diffRows: number[] = [];
  for (let i = 0; i < actualRows.length; i++) {
    if (!rowsEqual(actualRows[i], expectedRows[i])) {
      diffRows.push(i);
    }
  }

  if (diffRows.length === 0) return { ok: true };

  const sample = diffRows.slice(0, 5).join(', ');
  return {
    ok: false,
    reason: `${diffRows.length} row${diffRows.length === 1 ? '' : 's'} differ from expected (rows: ${sample}${diffRows.length > 5 ? ', ...' : ''}).`,
    diffRows,
  };
}
