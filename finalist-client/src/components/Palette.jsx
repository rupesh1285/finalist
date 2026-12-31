import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import data from '../data/problems.json';
import { toggleTheme } from '../theme';
import { logout } from '../utils/auth';
import { LEVELS, slugOf, stored } from '../utils/problems';

const ORDER = ['Problems', 'Topics', 'Commands'];

/** Ctrl+K: jump to any problem or topic, or run a command. */
export default function Palette({ onClose }) {
  const navigate = useNavigate(), box = useRef(null), list = useRef(null), [text, setText] = useState(''), [at, setAt] = useState(0);
  useEffect(() => { box.current.showModal(); }, []);

  const all = useMemo(() => {
    const solved = new Set(stored('finalist_solved', [])), ids = new Map(stored('finalist_problems_cache', []).map((p) => [p.title, String(p._id)]));
    const go = (to) => () => navigate(to);
    const problem = ([no, title, level]) => ({ group: 'Problems', key: `p${no}`, text: title, no, level, done: solved.has(ids.get(title)), run: go(`/problems/${slugOf(title)}`) });
    const random = () => { const left = data.problems.filter(([, title]) => !solved.has(ids.get(title))), from = left.length ? left : data.problems; navigate(`/problems/${slugOf(from[Math.floor(Math.random() * from.length)][1])}`); };
    return [
      { group: 'Commands', key: 'c1', icon: 'ri-shuffle-line', text: 'Open a random unsolved problem', run: random },
      { group: 'Commands', key: 'c2', icon: 'ri-contrast-2-line', text: 'Switch between dark and light mode', run: toggleTheme },
      { group: 'Commands', key: 'c3', icon: 'ri-list-check', text: 'Go to all problems', run: go('/problems') },
      { group: 'Commands', key: 'c4', icon: 'ri-git-branch-line', text: 'Go to the roadmap', run: go('/roadmap') },
      { group: 'Commands', key: 'c5', icon: 'ri-logout-box-r-line', text: 'Sign out', run: () => logout(navigate) },
      ...data.topics.map((t, i) => ({ group: 'Topics', key: `t${i}`, icon: 'ri-price-tag-3-line', text: t, run: go(`/problems?topic=${encodeURIComponent(t)}`) })),
      ...data.problems.map(problem),
    ];
  }, [navigate]);

  const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const score = (item) => { const name = item.text.toLowerCase(); return String(item.no) === words.join(' ') ? 0 : name.startsWith(words.join(' ')) ? 1 : 2; };
  const found = words.length ? all.filter((i) => words.every((w) => i.text.toLowerCase().includes(w) || String(i.no) === w)).sort((a, b) => score(a) - score(b)).slice(0, 30) : all.slice(0, 5);
  const shown = ORDER.flatMap((g) => found.filter((i) => i.group === g)), now = Math.min(at, shown.length - 1);
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [now]);

  const choose = (item) => { box.current.close(); item.run(); };
  const key = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) setAt((now + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length); }
    if (e.key === 'Enter' && shown[now]) { e.preventDefault(); choose(shown[now]); }
  };
  return (
    <dialog ref={box} className="palette" aria-label="Search or run a command" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="palette-in">
        <label><i className="ri-search-line" aria-hidden="true" /><input autoFocus value={text} onChange={(e) => { setText(e.target.value); setAt(0); }} onKeyDown={key} placeholder="Problem name, number, topic or command" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={shown[now] && `pal-${shown[now].key}`} aria-label="Search" /><kbd>Esc</kbd></label>
        <ul ref={list} id="palette-list" role="listbox">
          {shown.map((i, n) => (
            <li key={i.key} id={`pal-${i.key}`} role="option" aria-selected={n === now} onPointerMove={() => setAt(n)} onClick={() => choose(i)}>
              {i.no ? <span className="palette-no">{i.no}</span> : <i className={i.icon} aria-hidden="true" />}
              <span>{i.text}</span>
              {i.done && <i className="ri-check-line done" aria-label="solved" />}
              <small className={i.no ? `diff ${LEVELS[i.level].toLowerCase()}` : ''}>{i.no ? LEVELS[i.level] : i.group === 'Topics' ? 'Topic' : ''}</small>
            </li>
          ))}
          {!shown.length && <li className="none">Nothing matches “{text}”.</li>}
        </ul>
      </div>
    </dialog>
  );
}
