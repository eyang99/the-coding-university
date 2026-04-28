import { describe, expect, it } from 'vitest';
import { compare } from './compare';
import type { ResultSet } from './types';

const rs = (columns: string[], rows: unknown[][]): ResultSet => ({ columns, rows });

describe('compare', () => {
  it('passes for identical results', () => {
    const a = rs(['id', 'name'], [[1, 'A'], [2, 'B']]);
    const b = rs(['id', 'name'], [[1, 'A'], [2, 'B']]);
    expect(compare(a, b, { orderMatters: true })).toEqual({ ok: true });
  });

  it('passes when only column names differ (ignored)', () => {
    const a = rs(['user_id', 'user_name'], [[1, 'A']]);
    const b = rs(['id', 'name'], [[1, 'A']]);
    expect(compare(a, b, { orderMatters: true }).ok).toBe(true);
  });

  it('fails on column count mismatch', () => {
    const a = rs(['id'], [[1]]);
    const b = rs(['id', 'name'], [[1, 'A']]);
    const result = compare(a, b, { orderMatters: true });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toMatch(/Column count/);
  });

  it('fails on row count mismatch', () => {
    const a = rs(['id'], [[1]]);
    const b = rs(['id'], [[1], [2]]);
    const result = compare(a, b, { orderMatters: true });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toMatch(/Row count/);
  });

  it('passes when row order permuted and orderMatters=false', () => {
    const a = rs(['id'], [[2], [1], [3]]);
    const b = rs(['id'], [[1], [2], [3]]);
    expect(compare(a, b, { orderMatters: false }).ok).toBe(true);
  });

  it('fails when row order permuted and orderMatters=true', () => {
    const a = rs(['id'], [[2], [1], [3]]);
    const b = rs(['id'], [[1], [2], [3]]);
    expect(compare(a, b, { orderMatters: true }).ok).toBe(false);
  });

  it('treats NULL distinct from empty string', () => {
    const a = rs(['x'], [[null]]);
    const b = rs(['x'], [['']]);
    expect(compare(a, b, { orderMatters: true }).ok).toBe(false);
  });

  it('treats undefined as null', () => {
    const a = rs(['x'], [[undefined]]);
    const b = rs(['x'], [[null]]);
    expect(compare(a, b, { orderMatters: true }).ok).toBe(true);
  });

  it('passes 1.0 vs 1 (numeric equality)', () => {
    const a = rs(['x'], [[1.0]]);
    const b = rs(['x'], [[1]]);
    expect(compare(a, b, { orderMatters: true }).ok).toBe(true);
  });

  it('passes near-epsilon float comparison', () => {
    const a = rs(['x'], [[1.0000000001]]);
    const b = rs(['x'], [[1]]);
    expect(compare(a, b, { orderMatters: true }).ok).toBe(true);
  });

  it('fails on real numeric difference', () => {
    const a = rs(['x'], [[1.001]]);
    const b = rs(['x'], [[1]]);
    expect(compare(a, b, { orderMatters: true }).ok).toBe(false);
  });

  it('passes both empty', () => {
    const a = rs(['id'], []);
    const b = rs(['id'], []);
    expect(compare(a, b, { orderMatters: true }).ok).toBe(true);
  });

  it('reports first 5 differing row indices', () => {
    const a = rs(['x'], [[1], [9], [3], [9], [5], [9], [9]]);
    const b = rs(['x'], [[1], [2], [3], [4], [5], [6], [7]]);
    const result = compare(a, b, { orderMatters: true });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.diffRows).toEqual([1, 3, 5, 6]);
      expect(result.reason).toMatch(/4 rows differ/);
    }
  });

  it('handles bigint values from PGlite', () => {
    const a = rs(['x'], [[BigInt(42)]]);
    const b = rs(['x'], [[42]]);
    expect(compare(a, b, { orderMatters: true }).ok).toBe(true);
  });

  it('handles Date values coerced to ISO strings', () => {
    const a = rs(['x'], [[new Date('2026-01-15T00:00:00Z')]]);
    const b = rs(['x'], [['2026-01-15T00:00:00.000Z']]);
    expect(compare(a, b, { orderMatters: true }).ok).toBe(true);
  });
});
