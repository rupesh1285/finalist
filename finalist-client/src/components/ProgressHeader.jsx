import { memo, useEffect, useState } from 'react';
import { calm } from '../calm';
import { LEVELS } from '../utils/problems';

/** Counts up to `to` the first time it gets a value, then follows it. */
function Count({ to }) {
  const [n, setN] = useState(calm ? to : 0);
  useEffect(() => {
    if (n === to) return;
    const t = setTimeout(() => setN((v) => (Math.abs(to - v) < 6 ? v + Math.sign(to - v) : v + Math.round((to - v) / 6))), 28);
    return () => clearTimeout(t);
  }, [n, to]);
  return n;
}

/** Every problem as a tile, filled in once it is solved. */
export default memo(function ProgressHeader({ problems, solved, onOpen, level, onLevel }) {
  const next = problems.find((p) => !solved.has(String(p._id)));
  const random = () => {
    const left = problems.filter((p) => !solved.has(String(p._id))), from = left.length ? left : problems;
    onOpen(from[Math.floor(Math.random() * from.length)]);
  };
  const done = problems.filter((p) => solved.has(String(p._id))).length;
  return (
    <section className="progress" aria-label="Your progress">
      <div className="progress-top">
        <h1><b><Count to={done} /></b> of {problems.length} solved</h1>
        <div className="progress-go">
          <button type="button" className="btn" onClick={random}><i className="ri-shuffle-line" aria-hidden="true" /> Surprise me</button>
          {next && <button type="button" className="btn main" onClick={() => onOpen(next)}><span>Next: {next.title}</span> <i className="ri-arrow-right-line go" aria-hidden="true" /></button>}
        </div>
      </div>
      <div className="map">
        {LEVELS.map((name, d) => {
          const list = problems.filter((p) => p.difficulty === name), n = list.filter((p) => solved.has(String(p._id))).length;
          return (
            <div key={name} className={`map-group d${d}`} style={{ '--cols': Math.ceil(list.length / 5) }}>
              <button type="button" aria-pressed={level === name} onClick={() => onLevel(level === name ? 'Difficulty' : name)} aria-label={`${name}: ${n} of ${list.length} solved. Filter the list.`}>
                {name} <b>{n}<small>/{list.length}</small></b>
              </button>
              <div className="map-tiles" aria-hidden="true">
                {list.map((p, i) => <i key={p._id} className={solved.has(String(p._id)) ? 'full' : ''} style={{ '--i': i }} data-tooltip={p.title} onClick={() => onOpen(p)} />)}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
});
