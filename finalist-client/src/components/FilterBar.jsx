import { memo, useEffect, useRef, useState } from 'react';
import { LEVELS } from '../utils/problems';
import Dropdown from './Dropdown';

const DIFFICULTIES = [['Difficulty', 'Any difficulty'], ...LEVELS.map((d) => [d, d])];
const STATUSES = [['All Problems', 'All'], ['Unsolved', 'To do'], ['Solved', 'Solved'], ['Starred', 'Starred']];

export default memo(function FilterBar({ search, onSearch, level, onLevel, status, onStatus, tags, allTags, onTag, onClearTags }) {
  const [open, setOpen] = useState(false), [find, setFind] = useState('');
  const box = useRef(null), input = useRef(null);

  useEffect(() => { // "/" jumps to the search box
    const key = (e) => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); input.current.focus(); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !box.current.contains(e.target))) setOpen(false); };
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  return (
    <div className="filters">
      <label className="search">
        <i className="ri-search-line" aria-hidden="true" />
        <input ref={input} type="search" value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search problems" aria-label="Search problems" autoComplete="off" />
        <kbd aria-hidden="true">/</kbd>
      </label>
      <div className="tabs" role="group" aria-label="Status">
        {STATUSES.map(([value, text]) => <button key={value} type="button" aria-pressed={status === value} onClick={() => onStatus(value)}>{text}</button>)}
      </div>
      <div className="filters-more">
        <Dropdown label="Difficulty" value={level} onChange={onLevel} options={DIFFICULTIES} />
        <div className="topics" ref={box}>
          <button type="button" className={`pill ${tags.length ? 'set' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open}>
            Topics{tags.length > 0 && <b>{tags.length}</b>} <i className="ri-arrow-down-s-line" aria-hidden="true" />
          </button>
          {open && (
            <div className="menu topics-menu">
              <div className="topics-top">
                <input type="search" placeholder="Find a topic" aria-label="Find a topic" value={find} onChange={(e) => setFind(e.target.value)} />
                {tags.length > 0 && <button type="button" onClick={onClearTags}>Clear</button>}
              </div>
              <div className="chips">
                {allTags.filter((t) => t.toLowerCase().includes(find.toLowerCase())).map((t) => (
                  <button key={t} type="button" aria-pressed={tags.includes(t)} onClick={() => onTag(t)}>{t}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {tags.length > 0 && (
        <div className="chips chosen">
          {tags.map((t) => <button key={t} type="button" aria-label={`Remove ${t}`} onClick={() => onTag(t)}>{t} <i className="ri-close-line" aria-hidden="true" /></button>)}
        </div>
      )}
    </div>
  );
});
