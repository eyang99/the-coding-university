import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE subscriptions (
  user_id INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE
);
INSERT INTO subscriptions VALUES
  (1, '2026-01-15', '2026-04-30'),
  (2, '2025-12-01', '2026-02-28'),
  (3, '2026-03-01', NULL),          -- ongoing
  (4, '2026-04-01', '2026-04-15'),
  (5, '2026-02-10', '2026-02-20'),
  (6, '2026-01-01', '2026-12-31'),
  (7, '2026-04-25', NULL);          -- ongoing
`;

const problem: Problem = {
  id: '020-active-subscribers',
  slug: 'active-subscribers-march-2026',
  title: 'Active Subscribers in March 2026',
  difficulty: 'medium',
  topics: ['datetime'],
  company: ['Netflix', 'Spotify'],
  description: `
A subscription is **active for a month** if the subscription period overlaps that month at all (\`start_date <= last day of month\` AND \`(end_date IS NULL OR end_date >= first day of month)\`).

Return the count of distinct \`user_id\`s who were active in **March 2026**, in a single column called \`active_users\`.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'subscriptions',
      columns: [
        { name: 'user_id', type: 'INT', example: '1' },
        { name: 'start_date', type: 'DATE', example: '2026-01-15' },
        { name: 'end_date', type: 'DATE (nullable)', example: 'NULL = ongoing' },
      ],
    },
  ],
  expectedSql: `
SELECT COUNT(DISTINCT user_id) AS active_users
FROM subscriptions
WHERE start_date <= DATE '2026-03-31'
  AND (end_date IS NULL OR end_date >= DATE '2026-03-01');
  `.trim(),
  orderMatters: false,
  hints: [
    'Two intervals overlap iff `A.start <= B.end` AND `A.end >= B.start`. Here, B is March 2026.',
    "`end_date IS NULL` means ongoing — those rows should always be counted as active for any month at or after `start_date`.",
  ],
  solutionExplanation: `
\`\`\`sql
SELECT COUNT(DISTINCT user_id) AS active_users
FROM subscriptions
WHERE start_date <= DATE '2026-03-31'
  AND (end_date IS NULL OR end_date >= DATE '2026-03-01');
\`\`\`

The interval-overlap pattern is one of the most common SQL traps — get the inequality directions right and remember that \`NULL\` end means "still active".
  `.trim(),
};

export default problem;
