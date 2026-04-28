import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE user_activity (
  user_id INT NOT NULL,
  activity_date DATE NOT NULL,
  action TEXT NOT NULL
);
INSERT INTO user_activity (user_id, activity_date, action) VALUES
  (1, '2026-04-25', 'login'),
  (1, '2026-04-26', 'post'),
  (2, '2026-03-10', 'login'),
  (3, '2026-04-15', 'comment'),
  (3, '2026-04-20', 'like'),
  (4, '2026-02-01', 'login'),
  (5, '2026-04-27', 'login'),
  (6, '2026-04-01', 'post'),
  (6, '2026-03-15', 'login'),
  (7, '2025-12-31', 'login');
`;

const problem: Problem = {
  id: '001-active-users',
  slug: 'active-users-last-30-days',
  title: 'Active Users in Last 30 Days',
  difficulty: 'easy',
  topics: ['select-filter', 'datetime'],
  company: ['Meta', 'Amazon'],
  description: `
You're given a table of user activity logs. Treat **2026-04-27** as today.

Return a list of distinct \`user_id\`s for users who have performed **at least one action in the last 30 days** (i.e., on or after 2026-03-28).

Output one column: \`user_id\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'user_activity',
      columns: [
        { name: 'user_id', type: 'INT', example: '1' },
        { name: 'activity_date', type: 'DATE', example: '2026-04-25' },
        { name: 'action', type: 'TEXT', example: 'login' },
      ],
    },
  ],
  expectedSql: `
SELECT DISTINCT user_id
FROM user_activity
WHERE activity_date >= DATE '2026-04-27' - INTERVAL '30 days';
  `.trim(),
  orderMatters: false,
  hints: [
    "You only need rows where `activity_date` is within the last 30 days. Postgres lets you write `DATE '2026-04-27' - INTERVAL '30 days'` to compute the cutoff.",
    'A user can have multiple rows in this period — use `DISTINCT` so each user appears once.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT DISTINCT user_id
FROM user_activity
WHERE activity_date >= DATE '2026-04-27' - INTERVAL '30 days';
\`\`\`

The cutoff is computed via interval arithmetic. \`DISTINCT\` collapses repeat activity for the same user. In a real interview, ask whether "today" is fixed or \`CURRENT_DATE\` — production code should use the latter, but for deterministic test data we hard-code the date.
  `.trim(),
};

export default problem;
