import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import Navbar from '../components/Navbar';
import { LEVELS } from '../utils/problems';
import { NEEDS, STAGES } from '../utils/topics';
import useLibrary from '../utils/useLibrary';
import useTimeSpent from '../utils/useTimeSpent';
import useTooltip from '../utils/useTooltip';
import '../dashboard.css';
import '../roadmap.css';

/** Everything `topic` leans on, directly or through another topic. */
const before = (topic, seen = new Set()) => { for (const t of NEEDS[topic] || []) if (!seen.has(t)) { seen.add(t); before(t, seen); } return seen; };

export default function Roadmap() {
  const { problems, solved, analytics, profile, failed, load, onOpen } = useLibrary();
  useTooltip(); useTimeSpent();
  const [pick, setPick] = useState('Array'), [over, setOver] = useState(null), [lines, setLines] = useState([]), map = useRef(null);
  const lit = useMemo(() => new Set([over || pick, ...before(over || pick)]), [over, pick]);
  const topics = useMemo(() => {
    const m = new Map();
    for (const p of problems) for (const t of p.tags || []) { const row = m.get(t) || { list: [], done: 0 }; row.list.push(p); if (solved.has(String(p._id))) row.done++; m.set(t, row); }
    return m;
  }, [problems, solved]);

  useLayoutEffect(() => { // the lines follow the real place of every topic
    const el = map.current;
    if (!el) return;
    const draw = () => {
      const at = new Map([...el.querySelectorAll('[data-topic]')].map((b) => { const x = b.parentElement.offsetLeft + b.offsetLeft; return [b.dataset.topic, { left: x, right: x + b.offsetWidth, y: b.parentElement.offsetTop + b.offsetTop + b.offsetHeight / 2 }]; })), out = [];
      for (const [to, list] of Object.entries(NEEDS)) for (const from of list) {
        const a = at.get(from), b = at.get(to);
        if (!a || !b || b.left < a.right) continue; // stacked on a phone: no lines
        const mid = (a.right + b.left) / 2;
        out.push({ from, to, d: `M${a.right} ${a.y}C${mid} ${a.y} ${mid} ${b.y} ${b.left} ${b.y}` });
      }
      setLines(out);
    };
    const ro = new ResizeObserver(draw); ro.observe(el);
    return () => ro.disconnect();
  }, [problems.length]);

  const now = topics.get(pick) || { list: [], done: 0 }, needs = NEEDS[pick] || [];
  return (
    <div className="app">
      <Navbar userProfile={profile} streak={analytics.streak?.current || 0} />
      {!problems.length ? (
        <main className="wait" role="status">{failed ? <><p>The problems did not load.</p><button type="button" className="btn main" onClick={load}>Try again</button></> : <><Logo word={false} className="busy" /><p>Loading the roadmap</p></>}</main>
      ) : (
        <main className="road">
          <header><h1>Roadmap</h1><p>Every topic on Finalist, in an order where each one builds on the last. Point at a topic to see what it needs and what it opens up.</p></header>
          <div className="road-map" ref={map}>
            <svg aria-hidden="true">{lines.map((l) => <path key={l.from + l.to} d={l.d} pathLength="1" className={lit.has(l.from) && lit.has(l.to) ? 'on' : l.from === (over || pick) ? 'next' : ''} />)}</svg>
            {STAGES.map(([name, list], s) => (
              <section key={name} className={`k${s}`} style={{ '--s': s }}>
                <h2>{name}</h2>
                {list.filter((t) => topics.has(t)).map((t) => {
                  const { list: all, done } = topics.get(t);
                  return (
                    <button key={t} type="button" data-topic={t} className={`${lit.has(t) ? 'lit' : ''} ${done === all.length ? 'full' : ''}`} aria-pressed={pick === t} style={{ '--p': done / all.length }}
                      onClick={() => setPick(t)} onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(t)} onPointerLeave={() => setOver(null)} onFocus={() => setOver(t)} onBlur={() => setOver(null)}>
                      <span>{t}</span><small>{done}/{all.length}</small>
                    </button>
                  );
                })}
              </section>
            ))}
          </div>
          <aside className="card road-side" key={pick} aria-live="polite">
            <h2>{pick}</h2>
            <p className="quiet">{now.done} of {now.list.length} solved{needs.length > 0 && <>. Learn {needs.join(' and ')} first.</>}</p>
            <ol>
              {[...now.list].sort((a, b) => LEVELS.indexOf(a.difficulty) - LEVELS.indexOf(b.difficulty)).map((p, i) => (
                <li key={p._id} style={{ '--i': Math.min(i, 14) }}><button type="button" onClick={() => onOpen(p)}><i className={solved.has(String(p._id)) ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'} aria-hidden="true" /><span>{p.title}</span><small className={`diff ${p.difficulty.toLowerCase()}`}>{p.difficulty}</small></button></li>
              ))}
            </ol>
            <Link className="btn" to={`/problems?topic=${encodeURIComponent(pick)}`}>Open in the problem list</Link>
          </aside>
        </main>
      )}
    </div>
  );
}
