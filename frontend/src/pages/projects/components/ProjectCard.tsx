import { useState } from 'react';
import { Copy, ExternalLink, MoreHorizontal, Pencil, Share2, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '../../../types';
import { AvatarStack } from '../../../components/ui/AvatarStack';
import { Badge } from '../../../components/ui/Badge';

export function ProjectCard({ project, onRename, onDuplicate, onDelete, onShare }: {
  project: Project; onRename: (project: Project) => void; onDuplicate: (project: Project) => void; onDelete: (project: Project) => void; onShare: (project: Project) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const languageTone = project.visibility === 'Public' ? 'success' : project.visibility === 'Link' ? 'primary' : 'neutral';
  const updated = Date.now() - project.updatedAt;
  const time = updated < 3600000 ? `${Math.max(1, Math.floor(updated / 60000))}m ago` : updated < 86400000 ? `${Math.floor(updated / 3600000)}h ago` : `${Math.floor(updated / 86400000)}d ago`;
  const close = (callback: () => void) => { setMenuOpen(false); callback(); };
  return <article className="project-card">
    <div className="project-card-top"><div className="project-icon"><span>{project.language === 'Python' ? 'Py' : project.language === 'Java' ? 'J' : project.language === 'C++' ? 'C+' : project.language === 'TypeScript' ? 'TS' : 'JS'}</span></div><div className="project-card-menu-wrap">
      <button className="icon-button" aria-label={`Actions for ${project.name}`} aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}><MoreHorizontal size={18}/></button>
      {menuOpen && <><button className="menu-dismiss" aria-label="Close project menu" onClick={() => setMenuOpen(false)}/><div className="dropdown project-dropdown" role="menu">
        <button role="menuitem" onClick={() => close(() => onRename(project))}><Pencil size={14}/>Rename</button>
        <button role="menuitem" onClick={() => close(() => onDuplicate(project))}><Copy size={14}/>Duplicate</button>
        <button role="menuitem" onClick={() => close(() => onShare(project))}><Share2 size={14}/>Share link</button>
        <div className="dropdown-divider"/><button className="danger-menu-item" role="menuitem" onClick={() => close(() => onDelete(project))}><Trash2 size={14}/>Delete</button>
      </div></>}
    </div></div>
    <Link to={`/room/${project.id}`} className="project-card-link" aria-label={`Open ${project.name}`}>
      <div className="project-title-line"><h3>{project.name}</h3><ExternalLink size={14}/></div>
      <div className="project-badges"><Badge>{project.language}</Badge><Badge tone={languageTone}>{project.visibility}</Badge><Badge>{project.role}</Badge></div>
      <div className="project-card-bottom"><div><span className="project-updated">Updated {time}</span><span className="project-owner">{project.owner === 'me' ? 'Owned by you' : 'Shared with you'}</span></div><AvatarStack people={project.collaborators}/></div>
    </Link>
  </article>;
}
