import Logo from './Logo';
import './VerdictPanel.css';

/** One cell per judge test. The judge stops at the first failure, so later cells stay empty. */
export function TestCells({ total, passed = 0, failed, busy }) {
  if (!total) return null;
  return (
    <div className={`cells ${busy ? 'busy' : ''}`} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => <i key={i} className={i < passed ? 'ok' : failed && i === passed ? 'bad' : ''} style={{ '--i': i }} />)}
    </div>
  );
}

const Block = ({ label, text }) => <div className="case"><h3>{label}</h3><pre>{text || '(empty)'}</pre></div>;

export default function VerdictPanel({ result, next, onNext }) {
  const { verdict, passed, total, timeMs, error, failedTest } = result, accepted = verdict === 'Accepted';
  return (
    <div className={`verdict ${accepted ? 'accepted' : 'failed'}`}>
      <div className="verdict-top" role="status">
        {accepted && <Logo word={false} />}
        <h2>{verdict}</h2>
        {verdict !== 'Compilation Error' && <p>{passed} of {total} tests passed{timeMs > 0 && `, slowest ${timeMs} ms`}</p>}
      </div>
      {verdict !== 'Compilation Error' && <TestCells total={total} passed={passed} failed={!!failedTest} />}
      {accepted && next && <button type="button" className="btn" onClick={onNext}>Next: {next.title} <i className="ri-arrow-right-line go" aria-hidden="true" /></button>}
      {failedTest?.hidden && <p>Failed on hidden test {failedTest.number}. Check edge cases and large inputs.</p>}
      {failedTest && !failedTest.hidden && verdict === 'Wrong Answer' && (
        <div className="cases">
          <Block label={`Input of test ${failedTest.number}`} text={failedTest.input} />
          <Block label="Your output" text={failedTest.output} />
          <Block label="Expected output" text={failedTest.expected} />
        </div>
      )}
      {error && <pre className="out bad">{error}</pre>}
    </div>
  );
}
