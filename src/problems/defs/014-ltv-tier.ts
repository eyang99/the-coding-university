import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE cust (
  id INT PRIMARY KEY,
  name TEXT NOT NULL
);
INSERT INTO cust VALUES
  (1, 'Aria'), (2, 'Bram'), (3, 'Cleo'), (4, 'Dax'), (5, 'Elin');

CREATE TABLE cust_orders (
  id INT PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES cust(id),
  amount NUMERIC NOT NULL
);
INSERT INTO cust_orders VALUES
  (1, 1, 50), (2, 1, 80),
  (3, 2, 1200), (4, 2, 800), (5, 2, 600),
  (6, 3, 250),
  (7, 4, 5000), (8, 4, 3000), (9, 4, 2200);
`;

const problem: Problem = {
  id: '014-ltv-tier',
  slug: 'customer-ltv-tier',
  title: 'Customer Lifetime Value Tier',
  difficulty: 'medium',
  topics: ['cte', 'aggregation'],
  company: ['Capital One', 'Amex'],
  description: `
Bucket each customer into an LTV tier based on their total order amount:

- **\`high\`** — total > 5,000
- **\`mid\`** — total > 500 and <= 5,000
- **\`low\`** — total <= 500
- **\`none\`** — customer has no orders at all

Return \`name\`, \`lifetime_value\` (NULL if no orders), \`tier\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    { name: 'cust', columns: [
      { name: 'id', type: 'INT', example: '1' },
      { name: 'name', type: 'TEXT', example: 'Aria' },
    ]},
    { name: 'cust_orders', columns: [
      { name: 'id', type: 'INT', example: '1' },
      { name: 'customer_id', type: 'INT', example: '1' },
      { name: 'amount', type: 'NUMERIC', example: '50.00' },
    ]},
  ],
  expectedSql: `
WITH ltv AS (
  SELECT c.id, c.name, SUM(o.amount) AS lifetime_value
  FROM cust c
  LEFT JOIN cust_orders o ON o.customer_id = c.id
  GROUP BY c.id, c.name
)
SELECT name,
       lifetime_value,
       CASE
         WHEN lifetime_value IS NULL THEN 'none'
         WHEN lifetime_value > 5000 THEN 'high'
         WHEN lifetime_value > 500  THEN 'mid'
         ELSE 'low'
       END AS tier
FROM ltv;
  `.trim(),
  orderMatters: false,
  hints: [
    'Use a CTE to compute each customer\'s lifetime value first (with a `LEFT JOIN` so customers with no orders survive). Then layer the `CASE` tiering on top.',
    "Order matters in `CASE` branches — check `IS NULL` first, otherwise the comparisons evaluate `NULL > 5000` which is also `NULL`, falling through to `ELSE`.",
  ],
  solutionExplanation: `
\`\`\`sql
WITH ltv AS (
  SELECT c.id, c.name, SUM(o.amount) AS lifetime_value
  FROM cust c
  LEFT JOIN cust_orders o ON o.customer_id = c.id
  GROUP BY c.id, c.name
)
SELECT name, lifetime_value,
       CASE WHEN lifetime_value IS NULL THEN 'none'
            WHEN lifetime_value > 5000 THEN 'high'
            WHEN lifetime_value > 500  THEN 'mid'
            ELSE 'low' END AS tier
FROM ltv;
\`\`\`

CTEs let you split a problem into named steps. The \`CASE\` branch order matters because \`NULL\` comparisons return \`NULL\` (falsy), so the explicit \`IS NULL\` check has to come first.
  `.trim(),
};

export default problem;
