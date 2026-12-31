import { memo, useEffect, useRef, useState } from 'react';
import { slugOf, stored } from '../utils/problems';

/** All problems beside the editor, like a file tree. */
export default memo(function Explorer({ all, id, onOpen }) {
  const [find, setFind] = useState(''), list = useRef(null), solved = new Set(stored('finalist_solved', [])), q = find.trim().toLowerCase();
  useEffect(() => { list.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }); }, [id]);
  return (
    <div className="tree">
      <label className="search"><i className="ri-search-line" aria-hidden="true" /><input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a problem" aria-label="Find a problem" /></label>
      <ul ref={list}>
        {all.filter((p) => p.title.toLowerCase().includes(q) || String(p.problemNumber) === q).map((p) => (
          <li key={p._id}><a href={`/problems/${slugOf(p.title)}`} aria-current={String(p._id) === id ? 'page' : undefined} onClick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); onOpen(p); }}>
            <i className={solved.has(String(p._id)) ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'} aria-hidden="true" /><span className="tree-no">{p.problemNumber}</span><span>{p.title}</span><i className={`dot d${['Basic', 'Easy', 'Medium', 'Hard'].indexOf(p.difficulty)}`} aria-label={p.difficulty} />
          </a></li>
        ))}
      </ul>
    </div>
  );
});
