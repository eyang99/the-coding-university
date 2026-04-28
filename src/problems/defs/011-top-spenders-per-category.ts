import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE transactions (
  id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  category TEXT NOT NULL,
  amount NUMERIC NOT NULL
);
INSERT INTO transactions VALUES
  (1, 1, 'Travel', 1200), (2, 1, 'Travel', 800),
  (3, 2, 'Travel', 2500),
  (4, 3, 'Travel', 600),
  (5, 4, 'Travel', 400),  (6, 4, 'Travel', 50),
  (7, 1, 'Dining', 200),
  (8, 2, 'Dining', 350),  (9, 2, 'Dining', 200),
  (10, 5, 'Dining', 800),
  (11, 6, 'Dining', 100),
  (12, 1, 'Grocery', 500),
  (13, 2, 'Grocery', 300),
  (14, 7, 'Grocery', 1000),
  (15, 8, 'Grocery', 250);
`;

const problem: Problem = {
  id: '011-top-spenders-per-category',
  slug: 'top-spenders-per-category',
  title: 'Top 3 Spenders per Category',
  difficulty: 'medium',
  topics: ['window-functions', 'aggregation'],
  company: ['Amex', 'Capital One'],
  description: `
For each spending \`category\`, find the **top 3 customers** by total spend in that category.

Output columns: \`category\`, \`customer_id\`, \`total_spend\`, \`rnk\` (1, 2, or 3). Order does not matter.

If two customers tie on total spend, both should rank the same and there may be more than 3 rows in that category — use \`RANK()\` (not \`ROW_NUMBER()\`).
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'transactions',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'customer_id', type: 'INT', example: '1' },
        { name: 'category', type: 'TEXT', example: 'Travel' },
        { name: 'amount', type: 'NUMERIC', example: '1200.00' },
      ],
    },
  ],
  expectedSql: `
WITH spend AS (
  SELECT category, customer_id, SUM(amount) AS total_spend
  FROM transactions
  GROUP BY category, customer_id
),
ranked AS (
  SELECT category, customer_id, total_spend,
         RANK() OVER (PARTITION BY category ORDER BY total_spend DESC) AS rnk
  FROM spend
)
SELECT category, customer_id, total_spend, rnk
FROM ranked
WHERE rnk <= 3;
  `.trim(),
  orderMatters: false,
  hints: [
    'First aggregate to get one row per (category, customer) with their total spend, then rank within each category.',
    "Use `RANK() OVER (PARTITION BY category ORDER BY total_spend DESC)`. Filter `WHERE rnk <= 3` in an outer query — Postgres won't let you filter on a window function in the same `SELECT` where it's defined.",
  ],
  solutionExplanation: `
Aggregate first, then rank, then filter:

\`\`\`sql
WITH spend AS (
  SELECT category, customer_id, SUM(amount) AS total_spend
  FROM transactions
  GROUP BY category, customer_id
),
ranked AS (
  SELECT category, customer_id, total_spend,
         RANK() OVER (PARTITION BY category ORDER BY total_spend DESC) AS rnk
  FROM spend
)
SELECT * FROM ranked WHERE rnk <= 3;
\`\`\`

\`RANK\` vs \`DENSE_RANK\` vs \`ROW_NUMBER\`: ties get same rank with \`RANK\`, but the next rank skips. \`DENSE_RANK\` doesn't skip. \`ROW_NUMBER\` arbitrarily breaks ties.
  `.trim(),
};

export default problem;
