import type { ReactNode } from 'react';
import { X } from 'lucide-react';
export function Drawer({ open, onClose, title, children, side = 'left' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; side?: 'left' | 'bottom' }) {
  if (!open) return null;
  return <div className="drawer-scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <aside className={`drawer drawer-${side}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="drawer-head"><h2>{title}</h2><button className="icon-button" aria-label="Close" onClick={onClose}><X size={18} /></button></div>
      {children}
    </aside>
  </div>;
}
