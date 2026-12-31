import { useState } from 'react';
import Code from '../algo/Code';
import { SOLUTIONS } from '../algo/solutions';
import LangLogo from '../components/LangLogo';

export default function Languages() {
  const [pick, setPick] = useState(1), s = SOLUTIONS[pick];
  return (
    <section className="langs">
      <div>
        <h2>Write it in the language you will interview in.</h2>
        <p>Python, C++, Java, JavaScript and C. Each keeps its own copy of your code, so you can solve the same problem twice.</p>
        <div className="langs-pick" role="group" aria-label="Language">
          {SOLUTIONS.map((l, i) => <button key={l.lang} type="button" aria-pressed={i === pick} onClick={() => setPick(i)}><LangLogo lang={l.lang} size={26} /><span>{l.name}</span></button>)}
        </div>
      </div>
      <div className="win"><div className="win-tabs"><span className="file"><LangLogo lang={s.lang} size={15} />{s.file}</span></div><Code key={s.lang} code={s.code} lang={s.lang} /></div>
    </section>
  );
}
