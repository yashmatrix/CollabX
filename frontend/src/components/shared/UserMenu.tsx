import { useState } from 'react';
import { ChevronDown, LogOut, Settings2, UserRound } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { useToast } from '../../app/providers/ToastProvider';
import { ThemeToggle } from './ThemeToggle';
import { Avatar } from '../ui/Avatar';
import { demoPeople } from '../../data/mockData';
import { useNavigate } from 'react-router-dom';
export function UserMenu() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth(); const { showToast } = useToast(); const navigate = useNavigate();
  const display = user || { name: 'Alex Rivera', initials: 'AR', email: 'alex@collabx.dev' };
  const person = { ...demoPeople[0], name: display.name, initials: display.initials };
  return <div className="user-menu-wrap">
    <button className="user-menu-trigger" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-haspopup="menu">
      <Avatar person={person} size="sm" /><span className="user-menu-name">{display.name}</span><ChevronDown size={14} />
    </button>
    {open && <><button className="menu-dismiss" aria-label="Close menu" onClick={() => setOpen(false)} /><div className="dropdown user-dropdown" role="menu">
      <div className="dropdown-profile"><Avatar person={person} size="md" /><div><strong>{display.name}</strong><small>{display.email}</small></div></div>
      <div className="dropdown-divider" />
      <button role="menuitem" onClick={() => { setOpen(false); showToast('Account settings are part of the demo.'); }}><UserRound size={15} />Profile</button>
      <button role="menuitem" onClick={() => { setOpen(false); showToast('Preferences are saved locally.'); }}><Settings2 size={15} />Preferences</button>
      <div className="dropdown-divider" />
      <div className="dropdown-theme"><span>Theme</span><ThemeToggle /></div>
      {user && <button role="menuitem" className="danger-menu-item" onClick={() => { logout(); setOpen(false); navigate('/'); showToast('You have been signed out.'); }}><LogOut size={15} />Sign out</button>}
    </div></>}
  </div>;
}
