import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE accounts (
  id INT PRIMARY KEY,
  email TEXT NOT NULL,
  status TEXT NOT NULL,                 -- 'active' or 'inactive'
  last_login DATE
);
INSERT INTO accounts VALUES
  (1, 'a@x.com', 'active', '2026-04-20'),
  (2, 'b@x.com', 'active', '2025-09-01'),   -- stale → should flip
  (3, 'c@x.com', 'active', NULL),           -- never logged in → stale
  (4, 'd@x.com', 'active', '2026-04-15'),
  (5, 'e@x.com', 'inactive', '2024-01-01'), -- already inactive, leave alone
  (6, 'f@x.com', 'active', '2025-11-30'),   -- stale → should flip
  (7, 'g@x.com', 'active', '2026-03-30');
`;

const problem: Problem = {
  id: '031-deactivate-stale-accounts',
  slug: 'deactivate-stale-accounts',
  title: 'Deactivate Stale Accounts',
  difficulty: 'medium',
  topics: ['dml'],
  company: ['HSBC', 'Capital One'],
  description: `
Treat **2026-04-27** as today. Compliance flagged a cleanup: any account whose \`status\` is \`'active'\` but whose \`last_login\` is **more than 90 days ago** (or NULL — never logged in) must be flipped to \`'inactive'\`.

Write a single \`UPDATE\` that changes those rows in place. Don't touch already-inactive rows.

The grader will run your \`UPDATE\` and then compare the resulting table state against the canonical solution.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'accounts',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'email', type: 'TEXT', example: 'a@x.com' },
        { name: 'status', type: 'TEXT', example: "active | inactive" },
        { name: 'last_login', type: 'DATE (nullable)', example: '2026-04-20 / NULL' },
      ],
    },
  ],
  expectedSql: `
UPDATE accounts
SET status = 'inactive'
WHERE status = 'active'
  AND (last_login IS NULL OR last_login < DATE '2026-04-27' - INTERVAL '90 days');
  `.trim(),
  verifySql: `SELECT id, email, status, last_login FROM accounts ORDER BY id`,
  orderMatters: true,
  hints: [
    'Combine two conditions in the `WHERE`: the account must currently be `active`, AND either `last_login IS NULL` or it predates the 90-day cutoff.',
    "`NULL < some_date` is `NULL` (falsy) — that's why you need the explicit `IS NULL` clause to also catch never-logged-in accounts.",
  ],
  solutionExplanation: `
\`\`\`sql
UPDATE accounts
SET status = 'inactive'
WHERE status = 'active'
  AND (last_login IS NULL OR last_login < DATE '2026-04-27' - INTERVAL '90 days');
\`\`\`

Two pitfalls to avoid:
1. **Forgetting the \`status = 'active'\` clause.** Without it your statement also "re-deactivates" rows that were already inactive — semantically a no-op but it generates churn in audit logs and can race with concurrent writers.
2. **Forgetting \`IS NULL\`.** Three-valued logic strikes again: \`NULL < anything\` evaluates to \`NULL\`, which is filtered out as not-true.
  `.trim(),
  mysqlSolution: `
The MySQL version is identical except for the date arithmetic syntax:

\`\`\`sql
UPDATE accounts
SET status = 'inactive'
WHERE status = 'active'
  AND (last_login IS NULL OR last_login < DATE_SUB('2026-04-27', INTERVAL 90 DAY));
\`\`\`

(MySQL also accepts \`'2026-04-27' - INTERVAL 90 DAY\` directly.)
  `.trim(),
};

export default problem;
