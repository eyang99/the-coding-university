/// <reference lib="webworker" />
import { PGlite } from '@electric-sql/pglite';
import type {
  PreviewRequest,
  PreviewResponse,
  QueryRequest,
  QueryResponse,
  ResultSet,
  RunRequest,
  RunResponse,
} from './types';

declare const self: DedicatedWorkerGlobalScope;

function toResultSet(result: { rows: unknown[]; fields?: { name: string }[] }): ResultSet {
  const fields = result.fields ?? [];
  const columns = fields.map((f) => f.name);
  const rows = (result.rows as Record<string, unknown>[]).map((row) =>
    columns.map((c) => row[c])
  );
  return { columns, rows };
}

async function runSelectOnce(setupSql: string, sql: string): Promise<ResultSet> {
  const db = new PGlite();
  try {
    if (setupSql.trim()) await db.exec(setupSql);
    return toResultSet(await db.query(sql));
  } finally {
    await db.close();
  }
}

async function runDmlThenVerify(
  setupSql: string,
  dmlSql: string,
  verifySql: string
): Promise<ResultSet> {
  const db = new PGlite();
  try {
    if (setupSql.trim()) await db.exec(setupSql);
    await db.exec(dmlSql);
    return toResultSet(await db.query(verifySql));
  } finally {
    await db.close();
  }
}

async function previewAllTables(
  setupSql: string,
  tables: string[],
  limit: number
): Promise<Record<string, ResultSet | { error: string }>> {
  const db = new PGlite();
  const out: Record<string, ResultSet | { error: string }> = {};
  try {
    if (setupSql.trim()) await db.exec(setupSql);
    for (const t of tables) {
      try {
        const r = await db.query(`SELECT * FROM "${t}" LIMIT ${limit}`);
        out[t] = toResultSet(r);
      } catch (err) {
        out[t] = { error: err instanceof Error ? err.message : String(err) };
      }
    }
    return out;
  } finally {
    await db.close();
  }
}

async function handleMessage(data: RunRequest | PreviewRequest | QueryRequest) {
  if ('kind' in data && data.kind === 'preview') {
    const tables = await previewAllTables(data.setupSql, data.tables, data.limit);
    const response: PreviewResponse = { id: data.id, kind: 'preview', tables };
    self.postMessage(response);
    return;
  }

  if ('kind' in data && data.kind === 'query') {
    try {
      const user = await runSelectOnce(data.setupSql, data.userSql);
      const response: QueryResponse = { id: data.id, kind: 'query', ok: true, user };
      self.postMessage(response);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const response: QueryResponse = { id: data.id, kind: 'query', ok: false, message: msg };
      self.postMessage(response);
    }
    return;
  }

  const req = data as RunRequest;
  const { id, setupSql, userSql, expectedSql, verifySql } = req;

  let expected: ResultSet;
  try {
    expected = verifySql
      ? await runDmlThenVerify(setupSql, expectedSql, verifySql)
      : await runSelectOnce(setupSql, expectedSql);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const response: RunResponse = {
      id,
      kind: 'fatal',
      message: `Internal error running canonical solution: ${msg}`,
    };
    self.postMessage(response);
    return;
  }

  try {
    const user = verifySql
      ? await runDmlThenVerify(setupSql, userSql, verifySql)
      : await runSelectOnce(setupSql, userSql);
    const response: RunResponse = { id, kind: 'ok', user, expected };
    self.postMessage(response);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const response: RunResponse = {
      id,
      kind: 'user-error',
      message: msg,
      expected,
    };
    self.postMessage(response);
  }
}

// Serialize all message handling — PGlite's WASM instantiation isn't safe
// against overlapping `new PGlite()` calls from concurrent handlers.
let queue: Promise<void> = Promise.resolve();
self.addEventListener('message', (e: MessageEvent<RunRequest | PreviewRequest | QueryRequest>) => {
  queue = queue.then(() => handleMessage(e.data)).catch((err) => {
    console.error('Worker handler error:', err);
  });
});
