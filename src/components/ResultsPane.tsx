import type { ResultSet } from '../engine/types';
import type { CompareOutcome } from '../engine/types';

interface Props {
  status: 'idle' | 'running' | 'preview' | 'passed' | 'failed' | 'error';
  user?: ResultSet;
  expected?: ResultSet;
  errorMessage?: string;
  outcome?: CompareOutcome;
  /** When true, shown tables represent the verify-query state after a DML executed. */
  verifyMode?: boolean;
  /** When true, the user is just previewing — no comparison happened. */
  previewMode?: boolean;
}

function formatCell(v: unknown): { text: string; isNull: boolean } {
  if (v === null || v === undefined) return { text: 'NULL', isNull: true };
  if (typeof v === 'bigint') return { text: v.toString(), isNull: false };
  if (v instanceof Date) return { text: v.toISOString(), isNull: false };
  if (typeof v === 'object') return { text: JSON.stringify(v), isNull: false };
  return { text: String(v), isNull: false };
}

function ResultTable({
  data,
  diffRows,
}: {
  data: ResultSet;
  diffRows?: Set<number>;
}) {
  if (data.rows.length === 0) {
    return (
      <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', padding: 'var(--space-2)' }}>
        (no rows)
      </div>
    );
  }
  return (
    <table className="results-table">
      <thead>
        <tr>
          {data.columns.map((c, i) => (
            <th key={i}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.rows.map((row, i) => (
          <tr key={i} className={diffRows?.has(i) ? 'diff' : ''}>
            {row.map((v, j) => {
              const { text, isNull } = formatCell(v);
              return (
                <td key={j} className={isNull ? 'null' : ''}>
                  {text}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ResultsPane({ status, user, expected, errorMessage, outcome, verifyMode, previewMode }: Props) {
  const yourLabel = verifyMode
    ? 'Resulting State (Your DML)'
    : previewMode
    ? 'Preview Output'
    : 'Your Output';
  const expectedLabel = verifyMode ? 'Resulting State (Canonical)' : 'Expected Output';
  if (status === 'idle') {
    return (
      <div className="results">
        <div className="results-message pending">
          Compose your query, then press <code>Preview</code> to peek or <code>Submit</code> to grade — or <code>⌘ ↵</code> / <code>Ctrl ↵</code>.
        </div>
      </div>
    );
  }

  if (status === 'running') {
    return (
      <div className="results">
        <div className="results-message pending">Computing against in-memory Postgres…</div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="results">
        <div className="results-message fail">
          <strong>Exception thrown.</strong>
          <pre>{errorMessage}</pre>
        </div>
        {expected && (
          <>
            <div className="results-section-title">{expectedLabel}</div>
            <ResultTable data={expected} />
          </>
        )}
      </div>
    );
  }

  const diffSet =
    outcome && !outcome.ok && outcome.diffRows ? new Set(outcome.diffRows) : undefined;

  return (
    <div className="results">
      {status === 'preview' && (
        <div className="results-message pending">
          <strong>Preview.</strong> {user?.rows.length ?? 0}{' '}
          {(user?.rows.length ?? 0) === 1 ? 'row' : 'rows'} returned — not yet submitted for grading.
        </div>
      )}
      {status === 'passed' && (
        <div className="results-message success">
          <strong>Verified.</strong> Your output matches the canonical solution.
        </div>
      )}
      {status !== 'passed' && status !== 'preview' && outcome && !outcome.ok && (
        <div className="results-message fail">
          <strong>Mismatch.</strong> {outcome.reason}
        </div>
      )}

      {user && (
        <>
          <div className="results-section-title">{yourLabel}</div>
          <ResultTable data={user} diffRows={diffSet} />
        </>
      )}
      {expected && status === 'failed' && (
        <>
          <div className="results-section-title">{expectedLabel}</div>
          <ResultTable data={expected} />
        </>
      )}
    </div>
  );
}
