import { useEffect, useState } from 'react';

const two = (n) => String(n).padStart(2, '0');

/** Runs across problems and survives a reload. */
export default function Stopwatch() {
  const [ms, setMs] = useState(() => parseInt(localStorage.getItem('finalist_timer_elapsed')) || 0);
  const [on, setOn] = useState(() => localStorage.getItem('finalist_timer_running') === 'true');
  useEffect(() => {
    localStorage.setItem('finalist_timer_running', String(on));
    if (!on) return;
    let last = Date.now();
    const timer = setInterval(() => { const now = Date.now(), step = now - last; last = now; setMs((v) => v + step); }, 1000);
    return () => clearInterval(timer);
  }, [on]);
  useEffect(() => localStorage.setItem('finalist_timer_elapsed', String(ms)), [ms]);
  const s = Math.floor(ms / 1000);
  return (
    <div className={`clock ${on ? 'on' : ''}`} role="group" aria-label="Stopwatch">
      <button type="button" onClick={() => setOn(!on)} aria-label={on ? 'Pause stopwatch' : 'Start stopwatch'}><i className={on ? 'ri-pause-fill' : 'ri-play-fill'} aria-hidden="true" /></button>
      <time>{two(Math.floor(s / 3600))}:{two(Math.floor(s / 60) % 60)}:{two(s % 60)}</time>
      <button type="button" onClick={() => { setOn(false); setMs(0); }} aria-label="Reset stopwatch" disabled={!ms}><i className="ri-refresh-line" aria-hidden="true" /></button>
    </div>
  );
}
