import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth';
import Avatar from './Avatar';
import Logo from './Logo';

export default function Navbar({ userProfile, className = '', children }) {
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
      {children}
      <div className="me" ref={ref}>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account">
          <Avatar profile={userProfile} /><span>{userProfile?.name}</span><i className="ri-arrow-down-s-line" aria-hidden="true" />
        </button>
        {open && (
          <div className="menu me-menu">
            <p><b>{userProfile?.name}</b>{userProfile?.email}</p>
            <button type="button" onClick={() => logout(navigate)}><i className="ri-logout-box-r-line" aria-hidden="true" /> Sign out</button>
          </div>
        )}
      </div>
    </header>
  );
}
