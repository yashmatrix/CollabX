import { Link } from 'react-router-dom';
export function Logo({ to = '/', markOnly = false, className = '' }: { to?: string; markOnly?: boolean; className?: string }) {
  return <Link className={`brand-logo ${className}`} to={to} aria-label="CollabX home">
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M11 8 4 16l7 8M21 8l7 8-7 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="16" cy="16" r="2" fill="currentColor"/></svg>
    {!markOnly && <span>CollabX</span>}
  </Link>;
}
