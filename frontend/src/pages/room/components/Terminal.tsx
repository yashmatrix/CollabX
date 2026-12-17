import { useState, type FormEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowDown, ChevronDown, Eraser, Maximize2, Minimize2, Play, Square, TerminalSquare } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

type OutputLine = { text: string; tone?: 'muted' | 'success' | 'error' | 'accent' };
export function Terminal({ output, input, onInput, onRun, running, onStop, onClear, history, onResizeStart, expanded, onToggleExpand }: {
  output: OutputLine[]; input: string; onInput: (value: string) => void; onRun: () => void; running: boolean; onStop: () => void; onClear: () => void; history: string[]; onResizeStart: (event: ReactPointerEvent<HTMLDivElement>) => void; expanded: boolean; onToggleExpand: () => void;
}) {
  const [tab, setTab] = useState<'output' | 'input' | 'history'>('output');
  const submitInput = (event: FormEvent) => { event.preventDefault(); onRun(); setTab('output'); };
  return <section className="terminal-panel">
    <div className="terminal-resize-handle" role="separator" aria-orientation="horizontal" aria-label="Resize terminal panel" onPointerDown={onResizeStart}/>
    <div className="terminal-header"><div className="terminal-tabs" role="tablist" aria-label="Terminal views"><button role="tab" aria-selected={tab === 'output'} className={tab === 'output' ? 'active' : ''} onClick={() => setTab('output')}><TerminalSquare size={14}/>Output</button><button role="tab" aria-selected={tab === 'input'} className={tab === 'input' ? 'active' : ''} onClick={() => setTab('input')}>Input</button><button role="tab" aria-selected={tab === 'history'} className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}>History</button></div><div className="terminal-actions"><span className={`terminal-run-state ${running ? 'is-running' : ''}`}><i/>{running ? 'Running' : 'Ready'}</span><button className="icon-button" onClick={onClear} aria-label="Clear terminal"><Eraser size={15}/></button><button className="icon-button terminal-expand" aria-label={expanded ? 'Reduce terminal height' : 'Expand terminal height'} aria-pressed={expanded} onClick={onToggleExpand}>{expanded ? <Minimize2 size={14}/> : <Maximize2 size={14}/>}</button></div></div>
    {tab === 'output' && <div className="terminal-output" role="log" aria-live="off">{output.map((line, index) => <div key={index} className={`terminal-line terminal-${line.tone || 'default'}`}>{line.text}</div>)}{running && <div className="terminal-line terminal-muted"><span className="terminal-pulse"/> Executing code in demo runtime...</div>}<div className="terminal-cursor-line"><span>$</span><i/></div></div>}
    {tab === 'input' && <form className="terminal-input-pane" onSubmit={submitInput}><label htmlFor="stdin-input">Standard input</label><textarea id="stdin-input" value={input} onChange={e => onInput(e.target.value)} placeholder="Enter one value per line..."/><Button type="submit" variant="secondary" size="sm">Send input</Button></form>}
    {tab === 'history' && <div className="terminal-history">{history.length ? history.map((entry, index) => <div key={`${entry}-${index}`}><span>{String(index + 1).padStart(2, '0')}</span><code>{entry}</code><button onClick={() => onInput(entry)} aria-label="Reuse command"><ArrowDown size={13}/></button></div>) : <p>No commands yet. Run your code to start a history.</p>}</div>}
    <div className="terminal-footer"><span>Terminal <ChevronDown size={12}/></span><span className="terminal-footer-spacer"/><span>UTF-8</span><span>LF</span><span>JavaScript</span>{running ? <Button size="sm" variant="danger" onClick={onStop}><Square size={12}/>Stop</Button> : <Button size="sm" variant="ghost" onClick={onRun}><Play size={12}/>Run <kbd>⌘↵</kbd></Button>}</div>
  </section>;
}
