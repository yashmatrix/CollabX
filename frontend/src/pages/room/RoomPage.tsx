import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Code2, Copy, Headphones, MessageCircle, Play, Settings2, Share2, ShieldCheck, Users, Wifi } from 'lucide-react';
import { useProjects } from '../../app/providers/ProjectProvider';
import { useToast } from '../../app/providers/ToastProvider';
import { useAuth } from '../../app/providers/AuthProvider';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { AvatarStack } from '../../components/ui/AvatarStack';
import { ThemeToggle } from '../../components/shared/ThemeToggle';
import { WorkspaceLayout } from '../../components/layouts/WorkspaceLayout';
import { demoPeople } from '../../data/mockData';
import { demoRoomService } from '../../services/demoServices';
import { FileExplorer } from './components/FileExplorer';
import { CodeEditor } from './components/CodeEditor';
import { Terminal } from './components/Terminal';
import { RoomDock, type ChatMessage } from './components/RoomDock';

const initialChat: ChatMessage[] = [
  { id: 'm1', author: 'Alex Kim', initials: 'AK', color: demoPeople[0].color, text: 'Pushed the fix, can you run it?', time: '10:42' },
  { id: 'm2', author: 'Priya Shah', initials: 'PS', color: demoPeople[1].color, text: 'On it. Watching the terminal.', time: '10:43' },
];
const timeNow = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function RoomPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getProject, updateFile, updateProject } = useProjects();
  const { showToast } = useToast();
  const project = getProject(roomId);
  const projectName = project?.name || 'standup-room';
  const language = project?.language || 'JavaScript';
  const [files, setFiles] = useState<Record<string, string>>(project?.files || { 'src/index.js': "console.log('Hello from CollabX');\n" });
  const firstPath = Object.keys(files)[0] || 'src/index.js';
  const [selectedFile, setSelectedFile] = useState(firstPath);
  const [tabs, setTabs] = useState<string[]>([firstPath]);
  const [output, setOutput] = useState<Array<{ text: string; tone?: 'muted' | 'success' | 'error' | 'accent' }>>([{ text: 'Ready. Run your code to see shared output.', tone: 'muted' }]);
  const [history, setHistory] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [terminalExpanded, setTerminalExpanded] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [dockTab, setDockTab] = useState<'people' | 'chat' | 'voice'>('people');
  const [voiceJoined, setVoiceJoined] = useState(false);
  const [muted, setMuted] = useState(false);
  const [readOnly, setReadOnly] = useState(Boolean(project?.readOnly));
  const [connection, setConnection] = useState<'connected' | 'syncing'>('connected');
  const [messages, setMessages] = useState<ChatMessage[]>(initialChat);
  const [unread, setUnread] = useState(0);
  const [mobilePanel, setMobilePanel] = useState('editor');
  const [stdin, setStdin] = useState('');

  useEffect(() => {
    if (!project) return;
    const nextFiles = project.files || {};
    const nextFirst = Object.keys(nextFiles)[0] || 'src/index.js';
    setFiles(nextFiles);
    setSelectedFile(nextFirst);
    setTabs([nextFirst]);
    setReadOnly(Boolean(project.readOnly));
  }, [project?.id]);

  const people = useMemo(() => project?.collaborators?.length ? project.collaborators : demoPeople.slice(0, 3), [project?.collaborators]);
  const content = files[selectedFile] ?? '';
  const roomUrl = window.location.origin + '/room/' + (roomId || 'demo-room');

  const persistFiles = useCallback((next: Record<string, string>) => {
    setFiles(next);
    if (project) updateProject(project.id, { files: next });
  }, [project?.id, updateProject]);

  const onCodeChange = (value: string) => {
    if (readOnly) return;
    const next = { ...files, [selectedFile]: value };
    setFiles(next);
    if (project) updateFile(project.id, selectedFile, value);
    setConnection('syncing');
    window.setTimeout(() => setConnection('connected'), 300);
  };

  const selectFile = (path: string) => {
    setSelectedFile(path);
    setTabs(current => current.includes(path) ? current : [...current, path]);
    setMobilePanel('editor');
  };
  const closeTab = (path: string) => {
    const next = tabs.filter(item => item !== path);
    if (!next.length) return;
    setTabs(next);
    if (selectedFile === path) setSelectedFile(next[next.length - 1]);
  };
  const addFile = () => {
    const name = window.prompt('New file path', 'src/new-file.js');
    if (!name?.trim()) return;
    const path = name.trim().replace(/^\/+/, '');
    if (files[path]) { showToast({ message: 'A file with that name already exists.', tone: 'warning' }); return; }
    persistFiles({ ...files, [path]: '' });
    selectFile(path);
    showToast('File created.');
  };
  const addFolder = () => {
    const name = window.prompt('New folder path', 'src/components');
    if (!name?.trim()) return;
    const path = name.trim().replace(/^\/+/, '').replace(/\/+$/, '') + '/.gitkeep';
    persistFiles({ ...files, [path]: '' });
    showToast('Folder created.');
  };
  const renameFile = (path: string) => {
    const name = window.prompt('Rename file', path.split('/').pop() || path);
    if (!name?.trim()) return;
    const nextPath = path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) + name.trim() : name.trim();
    if (nextPath !== path && files[nextPath]) { showToast({ message: 'That file already exists.', tone: 'warning' }); return; }
    const next = { ...files, [nextPath]: files[path] };
    delete next[path];
    persistFiles(next);
    setSelectedFile(current => current === path ? nextPath : current);
    setTabs(current => current.map(item => item === path ? nextPath : item));
  };
  const deleteFile = (path: string) => {
    if (Object.keys(files).length <= 1) { showToast({ message: 'A project must keep at least one file.', tone: 'warning' }); return; }
    const next = { ...files };
    delete next[path];
    persistFiles(next);
    setTabs(current => current.filter(item => item !== path));
    if (selectedFile === path) setSelectedFile(Object.keys(next)[0]);
    showToast('File deleted.');
  };

  const runCode = useCallback(async () => {
    if (readOnly || running) return;
    setRunning(true);
    setMobilePanel('terminal');
    setHistory(current => [selectedFile, ...current]);
    setOutput([{ text: '$ run ' + selectedFile, tone: 'accent' }, { text: 'Starting shared demo runtime…', tone: 'muted' }]);
    try {
      const result = await demoRoomService.run(language, files[selectedFile] || '');
      setOutput([{ text: '$ run ' + selectedFile, tone: 'accent' }, { text: result.output }, { text: '✓ Exit ' + result.exitCode + ' · ' + result.duration, tone: 'success' }]);
      showToast('Run completed. Output is visible to the room.');
    } catch {
      setOutput([{ text: 'Runtime unavailable in this frontend demo.', tone: 'error' }]);
    } finally { setRunning(false); }
  }, [files, language, readOnly, running, selectedFile, showToast]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') { event.preventDefault(); void runCode(); }
      if (!typing && event.key.toLowerCase() === 'm') { setMuted(current => !current); setVoiceJoined(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [runCode]);

  const sendMessage = (text: string) => {
    const message: ChatMessage = { id: 'msg-' + Date.now(), author: user?.name || 'You', initials: user?.initials || 'CX', color: '#6090FA', text, time: timeNow(), own: true };
    setMessages(current => [...current, message]);
    if (dockTab !== 'chat') setUnread(value => value + 1);
    if (text.startsWith('/calc')) showToast('Calculation commands are recognized in demo chat.');
  };
  const toggleVoice = () => {
    setVoiceJoined(current => !current);
    setDockTab('voice'); setDockOpen(true); setMobilePanel('people');
    showToast(voiceJoined ? 'You left voice.' : 'You joined room voice.');
  };
  const copyRoomLink = async () => {
    try { await navigator.clipboard.writeText(roomUrl); showToast('Room link copied.'); }
    catch { showToast({ message: 'Copy is blocked. Room link: ' + roomUrl, tone: 'warning' }); }
  };

  return <WorkspaceLayout>
    <header className="room-toolbar">
      <div className="room-toolbar-left"><button className="room-exit" onClick={() => navigate('/projects')}><ArrowLeft size={16}/><span>Projects</span></button><span className="room-toolbar-divider"/><div className="room-title-block"><span className="room-title-icon"><Code2 size={17}/></span><div><strong>{projectName}</strong><small>{language} · {project?.visibility || 'Link'}</small></div></div></div>
      <div className="room-toolbar-center"><span className="toolbar-saving"><i/>{connection === 'connected' ? 'Saved ✓' : 'Syncing…'}</span><span className="toolbar-connection connected"><i/><Wifi size={12}/> Connected</span>{readOnly && <Badge tone="warning">Read-only</Badge>}</div>
      <div className="room-toolbar-actions"><AvatarStack people={people} onClick={() => { setDockTab('people'); setDockOpen(true); setMobilePanel('people'); }}/><Button size="sm" variant="secondary" onClick={() => void copyRoomLink()} icon={<Share2 size={14}/>}>Share</Button><button className="icon-button voice-toolbar" onClick={toggleVoice} aria-label={voiceJoined ? 'Leave voice' : 'Join voice'}><Headphones size={16}/></button><button className="icon-button" onClick={() => { setDockTab('chat'); setDockOpen(true); setUnread(0); setMobilePanel('chat'); }} aria-label="Open chat"><MessageCircle size={16}/>{unread > 0 && <i className="toolbar-chat-dot"/>}</button><button className="icon-button" onClick={() => { setReadOnly(value => !value); if (project) updateProject(project.id, { readOnly: !readOnly }); }} aria-label="Toggle read-only" title="Toggle read-only"><ShieldCheck size={16}/></button><ThemeToggle/></div>
    </header>
    <div className={`room-workspace dock-visible mobile-${mobilePanel}`}>
      <FileExplorer files={files} selected={selectedFile} onSelect={selectFile} onAddFile={addFile} onAddFolder={addFolder} onRename={renameFile} onDelete={deleteFile}/>
      <div className="room-center-column"><CodeEditor path={selectedFile} content={content} onChange={onCodeChange} readOnly={readOnly} tabs={tabs} onTab={selectFile} onCloseTab={closeTab} onNewFile={addFile}/><Terminal output={output} input={stdin} onInput={setStdin} onRun={() => void runCode()} running={running} onStop={() => { setRunning(false); setOutput(current => [...current, { text: 'Process stopped.', tone: 'muted' }]); }} onClear={() => setOutput([])} history={history} onResizeStart={() => undefined} expanded={terminalExpanded} onToggleExpand={() => setTerminalExpanded(value => !value)}/></div>
      {dockOpen && <RoomDock tab={dockTab} onTab={tab => { setDockTab(tab); if (tab === 'chat') setUnread(0); }} people={people} messages={messages} onSend={sendMessage} onRetry={() => undefined} voiceJoined={voiceJoined} muted={muted} onJoinVoice={() => setVoiceJoined(true)} onLeaveVoice={() => setVoiceJoined(false)} onToggleMute={() => setMuted(value => !value)} unread={unread > 0}/>}
    </div>
    <nav className="room-mobile-nav" aria-label="Room panels"><button className={mobilePanel === 'files' ? 'active' : ''} onClick={() => setMobilePanel('files')}><Users size={16}/><span>Files</span></button><button className={mobilePanel === 'editor' ? 'active' : ''} onClick={() => setMobilePanel('editor')}><Code2 size={16}/><span>Editor</span></button><button className={mobilePanel === 'terminal' ? 'active' : ''} onClick={() => setMobilePanel('terminal')}><Play size={16}/><span>Terminal</span></button><button className={mobilePanel === 'chat' ? 'active' : ''} onClick={() => { setMobilePanel('chat'); setDockTab('chat'); setDockOpen(true); setUnread(0); }}><MessageCircle size={16}/><span>Chat</span></button><button className={mobilePanel === 'people' ? 'active' : ''} onClick={() => { setMobilePanel('people'); setDockTab('people'); setDockOpen(true); }}><Users size={16}/><span>People</span></button></nav>
    <div className="room-bottom-shortcuts"><span><Wifi size={11}/> {connection === 'connected' ? 'All changes saved' : 'Syncing changes'}</span><span>Ctrl/⌘ + Enter to run</span><span><Settings2 size={11}/> M to mute</span></div>
  </WorkspaceLayout>;
}
