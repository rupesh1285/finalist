import { useState } from 'react';
import Code from './Code';
import Scene from './Scene';
import { ALGOS, trace } from './traces';
import usePlayer from './usePlayer';

const file = (name) => `${name.toLowerCase().replace(/ /g, '_')}.py`;

/** A small debugger: real algorithms, stepped line by line. `slim` stacks it and drops the log, for the sign-up page. */
export default function Stage({ slim = false, start = 0 }) {
  const [pick, setPick] = useState(start), algo = ALGOS[pick], { code, frames } = trace(algo);
  const { ref, step: at, setStep, playing, setPlaying } = usePlayer(frames.length, { pace: algo.id === 'merge' ? 520 : 850, onDone: () => setPick((pick + 1) % ALGOS.length) });
  const frame = frames[at], jump = (to) => { setPlaying(false); setStep(Math.max(0, Math.min(frames.length - 1, to))); };

  return (
    <div className={`win stage ${slim ? 'slim' : ''}`} ref={ref}>
      <div className="win-tabs" role="group" aria-label="Algorithm">
        {ALGOS.map((a, i) => <button key={a.id} type="button" aria-pressed={i === pick} onClick={() => { setPick(i); setStep(0); }}>{file(a.name)}</button>)}
      </div>
      <div className="stage-body">
        <div className="stage-left">
          <Code code={code} at={frame.line} />
          <div className="stage-log">
            <h3>Debug console</h3>
            <ol>{frames.slice(Math.max(0, at - 3), at + 1).map((f, i, all) => <li key={at - all.length + 1 + i}><b>line {f.line + 1}</b>{f.note}</li>)}</ol>
          </div>
        </div>
        <div className="stage-view"><Scene key={algo.id} algo={algo} frame={frame} /></div>
      </div>
      <div className="stage-bar">
        <button type="button" className="tool" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}><i className={playing ? 'ri-pause-fill' : 'ri-play-fill'} aria-hidden="true" /></button>
        <button type="button" className="tool" onClick={() => jump(at - 1)} disabled={at === 0} aria-label="Step back"><i className="ri-skip-back-line" aria-hidden="true" /></button>
        <button type="button" className="tool" onClick={() => jump(at + 1)} disabled={at === frames.length - 1} aria-label="Step forward"><i className="ri-skip-forward-line" aria-hidden="true" /></button>
        <input type="range" min="0" max={frames.length - 1} value={at} aria-label="Step" style={{ '--p': at / (frames.length - 1) }} onChange={(e) => jump(+e.target.value)} />
        <span className="stage-count">{at + 1} / {frames.length}</span>
      </div>
    </div>
  );
}
