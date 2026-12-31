import { Link } from 'react-router-dom';
import useMediaQuery from '../utils/useMediaQuery';
import useProgress from '../useProgress';

const TOPICS = ['Array', 'Hash Table', 'String', 'Dynamic Programming', 'Depth-First Search', 'Two Pointers', 'Sorting', 'Binary Search', 'Breadth-First Search', 'Tree', 'Linked List', 'Matrix', 'Backtracking', 'Greedy', 'Stack', 'Graph'];

/** A knock-out bracket that draws itself as it scrolls in. */
export default function Bracket() {
  const [ref, p] = useProgress(), wide = useMediaQuery('(min-width: 861px)');
  const n = wide ? 16 : 8, rounds = Math.log2(n), H = 640, W = 1000, left = wide ? 200 : 390, step = (W - left - 40) / rounds;
  const y = (r, i) => ((i + 0.5) * H) / (n >> r), x = (r) => left + r * step;
  const lines = [];
  for (let r = 0; r < rounds; r++) for (let i = 0; i < n >> r; i++) {
    const [x0, y0, x1, y1] = [x(r), y(r, i), x(r + 1), y(r + 1, i >> 1)], mid = x0 + step * 0.55, bend = Math.min(12, Math.abs(y1 - y0)) * Math.sign(y1 - y0);
    lines.push({ r, i, d: `M${x0} ${y0}H${mid - 12}Q${mid} ${y0} ${mid} ${y0 + bend}V${y1}H${x1}` });
  }
  const drawn = (r) => Math.min(1, Math.max(0, p * (rounds + 1.2) - r - 0.5));
  return (
    <section className="bracket" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {TOPICS.slice(0, n).map((t, i) => <text key={t} x={left - 16} y={y(0, i)} dy="0.35em">{t}</text>)}
        {lines.map((l) => <path key={`${l.r}-${l.i}`} d={l.d} pathLength="1" className={l.i === (5 >> l.r) ? 'win' : ''} style={{ strokeDashoffset: 1 - drawn(l.r) }} />)}
        <circle cx={x(rounds)} cy={H / 2} r={drawn(rounds - 1) >= 1 ? 26 : 0} />
      </svg>
      <div className="bracket-say">
        <h2>Become the finalist.</h2>
        <p>Pick one topic. Solve one problem today.</p>
        <Link to="/signup" className="btn main big">Create your account <i className="ri-arrow-right-line go" aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
