import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE user_logins (
  user_id INT NOT NULL,
  login_date DATE NOT NULL
);
INSERT INTO user_logins VALUES
  (1, '2026-01-05'), (1, '2026-01-10'), (1, '2026-03-20'),
  (2, '2026-02-01'), (2, '2026-02-15'), (2, '2026-02-28'),
  (3, '2026-01-01'), (3, '2026-04-15'),
  (4, '2026-03-10'),
  (5, '2026-01-20'), (5, '2026-04-25'),
  (6, '2026-04-01'), (6, '2026-04-15'), (6, '2026-04-22');
`;

const problem: Problem = {
  id: '015-reactivated-users',
  slug: 'reactivated-users',
  title: 'Reactivated Users',
  difficulty: 'medium',
  topics: ['window-functions', 'datetime'],
  company: ['Meta', 'Snap'],
  description: `
A user is **reactivated** if they logged in, then went **30 or more days** without logging in, then logged in again.

Return \`user_id\` of every reactivated user (each user appears at most once). Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'user_logins',
      columns: [
        { name: 'user_id', type: 'INT', example: '1' },
        { name: 'login_date', type: 'DATE', example: '2026-01-05' },
      ],
    },
  ],
  expectedSql: `
WITH gaps AS (
  SELECT user_id,
         login_date,
         login_date - LAG(login_date) OVER (PARTITION BY user_id ORDER BY login_date) AS gap_days
  FROM user_logins
)
SELECT DISTINCT user_id
FROM gaps
WHERE gap_days >= 30;
  `.trim(),
  orderMatters: false,
  hints: [
    'For each login, compute the days since the previous login by the same user using `LAG(login_date) OVER (PARTITION BY user_id ORDER BY login_date)`.',
    'Subtracting two `DATE`s in Postgres yields an integer number of days. Filter for gaps `>= 30` and return distinct users.',
  ],
  solutionExplanation: `
\`\`\`sql
WITH gaps AS (
  SELECT user_id, login_date,
         login_date - LAG(login_date) OVER (PARTITION BY user_id ORDER BY login_date) AS gap_days
  FROM user_logins
)
SELECT DISTINCT user_id FROM gaps WHERE gap_days >= 30;
\`\`\`

\`PARTITION BY user_id\` ensures the LAG only looks within the same user's history. \`DATE - DATE\` returns an integer day count.
  `.trim(),
};

export default problem;
