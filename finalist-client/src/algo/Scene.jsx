import { useMemo, useRef, useLayoutEffect } from 'react';

const U = 60, S = 25; // one grid unit, half a tile

function linkPath(a, b, l) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, r = l.arrow ? S + 5 : S;
  const p = (t, off) => [t.x * U + (dx / d) * off, t.y * U + (dy / d) * off];
  if (!l.bend) { const [x1, y1] = p(a, r), [x2, y2] = p(b, -r); return `M${x1} ${y1}L${x2} ${y2}`; }
  const lift = l.bend * U; // backward arrows arc over the top
  return `M${a.x * U - 12} ${a.y * U - S - 3}Q${(a.x + b.x) * U / 2} ${a.y * U - S - lift} ${b.x * U + 14} ${b.y * U - S - 6}`;
}

/** Draws one frame. Tiles keep their identity between frames, so a changed position becomes a movement. */
export default function Scene({ algo, frame }) {
  const seen = useRef(new Set()), root = useRef(null);
  const at = useMemo(() => new Map(frame.tiles.map((t) => [t.id, t])), [frame]);

  // a new tile starts where it came from (its tree node, its letter) and flies to its place
  useLayoutEffect(() => {
    const now = new Set(frame.tiles.map((t) => t.id));
    for (const t of frame.tiles) {
      if (seen.current.has(t.id) || !t.from || !seen.current.size) continue;
      const from = at.get(t.from), el = root.current.querySelector(`[data-id="${t.id}"]`);
      if (from && el?.animate) el.animate([{ transform: `translate(${from.x * U}px,${from.y * U}px)` }, { transform: `translate(${t.x * U}px,${t.y * U}px)` }], { duration: 520, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    }
    seen.current = now;
  }, [frame, at]);

  const minX = algo.x, w = (algo.w - minX - 0.1) * U, h = (algo.h + 0.4) * U;
  return (
    <svg ref={root} className="scene" viewBox={`${minX * U} ${-0.7 * U} ${w} ${h}`} role="img" aria-label={`${algo.name}: ${frame.note}`}>
      <defs><marker id="tip" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" /></marker></defs>
      {frame.box && <rect className="s-box" height={U} rx="12" style={{ x: `${(frame.box.x - 0.5) * U}px`, y: `${(frame.box.y - 0.5) * U}px`, width: `${frame.box.w * U}px` }} />}
      {frame.links?.map((l) => <path key={l.id} className={`s-link ${l.state || ''}`} d={linkPath(at.get(l.from), at.get(l.to), l)} markerEnd={l.arrow ? 'url(#tip)' : undefined} />)}
      {frame.tiles.map((t) => (
        <g key={t.id} data-id={t.id} className={`s-tile ${t.state || ''}`} style={{ transform: `translate(${t.x * U}px,${t.y * U}px)`, '--t': t.tint }}>
          <rect x={t.wide ? -70 : -S} y={t.wide ? -S + 2 : -S} width={t.wide ? 140 : S * 2} height={t.wide ? S * 2 - 4 : S * 2} rx={t.round ? S : 9} />
          <text dy="0.36em">{t.text}</text>
          {t.small && <text className="s-small" y={S + 16}>{t.small}</text>}
        </g>
      ))}
      {frame.tags?.map((t) => (
        <text key={t.id} className={`s-tag ${t.side ? 'side' : ''}`} dy="0.36em" style={{ transform: `translate(${t.x * U}px,${t.y * U}px)` }}>{t.text}</text>
      ))}
    </svg>
  );
}
