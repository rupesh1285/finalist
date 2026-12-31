import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Code from '../algo/Code';
import { calm } from '../calm';
import count from '../data/count';
import { FILES, runTests } from './play';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const show = (v) => JSON.stringify(v).replace(/,/g, ', ');

/** Plain highlighted code until someone touches it; then the real editor loads in its place. */
function LiveEditor({ code, onChange, onRun, editor }) {
  const box = useRef(null), at = useRef(null), first = useRef(code), [live, setLive] = useState(false), calls = useRef({});
  useEffect(() => { calls.current = { onChange, onRun }; });
  useEffect(() => {
    if (!live) return;
    let cm, gone = false; const el = box.current;
    import('../editor/cm').then(({ createEditor }) => {
      if (gone) return;
      el.replaceChildren();
      cm = createEditor(el, { value: first.current, mode: 'javascript', lineWrapping: false });
      cm.on('change', () => calls.current.onChange(cm.getValue()));
      cm.addKeyMap({ 'Ctrl-Enter': () => calls.current.onRun(), 'Cmd-Enter': () => calls.current.onRun() });
      editor.current = cm; cm.focus();
      if (at.current) cm.setCursor(cm.coordsChar(at.current, 'window'));
    });
    return () => { gone = true; editor.current = null; };
  }, [live, editor]);
  const wake = (e) => { if (e.clientX) at.current = { left: e.clientX, top: e.clientY }; setLive(true); };
  if (live) return <div className="play-code" ref={box}><Code code={first.current} lang="js" /></div>;
  return <div className="play-code asleep" role="textbox" aria-multiline="true" aria-label="Code editor" tabIndex={0} onPointerUp={wake} onFocus={(e) => { if (e.target.matches(':focus-visible')) wake(e); }}><Code code={code} lang="js" /></div>;
}

export default function Playground() {
  const [pick, setPick] = useState(0), file = FILES[pick], [codes, setCodes] = useState(() => FILES.map((f) => f.code));
  const [state, setState] = useState({ rows: [], busy: false, problem: null, ran: false }), turn = useRef(0), editor = useRef(null);
  const code = codes[pick], { rows, busy, problem, ran } = state, passed = rows.filter((r) => r.ok).length, won = ran && !busy && passed === file.tests.length;

  const run = useCallback(async (f, source) => {
    const mine = ++turn.current, got = [];
    setState({ rows: [], busy: true, problem: null, ran: true });
    const [trouble] = await Promise.all([runTests(f, source, (r) => got.push(r)), wait(calm ? 0 : 250)]);
    for (let i = 0; i < got.length; i++) { // the results are in; show them one after the other
      if (mine !== turn.current) return;
      setState({ rows: got.slice(0, i + 1), busy: true, problem: null, ran: true });
      if (!calm) await wait(110);
    }
    if (mine === turn.current) setState({ rows: got, busy: false, problem: trouble, ran: true });
  }, []);
  useEffect(() => { const t = setTimeout(() => run(FILES[pick], FILES[pick].code), pick ? 200 : 1200); return () => clearTimeout(t); }, [pick, run]); // shows the failing test by itself
  const open = (i) => { turn.current++; setCodes(FILES.map((f) => f.code)); setState({ rows: [], busy: false, problem: null, ran: false }); setPick(i); };

  const failing = file.tests.length - passed;
  return (
    <div className={`win play ${won ? 'won' : ''}`} id="editor">
      <div className="win-tabs">
        {FILES.map((f, i) => <button key={f.file} type="button" aria-pressed={i === pick} onClick={() => i !== pick && open(i)}>{f.file}</button>)}
        <button type="button" className="btn judge play-run" disabled={busy} onClick={() => run(file, editor.current?.getValue() ?? code)}><i className={busy ? 'ri-loader-4-line ri-spin' : 'ri-play-fill'} aria-hidden="true" /> Run tests</button>
      </div>
      <div className="play-body">
        <section className="play-brief">
          <h2>{file.title}</h2><span className={`diff ${file.level.toLowerCase()}`}>{file.level}</span>
          <p>{file.text}</p>
          <pre>{file.example[0]}{'\n'}<span>→ {file.example[1]}</span></pre>
          <details key={file.file}><summary>Show a hint</summary><p>{file.hint}</p></details>
        </section>
        <LiveEditor key={file.file} code={code} editor={editor} onChange={(v) => setCodes((all) => all.map((c, i) => (i === pick ? v : c)))} onRun={() => run(file, editor.current.getValue())} />
        <section className="play-tests" aria-label="Tests">
          <h3>Tests <span>{ran ? `${passed} of ${file.tests.length} pass` : `${file.tests.length} waiting`}</span></h3>
          <ol>
            {file.tests.map(([args, want], i) => {
              const r = rows[i];
              return (
                <li key={i} className={r ? (r.ok ? 'ok' : 'bad') : ''}>
                  <i className={r ? (r.ok ? 'ri-check-line' : 'ri-close-line') : 'ri-checkbox-blank-circle-line'} aria-hidden="true" />
                  <div><code>{args.map(show).join(', ')}</code>{r && !r.ok && <p>expected <b>{show(want)}</b>, got <b>{r.got}</b></p>}</div>
                </li>
              );
            })}
          </ol>
          <div className="play-say" role="status">
            {problem ? <p className="bad">{problem}</p>
              : won ? <><p className="ok"><b>Accepted.</b> That was the bug.</p><Link className="btn main" to="/signup">Solve {count - 1} more <i className="ri-arrow-right-line go" aria-hidden="true" /></Link></>
                : ran && !busy ? <p><b>{failing} {failing === 1 ? 'test fails' : 'tests fail'}.</b> Change the code and run it again.</p> : <p>Running in your browser</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
