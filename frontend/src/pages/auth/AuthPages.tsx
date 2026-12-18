import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Github, LockKeyhole, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { demoAuthService } from '../../services/demoServices';
import { useAuth } from '../../app/providers/AuthProvider';
import { useToast } from '../../app/providers/ToastProvider';

type Errors = Record<string, string>;
const emailValid = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return <div className="field"><label>{label}</label>{children}{hint && !error && <small className="field-hint">{hint}</small>}{error && <small className="field-error" role="alert">{error}</small>}</div>;
}
function PasswordField({ label, value, onChange, error, autoComplete = 'current-password' }: { label: string; value: string; onChange: (value: string) => void; error?: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return <Field label={label} error={error}><div className="password-control"><LockKeyhole size={16}/><input type={show ? 'text' : 'password'} value={value} onChange={event => onChange(event.target.value)} autoComplete={autoComplete} placeholder="At least 8 characters"/><button type="button" className="password-eye" onClick={() => setShow(current => !current)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></Field>;
}
function AuthHeading({ title, description }: { title: string; description: string }) {
  return <div className="auth-heading"><span className="auth-kicker"><Sparkles size={13}/> COLLABX ACCOUNT</span><h1>{title}</h1><p>{description}</p></div>;
}
function SocialButtons({ onSocial }: { onSocial: (provider: string) => void }) {
  return <div className="social-buttons"><button type="button" onClick={() => onSocial('Google')}><span className="google-mark">G</span>Continue with Google</button><button type="button" onClick={() => onSocial('GitHub')}><Github size={17}/>Continue with GitHub</button></div>;
}

export function LoginPage() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Errors>({}); const [loading, setLoading] = useState(false); const [rateLimited, setRateLimited] = useState(false);
  const { login } = useAuth(); const { showToast } = useToast(); const navigate = useNavigate(); const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (!emailValid(email)) next.email = 'Enter a valid email address.';
    if (password.length < 1) next.password = 'Enter your password.';
    setErrors(next); if (Object.keys(next).length) return;
    setLoading(true); setRateLimited(false);
    try { await demoAuthService.signIn(email, password); login(email, undefined, remember); navigate(from?.startsWith('/room/') ? from : '/projects', { replace: true }); showToast({ message: 'Welcome back. Your workspace is ready.', tone: 'success' }); }
    catch { setRateLimited(true); }
    finally { setLoading(false); }
  };
  const social = (provider: string) => { login(`alex.${provider.toLowerCase()}@collabx.dev`, 'Alex Rivera'); showToast(`${provider} demo sign-in complete.`); navigate('/projects'); };
  return <div className="auth-form-content">
    <AuthHeading title="Pick up where you left off." description="Log in to rejoin your rooms, files and teammates, exactly as you left them."/>
    {rateLimited && <div className="auth-alert" role="alert">Too many attempts. Take a moment, then try again.</div>}
    <form className="auth-form" onSubmit={submit} noValidate>
      <Field label="Email address" error={errors.email}><div className="input-with-icon"><Mail size={16}/><input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" aria-invalid={Boolean(errors.email)}/></div></Field>
      <PasswordField label="Password" value={password} onChange={setPassword} error={errors.password}/>
      <div className="auth-form-meta"><label className="check-label"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/><span>Remember me</span></label><Link to="/forgot">Forgot password?</Link></div>
      <Button type="submit" variant="primary" size="lg" className="auth-submit" loading={loading}>Log in <ArrowRight size={16}/></Button>
    </form>
    <div className="auth-or"><span/>or continue with<span/></div>
    <SocialButtons onSocial={social}/>
    <p className="auth-switch">New to CollabX? <Link to="/signup">Create an account <ArrowRight size={14}/></Link></p>
    <p className="auth-demo-note"><ShieldCheck size={14}/> Demo mode: use any valid email and a password.</p>
  </div>;
}

type SignupDraft = { email: string; name: string; handle: string; step: number; savedAt: number };
const draftKey = 'collabx-signup-draft';
const getDraft = (): SignupDraft | null => {
  try {
    const saved = localStorage.getItem(draftKey);
    if (!saved) return null;
    const draft = JSON.parse(saved) as SignupDraft;
    if (!draft.savedAt || Date.now() - draft.savedAt > 24 * 60 * 60 * 1000) { localStorage.removeItem(draftKey); return null; }
    return draft;
  } catch { return null; }
};
function passwordScore(value: string) { return [value.length >= 8, /[A-Z]/.test(value), /[a-z]/.test(value), /\d/.test(value), /[^A-Za-z0-9]/.test(value)].filter(Boolean).length; }

export function SignupPage() {
  const draft = getDraft();
  const [step, setStep] = useState(draft?.step ?? 1); const [email, setEmail] = useState(draft?.email ?? ''); const [password, setPassword] = useState('');
  const [name, setName] = useState(draft?.name ?? ''); const [handle, setHandle] = useState(draft?.handle ?? ''); const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Errors>({}); const [loading, setLoading] = useState(false); const [showResume, setShowResume] = useState(Boolean(draft));
  const [legal, setLegal] = useState<'terms' | 'privacy' | null>(null);
  const { login } = useAuth(); const { showToast } = useToast(); const navigate = useNavigate();
  useEffect(() => {
    if (email || name || handle || step > 1) localStorage.setItem(draftKey, JSON.stringify({ email, name, handle, step, savedAt: Date.now() } satisfies SignupDraft));
    else localStorage.removeItem(draftKey);
  }, [email, name, handle, step]);
  const strength = passwordScore(password);
  const validate = () => {
    const next: Errors = {};
    if (step === 1) { if (!emailValid(email)) next.email = 'Enter a valid email address.'; if (password.length < 8) next.password = 'Use at least 8 characters.'; }
    if (step === 2) { if (name.trim().length < 2) next.name = 'Add your name (at least 2 characters).'; if (!/^[a-zA-Z0-9_-]{3,20}$/.test(handle)) next.handle = 'Use 3–20 letters, numbers, underscores or hyphens.'; }
    if (step === 3 && !agree) next.agree = 'Please accept the terms to create your account.';
    setErrors(next); return Object.keys(next).length === 0;
  };
  const nextStep = async (event?: FormEvent) => {
    event?.preventDefault(); if (!validate()) return;
    if (step < 3) { setStep(current => Math.min(3, current + 1)); return; }
    setLoading(true);
    try { await demoAuthService.signUp(email, name); login(email, name); localStorage.removeItem(draftKey); navigate('/projects'); showToast('Your CollabX workspace is ready.'); }
    finally { setLoading(false); }
  };
  const startOver = () => { setEmail(''); setPassword(''); setName(''); setHandle(''); setStep(1); setAgree(false); setErrors({}); setShowResume(false); localStorage.removeItem(draftKey); };
  return <div className="auth-form-content">
    <AuthHeading title="Your next session starts here." description="Three quick steps and you're coding with your team."/>
    {showResume && <div className="resume-draft"><div><strong>Pick up your sign-up?</strong><span>Your draft is still here. Passwords are never saved.</span></div><button onClick={() => setShowResume(false)}>Resume</button><button className="resume-reset" onClick={startOver}>Start over</button></div>}
    <div className="signup-stepper" aria-label={`Step ${step} of 3`}><div className="stepper-label"><span>Step {step} of 3</span><span>{['Account', 'Profile', 'Confirm'][step - 1]}</span></div><div className="stepper-track"><i style={{ width: `${step / 3 * 100}%` }}/></div><div className="stepper-steps">{['Account', 'Profile', 'Confirm'].map((item, index) => <button key={item} disabled={index + 1 > step} className={step === index + 1 ? 'current' : step > index + 1 ? 'complete' : ''} onClick={() => { if (index + 1 < step) setStep(index + 1); }}><span>{step > index + 1 ? <Check size={13}/> : index + 1}</span>{item}</button>)}</div></div>
    <form className="auth-form wizard-form" onSubmit={nextStep} noValidate>
      {step === 1 && <div className="wizard-panel"><h2>Start with your account</h2><p>Use an email you can get back into.</p><Field label="Email address" error={errors.email}><div className="input-with-icon"><Mail size={16}/><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email"/></div></Field><PasswordField label="Create a password" value={password} onChange={setPassword} error={errors.password} autoComplete="new-password"/><div className="password-meter" aria-label={`Password strength ${strength} out of 5`}>{[1,2,3,4,5].map(value => <i key={value} className={strength >= value ? 'filled' : ''}/>)}</div><small className="field-hint">{strength < 2 ? 'Use 8+ characters with a mix of letters and numbers.' : strength < 4 ? 'Good start. Add a number or symbol to make it stronger.' : 'Strong password.'}</small></div>}
      {step === 2 && <div className="wizard-panel"><h2>Make it yours</h2><p>How should teammates recognize you?</p><Field label="Your name" error={errors.name}><input className="text-input" value={name} onChange={e => setName(e.target.value)} placeholder="Alex Rivera" autoComplete="name"/></Field><Field label="Username" error={errors.handle} hint="Your room links can use this handle."><div className="handle-input"><span>@</span><input value={handle} onChange={e => setHandle(e.target.value.replace(/\s/g, '').toLowerCase())} placeholder="alexrivera" autoComplete="username"/></div></Field><div className="profile-preview"><span className="profile-avatar">{name.trim().split(/\s+/).map(part => part[0]).join('').slice(0,2).toUpperCase() || 'CX'}</span><div><strong>{name || 'Your name'}</strong><small>@{handle || 'username'}</small></div><span className="preview-tag">Preview</span></div></div>}
      {step === 3 && <div className="wizard-panel"><h2>You're almost in.</h2><p>One last check, then your first room is ready.</p><div className="signup-summary"><div><span>Email</span><strong>{email}</strong></div><div><span>Name</span><strong>{name}</strong></div><div><span>Username</span><strong>@{handle}</strong></div></div><label className={`terms-check ${errors.agree ? 'has-error' : ''}`}><input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)}/><span>I agree to the <button type="button" onClick={() => setLegal('terms')}>Terms of Service</button> and <button type="button" onClick={() => setLegal('privacy')}>Privacy Policy</button>.</span></label>{errors.agree && <small className="field-error">{errors.agree}</small>}<div className="privacy-note"><ShieldCheck size={16}/><span>Your sign-up draft stays for 24 hours. Passwords are never stored in your browser.</span></div></div>}
      <div className="wizard-actions">{step > 1 ? <Button type="button" variant="secondary" onClick={() => setStep(current => current - 1)} icon={<ArrowLeft size={15}/>}>Back</Button> : <span/>}<Button type="submit" variant="primary" size="lg" loading={loading}>{step === 3 ? 'Create account' : 'Continue'} <ArrowRight size={15}/></Button></div>
    </form>
    <p className="auth-switch">Already have an account? <Link to="/login">Log in <ArrowRight size={14}/></Link></p>
    <Modal open={legal !== null} onClose={() => setLegal(null)} title={legal === 'terms' ? 'Terms of Service' : 'Privacy Policy'}><p className="body-copy">This demo keeps account details on this device only. A production CollabX service would publish its complete {legal === 'terms' ? 'terms of service' : 'privacy policy'} before launch. No real authentication provider is connected in this frontend.</p></Modal>
  </div>;
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState(''); const [error, setError] = useState(''); const [sent, setSent] = useState(false); const [loading, setLoading] = useState(false); const { showToast } = useToast();
  const submit = async (event: FormEvent) => { event.preventDefault(); if (!emailValid(email)) { setError('Enter a valid email address.'); return; } setLoading(true); await demoAuthService.sendResetLink(email); setLoading(false); setSent(true); showToast('Reset request received.'); };
  return <div className="auth-form-content"><AuthHeading title="Locked out? Happens." description="Enter your email and we'll send you a link to get back in."/>
    {!sent ? <form className="auth-form" onSubmit={submit}><Field label="Email address" error={error}><div className="input-with-icon"><Mail size={16}/><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email"/></div></Field><Button type="submit" variant="primary" size="lg" className="auth-submit" loading={loading}>Send reset link <ArrowRight size={16}/></Button></form> : <div className="auth-success-state"><span><Mail size={24}/></span><h2>Check your inbox.</h2><p>If that email exists, we've sent a link. For this local demo, use the button below to continue to the reset screen.</p><Link to="/reset" className="button button-primary button-lg">Open reset demo <ArrowRight size={15}/></Link></div>}
    <p className="auth-switch"><Link to="/login"><ArrowLeft size={14}/> Back to log in</Link></p>
  </div>;
}

export function ResetPasswordPage() {
  const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState(''); const [error, setError] = useState(''); const [saved, setSaved] = useState(false); const [loading, setLoading] = useState(false); const navigate = useNavigate(); const { showToast } = useToast();
  const submit = async (event: FormEvent) => { event.preventDefault(); if (password.length < 8) { setError('Use at least 8 characters.'); return; } if (password !== confirm) { setError('Your passwords do not match.'); return; } setLoading(true); await new Promise(resolve => setTimeout(resolve, 450)); setLoading(false); setSaved(true); showToast('Your demo password has been updated.'); };
  return <div className="auth-form-content"><AuthHeading title="Fresh password, fresh start." description="Choose a new password for your CollabX account."/>
    {!saved ? <form className="auth-form" onSubmit={submit}><PasswordField label="New password" value={password} onChange={setPassword} autoComplete="new-password"/><PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password"/>{error && <div className="field-error" role="alert">{error}</div>}<Button type="submit" variant="primary" size="lg" className="auth-submit" loading={loading}>Save new password <ArrowRight size={16}/></Button></form> : <div className="auth-success-state"><span><Check size={24}/></span><h2>Password updated.</h2><p>This demo confirms the reset flow locally. Your next step is to log in again.</p><Button variant="primary" size="lg" onClick={() => navigate('/login')}>Back to log in <ArrowRight size={15}/></Button></div>}
    <p className="auth-switch"><Link to="/login"><ArrowLeft size={14}/> Back to log in</Link></p>
  </div>;
}
