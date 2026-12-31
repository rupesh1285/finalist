import { memo } from 'react';
import { Link } from 'react-router-dom';
import { kind } from '../utils/topics';

/** Every topic with how much of it is solved. A click filters the list. */
export default memo(function TopicCluster({ data, tags, onTag }) {
  const topics = [...(data.topics || [])].sort((a, b) => b.total - a.total);
  if (!topics.length) return null;
  return (
    <section className="card by-topic">
      <h2>Topics <Link to="/roadmap" className="h-link">Roadmap</Link></h2>
      <ul>
        {topics.map((t) => (
          <li key={t.name} className={kind(t.name)}>
            <button type="button" aria-pressed={tags.includes(t.name)} onClick={() => onTag(t.name)}>
              <span>{t.name}</span><b>{t.solved}<small>/{t.total}</small></b>
              <i style={{ '--p': t.total ? Math.min(1, t.solved / t.total) : 0 }} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
});
