import { memo, useCallback, useDeferredValue, useMemo, useState } from 'react';
import FilterBar from './FilterBar';
import ProblemList from './ProblemList';
import ProgressHeader from './ProgressHeader';

const useSaved = (key, fallback) => {
  const [value, setValue] = useState(() => localStorage.getItem(key) || fallback);
  return [value, useCallback((v) => { setValue(v); localStorage.setItem(key, v); }, [key])];
};

export default memo(function ProblemExplorer({ problems, solvedIds, starredIds, tags, onTag, onClearTags, onOpen, onSolve, onStar }) {
  const [search, setSearch] = useState(''), query = useDeferredValue(search).trim().toLowerCase();
  const [level, setLevel] = useSaved('finalist_diff', 'Difficulty'), [status, setStatus] = useSaved('finalist_status', 'All Problems');
  const solved = useMemo(() => new Set(solvedIds), [solvedIds]), starred = useMemo(() => new Set(starredIds), [starredIds]);
  const allTags = useMemo(() => [...new Set(problems.flatMap((p) => p.tags || []))].sort(), [problems]);

  const shown = useMemo(() => problems.filter((p) => {
    const id = String(p._id);
    return (p.title.toLowerCase().includes(query) || String(p.problemNumber) === query)
      && (level === 'Difficulty' || p.difficulty === level)
      && (status === 'All Problems' || (status === 'Solved' ? solved.has(id) : status === 'Unsolved' ? !solved.has(id) : starred.has(id)))
      && (!tags.length || p.tags?.some((t) => tags.includes(t)));
  }), [problems, query, level, status, solved, starred, tags]);
  const reset = () => { setSearch(''); setLevel('Difficulty'); setStatus('All Problems'); onClearTags(); };

  return (
    <div className="explore">
      <ProgressHeader problems={problems} solved={solved} onOpen={onOpen} level={level} onLevel={setLevel} />
      <FilterBar search={search} onSearch={setSearch} level={level} onLevel={setLevel} status={status} onStatus={setStatus} tags={tags} allTags={allTags} onTag={onTag} onClearTags={onClearTags} />
      <p className="sr" role="status">{shown.length} problems shown</p>
      <ProblemList problems={shown} solved={solved} starred={starred} filterKey={`${query}|${level}|${status}|${tags}`} onOpen={onOpen} onSolve={onSolve} onStar={onStar} onReset={reset} />
    </div>
  );
});
