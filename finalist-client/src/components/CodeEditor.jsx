import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { createEditor, newDoc } from '../editor/cm';
import usePrefs from '../editor/prefs';
import Dropdown from './Dropdown';
import EditorSettings from './EditorSettings';
import LangLogo from './LangLogo';
import Splitter from './Splitter';
import StatusBar from './StatusBar';
import VerdictPanel, { TestCells } from './VerdictPanel';
import { LANGUAGES, fileOf, starter } from './languages';

const API = import.meta.env.VITE_API_URL;
const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` });
const nameOf = (lang) => LANGUAGES.find(([mode]) => mode === lang)[1];
const LAYOUT = 'finalist_layout_editor', HALF = 62;

/** Saved code is one piece of JSON, { mode: code }. Very old saves are plain JavaScript text. */
function readSaved(text) {
  if (!text) return {};
  try { const saved = JSON.parse(text); if (saved && typeof saved === 'object') return saved; } catch { /* old format */ }
  return { javascript: text };
}

export default memo(function CodeEditor({ problem, cmInstanceRef, judge, onAccepted, next, onNext, statusSlot }) {
  const { _id: id, title } = problem, localKey = `finalist_code_${id}`;
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('finalist_global_lang') || localStorage.getItem(`finalist_lang_${id}`);
    return LANGUAGES.some(([mode]) => mode === saved) ? saved : 'javascript';
  });
  const [busy, setBusy] = useState(''); // '', 'run' or 'submit'
  const [result, setResult] = useState(null); // { output, error, time } or { verdict }
  const [tab, setTab] = useState('output');
  const [customInput, setCustomInput] = useState(null); // null until edited, so the first sample is the default
  const stdin = customInput ?? judge?.samples?.[0]?.input ?? '';
  const [height, setHeight] = useState(() => parseFloat(sessionStorage.getItem(LAYOUT) ?? HALF));
  useEffect(() => sessionStorage.setItem(LAYOUT, height), [height]);

  const [prefs, setPrefs] = usePrefs(), liked = useRef(prefs), [saved, setSaved] = useState('saved'), [cm, setCm] = useState(null);

  // ── editor: one instance, one document per language ──
  const area = useRef(null), docs = useRef({}), code = useRef({}), reset = useRef(null);
  const docFor = useCallback((lang) => (docs.current[lang] ??= newDoc(code.current[lang] || starter(lang, title), lang)), [title]);

  useEffect(() => {
    const local = localStorage.getItem(localKey);
    code.current = readSaved(local); docs.current = {};
    const cm = createEditor(area.current, { suggestions: () => liked.current.suggest });
    cmInstanceRef.current = cm; setCm(cm);
    let saving, touched = false, gone = false;
    cm.on('change', () => {
      touched = true;
      code.current[cm.getOption('mode')] = cm.getValue();
      const all = JSON.stringify(code.current);
      localStorage.setItem(localKey, all);
      clearTimeout(saving); setSaved('saving');
      saving = setTimeout(() => fetch(`${API}/api/workspace/code/${id}`, { method: 'POST', headers: headers(), body: JSON.stringify({ code: all }) }).then((res) => { if (!gone) setSaved(res.ok ? 'saved' : 'local'); }).catch(() => { if (!gone) setSaved('local'); }), 1500);
    });
    // Nothing on this device (new browser, or signed out since): take the copy the server has
    if (!local) {
      fetch(`${API}/api/workspace/${id}`, { headers: headers() }).then((res) => (res.ok ? res.json() : {})).then((data) => {
        if (gone || touched || !data.code) return;
        code.current = readSaved(data.code); docs.current = {};
        localStorage.setItem(localKey, data.code);
        cm.swapDoc(docFor(cm.getOption('mode')));
      }).catch(() => {});
    }
    const size = new ResizeObserver(() => cm.refresh()); // the editor cannot measure itself while hidden
    size.observe(cm.getWrapperElement());
    return () => { gone = true; size.disconnect(); cm.getWrapperElement().remove(); cmInstanceRef.current = null; };
  }, [id, localKey, docFor, cmInstanceRef]);
  useEffect(() => { cmInstanceRef.current.swapDoc(docFor(language)); }, [language, docFor, cmInstanceRef]);
  useEffect(() => {
    const cm = cmInstanceRef.current;
    liked.current = prefs;
    cm.setOption('indentUnit', prefs.tab); cm.setOption('tabSize', prefs.tab); cm.setOption('lineWrapping', prefs.wrap);
    cm.getWrapperElement().style.fontSize = `${prefs.size}px`; cm.refresh();
  }, [prefs, id, cmInstanceRef]);

  const pickLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem(`finalist_lang_${id}`, lang); localStorage.setItem('finalist_global_lang', lang);
  };

  // ── run and submit ──
  const send = async (kind) => {
    if (busy || !cmInstanceRef.current || (kind === 'submit' && !judge?.supported)) return;
    setBusy(kind); setResult(null); setTab('output');
    setHeight((h) => (h > 93 ? HALF : h)); // a result must be visible even if the console was closed
    const body = { language, code: cmInstanceRef.current.getValue(), ...(kind === 'run' && { input: stdin }) };
    try {
      const res = await fetch(`${API}/api/${kind === 'run' ? 'run' : `submit/${id}`}`, { method: 'POST', headers: headers(), body: JSON.stringify(body) });
      const data = await res.json();
      if (kind === 'submit') {
        if (!res.ok) throw new Error(data.error || data.message || 'The submission failed.');
        setResult({ verdict: data });
        if (data.verdict === 'Accepted') onAccepted();
      } else {
        if (!res.ok && !data.error) throw new Error(data.message || 'The code runner failed.');
        setResult(data.success ? { output: data.output, time: data.executionTime } : { output: data.output, error: data.error });
      }
    } catch (err) {
      setResult({ error: err instanceof TypeError ? "Can't reach the server. It may be waking up, so try again in a minute." : err.message });
    } finally { setBusy(''); }
  };
  const latest = useRef(send);
  useEffect(() => { latest.current = send; });
  useEffect(() => {
    const key = (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); latest.current(e.shiftKey ? 'submit' : 'run'); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);

  const { output, error, time, verdict } = result || {};
  return (
    <section className="ide" aria-label="Code">
      <div className="ide-bar">
        <span className="file"><LangLogo lang={language} size={16} />{fileOf(language, title)}</span>
        <Dropdown label="Language" value={language} onChange={pickLanguage} options={LANGUAGES} icon={(lang) => <LangLogo lang={lang} size={16} />} />
        <button type="button" className="tool" aria-label="Reset code" data-tooltip="Reset code" onClick={() => reset.current.showModal()}><i className="ri-refresh-line" aria-hidden="true" /></button>
        <EditorSettings prefs={prefs} onChange={setPrefs} />
        <button type="button" className={`btn run ${judge?.supported ? '' : 'main'}`} onClick={() => send('run')} disabled={!!busy} data-tooltip="Ctrl + Enter">
          <i className={busy === 'run' ? 'ri-loader-4-line ri-spin' : 'ri-play-fill'} aria-hidden="true" /> Run
        </button>
        {judge?.supported && <button type="button" className="btn judge" onClick={() => send('submit')} disabled={!!busy} data-tooltip="Ctrl + Shift + Enter"><i className={busy === 'submit' ? 'ri-loader-4-line ri-spin' : 'ri-upload-2-line'} aria-hidden="true" /> Submit</button>}
      </div>
      <div className="ide-body">
        <div className="pane" style={{ flex: height === 0 ? '0 0 36px' : height === 100 ? '1 1 0' : `${height} 1 0` }}>
          {height === 0 && <button type="button" className="strip" onClick={() => setHeight(HALF)}><i className="ri-code-s-slash-line" aria-hidden="true" /> Code</button>}
          <div className="ide-code" hidden={height === 0} ref={area} />
        </div>
        <Splitter rows value={height} reset={HALF} onChange={setHeight} label="Code and console size" />
        <div className="pane console" style={{ flex: height === 100 ? '0 0 36px' : height === 0 ? '1 1 0' : `${100 - height} 1 0` }}>
          {height === 100 ? <button type="button" className="strip" onClick={() => setHeight(HALF)}><i className="ri-terminal-line" aria-hidden="true" /> Console</button> : (
            <>
              <div className="pane-tabs" role="tablist" aria-label="Console">
                {[['input', 'Test input'], ['output', 'Output']].map(([name, text]) => <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)}>{text}</button>)}
                {time != null && <span>{time} ms</span>}
              </div>
              {tab === 'input' ? (
                <textarea className="stdin" aria-label="Program input" spellCheck={false} placeholder="What your program reads when you press Run." value={stdin} onChange={(e) => setCustomInput(e.target.value)} />
              ) : (
                <div className="console-out" aria-busy={!!busy}>
                  {busy && <div className="working" role="status"><p>{busy === 'run' ? 'Running your code' : `Judging against ${judge.totalTests} tests`}</p><TestCells busy total={busy === 'run' ? 5 : judge.totalTests} /></div>}
                  {!busy && !result && <p className="quiet">{judge?.supported ? 'Run tries your code on the test input. Submit checks it against every test.' : 'Run your code to see its output here.'}<span className="keys"><kbd>Ctrl</kbd><kbd>Enter</kbd> to run</span></p>}
                  {verdict && <VerdictPanel result={verdict} next={next} onNext={onNext} />}
                  {output && <pre className="out">{output}</pre>}
                  {error && <pre className="out bad" role="alert">{error}</pre>}
                  {result && !verdict && !output && !error && <p className="quiet">Your program printed nothing.</p>}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <dialog ref={reset} className="ask" aria-labelledby="reset-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <form method="dialog">
          <h2 id="reset-title">Reset your {nameOf(language)} code?</h2>
          <p>It goes back to the starter code. Your other languages stay as they are.</p>
          <div><button className="btn">Keep my code</button><button className="btn danger" onClick={() => cmInstanceRef.current.setValue(starter(language, title))}>Reset it</button></div>
        </form>
      </dialog>
      <StatusBar slot={statusSlot} cm={cm} language={language} saved={saved} prefs={prefs} judge={judge} />
    </section>
  );
});
