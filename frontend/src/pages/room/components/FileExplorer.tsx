import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, FileCode2, FilePlus2, Folder, FolderPlus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

type Props = { files: Record<string, string>; selected: string; onSelect: (path: string) => void; onAddFile: () => void; onAddFolder: () => void; onRename: (path: string) => void; onDelete: (path: string) => void };
export function FileExplorer({ files, selected, onSelect, onAddFile, onAddFolder, onRename, onDelete }: Props) {
  const [collapsed, setCollapsed] = useState<string[]>([]); const [menuPath, setMenuPath] = useState<string | null>(null);
  const folders = useMemo(() => Array.from(new Set(Object.keys(files).map(path => path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '').filter(Boolean))), [files]);
  const roots = Object.keys(files).filter(path => !path.includes('/'));
  const folderFiles = (folder: string) => Object.keys(files).filter(path => path.startsWith(`${folder}/`) && !path.slice(folder.length + 1).includes('/'));
  const toggle = (folder: string) => setCollapsed(current => current.includes(folder) ? current.filter(item => item !== folder) : [...current, folder]);
  const fileRow = (path: string) => <div key={path} className={`tree-row ${selected === path ? 'tree-row-selected' : ''}`}>
    <button className="tree-file-button" onClick={() => onSelect(path)} title={path}><FileCode2 size={14}/><span>{path.split('/').pop()}</span>{selected === path && <i className="tree-dirty-dot"/>}</button>
    <button className="tree-more" aria-label={`Options for ${path}`} onClick={() => setMenuPath(menuPath === path ? null : path)}><MoreHorizontal size={14}/></button>
    {menuPath === path && <><button className="menu-dismiss" onClick={() => setMenuPath(null)} aria-label="Close file actions"/><div className="dropdown tree-menu"><button onClick={() => { setMenuPath(null); onRename(path); }}><Pencil size={13}/>Rename</button><button className="danger-menu-item" onClick={() => { setMenuPath(null); onDelete(path); }}><Trash2 size={13}/>Delete</button></div></>}
  </div>;
  return <aside className="room-explorer"><div className="panel-title-row"><h2>Files</h2><div><button className="icon-button" onClick={onAddFile} aria-label="New file"><FilePlus2 size={15}/></button><button className="icon-button" onClick={onAddFolder} aria-label="New folder"><FolderPlus size={15}/></button></div></div>
    <div className="tree-content" role="tree" aria-label="Project files">{folders.map(folder => <div key={folder} className="tree-folder"><button className="tree-folder-button" onClick={() => toggle(folder)} aria-expanded={!collapsed.includes(folder)}><span>{collapsed.includes(folder) ? <ChevronRight size={14}/> : <ChevronDown size={14}/>}</span><Folder size={14}/><b>{folder.split('/').pop()}</b></button>{!collapsed.includes(folder) && folderFiles(folder).map(fileRow)}</div>)}{roots.map(fileRow)}{Object.keys(files).length === 0 && <p className="tree-empty">No files yet. Add one to get started.</p>}</div>
    <div className="explorer-footer"><span className="status-indicator"/> All changes saved</div></aside>;
}
