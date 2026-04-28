import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE signups (
  user_id INT PRIMARY KEY,
  signup_date DATE NOT NULL
);
INSERT INTO signups VALUES
  (1, '2026-01-05'),
  (2, '2026-01-10'),
  (3, '2026-01-12'),
  (4, '2026-01-20'),
  (5, '2026-01-25'),
  (6, '2026-02-01');

CREATE TABLE sessions (
  user_id INT NOT NULL,
  session_date DATE NOT NULL
);
INSERT INTO sessions VALUES
  (1, '2026-01-05'), (1, '2026-01-12'),  -- day 7 ✓
  (2, '2026-01-10'), (2, '2026-01-15'),  -- day 5 only
  (3, '2026-01-12'), (3, '2026-01-19'),  -- day 7 ✓
  (4, '2026-01-20'),                     -- only day 0
  (5, '2026-01-25'), (5, '2026-02-02'),  -- day 8 (close miss)
  (6, '2026-02-01'), (6, '2026-02-08');  -- day 7 ✓ (Feb cohort)
`;

const problem: Problem = {
  id: '019-day7-retention',
  slug: 'day-7-retention',
  title: 'Day-7 Retention for January Signups',
  difficulty: 'medium',
  topics: ['joins', 'datetime', 'aggregation'],
  company: ['Airbnb', 'Uber'],
  description: `
For users who signed up in **January 2026**, calculate the **day-7 retention rate**: the fraction of those users who had a session **exactly 7 days after signup**.

Return one row with column \`day7_retention_pct\` (rounded to 2 decimal places, expressed as a percent — e.g., \`33.33\`).
  `.trim(),
  setupSql,
  schemaPreview: [
    { name: 'signups', columns: [
      { name: 'user_id', type: 'INT', example: '1' },
      { name: 'signup_date', type: 'DATE', example: '2026-01-05' },
    ]},
    { name: 'sessions', columns: [
      { name: 'user_id', type: 'INT', example: '1' },
      { name: 'session_date', type: 'DATE', example: '2026-01-12' },
    ]},
  ],
  expectedSql: `
WITH jan_cohort AS (
  SELECT user_id, signup_date
  FROM signups
  WHERE signup_date >= DATE '2026-01-01' AND signup_date < DATE '2026-02-01'
),
retained AS (
  SELECT DISTINCT j.user_id
  FROM jan_cohort j
  JOIN sessions s
    ON s.user_id = j.user_id
   AND s.session_date = j.signup_date + INTERVAL '7 days'
)
SELECT ROUND(
  100.0 * (SELECT COUNT(*) FROM retained)
        / (SELECT COUNT(*) FROM jan_cohort),
  2
) AS day7_retention_pct;
  `.trim(),
  orderMatters: false,
  hints: [
    'Build the cohort first (users who signed up in January). Then find members of that cohort who had a session on `signup_date + 7 days`.',
    'Cast one side to `numeric` (or multiply by `100.0`) before dividing — integer division truncates in Postgres.',
  ],
  solutionExplanation: `
\`\`\`sql
WITH jan_cohort AS (
  SELECT user_id, signup_date FROM signups
  WHERE signup_date >= DATE '2026-01-01' AND signup_date < DATE '2026-02-01'
),
retained AS (
  SELECT DISTINCT j.user_id
  FROM jan_cohort j
  JOIN sessions s ON s.user_id = j.user_id
                  AND s.session_date = j.signup_date + INTERVAL '7 days'
)
SELECT ROUND(100.0 * (SELECT COUNT(*) FROM retained) / (SELECT COUNT(*) FROM jan_cohort), 2) AS day7_retention_pct;
\`\`\`

Real cohort retention often uses a window (e.g., active any time within day 1–7). "Exact day-7" is stricter and easier to debug.
  `.trim(),
};

export default problem;
