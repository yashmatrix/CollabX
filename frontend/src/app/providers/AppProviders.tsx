import type { ReactNode } from 'react';
import { ThemeProvider } from './ThemeProvider';
import { ToastProvider } from './ToastProvider';
import { AuthProvider } from './AuthProvider';
import { ProjectProvider } from './ProjectProvider';

export function AppProviders({ children }: { children: ReactNode }) {
  return <ThemeProvider><ToastProvider><AuthProvider><ProjectProvider>{children}</ProjectProvider></AuthProvider></ToastProvider></ThemeProvider>;
}
