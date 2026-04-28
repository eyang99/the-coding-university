import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE payments (
  id INT PRIMARY KEY,
  paid_at DATE NOT NULL,
  amount NUMERIC NOT NULL
);
INSERT INTO payments VALUES
  (1,  '2026-01-05',  500),
  (2,  '2026-01-20',  300),
  (3,  '2026-02-02',  450),
  (4,  '2026-02-15',  100),
  (5,  '2026-02-28',  650),
  (6,  '2026-03-10', 1200),
  (7,  '2026-03-15',  300),
  (8,  '2026-04-01',  800),
  (9,  '2026-04-22',  900),
  (10, '2026-05-04',  150);
`;

const problem: Problem = {
  id: '012-running-monthly-revenue',
  slug: 'running-monthly-revenue',
  title: 'Running Monthly Revenue',
  difficulty: 'medium',
  topics: ['window-functions', 'aggregation', 'datetime'],
  company: ['Stripe', 'Shopify'],
  description: `
Compute **running (cumulative) revenue** by month, ordered chronologically.

Return one row per month with \`month\` (the first day of that month, as a DATE), \`monthly_revenue\`, and \`running_total\`.

Order **does** matter — return rows in ascending month order.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'payments',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'paid_at', type: 'DATE', example: '2026-01-05' },
        { name: 'amount', type: 'NUMERIC', example: '500.00' },
      ],
    },
  ],
  expectedSql: `
WITH monthly AS (
  SELECT DATE_TRUNC('month', paid_at)::date AS month,
         SUM(amount) AS monthly_revenue
  FROM payments
  GROUP BY 1
)
SELECT month,
       monthly_revenue,
       SUM(monthly_revenue) OVER (ORDER BY month) AS running_total
FROM monthly
ORDER BY month;
  `.trim(),
  orderMatters: true,
  hints: [
    "Bucket dates with `DATE_TRUNC('month', paid_at)::date`. Cast to `date` so the month appears as a clean date, not a timestamp.",
    'After aggregating to monthly totals, layer a window function on top: `SUM(...) OVER (ORDER BY month)` produces a running total.',
  ],
  solutionExplanation: `
Two-step pattern: aggregate, then run a window over the aggregates.

\`\`\`sql
WITH monthly AS (
  SELECT DATE_TRUNC('month', paid_at)::date AS month,
         SUM(amount) AS monthly_revenue
  FROM payments GROUP BY 1
)
SELECT month, monthly_revenue,
       SUM(monthly_revenue) OVER (ORDER BY month) AS running_total
FROM monthly ORDER BY month;
\`\`\`

A window with only \`ORDER BY\` (no \`PARTITION BY\`) accumulates over the whole result set.
  `.trim(),
};

export default problem;
