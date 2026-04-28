import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE rides (
  id INT PRIMARY KEY,
  rider_id INT NOT NULL,
  ride_date DATE NOT NULL
);
INSERT INTO rides VALUES
  (1, 1, '2026-01-05'), (2, 1, '2026-01-15'), (3, 1, '2026-02-01'),
  (4, 1, '2026-02-20'), (5, 1, '2026-03-10'),
  (6, 2, '2026-01-10'), (7, 2, '2026-02-12'), (8, 2, '2026-03-05'),
  (9, 3, '2026-01-01'), (10, 3, '2026-01-02'), (11, 3, '2026-01-03'),
  (12, 3, '2026-02-04'), (13, 3, '2026-03-08'), (14, 3, '2026-03-25'),
  (15, 4, '2026-04-01'), (16, 4, '2026-04-10'), (17, 4, '2026-04-20'),
  (18, 4, '2026-04-25'),                                         -- 4 rides, but in Q2
  (19, 5, '2026-01-30'),
  (20, 6, '2026-02-15'), (21, 6, '2026-03-15');
`;

const problem: Problem = {
  id: '021-repeat-riders',
  slug: 'repeat-riders-q1',
  title: 'Frequent Riders in Q1 2026',
  difficulty: 'medium',
  topics: ['aggregation', 'datetime'],
  company: ['Uber', 'Lyft'],
  description: `
Find every rider who took **5 or more rides during Q1 2026** (Jan 1 – Mar 31, 2026 inclusive).

Output columns: \`rider_id\`, \`q1_rides\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'rides',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'rider_id', type: 'INT', example: '1' },
        { name: 'ride_date', type: 'DATE', example: '2026-01-05' },
      ],
    },
  ],
  expectedSql: `
SELECT rider_id, COUNT(*) AS q1_rides
FROM rides
WHERE ride_date BETWEEN DATE '2026-01-01' AND DATE '2026-03-31'
GROUP BY rider_id
HAVING COUNT(*) >= 5;
  `.trim(),
  orderMatters: false,
  hints: [
    'Filter the date range first with `WHERE`, then group by `rider_id` and use `HAVING COUNT(*) >= 5`.',
    '`BETWEEN a AND b` is inclusive on both ends in Postgres.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT rider_id, COUNT(*) AS q1_rides
FROM rides
WHERE ride_date BETWEEN DATE '2026-01-01' AND DATE '2026-03-31'
GROUP BY rider_id
HAVING COUNT(*) >= 5;
\`\`\`

\`WHERE\` runs before grouping (cheaper), \`HAVING\` runs after — the right tool for "groups satisfying a predicate".
  `.trim(),
};

export default problem;
