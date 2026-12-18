import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { CheckCircle2, Info, AlertTriangle, X, RotateCcw } from 'lucide-react';
import type { ToastOptions } from '../../types';

type ToastItem = ToastOptions & { id: string };
type ToastContextValue = { showToast: (options: ToastOptions | string) => string; dismissToast: (id: string) => void };
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const dismissToast = useCallback((id: string) => setItems(current => current.filter(item => item.id !== id)), []);
  const showToast = useCallback((options: ToastOptions | string) => {
    const item = typeof options === 'string' ? { message: options } : options;
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const next = { tone: 'success' as const, duration: 5000, ...item, id };
    setItems(current => [...current.slice(-2), next]);
    if (next.tone !== 'error') window.setTimeout(() => dismissToast(id), next.duration);
    return id;
  }, [dismissToast]);
  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);
  const icons = { success: CheckCircle2, info: Info, warning: AlertTriangle, error: AlertTriangle };
  return <ToastContext.Provider value={value}>
    {children}
    <div className="toast-stack" aria-live="polite" aria-relevant="additions">
      {items.map(item => {
        const Icon = icons[item.tone || 'success'];
        return <div className={`toast toast-${item.tone || 'success'}`} key={item.id} role={item.tone === 'error' ? 'alert' : 'status'}>
          <Icon size={17} />
          <span>{item.message}</span>
          {item.actionLabel && <button className="toast-action" onClick={() => { item.onAction?.(); dismissToast(item.id); }}>{item.actionLabel === 'Undo' ? <RotateCcw size={14} /> : null}{item.actionLabel}</button>}
          <button className="icon-button toast-close" aria-label="Dismiss notification" onClick={() => dismissToast(item.id)}><X size={15} /></button>
        </div>;
      })}
    </div>
  </ToastContext.Provider>;
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast must be used within ToastProvider');
  return value;
}
