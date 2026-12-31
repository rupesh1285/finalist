import { useEffect, useRef, useState } from 'react';

/** 0 to 1 while the element travels through the screen. `pin`: counts only the part where a sticky child is held. */
export default function useProgress({ pin = false, steps = 400 } = {}) {
  const ref = useRef(null), [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const b = ref.current.getBoundingClientRect(), vh = window.innerHeight;
      const v = pin ? -b.top / Math.max(1, b.height - vh) : (vh * 0.9 - b.top) / Math.max(1, Math.min(b.height, vh) * 0.9);
      setP(Math.round(Math.min(1, Math.max(0, v)) * steps) / steps);
    };
    const ask = () => { raf ||= requestAnimationFrame(read); };
    ask(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, [pin, steps]);
  return [ref, p];
}
