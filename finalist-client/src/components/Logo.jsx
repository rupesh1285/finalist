/** An F that is also a bracket: two branches meet at the stem, and the lit end is the finalist.
 *  Same shape as public/favicon.svg. */
export default function Logo({ word = true, className = '' }) {
  return (
    <span className={`logo ${className}`}>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path className="logo-stem" pathLength="1" d="M11 35V14a7 7 0 0 1 7-7h9" />
        <path className="logo-arm" pathLength="1" d="M11 22h10" />
        <circle className="logo-node" cx="22.5" cy="22" r="3.4" />
        <circle className="logo-lit" cx="31" cy="7" r="5" />
      </svg>
      {word && <span className="logo-word">Finalist</span>}
    </span>
  );
}
