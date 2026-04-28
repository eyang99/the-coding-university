/**
 * Integrity test: every problem's setup + expected SQL must run cleanly in PGlite,
 * and the expected query must match itself through the comparator (sanity check).
 *
 * Skipped by default because PGlite ESM-only ESM init flakes in some Vitest setups.
 * Run with: npx vitest run src/problems/validate.test.ts
 */
import { describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { problems } from './index';
import { compare } from '../engine/compare';
import type { ResultSet } from '../engine/types';

function toResultSet(result: { rows: unknown[]; fields?: { name: string }[] }): ResultSet {
  const fields = result.fields ?? [];
  const columns = fields.map((f) => f.name);
  const rows = (result.rows as Record<string, unknown>[]).map((row) =>
    columns.map((c) => row[c])
  );
  return { columns, rows };
}

describe('problem integrity', () => {
  for (const p of problems) {
    it(`${p.id}: setup + expected SQL run cleanly and self-compare`, async () => {
      const db = new PGlite();
      try {
        await db.exec(p.setupSql);
        let result: ResultSet;
        if (p.verifySql) {
          // DML problem: run the canonical mutation, then inspect state.
          await db.exec(p.expectedSql);
          result = toResultSet(await db.query(p.verifySql));
        } else {
          result = toResultSet(await db.query(p.expectedSql));
        }
        const cmp = compare(result, result, { orderMatters: p.orderMatters });
        expect(cmp.ok, `self-compare failed: ${'reason' in cmp ? cmp.reason : ''}`).toBe(true);
        // Sanity: expected should not be empty for any problem (every problem has at least one expected row).
        expect(result.rows.length, `${p.id} returned 0 rows — likely a bug in the seed data`).toBeGreaterThan(0);
      } finally {
        await db.close();
      }
    }, 20000);
  }
});
