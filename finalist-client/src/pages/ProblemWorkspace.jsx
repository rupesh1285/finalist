import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AiTutor from '../components/AiTutor';
import CodeEditor from '../components/CodeEditor';
import Logo from '../components/Logo';
import Navbar from '../components/Navbar';
import Splitter from '../components/Splitter';
import Statement from '../components/Statement';
import Stopwatch from '../components/Stopwatch';
import { fetchAnalytics } from '../utils/analytics';
import { shareIds, slugOf, stored } from '../utils/problems';
import useMediaQuery from '../utils/useMediaQuery';
import useTimeSpent from '../utils/useTimeSpent';
import useTooltip from '../utils/useTooltip';
import '../dashboard.css';
import '../workspace.css';

const API = import.meta.env.VITE_API_URL;
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}`, 'Timezone-Offset': String(new Date().getTimezoneOffset()) });
const LAYOUT = 'finalist_layout_left', LEFT = 42;

const cachedProblem = (slug) => { try { return JSON.parse(sessionStorage.getItem(`problem_${slug}`)); } catch { return null; } };

/** The list of ids under `key`, kept in step with the other pages and tabs. */
function useSharedIds(key) {
  const [ids, setIds] = useState(() => stored(key, []));
  useEffect(() => {
    const sync = (e) => { if (e.key === key && e.newValue && e.newValue !== 'undefined' && e.newValue !== 'null') setIds(stored(key, [])); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key]);
  return ids;
}

async function refreshAnalytics() {
  try { await fetchAnalytics(API, localStorage.getItem('token')); window.dispatchEvent(new Event('finalist:analytics-sync')); }
  catch (err) { console.error('Error refreshing analytics:', err); }
}

export default function ProblemWorkspace() {
  const { slug } = useParams(), [profile, setProfile] = useState(null);
  useTimeSpent(); useTooltip();
  useEffect(() => {
    fetch(`${API}/api/auth/profile`, { headers: headers() }).then((res) => (res.ok ? res.json() : null)).then((data) => { if (data?.name) setProfile(data); }).catch(() => {});
  }, []);
  return <Workspace key={slug} slug={slug} profile={profile} />; // a new problem starts with clean state
}

function Workspace({ slug, profile }) {
  const navigate = useNavigate(), editor = useRef(null);
  const [problem, setProblem] = useState(() => cachedProblem(slug)), [missing, setMissing] = useState(false);
  const [judge, setJudge] = useState(null); // input format, samples and limits, for problems that can be submitted
  const [left, setLeft] = useState(() => parseFloat(sessionStorage.getItem(LAYOUT) ?? LEFT));
  const narrow = useMediaQuery('(max-width: 900px)'), [view, setView] = useState('problem'), [side, setSide] = useState('problem');
  const id = problem && String(problem._id), solved = useSharedIds('finalist_solved').includes(id), starred = useSharedIds('finalist_starred').includes(id);

  useEffect(() => sessionStorage.setItem(LAYOUT, left), [left]);
  useEffect(() => {
    fetch(`${API}/api/problems/${slug}`).then((res) => (res.ok ? res.json() : null)).then((data) => {
      if (!data?.title) { setMissing(true); return; }
      setProblem(data); sessionStorage.setItem(`problem_${slug}`, JSON.stringify(data));
    }).catch(() => setMissing(true));
  }, [slug]);
  useEffect(() => {
    if (!id) return;
    const stop = new AbortController();
    fetch(`${API}/api/submit/${id}`, { signal: stop.signal }).then((res) => (res.ok ? res.json() : null)).then(setJudge).catch(() => {});
    return () => stop.abort();
  }, [id]);

  const [all, setAll] = useState(() => stored('finalist_problems_cache', []));
  useEffect(() => { // opened from a link on a new device: the main page has not saved these yet
    const load = (path) => fetch(`${API}/api/${path}`, { headers: headers() }).then((res) => (res.ok ? res.json() : []));
    if (!localStorage.getItem('finalist_problems_cache')) load('problems').then(setAll).catch(() => {});
    if (!localStorage.getItem('finalist_solved') || !localStorage.getItem('finalist_starred')) {
      load('progress').then((rows) => { for (const key of ['solved', 'starred']) shareIds(`finalist_${key}`, rows.filter((r) => r[key]).map((r) => String(r.problem?._id ?? r.problem))); }).catch(() => {});
    }
  }, []);
  const at = all.findIndex((p) => String(p._id) === id), prev = all[at - 1], next = at < 0 ? undefined : all[at + 1];
  const open = useCallback((p) => {
    const to = slugOf(p.title);
    if (!sessionStorage.getItem(`problem_${to}`)) sessionStorage.setItem(`problem_${to}`, JSON.stringify(p));
    navigate(`/problems/${to}`);
  }, [navigate]);
  const openNext = useCallback(() => open(next), [open, next]);

  const flip = (key, on) => { const ids = stored(key, []).filter((x) => x !== id); shareIds(key, on ? [...ids, id] : ids); };
  const toggleSolved = async () => {
    flip('finalist_solved', !solved);
    try {
      const res = await fetch(`${API}/api/progress/toggle-solved/${id}`, { method: 'POST', headers: headers() });
      if (!res.ok) throw new Error('Failed to update solved state');
      await refreshAnalytics();
    } catch (err) { console.error('Error toggling solved:', err); }
  };
  const toggleStar = () => { flip('finalist_starred', !starred); fetch(`${API}/api/progress/toggle-star/${id}`, { method: 'POST', headers: headers() }).catch(() => {}); };
  // The server already marked the problem solved when it accepted the submission
  const onAccepted = useCallback(() => {
    shareIds('finalist_solved', [...new Set([...stored('finalist_solved', []), id])]);
    refreshAnalytics();
  }, [id]);

  if (!problem) {
    return (
      <main className="wait" role="status">
        {missing ? <><h1>This problem did not load.</h1><p>It may not exist, or the server may be waking up.</p><button type="button" className="btn main" onClick={() => navigate('/problems')}>All problems</button></> : <><Logo word={false} className="busy" /><p>Opening the problem</p></>}
      </main>
    );
  }
  const shown = narrow ? view : side, tabs = [['problem', 'Problem'], ['tutor', 'AI tutor'], ...(narrow ? [['code', 'Code']] : [])];
  const closedLeft = !narrow && left === 0, closedRight = !narrow && left === 100;
  return (
    <div className="app ws">
      <Navbar userProfile={profile} className="slim">
        <nav className="steps" aria-label="Problems">
          <button type="button" className="tool" disabled={!prev} onClick={() => open(prev)} aria-label="Previous problem" data-tooltip={prev?.title}><i className="ri-arrow-left-s-line" aria-hidden="true" /></button>
          <button type="button" className="steps-all" onClick={() => navigate('/problems')}>All problems</button>
          <button type="button" className="tool" disabled={!next} onClick={openNext} aria-label="Next problem" data-tooltip={next?.title}><i className="ri-arrow-right-s-line" aria-hidden="true" /></button>
        </nav>
        <Stopwatch />
      </Navbar>
      {narrow && <div className="pane-tabs switch" role="tablist" aria-label="Workspace">{tabs.map(([name, text]) => <button key={name} type="button" role="tab" aria-selected={view === name} onClick={() => setView(name)}>{text}</button>)}</div>}
      <main className="ws-main">
        <section className="pane side" hidden={narrow && view === 'code'} style={narrow ? undefined : { flexBasis: closedLeft ? 44 : closedRight ? 'calc(100% - 54px)' : `${left}%` }} aria-label="Problem">
          {closedLeft ? <button type="button" className="strip tall" onClick={() => setLeft(LEFT)}><i className="ri-file-list-3-line" aria-hidden="true" /> Problem</button> : (
            <>
              <header className="ws-title">
                <h1><span>{problem.problemNumber}</span> {problem.title}</h1>
                <span className={`diff ${problem.difficulty?.toLowerCase()}`}>{problem.difficulty}</span>
                <button type="button" className="tick" aria-pressed={solved} onClick={toggleSolved}><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m6 12.5 4 4 8-9" /></svg> Solved</button>
                <button type="button" className="star" aria-pressed={starred} aria-label="Starred" onClick={toggleStar}><i className={starred ? 'ri-star-fill' : 'ri-star-line'} aria-hidden="true" /></button>
              </header>
              {!narrow && <div className="pane-tabs" role="tablist" aria-label="Problem">{tabs.map(([name, text]) => <button key={name} type="button" role="tab" aria-selected={side === name} onClick={() => setSide(name)}>{text}</button>)}</div>}
              <div className="side-scroll" hidden={shown === 'tutor'}><Statement problem={problem} judge={judge} missing={missing} /></div>
              <div className="side-tutor" hidden={shown !== 'tutor'}><AiTutor key={id} problem={problem} cmInstanceRef={editor} /></div>
            </>
          )}
        </section>
        {!narrow && <Splitter value={left} reset={LEFT} onChange={setLeft} label="Problem and code size" />}
        <div className="ws-right" hidden={narrow && view !== 'code'}>
          {closedRight && <button type="button" className="strip tall" onClick={() => setLeft(LEFT)}><i className="ri-code-s-slash-line" aria-hidden="true" /> Code</button>}
          <div className="ws-code" hidden={closedRight}><CodeEditor key={id} problem={problem} cmInstanceRef={editor} judge={judge} onAccepted={onAccepted} next={next} onNext={openNext} /></div>
        </div>
      </main>
    </div>
  );
}
