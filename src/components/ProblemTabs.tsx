import { useEffect, useState } from 'react';
import type { Problem } from '../problems/schema';
import { TOPIC_LABELS } from '../problems/schema';
import { renderMarkdown } from '../lib/markdown';
import { SchemaTable } from './SchemaTable';
import { previewTables } from '../engine/runner';
import type { ResultSet } from '../engine/types';
import type { Language } from '../lib/language';

interface Props {
  problem: Problem;
  solved: boolean;
  language: Language;
}

type PreviewMap = Record<string, ResultSet | { error: string }>;

export function ProblemTabs({ problem, solved, language }: Props) {
  const [revealedHints, setRevealedHints] = useState<Set<number>>(new Set());
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [preview, setPreview] = useState<PreviewMap | null>(null);

  useEffect(() => {
    setRevealedHints(new Set());
    setSolutionRevealed(false);
    setPreview(null);
    let cancelled = false;
    const tableNames = problem.schemaPreview.map((t) => t.name);
    if (tableNames.length === 0) return;
    previewTables(problem.setupSql, tableNames, 5).then((tables) => {
      if (!cancelled) setPreview(tables);
    });
    return () => {
      cancelled = true;
    };
  }, [problem.id, problem.setupSql, problem.schemaPreview]);

  const toggleHint = (i: number) => {
    setRevealedHints((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const showSolution = solved || solutionRevealed;

  return (
    <div className="problem-pane">
      <article className="problem-content">
        <div className="problem-meta-line">
          <span className="num">№ {problem.id.split('-')[0]}</span>
          <span className="sep">/</span>
          <span className={`difficulty ${problem.difficulty}`}>{problem.difficulty}</span>
          <span className="sep">/</span>
          <span>{TOPIC_LABELS[problem.topics[0]]}</span>
        </div>
        <div className="problem-header">
          <h1>{problem.title}</h1>
        </div>
        <div className="tag-line">
          {problem.company.map((c) => (
            <span key={c} className="tag company">{c}</span>
          ))}
          {problem.topics.map((t) => (
            <span key={t} className="tag topic">{TOPIC_LABELS[t]}</span>
          ))}
        </div>

        <section className="problem-section">
          <div
            className="prose"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(problem.description) }}
          />
        </section>

        <section className="problem-section">
          <h2>Tables</h2>
          <p className="section-note">
            Recreated and seeded fresh on every run. Preview rows below come straight from PGlite —
            this is exactly what your query will see.
          </p>
          {problem.schemaPreview.map((t) => (
            <SchemaTable
              key={t.name}
              table={t}
              preview={preview ? preview[t.name] : undefined}
            />
          ))}
        </section>

        <section className="problem-section">
          <h2>Hints</h2>
          {problem.hints.map((hint, i) => {
            const roman = ['I', 'II', 'III', 'IV'][i] ?? String(i + 1);
            const open = revealedHints.has(i);
            return (
              <div key={i} className="hint">
                <button className="hint-toggle" onClick={() => toggleHint(i)}>
                  {open ? '−' : '+'}  Hint {roman}
                </button>
                {open && (
                  <div
                    className="hint-body"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(hint) }}
                  />
                )}
              </div>
            );
          })}
        </section>

        <section className="problem-section">
          <h2>Solution</h2>
          {!showSolution ? (
            <div className="solution-gate">
              <p>
                Solution is hidden until you submit a passing answer. You can reveal it anyway —
                no judgment.
              </p>
              <button onClick={() => setSolutionRevealed(true)}>Reveal solution</button>
            </div>
          ) : (
            <div className="prose">
              <div dangerouslySetInnerHTML={{ __html: renderMarkdown(problem.solutionExplanation) }} />
              {language === 'mysql' && problem.mysqlSolution && (
                <>
                  <h3>MySQL equivalent</h3>
                  <div dangerouslySetInnerHTML={{ __html: renderMarkdown(problem.mysqlSolution) }} />
                </>
              )}
            </div>
          )}
        </section>
      </article>
    </div>
  );
}
