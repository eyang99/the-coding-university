import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE events (
  user_id INT NOT NULL,
  event_name TEXT NOT NULL,
  ts TIMESTAMP NOT NULL
);
INSERT INTO events VALUES
  (1, 'view',     '2026-04-01 10:00'),
  (1, 'click',    '2026-04-01 10:01'),
  (1, 'purchase', '2026-04-01 10:02'),
  (2, 'view',     '2026-04-01 11:00'),
  (2, 'click',    '2026-04-01 11:05'),
  (3, 'view',     '2026-04-02 09:00'),
  (4, 'view',     '2026-04-02 10:00'),
  (4, 'click',    '2026-04-02 10:30'),
  (4, 'purchase', '2026-04-02 11:00'),
  (5, 'view',     '2026-04-03 12:00'),
  (5, 'click',    '2026-04-03 12:01'),
  (6, 'view',     '2026-04-04 13:00');
`;

const problem: Problem = {
  id: '022-funnel-conversion',
  slug: 'funnel-conversion',
  title: 'View → Click → Purchase Funnel',
  difficulty: 'medium',
  topics: ['aggregation', 'subqueries'],
  company: ['Meta', 'Pinterest'],
  description: `
Compute funnel conversion rates across **distinct users**:

- \`view_to_click\` — % of viewers who also clicked
- \`click_to_purchase\` — % of clickers who also purchased
- \`view_to_purchase\` — % of viewers who eventually purchased

A user counts toward a step if they have **any** matching event (regardless of order/time).

Return one row with three numeric columns, each rounded to 2 decimal places.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'events',
      columns: [
        { name: 'user_id', type: 'INT', example: '1' },
        { name: 'event_name', type: 'TEXT', example: 'view | click | purchase' },
        { name: 'ts', type: 'TIMESTAMP', example: '2026-04-01 10:00' },
      ],
    },
  ],
  expectedSql: `
WITH per_user AS (
  SELECT user_id,
         BOOL_OR(event_name = 'view')     AS viewed,
         BOOL_OR(event_name = 'click')    AS clicked,
         BOOL_OR(event_name = 'purchase') AS purchased
  FROM events
  GROUP BY user_id
)
SELECT
  ROUND(100.0 * SUM(CASE WHEN viewed AND clicked THEN 1 ELSE 0 END)
        / NULLIF(SUM(CASE WHEN viewed THEN 1 ELSE 0 END), 0), 2) AS view_to_click,
  ROUND(100.0 * SUM(CASE WHEN clicked AND purchased THEN 1 ELSE 0 END)
        / NULLIF(SUM(CASE WHEN clicked THEN 1 ELSE 0 END), 0), 2) AS click_to_purchase,
  ROUND(100.0 * SUM(CASE WHEN viewed AND purchased THEN 1 ELSE 0 END)
        / NULLIF(SUM(CASE WHEN viewed THEN 1 ELSE 0 END), 0), 2) AS view_to_purchase
FROM per_user;
  `.trim(),
  orderMatters: false,
  hints: [
    'Collapse the events table to one row per user with boolean flags (`BOOL_OR`) for whether they did each action.',
    'Use `NULLIF(denom, 0)` to avoid divide-by-zero. Multiply by `100.0` to force float division.',
  ],
  solutionExplanation: `
The "boolean per user" pattern is the cleanest way to compute funnel rates. Each user contributes 0 or 1 to each step's denominator, regardless of how many events they fired.

Using \`BOOL_OR\` (Postgres-specific) is more elegant than \`MAX(CASE WHEN ... THEN 1 ELSE 0 END)\`.
  `.trim(),
};

export default problem;
