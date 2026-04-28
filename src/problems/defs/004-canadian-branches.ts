import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE bank_customers (
  id INT PRIMARY KEY,
  name TEXT NOT NULL,
  branch TEXT NOT NULL,
  country TEXT NOT NULL
);
INSERT INTO bank_customers VALUES
  (1, 'Aisha Brown',     'Toronto',    'Canada'),
  (2, 'Brian Wong',      'Vancouver',  'Canada'),
  (3, 'Carlos Mendes',   'London',     'UK'),
  (4, 'Diana Schaefer',  'Frankfurt',  'Germany'),
  (5, 'Erin O''Neill',   'Toronto',    'Canada'),
  (6, 'Farhan Ali',      'Vancouver',  'Canada'),
  (7, 'Grace Liu',       'Hong Kong',  'China'),
  (8, 'Hassan Al-Sayed', 'Dubai',      'UAE'),
  (9, 'Iris Cohen',      'Montreal',   'Canada'),
  (10, 'Juno Park',      'Toronto',    'Canada');
`;

const problem: Problem = {
  id: '004-canadian-branches',
  slug: 'canadian-branches',
  title: 'Toronto and Vancouver Customers',
  difficulty: 'easy',
  topics: ['select-filter'],
  company: ['HSBC', 'Capital One'],
  description: `
HSBC's Canadian branch operations team needs a list of customers banked at the **Toronto** or **Vancouver** branches.

Return \`name\` and \`branch\` for those customers. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'bank_customers',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'name', type: 'TEXT', example: 'Aisha Brown' },
        { name: 'branch', type: 'TEXT', example: 'Toronto' },
        { name: 'country', type: 'TEXT', example: 'Canada' },
      ],
    },
  ],
  expectedSql: `SELECT name, branch FROM bank_customers WHERE branch IN ('Toronto', 'Vancouver');`,
  orderMatters: false,
  hints: [
    "Two ways to write this: `branch = 'Toronto' OR branch = 'Vancouver'`, or the more compact `branch IN (...)`.",
  ],
  solutionExplanation: `
\`\`\`sql
SELECT name, branch
FROM bank_customers
WHERE branch IN ('Toronto', 'Vancouver');
\`\`\`
\`IN\` is shorthand for chained \`OR\`s — same result, less typing as the list grows.
  `.trim(),
};

export default problem;
