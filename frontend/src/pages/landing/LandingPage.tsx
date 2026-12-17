import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Code2, Command, MessageCircle, Mic2, Play, Sparkles, Users, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Logo } from '../../components/shared/Logo';
import { Reveal } from '../../components/shared/Reveal';

const faqs = [
  ['What is CollabX?', 'A web-based code editor where you and your teammates edit the same files at the same time, with text chat, voice chat and a shared terminal built in.'],
  ['Do I need to install anything?', 'Nope. It all runs in your browser. Sign in, open a room, start coding.'],
  ['Which languages can I run?', 'JavaScript, TypeScript, Python, C++ and Java. Pick one when you create a project, or start from a blank file.'],
  ['How many people can code in one room?', 'As many as you invite, up to the limits of your project. Voice chat works best for up to 6 people at a time.'],
  ['What happens to my work when I leave?', "It's saved. Your files, project settings and chat history stay put, so you can pick up right where you stopped."],
  ['Can I control who can edit?', 'Yes. Each person is an owner, editor or viewer. Viewers can read along without touching anything, and you can change roles mid-session.'],
  ['What if my connection drops?', "You'll see a Reconnecting banner and your editor stays editable. When you're back, your changes merge in and everyone's caught up."],
  ['Can I take my code with me?', 'Absolutely. Download the whole project as a zip any time. Your code is yours.'],
];

function EditorPreview() {
  const code = [
    <><b>import</b> {'{ createServer }'} <b>from</b> <i>"http"</i>;</>,
    <><b>import</b> {'{ sync }'} <b>from</b> <i>"./sync.js"</i>;</>,
    <>&nbsp;</>,
    <><b>const</b> room = sync.join(<i>"standup"</i>);</>,
    <>&nbsp;</>,
    <>room.on(<i>"cursor"</i>, (user) =&gt; {'{'}</>,
    <>  render(user.name, user.pos);</>,
    <>{'}'});</>,
    <>&nbsp;</>,
    <><b>export function</b> run(code) {'{'}</>,
    <>  <b>return</b> room.exec(code, {'{'}</>,
    <>    timeout: <u>10_000</u>,</>,
    <>  {'}'});</>,
    <>{'}'}</>,
    <><em>// everyone sees the output</em></>,
  ];
  return <div className="editor-preview" aria-label="Preview of the CollabX code editor">
    <div className="editor-window-top"><div className="window-dots"><i/><i/><i/></div><span className="editor-project">standup-room <b>/</b> src</span><span className="editor-saved"><i/> Saved</span></div>
    <div className="editor-tabs"><span className="active">index.js <i/></span><span>server.js</span><span>sync.js</span><span className="tab-plus">+</span></div>
    <div className="editor-body"><div className="editor-files"><div className="editor-files-label">EXPLORER</div><div className="file-row folder">⌄ <span>src</span></div><div className="file-row selected"><span className="file-indent"/> <Code2 size={13}/> index.js</div><div className="file-row"><span className="file-indent"/> <Code2 size={13}/> server.js</div><div className="file-row"><span className="file-indent"/> <Code2 size={13}/> sync.js</div><div className="file-row">▱ package.json</div></div>
      <div className="editor-code"><div className="code-lines">{code.map((line, index) => <div className="code-line" key={index}><span>{String(index + 1).padStart(2, '0')}</span><code>{line}</code></div>)}</div><span className="remote-cursor cursor-alex"><b>Alex</b></span><span className="remote-cursor cursor-mo"><b>Mo</b></span><span className="remote-cursor cursor-sam"><b>Sam</b></span></div></div>
    <div className="editor-status"><span><i/> Connected</span><span>main <b>·</b> UTF-8</span><span><Users size={12}/> 3 collaborators</span></div>
  </div>;
}

function FeatureVisual({ kind }: { kind: number }) {
  if (kind === 0) return <div className="feature-visual feature-code"><div className="feature-visual-top"><span>index.js</span><BadgeDot text="3 editing"/></div><div className="feature-code-lines"><span><em>01</em><b>function</b> greet(name) {'{'}</span><span><em>02</em>  <b>return</b> <i>`Hi ${'{'}name{'}'}`</i>;</span><span><em>03</em>{'}'}</span><span><em>04</em></span><span><em>05</em>room.on(<i>"join"</i>, greet);</span><span><em>06</em>room.on(<i>"leave"</i>, log);</span></div><span className="mini-cursor alex">Alex</span><span className="mini-cursor mo">Mo</span></div>;
  if (kind === 1) return <div className="feature-visual feature-chat"><div className="feature-visual-top"><span>Room conversation</span><BadgeDot text="3 in voice"/></div><div className="mini-message"><span className="mini-avatar avatar-orange">A</span><div><small>Alex · 10:42</small><p>Pushed the fix, can you run it?</p></div></div><div className="mini-message"><span className="mini-avatar avatar-green">M</span><div><small>Mo · 10:42</small><p>On it. Hitting run now.</p></div></div><div className="mini-voice-row"><span><i className="speaking-dot"/> Alex speaking</span><span>Mo</span><span>Sam · muted</span></div></div>;
  return <div className="feature-visual feature-terminal"><div className="feature-visual-top"><span>Terminal</span><span className="running-tag"><i/> Running by Alex</span></div><pre><span>$ node index.js</span>{'\n'}joined: standup{'\n'}Alex joined{'\n'}Mo joined{'\n'}3 cursors synced{'\n'}<b>✓ Exit 0 · 0.42s</b></pre><div className="terminal-shortcut"><span>Ready</span><span><kbd>Ctrl</kbd> + <kbd>Enter</kbd> to run</span></div></div>;
}
function BadgeDot({ text }: { text: string }) { return <span className="mini-badge-dot"><i/>{text}</span>; }

export function LandingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [cookieVisible, setCookieVisible] = useState(() => localStorage.getItem('collabx-cookie-ok') !== 'yes');
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    const video = document.querySelector<HTMLVideoElement>('.hero-video');
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { video.pause(); video.removeAttribute('autoplay'); return; }
    const observer = new IntersectionObserver(entries => { if (entries[0].isIntersecting) void video.play().catch(() => undefined); else video.pause(); });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);
  const dismissCookie = () => { localStorage.setItem('collabx-cookie-ok', 'yes'); setCookieVisible(false); };
  return <>
    <main id="main-content">
      <section className="landing-hero" id="top">
        <div className="hero-backdrop"><video className="hero-video" muted loop playsInline autoPlay poster="/assets/hero-poster.jpeg" preload="metadata"><source src="/assets/hero-video.mp4" type="video/mp4"/></video><div className="hero-gradient"/><div className="hero-dot-grid"/></div>
        <div className="landing-container hero-content-grid"><div className="hero-copy"><Reveal><span className="eyebrow hero-eyebrow"><span className="eyebrow-dot"/> A workspace that moves with you</span><h1><span>Code together.</span><span>Stay in sync.</span></h1><p>A browser editor with live cursors, chat and voice, so your team never leaves.</p><div className="hero-actions"><Link className="button button-primary button-lg" to="/signup">Start a room <ArrowRight size={17}/></Link><a className="hero-secondary" href="#story">See how it works <ArrowDown size={15}/></a></div><div className="hero-proof"><div className="proof-avatars"><span>A</span><span>M</span><span>S</span><b>+</b></div><span>One tab. Whole team.</span></div></Reveal></div>
          <Reveal className="hero-preview-wrap" delay={120}><EditorPreview/></Reveal>
        </div>
        <div className="hero-scroll-cue"><span>SCROLL TO EXPLORE</span><i/></div>
      </section>

      <section className="landing-story section-pad" id="story"><div className="landing-container"><div className="section-heading story-heading"><Reveal><span className="eyebrow">WHAT YOU GET</span><h2>One tab.<br/>Whole team.</h2></Reveal><Reveal delay={80}><p>Everything you need to make progress together, without splitting the conversation across a dozen tools.</p></Reveal></div>
        <div className="feature-list">{[
          { title: 'Edit together, for real', body: "Everyone's cursor, everyone's changes, no merge conflicts. Open a file and watch your team type." },
          { title: 'Talk without switching tabs', body: 'Voice and text chat live right inside the room. Hit M to mute, then carry on coding.' },
          { title: 'Hit Run, everyone sees it', body: 'Run code in five languages and the output streams to the whole room. Debugging is way less lonely.' },
        ].map((feature, index) => <article className={`feature-row feature-row-${index + 1}`} key={feature.title}><Reveal className="feature-copy"><span className="feature-number">0{index + 1} / 03</span><h3>{feature.title}</h3><p>{feature.body}</p><span className="feature-link">{index === 0 ? 'Shared editing' : index === 1 ? 'Room communication' : 'Shared execution'} <ArrowUpRight size={15}/></span></Reveal><Reveal className="feature-visual-wrap" delay={100}><FeatureVisual kind={index}/></Reveal></article> )}</div>
      </div></section>

      <section className="landing-stats"><div className="landing-container stats-grid"><Reveal><span className="eyebrow">MADE FOR THE MOMENT</span><h2>Built for<br/>momentum.</h2></Reveal><div className="stats-items"><Reveal><strong>5</strong><span>languages supported</span><small>JavaScript, TypeScript, Python, C++ and Java</small></Reveal><Reveal delay={70}><strong>6</strong><span>people on voice at once</span><small>Stay in the conversation while you build</small></Reveal><Reveal delay={140}><strong>10<span>s</span></strong><span>run output window</span><small>Get feedback while the thought is still fresh</small></Reveal><Reveal delay={210}><strong><Zap size={28}/></strong><span>Auto-saved</span><small>Your work is waiting when you come back</small></Reveal></div></div></section>

      <section className="landing-value section-pad"><div className="landing-container"><div className="value-header"><Reveal><span className="eyebrow">MADE TO COME BACK TO</span><h2>Less setup.<br/><span>More shipping.</span></h2></Reveal><Reveal delay={100}><p>Keep the work and the people around it in one place. Pick up where you left off, invite a teammate, and get moving again.</p></Reveal></div><div className="value-grid"><Reveal><div className="value-icon"><Code2 size={20}/></div><h3>Your code stays yours</h3><p>Files, project settings and chat history stay put, so your next session starts where the last one ended.</p></Reveal><Reveal delay={80}><div className="value-icon"><MessageCircle size={20}/></div><h3>Context stays close</h3><p>Chat, voice and a shared terminal are part of the room, not another window to manage.</p></Reveal><Reveal delay={160}><div className="value-icon"><Users size={20}/></div><h3>Roles are clear</h3><p>Owners, editors and viewers have distinct roles. Invite people to read along or work with you.</p></Reveal></div></div></section>

      <section id="faq" className="landing-faq section-pad"><div className="landing-container faq-layout"><Reveal className="faq-intro"><span className="eyebrow">QUESTIONS, ANSWERED</span><h2>Your room is<br/>waiting.</h2><p>Everything you need to know before your first session.</p><Link to="/signup" className="text-link">Create your account <ArrowRight size={15}/></Link></Reveal><div className="faq-list">{faqs.map(([question, answer], index) => <Reveal key={question} delay={index * 25}><article className={`faq-item ${activeFaq === index ? 'faq-open' : ''}`}><h3><button aria-expanded={activeFaq === index} onClick={() => setActiveFaq(activeFaq === index ? null : index)}><span>{question}</span><ChevronDown size={18}/></button></h3>{activeFaq === index && <div className="faq-answer"><p>{answer}</p></div>}</article></Reveal>)}</div></div></section>

      <section className="landing-cta"><div className="cta-art"/><div className="landing-container cta-content"><Reveal><span className="eyebrow"><Sparkles size={13}/> YOUR NEXT SESSION STARTS HERE</span><h2>Make the next line<br/>a team effort.</h2><p>Nothing to install. Sign in, open a room, start coding.</p><Link to="/signup" className="button button-primary button-lg">Start a room <ArrowRight size={17}/></Link></Reveal></div><div className="cta-glass-card"><div className="cta-glass-top"><span>room://standup</span><span className="mini-badge-dot"><i/> Active now</span></div><div className="cta-glass-people"><b>A</b><b>M</b><b>S</b><span>3 teammates in sync</span></div><div className="cta-glass-bottom"><span><Command size={14}/> Live collaboration</span><span><Check size={14}/> Saved</span></div></div></section>
    </main>

    <footer className="marketing-footer"><div className="landing-container"><div className="footer-main"><div className="footer-brand"><Logo/><p>Code together, wherever you are.</p><span>Built for developers who think better together.</span></div><div className="footer-links"><div><h3>Product</h3><a href="#top">Home</a><Link to="/discover">Discover rooms</Link><Link to="/projects">Dashboard</Link></div><div><h3>Account</h3><Link to="/login">Log in</Link><Link to="/signup">Sign up</Link><Link to="/forgot">Forgot password</Link></div><div><h3>Explore</h3><a href="#story">Features</a><a href="#faq">FAQ</a><a href="#top">Back to top</a></div><div><h3>Legal</h3><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms of Service</Link><Link to="/cookies">Cookie Policy</Link></div></div></div><div className="footer-bottom"><span>© 2026 CollabX. All rights reserved.</span><span>Code you write in CollabX belongs to you.</span><a href="#top">Back to top ↑</a></div></div></footer>

    {cookieVisible && <div className="cookie-notice" role="status"><div><span className="cookie-mark">◈</span><p>We use cookies to keep you signed in and remember your settings.</p></div><button onClick={dismissCookie}>Got it <Check size={14}/></button></div>}
    {showTop && <button className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })} aria-label="Back to top">↑</button>}
  </>;
}
