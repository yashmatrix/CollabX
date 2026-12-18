import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Logo } from '../shared/Logo';

export function MarketingLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  useEffect(() => { setMobileOpen(false); }, [location.pathname, location.hash]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMobileOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return <div className="marketing-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="marketing-nav">
      <div className="marketing-nav-inner"><Logo />
        <nav className="marketing-links" aria-label="Main navigation">
          <Link to="/#story">Features</Link><NavLink to="/discover">Discover</NavLink><NavLink to="/login">Log in</NavLink><Link className="button button-primary" to="/signup">Start a room <ArrowRight size={15} /></Link>
        </nav>
        <button className="mobile-menu-trigger" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(value => !value)}>{mobileOpen ? <X /> : <Menu />}</button>
      </div>
    </header>
    {mobileOpen && <><button className="marketing-mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} /><nav className="marketing-mobile-menu" aria-label="Mobile navigation">
      <Link to="/#story" onClick={() => setMobileOpen(false)}>Features</Link><Link to="/discover">Discover</Link><Link to="/login">Log in</Link><Link className="button button-primary button-lg" to="/signup">Start a room <ArrowRight size={16} /></Link>
    </nav></>}
    <Outlet />
  </div>;
}
