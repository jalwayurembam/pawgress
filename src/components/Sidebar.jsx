import { NavLink, Link } from 'react-router-dom';
import { X, Coins } from 'lucide-react';
import { NAV_ITEMS } from './navItems';
import { useApp } from '../context/AppContext';
import { PETS, petMood } from '../utils/pet';
import Logo from './Logo';
import PetIllustration from './PetIllustration';

export default function Sidebar({ open, onClose }) {
  const { pet } = useApp();
  const info = pet.type ? PETS[pet.type] : null;
  const mood = info ? petMood(pet) : null;

  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden />
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar__top">
          <Logo />
          <button className="icon-btn sidebar__close" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav className="sidebar__nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
              <Icon size={19} aria-hidden />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <Link to="/pet" className="sidebar__pet">
          <span className="sidebar__pet-emoji">{info ? <PetIllustration type={pet.type} decorative /> : '🥚'}</span>
          <span className="sidebar__pet-text">
            <strong>{info ? pet.name : 'Adopt a buddy'}</strong>
            <small>{info ? `${mood.emoji} ${mood.label}` : 'Earn coins as you study'}</small>
          </span>
          <span className="coin-pill" title="Coins">
            <Coins size={14} aria-hidden /> {pet.coins}
          </span>
        </Link>
      </aside>
    </>
  );
}
