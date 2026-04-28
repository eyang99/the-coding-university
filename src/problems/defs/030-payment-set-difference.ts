import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE payments_a (
  txn_id TEXT NOT NULL,
  amount NUMERIC NOT NULL
);
CREATE TABLE payments_b (
  txn_id TEXT NOT NULL,
  amount NUMERIC NOT NULL
);
INSERT INTO payments_a VALUES
  ('T1', 100.00),
  ('T2',  50.00),
  ('T3', 200.00),
  ('T4',  75.00),
  ('T5',  25.00),
  ('T6',  10.00);
INSERT INTO payments_b VALUES
  ('T1', 100.00),
  ('T2',  55.00),     -- amount mismatch — counts as different
  ('T3', 200.00),
  ('T7',  90.00),
  ('T8',  10.00);
`;

const problem: Problem = {
  id: '030-payment-set-difference',
  slug: 'payment-set-difference',
  title: 'Reconcile Payments: Only in A',
  difficulty: 'hard',
  topics: ['set-ops'],
  company: ['Stripe', 'PayPal'],
  description: `
Two pipelines (\`payments_a\` and \`payments_b\`) should produce identical \`(txn_id, amount)\` pairs. Find every row that appears in **A but not in B** — including rows where the txn_id matches but the amount differs.

Output columns: \`txn_id\`, \`amount\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    { name: 'payments_a', columns: [
      { name: 'txn_id', type: 'TEXT', example: 'T1' },
      { name: 'amount', type: 'NUMERIC', example: '100.00' },
    ]},
    { name: 'payments_b', columns: [
      { name: 'txn_id', type: 'TEXT', example: 'T1' },
      { name: 'amount', type: 'NUMERIC', example: '100.00' },
    ]},
  ],
  expectedSql: `
SELECT txn_id, amount FROM payments_a
EXCEPT
SELECT txn_id, amount FROM payments_b;
  `.trim(),
  orderMatters: false,
  hints: [
    '`EXCEPT` returns rows from the first query that don\'t appear in the second. It compares full rows by value, so an amount mismatch counts as a difference.',
    'Postgres also has `INTERSECT` (rows in both) and `UNION` (rows in either). All three deduplicate; their `ALL` variants don\'t.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT txn_id, amount FROM payments_a
EXCEPT
SELECT txn_id, amount FROM payments_b;
\`\`\`

Set-difference reconciliation is a daily-driver pattern in any ledger / payments / data-pipeline role. The key insight: \`EXCEPT\` matches on full row tuples, so \`('T2', 50.00)\` in A and \`('T2', 55.00)\` in B are treated as different rows.

To find rows in B but not in A, swap the two queries. To find both directions, you can \`UNION\` two \`EXCEPT\` queries.
  `.trim(),
};

export default problem;
