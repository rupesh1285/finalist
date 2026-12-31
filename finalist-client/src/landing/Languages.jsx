import { useState } from 'react';
import Code from '../algo/Code';
import { SOLUTIONS } from '../algo/solutions';
import LangLogo from '../components/LangLogo';

export default function Languages() {
  const [pick, setPick] = useState(0), s = SOLUTIONS[pick];
  return (
    <section className="langs">
      <h2>Bring your own language.</h2>
      <div className="langs-pick" role="group" aria-label="Language">
        {SOLUTIONS.map((l, i) => (
          <button key={l.lang} type="button" aria-pressed={i === pick} onClick={() => setPick(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setPick(i)}>
            <LangLogo lang={l.lang} size={44} /><span>{l.name}</span>
          </button>
        ))}
      </div>
      <div className="langs-code"><div className="langs-file"><LangLogo lang={s.lang} />{s.file}</div><Code key={s.lang} code={s.code} lang={s.lang} /></div>
    </section>
  );
}
