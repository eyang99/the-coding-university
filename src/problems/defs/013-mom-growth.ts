import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE monthly_subscribers (
  month DATE PRIMARY KEY,
  subscribers INT NOT NULL
);
INSERT INTO monthly_subscribers VALUES
  ('2025-10-01', 100000),
  ('2025-11-01', 110000),
  ('2025-12-01', 121000),
  ('2026-01-01', 130000),
  ('2026-02-01', 125000),
  ('2026-03-01', 140000),
  ('2026-04-01', 154000);
`;

const problem: Problem = {
  id: '013-mom-growth',
  slug: 'month-over-month-growth',
  title: 'Month-over-Month Subscriber Growth',
  difficulty: 'medium',
  topics: ['window-functions', 'datetime'],
  company: ['Netflix', 'Spotify'],
  description: `
For each month, return the **% change in subscribers vs. the prior month**, rounded to 2 decimal places.

The first month (no prior) should have \`growth_pct\` of \`NULL\`.

Output columns: \`month\`, \`subscribers\`, \`growth_pct\`. Return rows in ascending month order.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'monthly_subscribers',
      columns: [
        { name: 'month', type: 'DATE', example: '2025-10-01' },
        { name: 'subscribers', type: 'INT', example: '100000' },
      ],
    },
  ],
  expectedSql: `
SELECT month,
       subscribers,
       ROUND(
         ((subscribers - LAG(subscribers) OVER (ORDER BY month))::numeric
           / LAG(subscribers) OVER (ORDER BY month) * 100),
         2
       ) AS growth_pct
FROM monthly_subscribers
ORDER BY month;
  `.trim(),
  orderMatters: true,
  hints: [
    '`LAG(subscribers) OVER (ORDER BY month)` gives you the prior month\'s value in the same row.',
    'For the first row, `LAG` returns `NULL`, and dividing by `NULL` yields `NULL` — exactly what the problem asks for.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT month, subscribers,
       ROUND(
         ((subscribers - LAG(subscribers) OVER (ORDER BY month))::numeric
           / LAG(subscribers) OVER (ORDER BY month) * 100),
         2
       ) AS growth_pct
FROM monthly_subscribers
ORDER BY month;
\`\`\`

\`LAG\` is the canonical tool for "compare this row to the previous row". Cast to \`numeric\` before \`ROUND\` since \`ROUND(double, int)\` doesn't exist in Postgres.
  `.trim(),
};

export default problem;
