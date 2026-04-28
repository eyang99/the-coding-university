import { useEffect, useState } from 'react';
import type { Problem } from '../problems/schema';
import { compare } from '../engine/compare';
import type { CompareOutcome, ResultSet } from '../engine/types';
import { previewQuery, runQuery } from '../engine/runner';
import { getAttempt, markSolved, saveAttempt } from '../storage/progress';
import { LANGUAGE_LABELS, type Language } from '../lib/language';
import { ProblemTabs } from './ProblemTabs';
import { ResultsPane } from './ResultsPane';
import { Split } from './Splitter';
import { SqlEditor } from './SqlEditor';
import { StatusBadge, type Status } from './StatusBadge';

interface Props {
  problem: Problem;
  onSolved: (id: string) => void;
  isSolved: boolean;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  theme: 'dark' | 'light';
}

const DEFAULT_STARTER = 'SELECT \nFROM \nWHERE \n;';

function starterFor(problem: Problem): string {
  return problem.starterSql ?? DEFAULT_STARTER;
}

export function Workbench({
  problem,
  onSolved,
  isSolved,
  language,
  onLanguageChange,
  theme,
}: Props) {
  const [sql, setSql] = useState<string>(
    () => getAttempt(problem.id) ?? starterFor(problem)
  );
  const [status, setStatus] = useState<Status>('idle');
  const [user, setUser] = useState<ResultSet | undefined>();
  const [expected, setExpected] = useState<ResultSet | undefined>();
  const [errorMessage, setErrorMessage] = useState<string | undefined>();
  const [outcome, setOutcome] = useState<CompareOutcome | undefined>();
  /** When true, the result is from a Preview run (no comparison, no expected). */
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    setSql(getAttempt(problem.id) ?? starterFor(problem));
    setStatus('idle');
    setUser(undefined);
    setExpected(undefined);
    setErrorMessage(undefined);
    setOutcome(undefined);
    setPreviewMode(false);
  }, [problem.id]);

  useEffect(() => {
    saveAttempt(problem.id, sql);
  }, [problem.id, sql]);

  const resetResults = () => {
    setUser(undefined);
    setExpected(undefined);
    setErrorMessage(undefined);
    setOutcome(undefined);
  };

  const handlePreview = async () => {
    if (status === 'running') return;
    setStatus('running');
    resetResults();
    setPreviewMode(true);

    const resp = await previewQuery({
      setupSql: problem.setupSql,
      userSql: sql,
    });

    if (resp.kind !== 'query') return; // type guard
    if (resp.ok) {
      setUser(resp.user);
      setStatus('preview');
    } else {
      setErrorMessage(resp.message);
      setStatus('error');
    }
  };

  const handleSubmit = async () => {
    if (status === 'running') return;
    setStatus('running');
    resetResults();
    setPreviewMode(false);

    const resp = await runQuery({
      setupSql: problem.setupSql,
      userSql: sql,
      expectedSql: problem.expectedSql,
      verifySql: problem.verifySql,
    });

    if (resp.kind === 'fatal') {
      setStatus('error');
      setErrorMessage(resp.message);
      return;
    }
    if (resp.kind === 'user-error') {
      setStatus('error');
      setErrorMessage(resp.message);
      setExpected(resp.expected);
      return;
    }

    const result = compare(resp.user, resp.expected, { orderMatters: problem.orderMatters });
    setUser(resp.user);
    setExpected(resp.expected);
    setOutcome(result);
    if (result.ok) {
      setStatus('passed');
      markSolved(problem.id);
      onSolved(problem.id);
    } else {
      setStatus('failed');
    }
  };

  const handleReset = () => {
    setSql(starterFor(problem));
  };

  return (
    <div className="workbench">
      <Split direction="horizontal" initial={45}>
        <ProblemTabs
          problem={problem}
          solved={isSolved || status === 'passed'}
          language={language}
        />
        <Split direction="vertical" initial={55}>
          <div className="editor-pane">
            <div className="editor-toolbar">
              <div className="dialect-toggle" role="radiogroup" aria-label="SQL dialect">
                {(['postgres', 'mysql'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    role="radio"
                    aria-checked={language === lang}
                    className={`dialect-option ${language === lang ? 'active' : ''}`}
                    onClick={() => onLanguageChange(lang)}
                  >
                    {LANGUAGE_LABELS[lang]}
                  </button>
                ))}
              </div>
              <div className="spacer" />
              <StatusBadge status={status} />
              <button onClick={handleReset} disabled={status === 'running'}>
                Revert
              </button>
              <button onClick={handlePreview} disabled={status === 'running'}>
                Preview
              </button>
              <button className="primary" onClick={handleSubmit} disabled={status === 'running'}>
                Submit ↵
              </button>
            </div>
            {language === 'mysql' && (
              <div className="dialect-banner">
                <strong>MySQL syntax mode.</strong> The editor highlights MySQL keywords, but
                execution still runs through the in-browser <em>Postgres</em> engine. Most
                queries (SELECT, JOIN, GROUP BY, window functions, CTEs) work in both. MySQL-only
                functions like <code>DATE_FORMAT</code> or <code>GROUP_CONCAT</code> will throw —
                switch to PostgreSQL for full dialect support.
              </div>
            )}
            <SqlEditor
              value={sql}
              onChange={setSql}
              onRun={handleSubmit}
              language={language}
              theme={theme}
            />
          </div>
          <ResultsPane
            status={status}
            user={user}
            expected={expected}
            errorMessage={errorMessage}
            outcome={outcome}
            verifyMode={!!problem.verifySql && !previewMode}
            previewMode={previewMode}
          />
        </Split>
      </Split>
    </div>
  );
}
