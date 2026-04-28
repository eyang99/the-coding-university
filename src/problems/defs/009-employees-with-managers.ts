import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE org (
  id INT PRIMARY KEY,
  name TEXT NOT NULL,
  manager_id INT REFERENCES org(id)
);
INSERT INTO org VALUES
  (1, 'Tim Cook',     NULL),
  (2, 'Jeff Williams', 1),
  (3, 'Luca Maestri',  1),
  (4, 'Deirdre OBrien', 2),
  (5, 'Sabih Khan',    2),
  (6, 'John Ternus',   2),
  (7, 'Kate Adams',    3);
`;

const problem: Problem = {
  id: '009-employees-with-managers',
  slug: 'employees-with-managers',
  title: 'Employees and Their Managers',
  difficulty: 'easy',
  topics: ['joins'],
  company: ['Apple', 'Microsoft'],
  description: `
For each employee who **has a manager**, return their name alongside their manager's name.

Output columns: \`employee\`, \`manager\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'org',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'name', type: 'TEXT', example: 'Tim Cook' },
        { name: 'manager_id', type: 'INT (nullable)', example: 'NULL for CEO' },
      ],
    },
  ],
  expectedSql: `
SELECT e.name AS employee, m.name AS manager
FROM org e
JOIN org m ON e.manager_id = m.id;
  `.trim(),
  orderMatters: false,
  hints: [
    'This is a self-join — the same `org` table aliased twice (once as employee, once as manager).',
    'An `INNER JOIN` automatically excludes the CEO row, where `manager_id IS NULL`.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT e.name AS employee, m.name AS manager
FROM org e
JOIN org m ON e.manager_id = m.id;
\`\`\`
The same physical table joined to itself with two aliases — \`e\` for the employee row, \`m\` for that employee's manager row.
  `.trim(),
};

export default problem;
