import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE emps (
  id INT PRIMARY KEY,
  name TEXT NOT NULL,
  dept TEXT NOT NULL,
  salary NUMERIC NOT NULL
);
INSERT INTO emps VALUES
  (1, 'Ana',   'Eng',  120000),
  (2, 'Ben',   'Eng',   90000),
  (3, 'Cy',    'Eng',  150000),
  (4, 'Dee',   'Eng',  100000),
  (5, 'Eli',   'Sales', 70000),
  (6, 'Fae',   'Sales', 95000),
  (7, 'Gigi',  'Sales', 60000),
  (8, 'Hank',  'HR',    65000),
  (9, 'Iris',  'HR',    72000);
`;

const problem: Problem = {
  id: '018-above-dept-avg',
  slug: 'salaries-above-dept-avg',
  title: 'Salaries Above Department Average',
  difficulty: 'medium',
  topics: ['window-functions', 'subqueries'],
  company: ['Google', 'LinkedIn'],
  description: `
Return every employee whose **salary exceeds the average salary in their department**.

Output columns: \`name\`, \`dept\`, \`salary\`, \`dept_avg\` (rounded to 2 decimal places). Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'emps',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'name', type: 'TEXT', example: 'Ana' },
        { name: 'dept', type: 'TEXT', example: 'Eng' },
        { name: 'salary', type: 'NUMERIC', example: '120000.00' },
      ],
    },
  ],
  expectedSql: `
WITH with_avg AS (
  SELECT name, dept, salary,
         ROUND(AVG(salary) OVER (PARTITION BY dept)::numeric, 2) AS dept_avg
  FROM emps
)
SELECT name, dept, salary, dept_avg
FROM with_avg
WHERE salary > dept_avg;
  `.trim(),
  orderMatters: false,
  hints: [
    'A window function lets you compare each row to a per-group statistic without a separate join: `AVG(salary) OVER (PARTITION BY dept)`.',
    "Postgres won't let you filter on a window result in the same `SELECT` it's defined — wrap it in a CTE or subquery.",
  ],
  solutionExplanation: `
\`\`\`sql
WITH with_avg AS (
  SELECT name, dept, salary,
         ROUND(AVG(salary) OVER (PARTITION BY dept)::numeric, 2) AS dept_avg
  FROM emps
)
SELECT * FROM with_avg WHERE salary > dept_avg;
\`\`\`

Equivalent with a correlated subquery — the window-function version is usually cleaner and faster.
  `.trim(),
};

export default problem;
