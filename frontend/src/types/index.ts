export type Language = 'JavaScript' | 'TypeScript' | 'Python' | 'C++' | 'Java';
export type Visibility = 'Private' | 'Link' | 'Public';
export type ThemePreference = 'light' | 'dark' | 'system';
export type UserRole = 'Owner' | 'Editor' | 'Viewer';

export interface Collaborator {
  id: string;
  name: string;
  initials: string;
  color: string;
  role: UserRole;
  speaking?: boolean;
  muted?: boolean;
}

export interface Project {
  id: string;
  name: string;
  language: Language;
  visibility: Visibility;
  owner: 'me' | 'shared';
  role: UserRole;
  updatedAt: number;
  collaborators: Collaborator[];
  files: Record<string, string>;
  readOnly?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  initials: string;
}

export interface ToastOptions {
  message: string;
  tone?: 'info' | 'success' | 'error' | 'warning';
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}
