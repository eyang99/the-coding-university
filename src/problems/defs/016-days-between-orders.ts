import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE shop_orders (
  id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL
);
INSERT INTO shop_orders VALUES
  (1, 1, '2026-01-01'),
  (2, 1, '2026-01-05'),
  (3, 1, '2026-02-10'),
  (4, 2, '2026-01-15'),
  (5, 2, '2026-04-01'),
  (6, 3, '2026-03-22'),
  (7, 1, '2026-04-25');
`;

const problem: Problem = {
  id: '016-days-between-orders',
  slug: 'days-between-orders',
  title: 'Days Since Previous Order',
  difficulty: 'medium',
  topics: ['window-functions', 'datetime'],
  company: ['Amazon', 'Walmart'],
  description: `
For each order, return the number of days since the **same customer's previous order**. The first order for a customer should have \`days_since_prev\` of \`NULL\`.

Output columns: \`id\`, \`customer_id\`, \`order_date\`, \`days_since_prev\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'shop_orders',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'customer_id', type: 'INT', example: '1' },
        { name: 'order_date', type: 'DATE', example: '2026-01-01' },
      ],
    },
  ],
  expectedSql: `
SELECT id,
       customer_id,
       order_date,
       order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS days_since_prev
FROM shop_orders;
  `.trim(),
  orderMatters: false,
  hints: [
    '`LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date)` gives the previous order date for the same customer. Subtract two DATEs in Postgres to get an integer day count.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT id, customer_id, order_date,
       order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS days_since_prev
FROM shop_orders;
\`\`\`

The first order per customer has nothing to LAG to, so it correctly returns \`NULL\`.
  `.trim(),
};

export default problem;
