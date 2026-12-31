import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import Logo from './components/Logo';
import Hero from './landing/Hero';
import './landing.css';

const Below = lazy(() => import('./landing/Below'));

export default function Landing() {
  return (
    <div className="land">
      <header className="land-nav">
        <Link to="/" aria-label="Finalist home"><Logo /></Link>
        <nav aria-label="Main">
          <a href="#algorithms">Algorithms</a>
          <a href="#how">How it works</a>
          <a href="#problems">Problems</a>
          <Link to="/signin" className="btn">Sign in</Link>
        </nav>
      </header>
      <main>
        <Hero />
        <Suspense fallback={null}><Below /></Suspense>
      </main>
    </div>
  );
}
