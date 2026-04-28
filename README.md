# SQL Practice

A LeetCode/StrataScratch-style practice site focused on SQL interview problems sourced from real data-science/analyst interviews at FAANG, Capital One, Amex, HSBC, and other top firms.

- **In-browser Postgres** via [PGlite](https://pglite.dev) — no backend, no setup, full Postgres dialect (window functions, CTEs, recursive queries, `PERCENTILE_CONT`, etc.)
- **30 curated problems** spanning easy/medium/hard, with 1–2 hints each and a written solution
- **Live pass/fail feedback** with row-level diffs against expected output
- **Local progress** — solved state and your last attempt per problem persist in `localStorage`
- **Monaco editor** with SQL syntax highlighting and `⌘/Ctrl+Enter` to run

## Stack

Vite + React + TypeScript, PGlite (Web Worker), Monaco Editor, vanilla CSS with design tokens.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # comparator unit tests + problem integrity tests (30 problems × PGlite)
npm run build    # production build → dist/
```

## Deploy

Static site, deploys to Vercel with zero config:

1. Push to GitHub.
2. Import the repo on Vercel — defaults work (`vite build` → `dist`).

## Project Layout

```
src/
  engine/         PGlite worker, runner, result comparator (+ tests)
  problems/       30 problem definitions (each = TS module exporting a Problem)
  components/     React UI: Workbench, ProblemList, SqlEditor, ResultsPane, Tabs, Splitter
  storage/        localStorage progress adapter
  styles/         design tokens + app CSS
```

## Adding a Problem

1. Create `src/problems/defs/0NN-slug.ts` exporting a `Problem` (see [src/problems/schema.ts](src/problems/schema.ts) for the shape).
2. Append the import + entry to `src/problems/index.ts`.
3. Run `npm test` — the integrity test confirms your setup + expected SQL run cleanly in PGlite and self-compare.

The expected answer is stored as **`expectedSql`**, not a frozen result table — it's executed on every user run against the same seeded schema, so the expected output stays in sync if you ever edit the data.
