import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import Logo from './components/Logo';
import ThemeToggle from './components/ThemeToggle';
import Hero from './landing/Hero';
import './landing.css';

const Below = lazy(() => import('./landing/Below'));

export default function Landing() {
  return (
    <div className="land">
      <header className="land-nav">
        <Link to="/" aria-label="Finalist home"><Logo /></Link>
        <nav aria-label="Main"><a href="#debugger">Debugger</a><a href="#how">How it works</a><a href="#problems">Problems</a></nav>
        <div><ThemeToggle /><Link to="/signin" className="btn">Sign in</Link><Link to="/signup" className="btn main">Sign up</Link></div>
      </header>
      <main>
        <Hero />
        <Suspense fallback={<div className="land-room" />}><Below /></Suspense>
      </main>
    </div>
  );
}
