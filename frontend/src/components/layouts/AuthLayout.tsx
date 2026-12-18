import type { ReactNode } from 'react';
import { ArrowUpRight, Check, CircleDot, Code2, MessageCircle, Mic2 } from 'lucide-react';
import { Logo } from '../shared/Logo';
import { Link } from 'react-router-dom';

export function AuthLayout({ children, eyebrow = 'Your workspace, in sync.' }: { children: ReactNode; eyebrow?: string }) {
  return <main className="auth-shell">
    <div className="auth-main"><header className="auth-topbar"><Logo /><span className="auth-top-note">{eyebrow}</span></header><div className="auth-form-column">{children}</div><footer className="auth-legal">By continuing, you agree to our <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>.</footer></div>
    <aside className="auth-visual" aria-label="CollabX room preview">
      <div className="auth-visual-orb" />
      <div className="auth-visual-heading"><span className="eyebrow">BUILT FOR THE WAY TEAMS THINK</span><h2>Bring the whole room into focus.</h2><p>Code, conversation and context stay together, from the first line to the final run.</p></div>
      <div className="auth-preview-card">
        <div className="preview-bar"><span className="preview-dots"><i/><i/><i/></span><span>standup-room <b>·</b> index.js</span><span className="preview-live"><i/> Live</span></div>
        <div className="preview-layout"><div className="preview-tree"><span>⌄ src</span><b>⌘ index.js</b><span>◇ server.js</span><span>◇ sync.ts</span><span>◇ package.json</span></div><div className="preview-code"><div><em>01</em><span><b>import</b> {'{ sync }'} <b>from</b> <i>"./sync"</i></span></div><div><em>02</em></div><div><em>03</em><span><b>const</b> room = sync.join(<i>"standup"</i>)</span></div><div><em>04</em><span>room.on(<i>"cursor"</i>, user =&gt; {'{'}</span></div><div className="preview-cursor"><span>Alex</span></div><div><em>05</em><span>  render(user.name)</span></div><div><em>06</em><span>{'}'});</span></div></div></div>
        <div className="preview-footer"><span><CircleDot size={12}/> Saved</span><span><MessageCircle size={13}/> Chat active</span><span><Mic2 size={13}/> 3 in voice</span></div>
      </div>
      <div className="auth-visual-foot"><span><Code2 size={15}/> One shared workspace</span><span><Check size={15}/> Nothing to install</span><Link to="/">Explore CollabX <ArrowUpRight size={14}/></Link></div>
    </aside>
  </main>;
}
