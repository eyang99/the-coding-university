import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE sales (
  id INT PRIMARY KEY,
  sold_at DATE NOT NULL,
  amount NUMERIC NOT NULL
);
INSERT INTO sales VALUES
  -- 2024 Q1
  (1,  '2024-01-15', 1000),
  (2,  '2024-02-20', 1500),
  (3,  '2024-03-05',  500),
  -- 2024 Q2
  (4,  '2024-04-10', 2000),
  (5,  '2024-06-22', 1500),
  -- 2024 Q3
  (6,  '2024-08-01', 3000),
  -- 2024 Q4
  (7,  '2024-11-30', 2500),
  -- 2025 Q1
  (8,  '2025-01-22', 1800),
  (9,  '2025-03-15', 2200),
  -- 2025 Q2
  (10, '2025-04-30', 2500),
  (11, '2025-05-18', 1500),
  -- 2025 Q3
  (12, '2025-07-04', 4500),
  -- 2025 Q4
  (13, '2025-12-20', 3000),
  -- 2026 Q1
  (14, '2026-01-10', 2500),
  (15, '2026-02-12', 3500);
`;

const problem: Problem = {
  id: '029-yoy-quarterly-growth',
  slug: 'yoy-quarterly-revenue-growth',
  title: 'Year-over-Year Quarterly Revenue Growth',
  difficulty: 'hard',
  topics: ['cte', 'window-functions', 'datetime'],
  company: ['Amex', 'Stripe'],
  description: `
For each (\`year\`, \`quarter\`) bucket, compute total revenue and the **% change vs. the same quarter one year earlier**.

Output columns: \`year\` (INT), \`quarter\` (INT, 1–4), \`revenue\`, \`yoy_pct\` (rounded to 2 decimals; \`NULL\` if no prior-year quarter exists).

Order matters — sort by \`year\` ASC, then \`quarter\` ASC.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'sales',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'sold_at', type: 'DATE', example: '2024-01-15' },
        { name: 'amount', type: 'NUMERIC', example: '1000.00' },
      ],
    },
  ],
  expectedSql: `
WITH quarterly AS (
  SELECT EXTRACT(YEAR FROM sold_at)::int AS year,
         EXTRACT(QUARTER FROM sold_at)::int AS quarter,
         SUM(amount) AS revenue
  FROM sales
  GROUP BY 1, 2
)
SELECT year,
       quarter,
       revenue,
       ROUND(
         ((revenue - LAG(revenue) OVER (PARTITION BY quarter ORDER BY year))::numeric
           / LAG(revenue) OVER (PARTITION BY quarter ORDER BY year) * 100),
         2
       ) AS yoy_pct
FROM quarterly
ORDER BY year, quarter;
  `.trim(),
  orderMatters: true,
  hints: [
    'Bucket dates with `EXTRACT(YEAR FROM ...)` and `EXTRACT(QUARTER FROM ...)`. Cast to `int` to keep the output clean.',
    '`LAG(revenue) OVER (PARTITION BY quarter ORDER BY year)` finds last year\'s same quarter. Q1-2024 has no prior quarter, so it correctly yields NULL.',
  ],
  solutionExplanation: `
\`\`\`sql
WITH quarterly AS (
  SELECT EXTRACT(YEAR FROM sold_at)::int AS year,
         EXTRACT(QUARTER FROM sold_at)::int AS quarter,
         SUM(amount) AS revenue
  FROM sales GROUP BY 1, 2
)
SELECT year, quarter, revenue,
       ROUND(((revenue - LAG(revenue) OVER (PARTITION BY quarter ORDER BY year))::numeric
             / LAG(revenue) OVER (PARTITION BY quarter ORDER BY year) * 100), 2) AS yoy_pct
FROM quarterly ORDER BY year, quarter;
\`\`\`

The trick is \`PARTITION BY quarter ORDER BY year\` — it makes \`LAG\` step back one year while staying within the same calendar quarter.
  `.trim(),
};

export default problem;
