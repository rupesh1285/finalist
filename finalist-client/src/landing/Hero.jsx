import { useState } from 'react';
import { Link } from 'react-router-dom';
import Code from '../algo/Code';
import Floor from '../algo/Floor.jsx';
import { PATH_CODE } from '../algo/path';
import useMediaQuery from '../utils/useMediaQuery';
import count from '../data/count';

const LINES = ['Practise', 'coding interviews', 'line by line.'];

export default function Hero() {
  const [run, setRun] = useState({ line: 1, visited: 0, waiting: 0, path: 0 });
  const wide = useMediaQuery('(min-width: 1001px)');
  return (
    <section className="hero">
      <div className="hero-floor"><Floor key={wide} side={wide ? 0.36 : 0} onTell={setRun} /></div>
      <div className="hero-say">
        <h1>{LINES.map((l, i) => <span key={l} className="h-line" style={{ '--n': i }}><span className="h-no" aria-hidden="true">{i + 1}</span><span className="h-text">{l}</span> </span>)}</h1>
        <p>{count} problems, an editor that runs five languages, and an AI tutor that reads your code before it answers.</p>
        <div className="hero-go">
          <Link to="/signup" className="btn main big">Start solving <i className="ri-arrow-right-line go" aria-hidden="true" /></Link>
          <span>Free. No card needed.</span>
        </div>
      </div>
      <div className="hero-run" aria-hidden="true">
        <Code code={PATH_CODE} at={run.line} />
        <dl>
          <div><dt>visited</dt><dd>{run.visited}</dd></div>
          <div><dt>in queue</dt><dd>{run.waiting}</dd></div>
          <div className={run.path ? 'found' : ''}><dt>shortest path</dt><dd>{run.path || '…'}</dd></div>
        </dl>
      </div>
      <p className="hero-hint">Click a tile to move the goal</p>
    </section>
  );
}
