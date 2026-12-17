import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { User } from '../../types';

type AuthContextValue = { user: User | null; isAuthenticated: boolean; login: (email: string, name?: string, remember?: boolean) => User; logout: () => void };
const AuthContext = createContext<AuthContextValue | null>(null);
const readUser = (): User | null => {
  try {
    const value = localStorage.getItem('collabx-demo-session') || sessionStorage.getItem('collabx-demo-session');
    return value ? JSON.parse(value) as User : null;
  } catch { return null; }
};
const initials = (name: string) => name.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase() || 'CX';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readUser);
  const login = (email: string, name?: string, remember = true) => {
    const safeName = name?.trim() || email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Developer';
    const next = { id: `demo-${btoa(email).replace(/[^a-z0-9]/gi, '').slice(0, 12)}`, name: safeName, email, initials: initials(safeName) };
    setUser(next);
    localStorage.removeItem('collabx-demo-session');
    sessionStorage.removeItem('collabx-demo-session');
    (remember ? localStorage : sessionStorage).setItem('collabx-demo-session', JSON.stringify(next));
    return next;
  };
  const logout = () => { setUser(null); localStorage.removeItem('collabx-demo-session'); sessionStorage.removeItem('collabx-demo-session'); };
  const value = useMemo(() => ({ user, isAuthenticated: Boolean(user), login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
