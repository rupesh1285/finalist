import { memo } from 'react';
import DOMPurify from 'dompurify';
import { kind } from '../utils/topics';

export default memo(function Statement({ problem, judge, missing }) {
  const { description, examples = [], constraints = [], tags = [], timeComplexity, spaceComplexity } = problem;
  return (
    <div className="statement">
      {description ? <div className="prose" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(description.replace(/\n/g, '<br/>')) }} /> : <p className="quiet">{missing ? "The description did not load. Refresh the page to try again." : "Loading the description"}</p>}
      {examples.map((ex, i) => (
        <section key={i} className="example">
          <h2>Example {i + 1}</h2>
          <dl>
            <dt>Input</dt><dd>{ex.input?.trim()}</dd>
            <dt>Output</dt><dd>{ex.output?.trim()}</dd>
          </dl>
          {ex.explanation && <p>{ex.explanation.trim()}</p>}
        </section>
      ))}
      {constraints.length > 0 && <section><h2>Constraints</h2><ul>{constraints.map((c) => <li key={c}>{c}</li>)}</ul></section>}
      {judge?.supported && (
        <section>
          <h2>How to submit</h2>
          <p>Write a full program that reads from standard input and prints the answer.</p>
          <h3>Input</h3><p className="lines">{judge.inputFormat}</p>
          <h3>Output</h3><p className="lines">{judge.outputFormat}</p>
          <div className="cases">
            <div className="case"><h3>Example 1 as input</h3><pre>{judge.samples[0].input}</pre></div>
            <div className="case"><h3>Expected output</h3><pre>{judge.samples[0].expected}</pre></div>
          </div>
          <p className="quiet">{judge.totalTests} tests. CPU limit per test: {judge.cpuSeconds.cpp} s for C and C++, {judge.cpuSeconds.java} s for other languages.</p>
        </section>
      )}
      {(timeComplexity || spaceComplexity) && (
        <section className="costs"><h2>Aim for</h2><dl><div><dt>Time</dt><dd>{timeComplexity || 'O(n)'}</dd></div><div><dt>Space</dt><dd>{spaceComplexity || 'O(1)'}</dd></div></dl></section>
      )}
      {tags.length > 0 && <details><summary>Show topics (a hint)</summary><p className="tags">{tags.map((t) => <span key={t} className={kind(t)}>{t}</span>)}</p></details>}
    </div>
  );
});
