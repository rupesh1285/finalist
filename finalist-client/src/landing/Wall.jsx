import { useEffect, useRef, useState } from 'react';
import data from '../data/problems.json';

const LEVELS = ['Basic', 'Easy', 'Medium', 'Hard'], N = data.problems.length;
const byLevel = LEVELS.map((_, d) => data.problems.map((p, i) => [p, i]).filter(([p]) => p[2] === d).map(([, i]) => i));
const topics = data.topics.map((name, t) => ({ name, t, n: data.problems.filter((p) => p[3].includes(t)).length })).sort((a, b) => b.n - a.n).slice(0, 14);

/** Where each tile goes, for the plain grid and for four piles sorted by difficulty. */
function layout(width, sorted) {
  const wide = width > 700, pitch = wide ? width / 35 : width / 15, at = new Array(N), rows = 7;
  if (!sorted) { const cols = wide ? 35 : 15; for (let i = 0; i < N; i++) at[i] = [(i % cols) * pitch, Math.floor(i / cols) * pitch]; }
  const heads = []; let off = 0;
  if (sorted) byLevel.forEach((ids, d) => {
    heads.push(wide ? [off * pitch, 0, d] : [0, off, d]);
    if (wide) { ids.forEach((i, k) => { at[i] = [(off + Math.floor(k / rows)) * pitch, (k % rows) * pitch]; }); off += Math.ceil(ids.length / rows) + 1.3; }
    else { ids.forEach((i, k) => { at[i] = [(k % 15) * pitch, off + Math.floor(k / 15) * pitch + 28]; }); off += Math.ceil(ids.length / 15) * pitch + 44; }
  });
  return { at, heads, size: pitch * 0.84, height: wide ? rows * pitch + 40 : sorted ? off : Math.ceil(N / 15) * pitch, wide, rows, pitch };
}

export default function Wall() {
  const ref = useRef(null), [width, setWidth] = useState(1100), [sorted, setSorted] = useState(false), [topic, setTopic] = useState(-1), [over, setOver] = useState(-1);
  useEffect(() => {
    const el = ref.current, ro = new ResizeObserver(() => setWidth(el.clientWidth)); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSorted(true); io.disconnect(); } }, { threshold: 0.7 }); io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);
  const l = layout(width, sorted), p = data.problems[over];
  const point = (e) => { const i = e.target.dataset?.i; if (i !== undefined) setOver(+i); };

  return (
    <section className="wall" id="problems">
      <div className="wall-top">
        <h2>{N} problems. Every one is a tile.</h2>
        <button type="button" className="btn" onClick={() => setSorted(!sorted)}><i className={sorted ? 'ri-shuffle-line' : 'ri-sort-asc'} aria-hidden="true" />{sorted ? 'Back to one list' : 'Sort by difficulty'}</button>
      </div>
      <div className="tiles" ref={ref} style={{ height: l.height, '--s': `${l.size}px` }} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setOver(-1)} aria-hidden="true">
        {data.problems.map((q, i) => (
          <i key={q[0]} data-i={i} className={`d${q[2]} ${topic >= 0 && !q[3].includes(topic) ? 'off' : ''} ${i === over ? 'over' : ''}`}
            style={{ transform: `translate(${l.at[i][0]}px,${l.at[i][1]}px)`, transitionDelay: `${(i % 41) * 9}ms` }} />
        ))}
        {l.heads.map(([x, y, d]) => <span key={d} className={`t-head d${d}`} style={{ transform: `translate(${x}px,${l.wide ? l.rows * l.pitch + 8 : y}px)` }}>{LEVELS[d]} <b>{byLevel[d].length}</b></span>)}
      </div>
      <p className="wall-now">{p ? <><b>{p[1]}</b><span className={`diff ${LEVELS[p[2]].toLowerCase()}`}>{LEVELS[p[2]]}</span></> : <span className="quiet">Point at a tile to see the problem, or light up a topic.</span>}</p>
      <div className="wall-topics" role="group" aria-label="Topics">
        {topics.map((t) => <button key={t.name} type="button" aria-pressed={topic === t.t} onClick={() => setTopic(topic === t.t ? -1 : t.t)}>{t.name} <b>{t.n}</b></button>)}
      </div>
    </section>
  );
}
