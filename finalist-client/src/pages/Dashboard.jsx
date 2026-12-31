import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ActivityHeatmap from '../components/ActivityHeatmap';
import FilterBar from '../components/FilterBar';
import Logo from '../components/Logo';
import Navbar from '../components/Navbar';
import ProblemList from '../components/ProblemList';
import ProgressCard from '../components/ProgressCard';
import StreakWidget from '../components/StreakWidget';
import Today from '../components/Today';
import TopicCluster from '../components/TopicCluster';
import { LEVELS, stored } from '../utils/problems';
import useLibrary from '../utils/useLibrary';
import useTimeSpent from '../utils/useTimeSpent';
import useTooltip from '../utils/useTooltip';
import '../dashboard.css';

const useSaved = (key, fallback) => {
  const [value, setValue] = useState(() => localStorage.getItem(key) || fallback);
  return [value, useCallback((v) => { setValue(v); localStorage.setItem(key, v); }, [key])];
};
const ORDER = { no: (a, b) => a.problemNumber - b.problemNumber, title: (a, b) => a.title.localeCompare(b.title), level: (a, b) => LEVELS.indexOf(a.difficulty) - LEVELS.indexOf(b.difficulty) || a.problemNumber - b.problemNumber };

export default function Dashboard() {
  const lib = useLibrary(), { problems, solved, starred } = lib;
  useTooltip(); useTimeSpent();
  const [search, setSearch] = useState(''), query = useDeferredValue(search).trim().toLowerCase();
  const [level, setLevel] = useSaved('finalist_diff', 'Difficulty'), [status, setStatus] = useSaved('finalist_status', 'All Problems'), [hints, setHints] = useSaved('finalist_hints', 'on');
  const [sort, setSort] = useState({ by: 'no', up: true });
  const [tags, setTags] = useState(() => stored('finalist_tags', []).filter((t) => typeof t === 'string'));
  useEffect(() => localStorage.setItem('finalist_tags', JSON.stringify(tags)), [tags]);

  const [params, setParams] = useSearchParams(), asked = params.get('topic'); // from the roadmap or Ctrl+K
  const [taken, setTaken] = useState(null);
  if (asked !== taken) { setTaken(asked); if (asked) { setTags([asked]); setLevel('Difficulty'); setStatus('All Problems'); setSearch(''); } }
  useEffect(() => { if (asked) { setParams({}, { replace: true }); document.querySelector('.filters')?.scrollIntoView({ block: 'start' }); } }, [asked, setParams]);

  const onTag = useCallback((tag) => setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag])), []);
  const onClearTags = useCallback(() => setTags([]), []);
  const onHints = useCallback(() => setHints(hints === 'on' ? 'off' : 'on'), [hints, setHints]);
  const counts = useMemo(() => { const m = new Map(); for (const p of problems) for (const t of p.tags || []) m.set(t, (m.get(t) || 0) + 1); return m; }, [problems]);
  const shown = useMemo(() => problems.filter((p) => {
    const id = String(p._id);
    return (p.title.toLowerCase().includes(query) || String(p.problemNumber) === query)
      && (level === 'Difficulty' || p.difficulty === level)
      && (status === 'All Problems' || (status === 'Solved' ? solved.has(id) : status === 'Unsolved' ? !solved.has(id) : starred.has(id)))
      && (!tags.length || p.tags?.some((t) => tags.includes(t)));
  }).sort((a, b) => (sort.up ? 1 : -1) * ORDER[sort.by](a, b)), [problems, query, level, status, solved, starred, tags, sort]);
  const reset = useCallback(() => { setSearch(''); setLevel('Difficulty'); setStatus('All Problems'); setTags([]); }, [setLevel, setStatus]);

  return (
    <div className="app">
      <Navbar userProfile={lib.profile} streak={lib.analytics.streak?.current || 0} />
      {problems.length ? (
        <main className="home">
          <h1 className="sr">Problems</h1>
          <div className="home-main">
            <Today problems={problems} solved={solved} onOpen={lib.onOpen} />
            <FilterBar search={search} onSearch={setSearch} level={level} onLevel={setLevel} status={status} onStatus={setStatus} tags={tags} counts={counts} onTag={onTag} onClearTags={onClearTags} shown={shown.length} total={problems.length} onReset={reset} />
            <ProblemList problems={shown} solved={solved} starred={starred} sort={sort} onSort={setSort} hints={hints === 'on'} onHints={onHints} filterKey={`${query}|${level}|${status}|${tags}|${sort.by}${sort.up}`} onOpen={lib.onOpen} onSolve={lib.onSolve} onStar={lib.onStar} onTag={onTag} onReset={reset} />
          </div>
          <aside className="rail" aria-label="Your activity">
            <ProgressCard problems={problems} solved={solved} level={level} onLevel={setLevel} />
            <StreakWidget data={lib.analytics} />
            <ActivityHeatmap data={lib.analytics} />
            <TopicCluster data={lib.analytics} tags={tags} onTag={onTag} />
          </aside>
        </main>
      ) : (
        <main className="wait" role="status">
          {lib.failed ? <><p>The problems did not load.</p><button type="button" className="btn main" onClick={lib.load}>Try again</button></> : <><Logo word={false} className="busy" /><p>Loading your problems</p></>}
        </main>
      )}
    </div>
  );
}
