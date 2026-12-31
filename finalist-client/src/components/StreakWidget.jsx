import { memo, useEffect, useState } from 'react';
import { getLocalDateStr } from '../utils/analytics';

const readTime = () => parseInt(localStorage.getItem('finalist_cumulative_time')) || 0;

export default memo(function StreakWidget({ data }) {
  const [time, setTime] = useState(readTime);
  useEffect(() => { const t = setInterval(() => setTime(readTime()), 5000); return () => clearInterval(t); }, []);
  const minutes = Math.floor(Math.max((data.streak?.timeSpentHrs || 0) * 3600000, time) / 60000);
  const today = new Date(), monday = new Date(today), streak = data.streak?.current || 0;
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const active = new Set((data.heatmap || []).filter((d) => d.count > 0).map((d) => d.date));
  const week = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((name, i) => {
    const d = new Date(monday); d.setDate(monday.getDate() + i);
    return { name, on: active.has(getLocalDateStr(d)), today: d.toDateString() === today.toDateString() };
  });
  return (
    <section className="card streak">
      <div className={`streak-now ${streak ? 'lit' : ''}`}><i className="ri-fire-fill" aria-hidden="true" /><b>{streak}</b><span>day streak</span></div>
      <ol>{week.map((d, i) => <li key={i} className={`${d.on ? 'on' : ''} ${d.today ? 'today' : ''}`}><i>{d.on && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.5 4 4 8-9" /></svg>}</i>{d.name}</li>)}</ol>
      <dl><div><dt>Best streak</dt><dd>{data.streak?.max || 0} {data.streak?.max === 1 ? 'day' : 'days'}</dd></div><div><dt>Time spent</dt><dd>{Math.floor(minutes / 60)} h {minutes % 60} min</dd></div></dl>
    </section>
  );
});
