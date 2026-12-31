import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import data from '../data/problems.json';
import { LEVELS } from '../utils/problems';
import { kind } from '../utils/topics';

const TOPICS = data.topics.map((name, t) => { const list = data.problems.filter((p) => p[3].includes(t)); return { name, t, n: list.length, split: LEVELS.map((_, d) => list.filter((p) => p[2] === d).length) }; }).sort((a, b) => b.n - a.n);
const MOST = TOPICS[0].n, JUDGED = new Set(data.judged);

/** The whole problem list, open to visitors. */
export default function Browse() {
  const [topic, setTopic] = useState(-1), [level, setLevel] = useState(-1), [find, setFind] = useState('');
  const list = useMemo(() => { const q = find.trim().toLowerCase(); return data.problems.filter((p) => (topic < 0 || p[3].includes(topic)) && (level < 0 || p[2] === level) && (!q || p[1].toLowerCase().includes(q) || String(p[0]) === q)); }, [topic, level, find]);
  return (
    <section className="browse" id="problems">
      <div className="browse-say"><h2>Look through all {data.problems.length} problems.</h2><p>Pick a topic or search by name. {JUDGED.size} problems, marked <i className="ri-flask-line" aria-hidden="true" />, also have a judge with hidden tests.</p></div>
      <div className="win browse-win">
        <div className="browse-topics" role="group" aria-label="Topics">
          {TOPICS.map((t) => (
            <button key={t.name} type="button" aria-pressed={topic === t.t} onClick={() => setTopic(topic === t.t ? -1 : t.t)}>
              <span>{t.name}</span><b>{t.n}</b><i aria-hidden="true" style={{ width: `${(100 * t.n) / MOST}%` }}>{t.split.map((n, d) => n > 0 && <s key={d} className={`d${d}`} style={{ flex: n }} />)}</i>
            </button>
          ))}
        </div>
        <div className="browse-list">
          <div className="browse-top">
            <label><i className="ri-search-line" aria-hidden="true" /><input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search problems" aria-label="Search problems" /></label>
            <div role="group" aria-label="Difficulty">{LEVELS.map((l, d) => <button key={l} type="button" className={`d${d}`} aria-pressed={level === d} onClick={() => setLevel(level === d ? -1 : d)}>{l}</button>)}</div>
            <span role="status">{list.length} shown</span>
          </div>
          <ul key={`${topic}${level}`}>
            {list.map(([no, title, d, tags], i) => (
              <li key={title} style={{ '--i': Math.min(i, 14) }}><Link to="/signup"><span className="no">{no}</span><span className="name">{title}{JUDGED.has(title) && <i className="ri-flask-line" aria-label="has a judge" />}</span><span className="tags">{tags.slice(0, 2).map((t) => <span key={t} className={kind(data.topics[t])}>{data.topics[t]}</span>)}</span><span className={`diff ${LEVELS[d].toLowerCase()}`}>{LEVELS[d]}</span></Link></li>
            ))}
            {!list.length && <li className="none">No problem matches.</li>}
          </ul>
        </div>
      </div>
    </section>
  );
}
