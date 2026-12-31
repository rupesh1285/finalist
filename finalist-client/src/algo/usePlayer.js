import { useEffect, useRef, useState } from 'react';
import { calm } from '../calm';

/** Steps through `count` frames while `ref` is on screen, waits at the end, then calls onDone. */
export default function usePlayer(count, { pace = 850, rest = 2600, onDone } = {}) {
  const [step, setStep] = useState(0), [playing, setPlaying] = useState(!calm), [seen, setSeen] = useState(false);
  const ref = useRef(null), done = useRef(onDone);
  useEffect(() => { done.current = onDone; });
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!playing || !seen) return;
    const last = step >= count - 1;
    const t = setTimeout(() => { if (!last) setStep(step + 1); else { setStep(0); done.current?.(); } }, last ? rest : pace);
    return () => clearTimeout(t);
  }, [step, playing, seen, count, pace, rest]);
  return { ref, step: Math.min(step, count - 1), setStep, playing, setPlaying };
}
