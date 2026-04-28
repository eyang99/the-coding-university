import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE customer (
  id INT PRIMARY KEY,
  name TEXT NOT NULL
);
INSERT INTO customer VALUES
  (1, 'Anna'), (2, 'Bilal'), (3, 'Cleo'), (4, 'Dmitri');

CREATE TABLE purchase (
  id INT PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES customer(id),
  amount NUMERIC NOT NULL
);
INSERT INTO purchase VALUES
  (101, 1, 25.00),
  (102, 1, 60.00),
  (103, 2, 12.50),
  (104, 4, 200.00);
`;

const problem: Problem = {
  id: '010-customers-and-orders',
  slug: 'customers-and-orders',
  title: 'All Customers, All Their Orders',
  difficulty: 'easy',
  topics: ['joins'],
  company: ['Capital One', 'Stripe'],
  description: `
Return one row per customer per purchase. Customers with **no purchases** should still appear, with \`NULL\` for the purchase columns.

Output columns: \`name\`, \`purchase_id\`, \`amount\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    { name: 'customer', columns: [
      { name: 'id', type: 'INT', example: '1' },
      { name: 'name', type: 'TEXT', example: 'Anna' },
    ]},
    { name: 'purchase', columns: [
      { name: 'id', type: 'INT', example: '101' },
      { name: 'customer_id', type: 'INT', example: '1' },
      { name: 'amount', type: 'NUMERIC', example: '25.00' },
    ]},
  ],
  expectedSql: `
SELECT c.name, p.id AS purchase_id, p.amount
FROM customer c
LEFT JOIN purchase p ON p.customer_id = c.id;
  `.trim(),
  orderMatters: false,
  hints: [
    '`LEFT JOIN` keeps every row from the left side, filling NULLs when there is no matching row on the right.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT c.name, p.id AS purchase_id, p.amount
FROM customer c
LEFT JOIN purchase p ON p.customer_id = c.id;
\`\`\`
The customer with no purchases (Cleo) shows up with \`NULL\` purchase_id and \`NULL\` amount — that's the LEFT JOIN's job.
  `.trim(),
};

export default problem;
