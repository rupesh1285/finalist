import { memo } from 'react';
import { LEVELS } from '../utils/problems';

const R = 52, SPAN = 0.75, GAP = 0.012; // a three-quarter ring, one arc per difficulty

/** Solved problems by difficulty. A click on a level filters the list. */
export default memo(function ProgressCard({ problems, solved, level, onLevel }) {
  const rows = LEVELS.map((name) => { const list = problems.filter((p) => p.difficulty === name); return { name, total: list.length, done: list.filter((p) => solved.has(String(p._id))).length }; });
  const total = problems.length, done = rows.reduce((n, r) => n + r.done, 0), room = SPAN - GAP * 3;
  const size = (r) => (room * r.total) / total, from = (d) => rows.slice(0, d).reduce((n, r) => n + size(r) + GAP, 0);
  return (
    <section className="card solved" aria-label="Your progress">
      <div className="ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          {rows.map((r, d) => (
            <g key={r.name} className={`d${d}`} style={{ '--from': `${from(d) * 360}deg`, '--i': d }}>
              <circle className="ring-room" cx="60" cy="60" r={R} pathLength="1" strokeDasharray={`${size(r)} 1`} />
              {r.done > 0 && <circle className="ring-done" cx="60" cy="60" r={R} pathLength="1" strokeDasharray={`${size(r) * (r.done / r.total)} 1`} />}
            </g>
          ))}
        </svg>
        <p><b>{done}</b><span>of {total} solved</span></p>
      </div>
      <ul>
        {rows.map((r, d) => (
          <li key={r.name} className={`d${d}`}><button type="button" aria-pressed={level === r.name} onClick={() => onLevel(level === r.name ? 'Difficulty' : r.name)} aria-label={`${r.name}: ${r.done} of ${r.total} solved. Filter the list.`}><span>{r.name}</span><b>{r.done}<small>/{r.total}</small></b></button></li>
        ))}
      </ul>
    </section>
  );
});
