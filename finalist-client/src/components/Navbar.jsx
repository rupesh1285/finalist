import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth';
import Avatar from './Avatar';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

const openPalette = () => window.dispatchEvent(new Event('finalist:palette'));

export default function Navbar({ userProfile, streak, className = '', children }) {
  const navigate = useNavigate(), [open, setOpen] = useState(false), ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !ref.current.contains(e.target))) setOpen(false); };
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  return (
    <header className={`bar ${className}`}>
      <Link to="/problems" aria-label="Finalist, all problems"><Logo /></Link>
      {children ?? (
        <>
          <nav className="bar-nav" aria-label="Main"><NavLink to="/problems" end>Problems</NavLink><NavLink to="/roadmap">Roadmap</NavLink></nav>
          <button type="button" className="jump" onClick={openPalette}><i className="ri-search-line" aria-hidden="true" /><span>Search or run a command</span><kbd>Ctrl K</kbd></button>
        </>
      )}
      <div className="bar-end">
        {streak !== undefined && <span className={`flame ${streak ? 'lit' : ''}`} data-tooltip={`${streak} day streak`}><i className="ri-fire-fill" aria-hidden="true" />{streak}<span className="sr"> day streak</span></span>}
        <ThemeToggle />
        <div className="me" ref={ref}>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account"><Avatar profile={userProfile} /></button>
          {open && (
            <div className="menu me-menu">
              <p><b>{userProfile?.name}</b>{userProfile?.email}</p>
              <button type="button" onClick={() => logout(navigate)}><i className="ri-logout-box-r-line" aria-hidden="true" /> Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
