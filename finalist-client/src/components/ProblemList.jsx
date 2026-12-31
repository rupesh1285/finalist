import { memo } from 'react';
import data from '../data/problems.json';
import { slugOf } from '../utils/problems';
import { kind } from '../utils/topics';

const JUDGED = new Set(data.judged);

const Row = memo(function Row({ problem, index, solved, starred, hints, onOpen, onSolve, onStar, onTag }) {
  const id = String(problem._id), level = problem.difficulty.toLowerCase(), tags = problem.tags || [];
  return (
    <li className={`row ${solved ? 'done' : ''}`} style={{ '--i': Math.min(index, 16) }}>
      <button type="button" className="tick" aria-pressed={solved} aria-label={`${problem.title}: solved`} onClick={() => onSolve(id)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m6.5 12.5 3.8 3.8 7.4-8.4" /></svg>
      </button>
      <span className="row-no">{problem.problemNumber}</span>
      <a href={`/problems/${slugOf(problem.title)}`} onClick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); onOpen(problem); }}>
        <span className="row-title">{problem.title}</span>
        {JUDGED.has(problem.title) && <span className="judged" data-tooltip="Has a judge: submit against hidden tests"><i className="ri-flask-line" aria-hidden="true" /><span className="sr">has a judge</span></span>}
      </a>
      <span className="row-tags">{hints && tags.slice(0, 3).map((t) => <button key={t} type="button" className={kind(t)} onClick={() => onTag(t)}>{t}</button>)}</span>
      <span className={`diff ${level}`}>{problem.difficulty}</span>
      <button type="button" className="star" aria-pressed={starred} aria-label={`${problem.title}: starred`} onClick={() => onStar(id)}><i className={starred ? 'ri-star-fill' : 'ri-star-line'} aria-hidden="true" /></button>
    </li>
  );
});

const Head = ({ by, sort, onSort, children }) => {
  const on = sort.by === by;
  return <button type="button" className={on ? 'on' : ''} onClick={() => onSort({ by, up: on ? !sort.up : true })} aria-label={`Sort by ${children}`}>{children}<i className={on && !sort.up ? 'ri-arrow-down-line' : 'ri-arrow-up-line'} aria-hidden="true" /></button>;
};

export default memo(function ProblemList({ problems, solved, starred, sort, onSort, hints, onHints, filterKey, onOpen, onSolve, onStar, onTag, onReset }) {
  return (
    <div className="table">
      <div className="table-head">
        <span aria-hidden="true" /><Head by="no" sort={sort} onSort={onSort}>#</Head><Head by="title" sort={sort} onSort={onSort}>Title</Head>
        <button type="button" onClick={onHints} aria-pressed={hints}>{hints ? 'Hide topics' : 'Show topics'}</button><Head by="level" sort={sort} onSort={onSort}>Difficulty</Head><span aria-hidden="true" />
      </div>
      {problems.length ? (
        <ul key={filterKey}>{problems.map((p, i) => <Row key={p._id} problem={p} index={i} solved={solved.has(String(p._id))} starred={starred.has(String(p._id))} hints={hints} onOpen={onOpen} onSolve={onSolve} onStar={onStar} onTag={onTag} />)}</ul>
      ) : <div className="empty"><p>No problem matches these filters.</p><button type="button" className="btn" onClick={onReset}>Clear filters</button></div>}
    </div>
  );
});
