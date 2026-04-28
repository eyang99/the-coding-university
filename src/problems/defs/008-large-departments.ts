import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE staff (
  id INT PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL
);
INSERT INTO staff VALUES
  (1, 'A', 'Engineering'), (2, 'B', 'Engineering'), (3, 'C', 'Engineering'),
  (4, 'D', 'Engineering'), (5, 'E', 'Engineering'), (6, 'F', 'Engineering'),
  (7, 'G', 'Sales'), (8, 'H', 'Sales'), (9, 'I', 'Sales'),
  (10, 'J', 'Sales'), (11, 'K', 'Sales'), (12, 'L', 'Sales'),
  (13, 'M', 'Marketing'), (14, 'N', 'Marketing'),
  (15, 'O', 'HR'), (16, 'P', 'HR'), (17, 'Q', 'HR'), (18, 'R', 'HR'),
  (19, 'S', 'HR'), (20, 'T', 'HR'),
  (21, 'U', 'Legal'), (22, 'V', 'Legal');
`;

const problem: Problem = {
  id: '008-large-departments',
  slug: 'large-departments',
  title: 'Departments with More Than 5 Employees',
  difficulty: 'easy',
  topics: ['aggregation'],
  company: ['Google', 'Meta'],
  description: `
Return each \`department\` and its \`headcount\`, but **only departments with more than 5 employees**.

Output columns: \`department\`, \`headcount\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'staff',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'name', type: 'TEXT', example: 'A' },
        { name: 'department', type: 'TEXT', example: 'Engineering' },
      ],
    },
  ],
  expectedSql: `SELECT department, COUNT(*) AS headcount FROM staff GROUP BY department HAVING COUNT(*) > 5;`,
  orderMatters: false,
  hints: [
    'Filter post-aggregation with `HAVING`, not `WHERE`.',
  ],
  solutionExplanation: `
\`\`\`sql
SELECT department, COUNT(*) AS headcount
FROM staff
GROUP BY department
HAVING COUNT(*) > 5;
\`\`\`
"more than 5" → \`> 5\` (strict). Watch this language in interviews.
  `.trim(),
};

export default problem;
