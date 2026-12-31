import { memo, useEffect, useRef, useState } from 'react';
import { LEVELS } from '../utils/problems';
import { STAGES } from '../utils/topics';
import Dropdown from './Dropdown';

const DIFFICULTIES = [['Difficulty', 'Any difficulty'], ...LEVELS.map((d) => [d, d])];
const STATUSES = [['All Problems', 'Any status'], ['Unsolved', 'To do'], ['Solved', 'Solved'], ['Starred', 'Starred']];

/** All topics in one panel, grouped by stage, with how many problems each has. */
function Topics({ tags, counts, onTag, onClear }) {
  const [open, setOpen] = useState(false), [find, setFind] = useState(''), box = useRef(null), trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.key === 'Escape') { setOpen(false); trigger.current.focus(); }
      if (e.type === 'pointerdown' && !box.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  const match = (t) => counts.has(t) && t.toLowerCase().includes(find.trim().toLowerCase());
  const groups = STAGES.map(([name, list]) => [name, list.filter(match)]).filter(([, list]) => list.length);
  const placed = new Set(STAGES.flatMap(([, list]) => list)), rest = [...counts.keys()].filter((t) => !placed.has(t) && match(t));
  if (rest.length) groups.push(['Other', rest]);

  return (
    <div className="topics" ref={box}>
      <button type="button" ref={trigger} className={`v2-pill ${tags.length ? 'set' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>Topics</span>{tags.length > 0 && <b>{tags.length}</b>}<i className="ri-arrow-down-s-line" aria-hidden="true" />
      </button>
      {open && (
        <div className="menu topics-menu">
          <div className="topics-top">
            <i className="ri-search-line" aria-hidden="true" />
            <input type="text" autoFocus placeholder="Find a topic" aria-label="Find a topic" value={find} onChange={(e) => setFind(e.target.value)} />
            <button type="button" onClick={onClear} disabled={!tags.length}>Clear</button>
          </div>
          <div className="topics-list"><div className="topics-cols">
            {groups.map(([name, list]) => (
              <section key={name}>
                <h3>{name}</h3>
                {list.map((t) => <button key={t} type="button" role="checkbox" aria-checked={tags.includes(t)} onClick={() => onTag(t)}><span className="box" aria-hidden="true"><i className="ri-check-line" /></span><span>{t}</span><small>{counts.get(t)}</small></button>)}
              </section>
            ))}</div>
            {!groups.length && <p className="quiet">No topic is called “{find}”.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(function FilterBar({ search, onSearch, level, onLevel, status, onStatus, tags, counts, onTag, onClearTags, shown, total, onReset }) {
  const input = useRef(null), filtered = shown !== total || tags.length > 0;
  useEffect(() => { // "/" jumps to the search box
    const key = (e) => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); input.current.focus(); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);
  return (
    <div className="filters">
      <label className="search">
        <i className="ri-search-line" aria-hidden="true" />
        <input ref={input} type="search" value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search problems" aria-label="Search problems" autoComplete="off" />
        <kbd aria-hidden="true">/</kbd>
      </label>
      <Dropdown label="Difficulty" value={level} onChange={onLevel} options={DIFFICULTIES} set={level !== 'Difficulty'} />
      <Dropdown label="Status" value={status} onChange={onStatus} options={STATUSES} set={status !== 'All Problems'} />
      <Topics tags={tags} counts={counts} onTag={onTag} onClear={onClearTags} />
      <p className="filters-count" role="status">{filtered ? <><b>{shown}</b> of {total} <button type="button" onClick={onReset}>Reset</button></> : <><b>{total}</b> problems</>}</p>
      {tags.length > 0 && <div className="chosen">{tags.map((t) => <button key={t} type="button" aria-label={`Remove ${t}`} onClick={() => onTag(t)}>{t} <i className="ri-close-line" aria-hidden="true" /></button>)}</div>}
    </div>
  );
});
