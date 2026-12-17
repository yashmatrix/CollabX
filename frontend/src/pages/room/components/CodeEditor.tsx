import { useMemo, useState } from 'react';
import { Braces, MoreHorizontal, Plus, X } from 'lucide-react';

function highlightLine(line: string) {
  const tokens = line.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|\/\/.*|\b(?:import|from|export|function|return|const|let|var|async|await|new|if|else|class|try|catch|throw|default)\b|\b\d+(?:\.\d+)?\b)/g);
  return tokens.map((token, index) => {
    if (/^("|'|`)/.test(token)) return <span className="syntax-string" key={index}>{token}</span>;
    if (token.startsWith('//')) return <span className="syntax-comment" key={index}>{token}</span>;
    if (/^(import|from|export|function|return|const|let|var|async|await|new|if|else|class|try|catch|throw|default)$/.test(token)) return <span className="syntax-keyword" key={index}>{token}</span>;
    if (/^\d/.test(token)) return <span className="syntax-number" key={index}>{token}</span>;
    return token;
  });
}

export function CodeEditor({ path, content, onChange, readOnly, tabs, onTab, onCloseTab, onNewFile }: {
  path: string; content: string; onChange: (value: string) => void; readOnly: boolean; tabs: string[]; onTab: (path: string) => void; onCloseTab: (path: string) => void; onNewFile: () => void;
}) {
  const [wordWrap, setWordWrap] = useState(false);
  const lines = useMemo(() => content.split('\n'), [content]);
  const highlighted = useMemo(() => lines.map((line, index) => <div className="highlight-line" key={index}><span className="line-number">{index + 1}</span><code>{highlightLine(line) || '\u00a0'}</code></div>), [lines]);
  return <section className="room-editor-panel">
    <div className="editor-tab-bar" role="tablist" aria-label="Open files">{tabs.map(tab => <div className={`editor-tab ${path === tab ? 'editor-tab-active' : ''}`} key={tab}><button role="tab" aria-selected={path === tab} onClick={() => onTab(tab)}><Braces size={13}/>{tab.split('/').pop()}</button>{tabs.length > 1 && <button className="tab-close" aria-label={`Close ${tab}`} onClick={() => onCloseTab(tab)}><X size={12}/></button>}</div>)}<button className="icon-button editor-new-tab" onClick={onNewFile} aria-label="Create file"><Plus size={15}/></button><span className="tab-spacer"/><button className={`icon-button ${wordWrap ? 'is-active' : ''}`} aria-pressed={wordWrap} aria-label={wordWrap ? 'Disable word wrap' : 'Enable word wrap'} onClick={() => setWordWrap(value => !value)}><MoreHorizontal size={16}/></button></div>
    <div className="editor-breadcrumb"><span>workspace</span><span>/</span><span>{path}</span><span className="editor-language">{path.split('.').pop()?.toUpperCase()}</span></div>
    <div className={`code-surface ${wordWrap ? 'code-wrap-lines' : ''}`} aria-label="Code editor"><pre className="syntax-layer" aria-hidden="true">{highlighted}</pre><textarea className="code-input" value={content} onChange={event => onChange(event.target.value)} spellCheck={false} aria-label={`Editor for ${path}`} readOnly={readOnly} autoCapitalize="off" autoComplete="off" autoCorrect="off"/>{readOnly && <div className="readonly-overlay"><span>Read-only mode</span></div>}<div className="remote-editor-cursor cursor-remote-one"><b>Alex</b></div><div className="remote-editor-cursor cursor-remote-two"><b>Priya</b></div></div>
    <div className="editor-status-bar"><span>{readOnly ? 'Read-only' : 'Ln 4, Col 18'}</span><span>Spaces: 2</span><span>UTF-8</span><span>JavaScript</span><span>Prettier</span></div>
  </section>;
}
