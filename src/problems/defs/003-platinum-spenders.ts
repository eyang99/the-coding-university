import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE customers (
  id INT PRIMARY KEY,
  name TEXT NOT NULL,
  segment TEXT NOT NULL,
  total_spend NUMERIC NOT NULL
);
INSERT INTO customers VALUES
  (1, 'Maya Rao',        'Platinum', 18500.00),
  (2, 'Liam Foster',     'Gold',     22100.00),
  (3, 'Noor Hussain',    'Platinum',  9800.00),
  (4, 'Tomás Reyes',     'Platinum', 45200.50),
  (5, 'Wendy Kim',       'Silver',   30000.00),
  (6, 'Sasha Petrov',    'Platinum', 12000.00),
  (7, 'Ravi Menon',      'Gold',     11500.00),
  (8, 'Chloe Ng',        'Platinum', 10001.00);
`;

const problem: Problem = {
  id: '003-platinum-spenders',
  slug: 'platinum-spenders',
  title: 'Platinum High-Spenders',
  difficulty: 'easy',
  topics: ['select-filter'],
  company: ['Amex', 'Capital One'],
  description: `
American Express's marketing team wants to target **Platinum-segment** customers whose **total spend exceeds $10,000**.

Return \`name\` and \`total_spend\` for those customers. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'customers',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'name', type: 'TEXT', example: 'Maya Rao' },
        { name: 'segment', type: 'TEXT', example: 'Platinum' },
        { name: 'total_spend', type: 'NUMERIC', example: '18500.00' },
      ],
    },
  ],
  expectedSql: `SELECT name, total_spend FROM customers WHERE segment = 'Platinum' AND total_spend > 10000;`,
  orderMatters: false,
  hints: [
    'You need both conditions to be true — combine them with `AND`.',
    'String comparisons in Postgres are case-sensitive: `Platinum` ≠ `platinum`.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT name, total_spend
FROM customers
WHERE segment = 'Platinum' AND total_spend > 10000;
\`\`\`
Combining filters with \`AND\` yields the intersection. Use \`OR\` when either side alone qualifies.
  `.trim(),
};

export default problem;
