import type { ReactNode } from 'react';
export function Badge({ children, tone = 'neutral', className = '' }: { children: ReactNode; tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'error'; className?: string }) {
  return <span className={`badge badge-${tone} ${className}`}>{children}</span>;
}
