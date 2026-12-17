import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDownUp, ChevronLeft, ChevronRight, FolderKanban, Globe2, Plus, SlidersHorizontal, X } from 'lucide-react';
import { useProjects } from '../../../app/providers/ProjectProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import type { Language, Project, Visibility } from '../../../types';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Drawer } from '../../../components/ui/Drawer';
import { SearchInput } from '../../../components/shared/SearchInput';
import { ProjectCard } from './ProjectCard';

const languages: Language[] = ['JavaScript', 'TypeScript', 'Python', 'C++', 'Java'];
const visibilities: Visibility[] = ['Private', 'Link', 'Public'];
type SortKey = 'updated' | 'newest' | 'name' | 'collaborators';

export function ProjectBrowser({ mode }: { mode: 'projects' | 'discover' }) {
  const { projects, createProject, updateProject, duplicateProject, deleteProject, restoreProject } = useProjects();
  const { showToast } = useToast(); const navigate = useNavigate();
  const [query, setQuery] = useState(''); const [selectedLanguages, setSelectedLanguages] = useState<Language[]>([]); const [selectedVis, setSelectedVis] = useState<Visibility[]>([]);
  const [owner, setOwner] = useState<'all' | 'me' | 'shared'>('all'); const [sort, setSort] = useState<SortKey>('updated'); const [page, setPage] = useState(1); const pageSize = 12;
  const [filtersOpen, setFiltersOpen] = useState(false); const [createOpen, setCreateOpen] = useState(false); const [renameTarget, setRenameTarget] = useState<Project | null>(null); const [deleteTarget, setDeleteTarget] = useState<Project | null>(null); const [shareTarget, setShareTarget] = useState<Project | null>(null);
  const [projectName, setProjectName] = useState(''); const [language, setLanguage] = useState<Language>('JavaScript'); const [visibility, setVisibility] = useState<Visibility>('Private'); const [renameValue, setRenameValue] = useState(''); const [error, setError] = useState('');
  useEffect(() => { const open = () => setCreateOpen(true); window.addEventListener('collabx:create-project', open); return () => window.removeEventListener('collabx:create-project', open); }, []);
  useEffect(() => { setPage(1); }, [query, selectedLanguages, selectedVis, owner, mode]);
  const visible = useMemo(() => {
    const items = projects.filter(project => mode === 'discover' ? project.visibility === 'Public' : true)
      .filter(project => project.name.toLowerCase().includes(query.toLowerCase().trim()))
      .filter(project => selectedLanguages.length === 0 || selectedLanguages.includes(project.language))
      .filter(project => selectedVis.length === 0 || selectedVis.includes(project.visibility))
      .filter(project => mode === 'discover' || owner === 'all' || project.owner === owner);
    return items.sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : sort === 'newest' ? b.updatedAt - a.updatedAt : sort === 'collaborators' ? b.collaborators.length - a.collaborators.length : b.updatedAt - a.updatedAt);
  }, [projects, mode, query, selectedLanguages, selectedVis, owner, sort]);
  const pages = Math.max(1, Math.ceil(visible.length / pageSize)); const currentItems = visible.slice((page - 1) * pageSize, page * pageSize);
  const activeCount = selectedLanguages.length + selectedVis.length + (owner !== 'all' && mode === 'projects' ? 1 : 0);
  const toggleLanguage = (item: Language) => setSelectedLanguages(current => current.includes(item) ? current.filter(value => value !== item) : [...current, item]);
  const toggleVisibility = (item: Visibility) => setSelectedVis(current => current.includes(item) ? current.filter(value => value !== item) : [...current, item]);
  const clearFilters = () => { setSelectedLanguages([]); setSelectedVis([]); setOwner('all'); };
  const openCreate = () => { setProjectName(''); setLanguage('JavaScript'); setVisibility('Private'); setError(''); setCreateOpen(true); };
  const submitCreate = (event: FormEvent) => { event.preventDefault(); const value = projectName.trim(); if (value.length < 2) { setError('Give your project a name with at least 2 characters.'); return; } const project = createProject({ name: value, language, visibility }); setCreateOpen(false); showToast(`Project “${project.name}” created.`); navigate(`/room/${project.id}`); };
  const beginRename = (project: Project) => { setRenameTarget(project); setRenameValue(project.name); setError(''); };
  const submitRename = (event: FormEvent) => { event.preventDefault(); if (!renameTarget) return; const name = renameValue.trim(); if (name.length < 2) { setError('Project name must be at least 2 characters.'); return; } updateProject(renameTarget.id, { name }); setRenameTarget(null); showToast('Project renamed.'); };
  const duplicate = (project: Project) => { const copy = duplicateProject(project.id); if (copy) showToast(`Created ${copy.name}.`); };
  const remove = (project: Project) => { setDeleteTarget(project); };
  const confirmDelete = () => { if (!deleteTarget) return; const deleted = deleteProject(deleteTarget.id); setDeleteTarget(null); if (deleted) showToast({ message: `“${deleted.name}” deleted.`, tone: 'info', actionLabel: 'Undo', duration: 8000, onAction: () => restoreProject(deleted) }); };
  const share = async (project: Project) => { const url = `${window.location.origin}/room/${project.id}`; try { await navigator.clipboard.writeText(url); showToast('Room link copied to clipboard.'); } catch { setShareTarget(project); } };
  const shareUrl = shareTarget ? `${window.location.origin}/room/${shareTarget.id}` : '';
  const createForm = <form className="project-form" onSubmit={submitCreate}><label>Project name<input autoFocus value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="e.g. api-gateway" maxLength={40}/></label><label>Language<select value={language} onChange={e => setLanguage(e.target.value as Language)}>{languages.map(item => <option key={item}>{item}</option>)}</select></label><label>Visibility<select value={visibility} onChange={e => setVisibility(e.target.value as Visibility)}>{visibilities.map(item => <option key={item}>{item}</option>)}</select></label>{error && <p className="form-error">{error}</p>}<div className="form-note">You can invite collaborators and change access at any time.</div><div className="form-actions"><Button type="button" onClick={() => setCreateOpen(false)}>Cancel</Button><Button type="submit" variant="primary">Create project <Plus size={15}/></Button></div></form>;
  const filterContent = <div className="filter-content">
    <fieldset><legend>Language</legend>{languages.map(item => <label className="filter-option" key={item}><input type="checkbox" checked={selectedLanguages.includes(item)} onChange={() => toggleLanguage(item)}/><span>{item}</span><small>{projects.filter(project => (mode === 'projects' || project.visibility === 'Public') && project.language === item).length}</small></label>)}</fieldset>
    <fieldset><legend>Visibility</legend>{visibilities.map(item => <label className="filter-option" key={item}><input type="checkbox" checked={selectedVis.includes(item)} onChange={() => toggleVisibility(item)}/><span>{item}</span></label>)}</fieldset>
    {mode === 'projects' && <fieldset><legend>Owner</legend>{[['all','Everyone'],['me','Owned by me'],['shared','Shared with me']].map(([value, label]) => <label className="filter-option" key={value}><input type="radio" name="owner" checked={owner === value} onChange={() => setOwner(value as 'all'|'me'|'shared')}/><span>{label}</span></label>)}</fieldset>}
    <div className="filter-actions"><Button variant="ghost" onClick={clearFilters}>Clear all</Button><Button variant="primary" onClick={() => setFiltersOpen(false)}>Show {visible.length} results</Button></div>
  </div>;

  return <div className="project-browser">
    <div className="page-heading-row"><div><span className="eyebrow">{mode === 'projects' ? 'YOUR WORKSPACE' : 'OPEN COMMUNITY'}</span><h1>{mode === 'projects' ? 'All your projects, one place.' : 'Find a room. Jump in.'}</h1><p>{mode === 'projects' ? 'Pick up where you left off, or start something new.' : 'Browse public projects and code alongside people who love the same stack.'}</p></div>{mode === 'projects' && <Button variant="primary" size="lg" onClick={openCreate}><Plus size={17}/>New project</Button>}</div>
    <div className="browser-toolbar"><SearchInput value={query} onChange={setQuery} placeholder={mode === 'projects' ? 'Search projects' : 'Search public rooms'}/><div className="toolbar-right"><Button className="filter-trigger" onClick={() => setFiltersOpen(true)} icon={<SlidersHorizontal size={16}/>}>Filters{activeCount > 0 && <span className="filter-count">{activeCount}</span>}</Button><label className="sort-select"><ArrowDownUp size={15}/><select value={sort} onChange={e => setSort(e.target.value as SortKey)} aria-label="Sort projects"><option value="updated">Last updated</option><option value="newest">Newest</option><option value="name">Name</option><option value="collaborators">Most collaborators</option></select></label></div></div>
    {activeCount > 0 && <div className="active-filter-row"><span>Active filters</span>{selectedLanguages.map(item => <button key={item} onClick={() => toggleLanguage(item)}>{item} <X size={12}/></button>)}{selectedVis.map(item => <button key={item} onClick={() => toggleVisibility(item)}>{item} <X size={12}/></button>)}{owner !== 'all' && <button onClick={() => setOwner('all')}>{owner === 'me' ? 'Owned by me' : 'Shared with me'} <X size={12}/></button>}<button className="clear-filters" onClick={clearFilters}>Clear all</button></div>}
    <div className="browser-content">
      {mode === 'projects' && <aside className="facet-sidebar"><div className="facet-heading">Filters <button onClick={clearFilters}>Clear all</button></div>{filterContent}</aside>}
      <div className="project-results">
        <div className="results-heading"><span>{visible.length} {visible.length === 1 ? 'project' : 'projects'}</span><span>{mode === 'discover' && <><Globe2 size={14}/> Public projects</>}</span></div>
        {currentItems.length ? <div className="project-grid">{currentItems.map(project => <ProjectCard key={project.id} project={project} onRename={beginRename} onDuplicate={duplicate} onDelete={remove} onShare={share}/>)}</div> : <div className="empty-state"><div className="empty-icon"><FolderKanban size={23}/></div><h2>{query || activeCount ? 'No projects match those filters.' : mode === 'projects' ? 'Your next idea starts here.' : 'No public projects yet.'}</h2><p>{query || activeCount ? 'Try another search or clear a filter.' : mode === 'projects' ? 'Create a project and invite your team to work in the same room.' : 'Check back soon, or make one of your projects public.'}</p>{query || activeCount ? <Button onClick={() => {setQuery(''); clearFilters();}}>Clear filters</Button> : mode === 'projects' ? <Button variant="primary" onClick={openCreate}><Plus size={15}/>Create project</Button> : <a href="/projects" className="text-link">Go to your projects</a>}</div>}
        {pages > 1 && <nav className="pagination" aria-label="Project pages"><Button size="sm" onClick={() => setPage(current => Math.max(1, current - 1))} disabled={page === 1} icon={<ChevronLeft size={15}/>}>Previous</Button><span>Page <strong>{page}</strong> of <strong>{pages}</strong></span><Button size="sm" onClick={() => setPage(current => Math.min(pages, current + 1))} disabled={page === pages}>Next <ChevronRight size={15}/></Button></nav>}
      </div>
    </div>

    <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filter projects" side="left">{filterContent}</Drawer>
    <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create a project" description="Start with a name and choose the stack that fits.">{createForm}</Modal>
    <Modal open={Boolean(renameTarget)} onClose={() => setRenameTarget(null)} title="Rename project" description="Choose a name your team will recognize."><form className="project-form" onSubmit={submitRename}><label>Project name<input autoFocus value={renameValue} onChange={e => setRenameValue(e.target.value)} maxLength={40}/></label>{error && <p className="form-error">{error}</p>}<div className="form-actions"><Button type="button" onClick={() => setRenameTarget(null)}>Cancel</Button><Button type="submit" variant="primary">Save name</Button></div></form></Modal>
    <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete this project?" description={`“${deleteTarget?.name ?? ''}” will be removed from your project list. You can undo this action from the notification.`} footer={<><Button onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" onClick={confirmDelete}>Delete project <X size={15}/></Button></>}><p className="body-copy">This demo removes the project from local storage. Its source code is not sent to a server.</p></Modal>
    <Modal open={Boolean(shareTarget)} onClose={() => setShareTarget(null)} title="Share this room" description="Copy the link and invite your teammates."><div className="share-link-field"><input readOnly value={shareUrl}/><Button variant="primary" onClick={() => { navigator.clipboard.writeText(shareUrl).then(() => showToast('Room link copied.')).catch(() => showToast({ message: 'Copy is not available in this browser.', tone: 'warning' })); setShareTarget(null); }}>Copy link</Button></div><p className="form-note">People with this link can open the room after signing in.</p></Modal>
  </div>;
}
