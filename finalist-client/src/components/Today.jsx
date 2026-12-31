import { memo, useMemo } from 'react';
import Code from '../algo/Code';
import { getLocalDateStr } from '../utils/analytics';
import { stored } from '../utils/problems';
import LangLogo from './LangLogo';
import { LANGUAGES, fileOf, starter } from './languages';

const PAINT = { python: 'python', javascript: 'js', 'text/x-c++src': 'cpp', 'text/x-csrc': 'c', 'text/x-java': 'java' };

/** The code you last had open, as it was left on this device. */
function lastCode(problem) {
  const mode = [localStorage.getItem('finalist_global_lang'), 'javascript'].find((m) => LANGUAGES.some(([l]) => l === m));
  let saved = stored(`finalist_code_${problem._id}`, {})?.[mode];
  if (typeof saved !== 'string' || !saved.trim()) saved = starter(mode, problem.title);
  return { mode, code: saved };
}

/** Top of the main page: carry on where you stopped, and one problem for today. */
export default memo(function Today({ problems, solved, onOpen }) {
  const last = localStorage.getItem('finalist_last_problem'), open = problems.find((p) => String(p._id) === last && !solved.has(last)) || problems.find((p) => !solved.has(String(p._id))) || problems[0];
  const started = open && String(open._id) === last;
  const { mode, code } = useMemo(() => lastCode(open), [open]);
  // the same problem for everyone, all day; a prime step so neighbours differ
  const day = Math.floor(Date.parse(getLocalDateStr()) / 86400000), pool = problems.filter((p) => p.difficulty !== 'Hard'), daily = pool[(day * 37) % pool.length];
  const dailyDone = solved.has(String(daily._id));
  const random = () => { const left = problems.filter((p) => !solved.has(String(p._id))), from = left.length ? left : problems; onOpen(from[Math.floor(Math.random() * from.length)]); };

  return (
    <div className="top">
      <section className="win resume">
        <div className="resume-say">
          <h2>{started ? 'Pick up where you stopped' : 'Next on your list'}</h2>
          <h3>{open.problemNumber}. {open.title}</h3>
          <span className={`diff ${open.difficulty.toLowerCase()}`}>{open.difficulty}</span>
          <button type="button" className="btn main" onClick={() => onOpen(open)}>{started ? 'Continue' : 'Start'} <i className="ri-arrow-right-line go" aria-hidden="true" /></button>
        </div>
        <button type="button" className="resume-code" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(open)}>
          <span className="win-tabs"><span className="file"><LangLogo lang={mode} size={15} />{fileOf(mode, open.title)}</span></span>
          <Code code={code.split('\n').slice(0, 9).join('\n')} lang={PAINT[mode]} />
        </button>
      </section>
      <section className="card daily">
        <h2><i className="ri-calendar-event-line" aria-hidden="true" /> Problem of the day <time>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</time></h2>
        <h3>{daily.title}</h3>
        <p><span className={`diff ${daily.difficulty.toLowerCase()}`}>{daily.difficulty}</span>{dailyDone && <span className="ok"><i className="ri-check-line" aria-hidden="true" /> Solved</span>}</p>
        <div><button type="button" className="btn" onClick={() => onOpen(daily)}>{dailyDone ? 'Open again' : 'Solve it'}</button><button type="button" className="btn plain" onClick={random}><i className="ri-shuffle-line" aria-hidden="true" /> Random</button></div>
      </section>
    </div>
  );
});
