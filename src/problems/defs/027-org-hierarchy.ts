import type { Problem } from '../schema';

const setupSql = `
CREATE TABLE org_chart (
  id INT PRIMARY KEY,
  name TEXT NOT NULL,
  manager_id INT REFERENCES org_chart(id)
);
INSERT INTO org_chart VALUES
  (1, 'CEO',         NULL),
  (2, 'COO',          1),
  (3, 'CFO',          1),
  (4, 'VP Eng',       2),
  (5, 'VP Ops',       2),
  (6, 'Director Backend', 4),
  (7, 'Director Frontend', 4),
  (8, 'EM Auth',      6),
  (9, 'EM Payments',  6),
  (10, 'EM Web',      7);
`;

const problem: Problem = {
  id: '027-org-hierarchy',
  slug: 'recursive-org-hierarchy',
  title: 'Distance to CEO',
  difficulty: 'hard',
  topics: ['cte'],
  company: ['Apple', 'Google'],
  description: `
For every employee, return the **number of management hops to the CEO** (the row whose \`manager_id IS NULL\`). The CEO has \`distance_to_ceo = 0\`.

Output columns: \`id\`, \`name\`, \`distance_to_ceo\`. Order does not matter.
  `.trim(),
  setupSql,
  schemaPreview: [
    {
      name: 'org_chart',
      columns: [
        { name: 'id', type: 'INT', example: '1' },
        { name: 'name', type: 'TEXT', example: 'CEO' },
        { name: 'manager_id', type: 'INT (nullable)', example: 'NULL = CEO' },
      ],
    },
  ],
  expectedSql: `
WITH RECURSIVE chain AS (
  SELECT id, name, 0 AS distance_to_ceo
  FROM org_chart
  WHERE manager_id IS NULL
  UNION ALL
  SELECT o.id, o.name, c.distance_to_ceo + 1
  FROM org_chart o
  JOIN chain c ON o.manager_id = c.id
)
SELECT id, name, distance_to_ceo FROM chain;
  `.trim(),
  orderMatters: false,
  hints: [
    'Recursive CTE: anchor = CEO row (distance 0). Recursive step = join the chain to direct reports of whoever is already in the chain, incrementing distance.',
    "`UNION ALL` is required between the anchor and recursive members of `WITH RECURSIVE`.",
  ],
  solutionExplanation: `
\`\`\`sql
WITH RECURSIVE chain AS (
  SELECT id, name, 0 AS distance_to_ceo
  FROM org_chart WHERE manager_id IS NULL
  UNION ALL
  SELECT o.id, o.name, c.distance_to_ceo + 1
  FROM org_chart o JOIN chain c ON o.manager_id = c.id
)
SELECT id, name, distance_to_ceo FROM chain;
\`\`\`

The recursive member references the CTE itself (\`chain\`). Postgres re-runs it until no new rows are produced. Anchor + recursive step is the universal pattern for tree traversal.
  `.trim(),
};

export default problem;
