import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE reviews (
  id INT PRIMARY KEY,
  listing_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5)
);
INSERT INTO reviews VALUES
  (1, 101, 5),
  (2, 101, 4),
  (3, 101, 5),
  (4, 102, 3),
  (5, 102, 2),
  (6, 103, 5),
  (7, 103, 5),
  (8, 103, 4),
  (9, 103, 5),
  (10, 104, 1),
  (11, 105, 4),
  (12, 105, 4),
  (13, 105, 4),
  (14, 105, 5),
  (15, 105, 3);
`;

const problem: Problem = {
  id: '006-listing-ratings',
  slug: 'listing-ratings',
  title: 'Average Rating for Reviewed Listings',
  difficulty: 'easy',
  topics: ['aggregation'],
  company: ['Airbnb', 'Booking.com'],
  description: `
Airbnb wants the **average rating** per listing, but only for listings with **at least 3 reviews** (so a single 5-star outlier doesn't dominate).

Return \`listing_id\` and \`avg_rating\` (rounded to 2 decimal places). Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'reviews',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'listing_id', type: 'INT', example: '101' },
        { name: 'rating', type: 'INT (1–5)', example: '5' },
      ],
    },
  ],
  expectedSql: `
SELECT listing_id, ROUND(AVG(rating)::numeric, 2) AS avg_rating
FROM reviews
GROUP BY listing_id
HAVING COUNT(*) >= 3;
  `.trim(),
  orderMatters: false,
  hints: [
    'Filter groups with `HAVING COUNT(*) >= 3`. `WHERE` filters rows *before* grouping; `HAVING` filters groups *after*.',
    'Cast `AVG(...)` to `numeric` before `ROUND` — Postgres `ROUND(double, int)` does not exist for floats.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT listing_id, ROUND(AVG(rating)::numeric, 2) AS avg_rating
FROM reviews
GROUP BY listing_id
HAVING COUNT(*) >= 3;
\`\`\`
Two-step filtering: \`GROUP BY\` builds the buckets, then \`HAVING\` discards buckets with too few rows.
  `.trim(),
};

export default problem;
