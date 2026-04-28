import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE branches (
  id INT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL
);
INSERT INTO branches VALUES
  (1, 'Downtown',  'Toronto'),
  (2, 'King St',   'Toronto'),
  (3, 'Robson',    'Vancouver'),
  (4, 'Bay St',    'Toronto'),
  (5, 'Granville', 'Vancouver');

CREATE TABLE loans (
  id INT PRIMARY KEY,
  branch_id INT NOT NULL REFERENCES branches(id),
  principal NUMERIC NOT NULL,
  status TEXT NOT NULL  -- 'active' or 'closed'
);
INSERT INTO loans VALUES
  (1, 1, 250000, 'active'),
  (2, 1, 800000, 'active'),
  (3, 1, 50000,  'closed'),
  (4, 2, 600000, 'active'),
  (5, 2, 450000, 'closed'),
  (6, 3, 300000, 'active'),
  (7, 3, 250000, 'active'),
  (8, 3, 600000, 'active'),
  (9, 4, 100000, 'active'),
  (10, 5, 1500000, 'active');
`;

const problem: Problem = {
  id: '024-branch-loan-exposure',
  slug: 'branch-loan-exposure',
  title: 'Branch Loan Exposure Above $1M',
  difficulty: 'medium',
  topics: ['joins', 'aggregation'],
  company: ['HSBC', 'BMO'],
  description: `
Compute each branch's **active loan exposure** (total principal of loans with \`status = 'active'\`) and return only branches with exposure **strictly greater than $1,000,000**.

Output columns: \`branch_name\`, \`city\`, \`exposure\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    { name: 'branches', columns: [
      { name: 'id', type: 'INT', example: '1' },
      { name: 'name', type: 'TEXT', example: 'Downtown' },
      { name: 'city', type: 'TEXT', example: 'Toronto' },
    ]},
    { name: 'loans', columns: [
      { name: 'id', type: 'INT', example: '1' },
      { name: 'branch_id', type: 'INT', example: '1' },
      { name: 'principal', type: 'NUMERIC', example: '250000' },
      { name: 'status', type: 'TEXT', example: 'active | closed' },
    ]},
  ],
  expectedSql: `
SELECT b.name AS branch_name, b.city, SUM(l.principal) AS exposure
FROM branches b
JOIN loans l ON l.branch_id = b.id
WHERE l.status = 'active'
GROUP BY b.id, b.name, b.city
HAVING SUM(l.principal) > 1000000;
  `.trim(),
  orderMatters: false,
  hints: [
    "Filter `status = 'active'` in `WHERE` (before grouping) so only active loans contribute to the sum.",
    "Apply the $1M threshold in `HAVING` since it's a condition on the aggregate.",
  ],
  solutionExplanation: `
\`\`\`sql
SELECT b.name, b.city, SUM(l.principal) AS exposure
FROM branches b
JOIN loans l ON l.branch_id = b.id
WHERE l.status = 'active'
GROUP BY b.id, b.name, b.city
HAVING SUM(l.principal) > 1000000;
\`\`\`

Including \`b.id\` in \`GROUP BY\` (even though we don't select it) is a defensive habit — protects against name collisions across branches.
  `.trim(),
};

export default problem;
