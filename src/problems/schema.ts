export type Topic =
  | 'select-filter'
  | 'aggregation'
  | 'joins'
  | 'subqueries'
  | 'window-functions'
  | 'cte'
  | 'datetime'
  | 'set-ops'
  | 'dml';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface ColumnSpec {
  name: string;
  type: string;
  example?: string;
}

export interface TableSpec {
  name: string;
  columns: ColumnSpec[];
}

export interface Problem {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  topics: Topic[];
  company: string[];
  description: string;
  setupSql: string;
  schemaPreview: TableSpec[];
  expectedSql: string;
  orderMatters: boolean;
  hints: string[];
  solutionExplanation: string;
  starterSql?: string;
  /**
   * For DML problems, after running the user's INSERT/UPDATE/DELETE we
   * execute this query to inspect the resulting database state and
   * compare it against the same query run after the canonical solution.
   * If undefined, the user's query is treated as a SELECT and its result
   * is compared directly.
   */
  verifySql?: string;
  /** Optional MySQL-equivalent solution shown in the Solution tab when MySQL mode is active. */
  mysqlSolution?: string;
}

export const TOPIC_LABELS: Record<Topic, string> = {
  'select-filter': 'Filtering',
  aggregation: 'Aggregation',
  joins: 'Joins',
  subqueries: 'Subqueries',
  'window-functions': 'Window Functions',
  cte: 'CTEs',
  datetime: 'Dates & Time',
  'set-ops': 'Set Operations',
  dml: 'DML',
};

export const TOPIC_ORDER: Topic[] = [
  'select-filter',
  'aggregation',
  'joins',
  'subqueries',
  'datetime',
  'window-functions',
  'cte',
  'set-ops',
  'dml',
];

export function primaryTopic(p: { topics: Topic[] }): Topic {
  return p.topics[0] ?? 'select-filter';
}
