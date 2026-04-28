import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE customers (
  id INT PRIMARY KEY,
  name TEXT NOT NULL
);
INSERT INTO customers VALUES
  (1, 'Aisha'),
  (2, 'Ben'),
  (3, 'Cara'),
  (4, 'Devi'),
  (5, 'Ezra');

CREATE TABLE customer_orders (
  id INT PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES customers(id),
  amount NUMERIC NOT NULL
);
INSERT INTO customer_orders VALUES
  (1, 1, 50),
  (2, 1, 75),
  (3, 1, 22),
  (4, 2, 100),
  (5, 4, 12),
  (6, 4, 99);
`;

const problem: Problem = {
  id: '007-orders-per-customer',
  slug: 'orders-per-customer',
  title: 'Orders per Customer (Including Zero)',
  difficulty: 'easy',
  topics: ['joins', 'aggregation'],
  company: ['Capital One', 'Amazon'],
  description: `
Return every customer's \`name\` along with their **total number of orders**, **including customers who have placed zero orders**.

Output columns: \`name\`, \`order_count\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'customers',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'name', type: 'TEXT', example: 'Aisha' },
      ],
    },
    {
      name: 'customer_orders',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'customer_id', type: 'INT', example: '1' },
        { name: 'amount', type: 'NUMERIC', example: '50.00' },
      ],
    },
  ],
  expectedSql: `
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN customer_orders o ON o.customer_id = c.id
GROUP BY c.id, c.name;
  `.trim(),
  orderMatters: false,
  hints: [
    'An `INNER JOIN` would drop customers with zero orders. Use `LEFT JOIN` from `customers` to `customer_orders` to keep them.',
    'Be careful: `COUNT(*)` counts NULL-padded rows from the LEFT JOIN as 1. Use `COUNT(o.id)` (or any non-null column from the right side) so customers with no matches return 0.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN customer_orders o ON o.customer_id = c.id
GROUP BY c.id, c.name;
\`\`\`
\`COUNT(o.id)\` ignores NULLs introduced by the \`LEFT JOIN\`, so customers with no orders correctly return 0 instead of 1.
  `.trim(),
};

export default problem;
