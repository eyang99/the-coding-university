import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE products (
  id INT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  units_sold INT NOT NULL
);
INSERT INTO products VALUES
  (1, 'TV-A', 'Electronics', 1200),
  (2, 'TV-B', 'Electronics',  900),
  (3, 'TV-C', 'Electronics',  450),
  (4, 'TV-D', 'Electronics',  300),
  (5, 'Shirt-A', 'Apparel', 2200),
  (6, 'Shirt-B', 'Apparel', 1800),
  (7, 'Shirt-C', 'Apparel', 1500),
  (8, 'Shirt-D', 'Apparel',  900),
  (9, 'Bread', 'Grocery', 5000),
  (10, 'Milk',  'Grocery', 4800),
  (11, 'Egg',   'Grocery', 4200);
`;

const problem: Problem = {
  id: '017-top-products-per-category',
  slug: 'top-products-per-category',
  title: 'Top 3 Products per Category',
  difficulty: 'medium',
  topics: ['window-functions'],
  company: ['Walmart', 'Amazon'],
  description: `
For each \`category\`, return the **top 3 products** by \`units_sold\`. Break ties arbitrarily — use \`ROW_NUMBER\`.

Output columns: \`category\`, \`name\`, \`units_sold\`, \`rn\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'products',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'name', type: 'TEXT', example: 'TV-A' },
        { name: 'category', type: 'TEXT', example: 'Electronics' },
        { name: 'units_sold', type: 'INT', example: '1200' },
      ],
    },
  ],
  expectedSql: `
WITH ranked AS (
  SELECT category, name, units_sold,
         ROW_NUMBER() OVER (PARTITION BY category ORDER BY units_sold DESC, id) AS rn
  FROM products
)
SELECT category, name, units_sold, rn
FROM ranked
WHERE rn <= 3;
  `.trim(),
  orderMatters: false,
  hints: [
    'Use `ROW_NUMBER() OVER (PARTITION BY category ORDER BY units_sold DESC)`.',
    'Add a deterministic tiebreaker to the `ORDER BY` (e.g., `id`) so ties are broken consistently across runs.',
  ],
  solutionExplanation: `
\`\`\`sql
WITH ranked AS (
  SELECT category, name, units_sold,
         ROW_NUMBER() OVER (PARTITION BY category ORDER BY units_sold DESC, id) AS rn
  FROM products
)
SELECT category, name, units_sold, rn FROM ranked WHERE rn <= 3;
\`\`\`

\`ROW_NUMBER\` always assigns 1, 2, 3, ... — no ties. Use \`RANK\` if you want ties to share a rank and the next position to skip.
  `.trim(),
};

export default problem;
