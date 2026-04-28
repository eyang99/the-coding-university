import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE card_attempts (
  id INT PRIMARY KEY,
  status TEXT NOT NULL,            -- 'approved' or 'declined'
  decline_reason TEXT              -- NULL if approved
);
INSERT INTO card_attempts VALUES
  (1,  'approved', NULL),
  (2,  'declined', 'insufficient_funds'),
  (3,  'declined', 'insufficient_funds'),
  (4,  'declined', 'expired_card'),
  (5,  'declined', 'fraud_suspected'),
  (6,  'declined', 'fraud_suspected'),
  (7,  'declined', 'fraud_suspected'),
  (8,  'approved', NULL),
  (9,  'declined', 'insufficient_funds'),
  (10, 'declined', 'cvv_mismatch'),
  (11, 'declined', 'expired_card'),
  (12, 'declined', 'fraud_suspected'),
  (13, 'declined', 'insufficient_funds'),
  (14, 'declined', 'cvv_mismatch'),
  (15, 'declined', 'do_not_honor');
`;

const problem: Problem = {
  id: '023-decline-reasons',
  slug: 'top-decline-reasons',
  title: 'Top 3 Decline Reasons',
  difficulty: 'medium',
  topics: ['aggregation', 'window-functions'],
  company: ['Amex', 'Capital One'],
  description: `
Among declined card attempts, return the **top 3 most frequent decline reasons** by count. If two reasons tie on count, both should appear (use \`RANK\`).

Output columns: \`decline_reason\`, \`attempts\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'card_attempts',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'status', type: 'TEXT', example: 'approved | declined' },
        { name: 'decline_reason', type: 'TEXT (nullable)', example: 'insufficient_funds' },
      ],
    },
  ],
  expectedSql: `
WITH counts AS (
  SELECT decline_reason, COUNT(*) AS attempts
  FROM card_attempts
  WHERE status = 'declined'
  GROUP BY decline_reason
),
ranked AS (
  SELECT decline_reason, attempts,
         RANK() OVER (ORDER BY attempts DESC) AS rnk
  FROM counts
)
SELECT decline_reason, attempts
FROM ranked
WHERE rnk <= 3;
  `.trim(),
  orderMatters: false,
  hints: [
    'Aggregate first, then rank. Use `RANK()` so a tie at the boundary keeps both reasons.',
  ],
  solutionExplanation: `
\`\`\`sql
WITH counts AS (
  SELECT decline_reason, COUNT(*) AS attempts
  FROM card_attempts WHERE status = 'declined' GROUP BY decline_reason
),
ranked AS (
  SELECT decline_reason, attempts, RANK() OVER (ORDER BY attempts DESC) AS rnk FROM counts
)
SELECT decline_reason, attempts FROM ranked WHERE rnk <= 3;
\`\`\`

If you used \`LIMIT 3\` instead, you'd silently drop tied reasons — risky for fraud-style analysis.
  `.trim(),
};

export default problem;
