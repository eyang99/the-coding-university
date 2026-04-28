import { useMemo, useState } from 'react';
import type { Difficulty, Problem, Topic } from '../problems/schema';
import { primaryTopic, TOPIC_LABELS, TOPIC_ORDER } from '../problems/schema';

interface Props {
  problems: Problem[];
  selected: string | null;
  solved: Set<string>;
  onSelect: (id: string) => void;
}

export function ProblemList({ problems, selected, solved, onSelect }: Props) {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'' | Difficulty>('');
  const [topic, setTopic] = useState<'' | Topic>('');
  const [company, setCompany] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | 'solved' | 'unsolved'>('');

  const companies = useMemo(() => {
    const set = new Set<string>();
    for (const p of problems) for (const c of p.company) set.add(c);
    return [...set].sort();
  }, [problems]);

  const topics = useMemo(() => {
    const set = new Set<Topic>();
    for (const p of problems) for (const t of p.topics) set.add(t);
    return TOPIC_ORDER.filter((t) => set.has(t));
  }, [problems]);

  const filtered = problems.filter((p) => {
    if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (difficulty && p.difficulty !== difficulty) return false;
    if (topic && !p.topics.includes(topic as Topic)) return false;
    if (company && !p.company.includes(company)) return false;
    if (statusFilter === 'solved' && !solved.has(p.id)) return false;
    if (statusFilter === 'unsolved' && solved.has(p.id)) return false;
    return true;
  });

  const grouped = useMemo(() => {
    const m = new Map<Topic, Problem[]>();
    for (const p of filtered) {
      const t = primaryTopic(p);
      if (!m.has(t)) m.set(t, []);
      m.get(t)!.push(p);
    }
    return TOPIC_ORDER.flatMap((t) => {
      const items = m.get(t);
      return items && items.length ? [{ topic: t, items }] : [];
    });
  }, [filtered]);

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-eyebrow">Library</div>
        <div className="sidebar-subtitle">
          <span>{filtered.length} of {problems.length} shown</span>
        </div>
      </div>

      <div className="filter-bar">
        <input
          placeholder="Search…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flexBasis: '100%' }}
        />
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as '' | Difficulty)}>
          <option value="">All difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as '' | 'solved' | 'unsolved')}>
          <option value="">All status</option>
          <option value="solved">Solved</option>
          <option value="unsolved">Unsolved</option>
        </select>
        <select value={topic} onChange={(e) => setTopic(e.target.value as '' | Topic)}>
          <option value="">All topics</option>
          {topics.map((t) => (
            <option key={t} value={t}>{TOPIC_LABELS[t]}</option>
          ))}
        </select>
        <select value={company} onChange={(e) => setCompany(e.target.value)}>
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="problem-list">
        {grouped.length === 0 && (
          <div style={{ padding: 'var(--space-5)', color: 'var(--ink-3)', fontSize: 'var(--fs-sm)', fontStyle: 'italic' }}>
            No problems match these filters.
          </div>
        )}
        {grouped.map(({ topic: groupTopic, items }) => (
          <div key={groupTopic} className="problem-group">
            <div className="problem-group-header">
              <span className="problem-group-name">{TOPIC_LABELS[groupTopic]}</span>
              <span className="problem-group-count">
                {String(items.length).padStart(2, '0')}
              </span>
            </div>
            {items.map((p) => {
              const isSolved = solved.has(p.id);
              const num = p.id.split('-')[0];
              return (
                <div
                  key={p.id}
                  className={`problem-item ${selected === p.id ? 'active' : ''} ${isSolved ? 'solved' : ''}`}
                  onClick={() => onSelect(p.id)}
                >
                  <span className="problem-item-num">{num}</span>
                  <div>
                    <div className="problem-item-title">{p.title}</div>
                    <div className="problem-item-meta">
                      <span>{p.company[0]}</span>
                      {p.company.length > 1 && (
                        <>
                          <span className="dot">·</span>
                          <span>+{p.company.length - 1}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <span className={`difficulty ${p.difficulty}`}>{p.difficulty}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </aside>
  );
}
