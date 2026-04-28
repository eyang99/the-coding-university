import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE bank_activity (
  customer_id INT NOT NULL,
  activity_date DATE NOT NULL
);
INSERT INTO bank_activity VALUES
  -- treat 'today' as 2026-04-27
  (1, '2026-04-20'),                        -- active
  (1, '2026-03-10'),
  (2, '2026-01-15'),                        -- last active >90 days → churned
  (2, '2025-12-01'),
  (3, '2026-04-01'),                        -- active
  (4, '2025-11-20'),                        -- churned (>90 days)
  (5, '2026-04-25'),                        -- active
  (6, '2025-08-10'),                        -- churned long ago
  (7, '2026-01-25');                        -- last activity 92 days ago → churned
`;

const problem: Problem = {
  id: '028-customer-churn',
  slug: 'customer-churn-90-days',
  title: 'Customers Churned (>90 Days Inactive)',
  difficulty: 'hard',
  topics: ['cte', 'datetime', 'aggregation'],
  company: ['HSBC', 'Capital One'],
  description: `
Treat **2026-04-27** as today. A customer is **churned** if their **most recent** \`activity_date\` was more than **90 days ago** (\`<= 2026-01-27\`).

Return each churned customer's \`customer_id\`, their \`last_activity\` date, and \`days_since_last\` (an integer).

Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'bank_activity',
      columns: [
        { name: 'customer_id', type: 'INT', example: '1' },
        { name: 'activity_date', type: 'DATE', example: '2026-04-20' },
      ],
    },
  ],
  expectedSql: `
WITH last_per_customer AS (
  SELECT customer_id, MAX(activity_date) AS last_activity
  FROM bank_activity
  GROUP BY customer_id
)
SELECT customer_id,
       last_activity,
       (DATE '2026-04-27' - last_activity) AS days_since_last
FROM last_per_customer
WHERE last_activity < DATE '2026-04-27' - INTERVAL '90 days';
  `.trim(),
  orderMatters: false,
  hints: [
    'Reduce to one row per customer with `MAX(activity_date)` first.',
    'A churn definition is "no activity *more recent than* 90 days ago" — that\'s `last_activity < today - 90 days` (strict).',
  ],
  solutionExplanation: `
\`\`\`sql
WITH last_per_customer AS (
  SELECT customer_id, MAX(activity_date) AS last_activity
  FROM bank_activity GROUP BY customer_id
)
SELECT customer_id, last_activity,
       (DATE '2026-04-27' - last_activity) AS days_since_last
FROM last_per_customer
WHERE last_activity < DATE '2026-04-27' - INTERVAL '90 days';
\`\`\`

In real production code, replace \`DATE '2026-04-27'\` with \`CURRENT_DATE\`. Hard-coded for deterministic test data.
  `.trim(),
};

export default problem;
