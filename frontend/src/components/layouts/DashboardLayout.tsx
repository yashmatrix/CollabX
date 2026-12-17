import type { ReactNode } from 'react';
import { Compass, FolderKanban, Plus } from 'lucide-react';
import { NavLink, Link } from 'react-router-dom';
import { Logo } from '../shared/Logo';
import { UserMenu } from '../shared/UserMenu';

export function DashboardLayout({ children, onCreate }: { children: ReactNode; onCreate?: () => void }) {
  return <div className="dashboard-shell">
    <header className="dashboard-header"><div className="dashboard-header-inner"><Logo /><nav className="dashboard-nav" aria-label="Application navigation">
      <NavLink to="/projects"><FolderKanban size={16}/>Projects</NavLink><NavLink to="/discover"><Compass size={16}/>Discover</NavLink>
    </nav><div className="dashboard-header-actions"><UserMenu /></div></div></header>
    <div className="dashboard-content">{children}</div>
    <nav className="mobile-tabbar" aria-label="Primary navigation"><NavLink to="/projects"><FolderKanban size={18}/><span>Projects</span></NavLink><NavLink to="/discover"><Compass size={18}/><span>Discover</span></NavLink><button onClick={onCreate}><Plus size={19}/><span>New</span></button></nav>
  </div>;
}
