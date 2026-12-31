import { Link } from 'react-router-dom';
import count from '../data/count';
import Playground from './Playground';

export default function Hero() {
  const show = () => { const el = document.querySelector('.play-code'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); };
  return (
    <section className="hero">
      <div className="hero-say">
        <h1>Coding interview practice that runs your code.</h1>
        <div>
          <p>{count} problems, five languages, and an AI tutor that reads your code before it answers. The editor below is live, and one of its tests is failing.</p>
          <div className="hero-go">
            <Link to="/signup" className="btn main big">Create a free account</Link>
            <button type="button" className="btn big" onClick={show}><i className="ri-bug-line" aria-hidden="true" /> Fix the bug first</button>
          </div>
        </div>
      </div>
      <Playground />
    </section>
  );
}
