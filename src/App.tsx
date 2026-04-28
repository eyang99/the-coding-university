import { useEffect, useState } from 'react';
import { NavHeader } from './components/NavHeader';
import { ProblemList } from './components/ProblemList';
import { Workbench } from './components/Workbench';
import { problems } from './problems';
import { getSolved } from './storage/progress';
import { loadLanguage, saveLanguage, type Language } from './lib/language';
import { loadTheme, saveTheme, type Theme } from './lib/theme';

export function App() {
  const [selectedId, setSelectedId] = useState<string | null>(problems[0]?.id ?? null);
  const [solved, setSolved] = useState<Set<string>>(() => getSolved());
  const [language, setLanguage] = useState<Language>(() => loadLanguage());
  const [theme, setTheme] = useState<Theme>(() => loadTheme());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveLanguage(language);
  }, [language]);

  const selected = problems.find((p) => p.id === selectedId) ?? null;

  const handleSolved = (id: string) => {
    setSolved((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  return (
    <div className="app">
      <NavHeader
        theme={theme}
        onThemeChange={setTheme}
        solvedCount={solved.size}
        totalCount={problems.length}
      />
      <div className="app-body">
        <ProblemList
          problems={problems}
          selected={selectedId}
          solved={solved}
          onSelect={setSelectedId}
        />
        {selected ? (
          <Workbench
            key={selected.id}
            problem={selected}
            isSolved={solved.has(selected.id)}
            onSolved={handleSolved}
            language={language}
            onLanguageChange={setLanguage}
            theme={theme}
          />
        ) : (
          <div className="workbench-empty">Select a problem from the sidebar.</div>
        )}
      </div>
    </div>
  );
}
