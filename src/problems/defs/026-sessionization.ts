import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE web_events (
  user_id INT NOT NULL,
  ts TIMESTAMP NOT NULL
);
-- User 1: two sessions (gap of >30 min between them)
INSERT INTO web_events VALUES
  (1, '2026-04-20 09:00:00'),
  (1, '2026-04-20 09:10:00'),
  (1, '2026-04-20 09:25:00'),
  (1, '2026-04-20 11:00:00'),  -- new session
  (1, '2026-04-20 11:15:00'),
-- User 2: three sessions
  (2, '2026-04-20 08:00:00'),
  (2, '2026-04-20 08:20:00'),
  (2, '2026-04-21 08:00:00'),  -- new session (next day)
  (2, '2026-04-21 08:25:00'),
  (2, '2026-04-21 12:00:00'),  -- new session
-- User 3: one session
  (3, '2026-04-20 14:00:00'),
  (3, '2026-04-20 14:05:00'),
  (3, '2026-04-20 14:25:00');
`;

const problem: Problem = {
  id: '026-sessionization',
  slug: 'session-reconstruction',
  title: 'Reconstruct Sessions from Event Stream',
  difficulty: 'hard',
  topics: ['window-functions', 'cte', 'datetime'],
  company: ['Google', 'Stripe'],
  description: `
A **session** is a maximal sequence of events from the same user with **no gap of more than 30 minutes** between consecutive events. The first event of every user starts a new session.

Return the number of sessions per user.

Output columns: \`user_id\`, \`session_count\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'web_events',
      columns: [
        { name: 'user_id', type: 'INT', example: '1' },
        { name: 'ts', type: 'TIMESTAMP', example: '2026-04-20 09:00' },
      ],
    },
  ],
  expectedSql: `
WITH gaps AS (
  SELECT user_id,
         ts,
         ts - LAG(ts) OVER (PARTITION BY user_id ORDER BY ts) AS gap
  FROM web_events
),
flagged AS (
  SELECT user_id,
         CASE WHEN gap IS NULL OR gap > INTERVAL '30 minutes' THEN 1 ELSE 0 END AS is_new_session
  FROM gaps
)
SELECT user_id, SUM(is_new_session) AS session_count
FROM flagged
GROUP BY user_id;
  `.trim(),
  orderMatters: false,
  hints: [
    "Compute `gap = ts - LAG(ts) OVER (PARTITION BY user_id ORDER BY ts)` — an `INTERVAL` you can compare to `INTERVAL '30 minutes'`.",
    'Flag each event as "starts a new session" (1 or 0) — the first event per user (gap IS NULL) and any event after a >30 min gap. Sum the flags per user.',
  ],
  solutionExplanation: `
The "gap → flag → sum" pattern is the canonical way to sessionize an event stream:

\`\`\`sql
WITH gaps AS (
  SELECT user_id, ts, ts - LAG(ts) OVER (PARTITION BY user_id ORDER BY ts) AS gap FROM web_events
),
flagged AS (
  SELECT user_id, CASE WHEN gap IS NULL OR gap > INTERVAL '30 minutes' THEN 1 ELSE 0 END AS is_new_session FROM gaps
)
SELECT user_id, SUM(is_new_session) AS session_count FROM flagged GROUP BY user_id;
\`\`\`

To assign each event a session ID instead of just counting, change the final layer to a \`SUM(is_new_session) OVER (PARTITION BY user_id ORDER BY ts)\` window.
  `.trim(),
};

export default problem;
