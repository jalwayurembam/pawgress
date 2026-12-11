import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import SampleBanner from './SampleBanner';
import WelcomeModal from './WelcomeModal';
import SettingsModal from './SettingsModal';
import { useApp } from '../context/AppContext';

export default function Layout() {
  const { initialized } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const location = useLocation();

  // Close the mobile drawer and scroll to top on navigation.
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="app-main">
        <Navbar onMenu={() => setMenuOpen(true)} onSettings={() => setSettingsOpen(true)} />
        <main className="page" id="main">
          <SampleBanner />
          <Outlet />
        </main>
      </div>
      {!initialized && <WelcomeModal />}
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
