import type { Theme } from '../lib/theme';

interface Props {
  theme: Theme;
  onThemeChange: (t: Theme) => void;
  solvedCount: number;
  totalCount: number;
}

export function NavHeader({ theme, onThemeChange, solvedCount, totalCount }: Props) {
  return (
    <header className="nav-header">
      <div className="nav-brand">
        <span className="nav-mark" aria-hidden="true">[/]</span>
        <span className="nav-title">The Coding University</span>
        <span className="nav-tagline">SQL Interview Practice · Live Postgres in your browser</span>
      </div>

      <div className="nav-meta">
        <span className="nav-stat">
          <span className="nav-stat-label">Solved</span>
          <span className="nav-stat-value">
            {String(solvedCount).padStart(2, '0')}
            <span className="nav-stat-sep"> / </span>
            {String(totalCount).padStart(2, '0')}
          </span>
        </span>
        <button
          className="theme-toggle"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          onClick={() => onThemeChange(theme === 'light' ? 'dark' : 'light')}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? '☾' : '☀'}
        </button>
      </div>
    </header>
  );
}
