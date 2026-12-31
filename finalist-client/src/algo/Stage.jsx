import { useState } from 'react';
import { Link } from 'react-router-dom';
import Code from './Code';
import Scene from './Scene';
import { ALGOS, trace } from './traces';
import usePlayer from './usePlayer';

/** Real algorithms running next to their code. `slim` leaves out the code, for the sign-up page. */
export default function Stage({ slim = false, start = 0 }) {
  const [pick, setPick] = useState(start), algo = ALGOS[pick], { code, frames } = trace(algo);
  const { ref, step: at, setStep, playing, setPlaying } = usePlayer(frames.length, { pace: algo.id === 'merge' ? 520 : 850, onDone: () => setPick((pick + 1) % ALGOS.length) });
  const frame = frames[at];
  const choose = (i) => { setPick(i); setStep(0); };

  return (
    <div className={`stage ${slim ? 'slim' : ''}`} ref={ref}>
      <div className="stage-tabs" role="group" aria-label="Algorithm">
        {ALGOS.map((a, i) => <button key={a.id} type="button" aria-pressed={i === pick} onClick={() => choose(i)}>{a.name}</button>)}
      </div>
      <div className="stage-body">
        {!slim && <Code code={code} at={frame.line} />}
        <div className="stage-view">
          <Scene key={algo.id} algo={algo} frame={frame} />
          <p className="stage-note">{frame.note}</p>
        </div>
      </div>
      <div className="stage-bar">
        <button type="button" className="round" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>
          <i className={playing ? 'ri-pause-fill' : 'ri-play-fill'} aria-hidden="true" />
        </button>
        <input type="range" min="0" max={frames.length - 1} value={at} aria-label="Step"
          style={{ '--p': at / (frames.length - 1) }}
          onChange={(e) => { setPlaying(false); setStep(+e.target.value); }} />
        {!slim && <Link to="/signup" className="stage-solve">Solve {algo.problem} <i className="ri-arrow-right-line" aria-hidden="true" /></Link>}
        <span className="stage-count">{at + 1} / {frames.length}</span>
      </div>
    </div>
  );
}
