import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE employees (
  id INT PRIMARY KEY,
  name TEXT NOT NULL,
  salary NUMERIC NOT NULL,
  department TEXT NOT NULL
);
INSERT INTO employees VALUES
  (1, 'Alice Chen',     145000, 'Engineering'),
  (2, 'Bob Patel',       82000, 'Engineering'),
  (3, 'Carol Diaz',     120000, 'Sales'),
  (4, 'Devon Smith',     95000, 'Sales'),
  (5, 'Eli Khan',       210000, 'Engineering'),
  (6, 'Faye Liu',        62000, 'Support'),
  (7, 'Greg Park',      102000, 'Marketing'),
  (8, 'Hira Ahmed',      99500, 'Marketing'),
  (9, 'Ivan Costa',     180000, 'Sales'),
  (10, 'Jin Tanaka',     75000, 'Support');
`;

const problem: Problem = {
  id: '002-high-earners',
  slug: 'high-earners',
  title: 'High Earners',
  difficulty: 'easy',
  topics: ['select-filter'],
  company: ['Amazon', 'Google'],
  description: `
Return the **name** and **salary** of every employee earning **strictly more than $100,000**.

Output columns: \`name\`, \`salary\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'employees',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'name', type: 'TEXT', example: 'Alice Chen' },
        { name: 'salary', type: 'NUMERIC', example: '145000' },
        { name: 'department', type: 'TEXT', example: 'Engineering' },
      ],
    },
  ],
  expectedSql: `SELECT name, salary FROM employees WHERE salary > 100000;`,
  orderMatters: false,
  hints: [
    'Use a `WHERE` clause with the `>` operator (strict greater-than, not `>=`).',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT name, salary
FROM employees
WHERE salary > 100000;
\`\`\`
"Strictly more than" excludes the boundary — a common spot to slip up if you reach for \`>=\`.
  `.trim(),
};

export default problem;
