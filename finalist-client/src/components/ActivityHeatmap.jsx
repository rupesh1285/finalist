import { memo } from 'react';

const show = (date, opts) => new Date(`${date}T00:00`).toLocaleDateString('en-GB', opts);

export default memo(function ActivityHeatmap({ data }) {
  const days = data.heatmap || [];
  // a month name over the first week that starts in it
  const months = days.flatMap((d, i) => (i % 7 === 0 && (i === 0 || d.date.slice(5, 7) !== days[i - 7].date.slice(5, 7)) ? [{ at: i / 7, name: show(d.date, { month: 'short' }) }] : []))
    .filter((m, i, all) => !all[i + 1] || all[i + 1].at - m.at > 1);
  const total = days.reduce((n, d) => n + d.count, 0);
  return (
    <section className="card activity">
      <h2>Last 16 weeks <b>{total} solved</b></h2>
      <div className="heat" role="img" aria-label={`${total} problems solved in the last 16 weeks`}>
        {months.map((m) => <span key={m.at} style={{ gridColumn: m.at + 1 }}>{m.name}</span>)}
        {days.map((d, i) => <i key={d.date} className={`heat-${d.level}`} style={{ gridColumn: Math.floor(i / 7) + 1, gridRow: (i % 7) + 2, '--i': Math.floor(i / 7) }} data-tooltip={`${show(d.date, { day: 'numeric', month: 'short' })}: ${d.count || 'nothing'} solved`} />)}
      </div>
    </section>
  );
});
