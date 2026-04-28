import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE orders (
  id INT PRIMARY KEY,
  product_id INT NOT NULL,
  customer_id INT NOT NULL,
  amount NUMERIC NOT NULL
);
INSERT INTO orders VALUES
  (1, 100, 1,  29.99),
  (2, 100, 2,  29.99),
  (3, 200, 1, 149.00),
  (4, 200, 3, 149.00),
  (5, 200, 4, 149.00),
  (6, 300, 2,   9.50),
  (7, 300, 5,   9.50),
  (8, 100, 6,  29.99),
  (9, 400, 1,  79.00),
  (10, 400, 2, 79.00);
`;

const problem: Problem = {
  id: '005-revenue-per-product',
  slug: 'revenue-per-product',
  title: 'Total Revenue per Product',
  difficulty: 'easy',
  topics: ['aggregation'],
  company: ['Stripe', 'Amazon'],
  description: `
Stripe's analytics team wants total revenue broken down by product.

Return \`product_id\` and \`total_revenue\` (the sum of \`amount\` for that product). Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'orders',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'product_id', type: 'INT', example: '100' },
        { name: 'customer_id', type: 'INT', example: '1' },
        { name: 'amount', type: 'NUMERIC', example: '29.99' },
      ],
    },
  ],
  expectedSql: `SELECT product_id, SUM(amount) AS total_revenue FROM orders GROUP BY product_id;`,
  orderMatters: false,
  hints: [
    'Use `SUM(amount)` paired with `GROUP BY product_id`.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT product_id, SUM(amount) AS total_revenue
FROM orders
GROUP BY product_id;
\`\`\`
Every non-aggregated column in the \`SELECT\` list must appear in \`GROUP BY\`.
  `.trim(),
};

export default problem;
