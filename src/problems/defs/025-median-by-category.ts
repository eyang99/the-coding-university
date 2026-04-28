import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE txns (
  id INT PRIMARY KEY,
  category TEXT NOT NULL,
  amount NUMERIC NOT NULL
);
INSERT INTO txns VALUES
  (1,  'Travel', 100),
  (2,  'Travel', 200),
  (3,  'Travel', 300),
  (4,  'Travel', 4000),
  (5,  'Travel', 5000),
  (6,  'Dining',  20),
  (7,  'Dining',  50),
  (8,  'Dining', 100),
  (9,  'Dining', 1000),
  (10, 'Grocery', 30),
  (11, 'Grocery', 60),
  (12, 'Grocery', 90);
`;

const problem: Problem = {
  id: '025-median-by-category',
  slug: 'median-by-category',
  title: 'Median Transaction Amount by Category',
  difficulty: 'hard',
  topics: ['aggregation'],
  company: ['Capital One', 'Stripe'],
  description: `
Return the **median** transaction \`amount\` per \`category\`. Use Postgres's continuous-distribution percentile.

Output columns: \`category\`, \`median_amount\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'txns',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'category', type: 'TEXT', example: 'Travel' },
        { name: 'amount', type: 'NUMERIC', example: '100.00' },
      ],
    },
  ],
  expectedSql: `
SELECT category,
       PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY amount) AS median_amount
FROM txns
GROUP BY category;
  `.trim(),
  orderMatters: false,
  hints: [
    'Postgres has no `MEDIAN()` function. Use `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY amount)`.',
    '`PERCENTILE_CONT` interpolates between values when there\'s no exact midpoint; `PERCENTILE_DISC` returns the closest actual value.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT category,
       PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY amount) AS median_amount
FROM txns
GROUP BY category;
\`\`\`

The \`WITHIN GROUP (ORDER BY ...)\` clause is the syntax for ordered-set aggregates in Postgres — \`PERCENTILE_CONT\` and \`PERCENTILE_DISC\` are the canonical ones.

A common alternative people reach for is \`AVG(...) FILTER (WHERE ROW_NUMBER() OVER ...)\` with manual midpoint logic — far messier, and typically wrong for even-sized sets.
  `.trim(),
};

export default problem;
