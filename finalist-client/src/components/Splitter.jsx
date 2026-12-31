const snap = (pct) => (pct < 7 ? 0 : pct > 93 ? 100 : pct);

/** The bar between two panes. Drag it, double-click to reset, or focus it and use the arrow keys. */
export default function Splitter({ rows = false, value, reset, onChange, label }) {
  const move = (e) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.parentElement.getBoundingClientRect();
    onChange(snap(100 * (rows ? (e.clientY - box.top) / box.height : (e.clientX - box.left) / box.width)));
  };
  const key = (e) => {
    const step = { ArrowLeft: -5, ArrowUp: -5, ArrowRight: 5, ArrowDown: 5 }[e.key];
    if (step) { e.preventDefault(); onChange(snap(Math.max(0, Math.min(100, value + step * (value === 0 || value === 100 ? 2 : 1))))); }
  };
  return (
    <div className={`split ${rows ? 'rows' : ''}`} role="separator" tabIndex={0} aria-label={label} aria-orientation={rows ? 'horizontal' : 'vertical'}
      aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}
      onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={move} onDoubleClick={() => onChange(reset)} onKeyDown={key} />
  );
}
