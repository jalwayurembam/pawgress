import { Link, useLocation } from 'react-router-dom';
import { Menu, Settings, Timer } from 'lucide-react';
import { NAV_ITEMS } from './navItems';
import { useTimer } from '../context/TimerContext';
import { formatClock, MODES } from '../utils/timer';
import Logo from './Logo';

export default function Navbar({ onMenu, onSettings }) {
  const { pathname } = useLocation();
  const timer = useTimer();
  const current = NAV_ITEMS.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to))) || NAV_ITEMS[0];
  const active = timer.status !== 'idle';

  return (
    <header className="navbar">
      <button className="icon-btn navbar__menu" onClick={onMenu} aria-label="Open menu">
        <Menu size={22} />
      </button>
      <div className="navbar__brand-mobile">
        <Logo />
      </div>
      <h1 className="navbar__title">{current.label}</h1>
      <div className="navbar__actions">
        {active && pathname !== '/timer' && (
          <Link to="/timer" className={`timer-pill ${timer.status === 'paused' ? 'is-paused' : ''}`} title="Go to timer">
            <Timer size={15} aria-hidden />
            <span>{formatClock(timer.remaining)}</span>
            <small>{timer.status === 'paused' ? 'Paused' : MODES[timer.mode].label}</small>
          </Link>
        )}
        <button className="icon-btn" onClick={onSettings} aria-label="Settings">
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
}
