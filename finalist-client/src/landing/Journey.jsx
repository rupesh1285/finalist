import Code from '../algo/Code';
import { SOLUTIONS } from '../algo/solutions';
import LangLogo from '../components/LangLogo';
import Logo from '../components/Logo';
import useProgress from '../useProgress';

const CODE = SOLUTIONS[0].code, TESTS = 8; // Two Sum has 8 tests on the platform
const STEPS = [
  ['Read', 'Every problem has examples and its time and space targets.'],
  ['Write', 'A full editor in your browser. Your code is saved as you type.'],
  ['Ask', 'Stuck? The AI tutor sees your code and starts with a hint.'],
  ['Run', 'Try your own input and see the output with the time it took.'],
  ['Submit', '20 problems are judged against hidden tests, with a verdict on each.'],
];
const part = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));

export default function Journey() {
  const [ref, p] = useProgress({ pin: true });
  const half = CODE.indexOf('for i, x');
  const typed = Math.round(half * part(p, 0.1, 0.27) + (CODE.length - half) * part(p, 0.46, 0.66));
  const step = p < 0.1 ? 0 : p < 0.27 ? 1 : p < 0.46 ? 2 : p < 0.66 ? 1 : p < 0.8 ? 3 : 4;
  const passed = Math.floor(TESTS * part(p, 0.84, 0.94)), ran = p > 0.71, accepted = passed === TESTS;

  return (
    <section className="journey" ref={ref} id="how">
      <div className="journey-pin">
        <div className="journey-say">
          <h2>From a blank editor to Accepted.</h2>
          <ol>{STEPS.map(([name, text], i) => <li key={name} className={i === step ? 'now' : ''}><b>{name}</b><span>{text}</span></li>)}</ol>
        </div>
        <div className="win mock" aria-hidden="true">
          <div className="mock-bar"><Logo word={false} /><span>Problems</span><i className="ri-arrow-right-s-line" /><b>112. Two Sum</b></div>
          <div className="mock-main">
            <div className="mock-views">{['ri-file-text-line', 'ri-robot-2-line', 'ri-list-check'].map((icon, i) => <i key={icon} className={`${icon} ${i === (step === 2 ? 1 : 0) ? 'on' : ''}`} />)}</div>
            <div className="mock-left">
              {step === 2 ? (
                <div className="mock-chat">
                  <p className="me">Can I do this without two loops?</p>
                  {p > 0.35 && <p className="tutor">For each x you need target − x. What could tell you in one step if you have already seen it?</p>}
                </div>
              ) : (
                <>
                  <b className="mock-title">112. Two Sum</b><span className="diff easy">Easy</span>
                  <p>Given an array of integers and a target, return the indices of the two numbers that add up to the target.</p>
                  <pre>{'nums = [2,7,11,15]\ntarget = 9\n\n→ [0,1]'}</pre>
                </>
              )}
            </div>
            <div className="mock-right">
              <div className="mock-tabs"><span className="file"><LangLogo lang="python" size={14} />two_sum.py</span><span className={`run ${step === 3 ? 'hit' : ''}`}>Run</span><span className={`sub ${step === 4 ? 'hit' : ''}`}>Submit</span></div>
              <Code code={CODE} shown={typed} />
              <div className={`mock-out ${accepted ? 'yes' : ''}`}>
                <div className="mock-head">Output</div>
                {step < 4 ? <p className="mock-print">{ran ? <b>0 1</b> : 'Run your code to see its output here.'}</p> : (
                  <div className="mock-verdict"><b>{accepted ? 'Accepted' : `Test ${Math.min(TESTS, passed + 1)} of ${TESTS}`}</b><div className="tests">{Array.from({ length: TESTS }, (_, i) => <i key={i} className={i < passed ? 'ok' : ''} />)}</div></div>
                )}
              </div>
            </div>
          </div>
          <div className="mock-status"><span>Saved</span><span>8 judge tests</span><span>Python</span></div>
        </div>
      </div>
    </section>
  );
}
