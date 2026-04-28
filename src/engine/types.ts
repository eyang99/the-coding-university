export interface ResultSet {
  columns: string[];
  rows: unknown[][];
}

export interface RunRequest {
  id: number;
  setupSql: string;
  userSql: string;
  expectedSql: string;
  /**
   * If set, the runner is in DML mode: userSql/expectedSql are mutating
   * statements, and this query is executed afterwards to capture the
   * resulting state for comparison.
   */
  verifySql?: string;
}

export interface PreviewRequest {
  kind: 'preview';
  id: number;
  setupSql: string;
  tables: string[];
  limit: number;
}

export interface PreviewResponse {
  id: number;
  kind: 'preview';
  tables: Record<string, ResultSet | { error: string }>;
}

/** Run only the user's query, no canonical comparison. Used by the Preview button. */
export interface QueryRequest {
  kind: 'query';
  id: number;
  setupSql: string;
  userSql: string;
}

export type QueryResponse =
  | { id: number; kind: 'query'; ok: true; user: ResultSet }
  | { id: number; kind: 'query'; ok: false; message: string };

export type RunResponse =
  | {
      id: number;
      kind: 'ok';
      user: ResultSet;
      expected: ResultSet;
    }
  | {
      id: number;
      kind: 'user-error';
      message: string;
      expected: ResultSet;
    }
  | {
      id: number;
      kind: 'fatal';
      message: string;
    };

export type CompareOutcome =
  | { ok: true }
  | { ok: false; reason: string; diffRows?: number[] };

export interface CompareOpts {
  orderMatters: boolean;
}
