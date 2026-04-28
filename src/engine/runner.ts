import type {
  PreviewRequest,
  PreviewResponse,
  QueryRequest,
  QueryResponse,
  ResultSet,
  RunRequest,
  RunResponse,
} from './types';

type AnyResponse = RunResponse | PreviewResponse | QueryResponse;

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, (resp: AnyResponse) => void>();

function ensureWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL('./pglite.worker.ts', import.meta.url), {
    type: 'module',
  });
  worker.addEventListener('message', (e: MessageEvent<AnyResponse>) => {
    const resolver = pending.get(e.data.id);
    if (resolver) {
      pending.delete(e.data.id);
      resolver(e.data);
    }
  });
  worker.addEventListener('error', (e) => {
    console.error('PGlite worker error:', e);
  });
  return worker;
}

export function runQuery(args: Omit<RunRequest, 'id'>): Promise<RunResponse> {
  const w = ensureWorker();
  const id = nextId++;
  const request: RunRequest = { id, ...args };
  return new Promise((resolve) => {
    pending.set(id, (r) => resolve(r as RunResponse));
    w.postMessage(request);
  });
}

export function previewTables(
  setupSql: string,
  tables: string[],
  limit = 5
): Promise<Record<string, ResultSet | { error: string }>> {
  const w = ensureWorker();
  const id = nextId++;
  const request: PreviewRequest = { kind: 'preview', id, setupSql, tables, limit };
  return new Promise((resolve) => {
    pending.set(id, (r) => resolve((r as PreviewResponse).tables));
    w.postMessage(request);
  });
}

export function previewQuery(args: Omit<QueryRequest, 'id' | 'kind'>): Promise<QueryResponse> {
  const w = ensureWorker();
  const id = nextId++;
  const request: QueryRequest = { kind: 'query', id, ...args };
  return new Promise((resolve) => {
    pending.set(id, (r) => resolve(r as QueryResponse));
    w.postMessage(request);
  });
}
