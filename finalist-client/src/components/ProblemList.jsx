import { memo } from 'react';
import { slugOf } from '../utils/problems';

const Row = memo(function Row({ problem, index, solved, starred, onOpen, onSolve, onStar }) {
  const id = String(problem._id), level = problem.difficulty.toLowerCase();
  return (
    <li className={`row ${solved ? 'done' : ''}`} style={{ '--i': Math.min(index, 14) }}>
      <button type="button" className="tick" aria-pressed={solved} aria-label={`${problem.title}: solved`} onClick={(e) => onSolve(e, id)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m6 12.5 4 4 8-9" /></svg>
      </button>
      <a href={`/problems/${slugOf(problem.title)}`} onClick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); onOpen(problem); }}>
        <span className="row-no">{problem.problemNumber}</span>
        <span className="row-title">{problem.title}</span>
      </a>
      <span className={`diff ${level}`}>{problem.difficulty}</span>
      <button type="button" className="star" aria-pressed={starred} aria-label={`${problem.title}: starred`} onClick={(e) => onStar(e, id)}>
        <i className={starred ? 'ri-star-fill' : 'ri-star-line'} aria-hidden="true" />
      </button>
    </li>
  );
}, (a, b) => a.solved === b.solved && a.starred === b.starred && a.problem === b.problem && a.index === b.index && a.onOpen === b.onOpen && a.onSolve === b.onSolve);

export default memo(function ProblemList({ problems, solved, starred, filterKey, onOpen, onSolve, onStar, onReset }) {
  if (!problems.length) {
    return <div className="empty"><p>No problem matches these filters.</p><button type="button" className="btn" onClick={onReset}>Clear filters</button></div>;
  }
  return (
    <ul className="rows" key={filterKey}>
      {problems.map((p, i) => <Row key={p._id} problem={p} index={i} solved={solved.has(String(p._id))} starred={starred.has(String(p._id))} onOpen={onOpen} onSolve={onSolve} onStar={onStar} />)}
    </ul>
  );
});
