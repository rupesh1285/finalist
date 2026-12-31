import { useEffect, useRef } from 'react';
import { calm } from '../calm';

/** The 3D search floor. `side` pushes it sideways (0 to 1) so text can sit next to it. */
export default function Floor({ side = 0, onTell }) {
  const ref = useRef(null), tell = useRef(onTell);
  useEffect(() => { tell.current = onTell; });
  useEffect(() => {
    let floor, io, gone = false; const el = ref.current;
    const move = (e) => floor?.move(e), leave = () => floor?.leave(), pick = (e) => floor?.pick(e);
    // text first: the floor's code loads once the page is idle
    const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 200));
    idle(async () => {
      const { startFloor } = await import('./drawFloor.js');
      if (gone) return;
      floor = startFloor(el, { side, still: calm, onTell: (t) => tell.current?.(t) });
      if (!floor) return;
      el.classList.add('ready');
      io = new IntersectionObserver(([e]) => floor.play(e.isIntersecting)); io.observe(el);
    });
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave); el.addEventListener('click', pick);
    return () => { gone = true; io?.disconnect(); floor?.stop(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); el.removeEventListener('click', pick); };
  }, [side]);
  return <canvas ref={ref} className="floor" aria-hidden="true" />;
}
