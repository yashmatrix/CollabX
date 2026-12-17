import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { initialProjects } from '../../data/mockData';
import type { Language, Project, Visibility } from '../../types';

type NewProject = { name: string; language: Language; visibility: Visibility };
type ProjectContextValue = {
  projects: Project[];
  getProject: (id: string | undefined) => Project | undefined;
  createProject: (data: NewProject) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  updateFile: (id: string, path: string, content: string) => void;
  duplicateProject: (id: string) => Project | undefined;
  deleteProject: (id: string) => Project | undefined;
  restoreProject: (project: Project) => void;
};
const ProjectContext = createContext<ProjectContextValue | null>(null);
const STORAGE_KEY = 'collabx-projects-v1';
const readProjects = () => {
  try { const value = localStorage.getItem(STORAGE_KEY); return value ? JSON.parse(value) as Project[] : initialProjects; }
  catch { return initialProjects; }
};

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(readProjects);
  const commit = useCallback((updater: (current: Project[]) => Project[]) => {
    setProjects(current => {
      const next = updater(current);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  const getProject = useCallback((id: string | undefined) => projects.find(project => project.id === id), [projects]);
  const createProject = useCallback((data: NewProject) => {
    const project: Project = {
      id: `prj-${crypto.randomUUID()}`,
      name: data.name.trim(), language: data.language, visibility: data.visibility,
      owner: 'me', role: 'Owner', updatedAt: Date.now(), collaborators: [],
      files: { 'src/index.js': "console.log('Hello from CollabX');\n", 'README.md': `# ${data.name}\n\nA project built together in CollabX.\n` },
    };
    commit(current => [project, ...current]);
    return project;
  }, [commit]);
  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    commit(current => current.map(project => project.id === id ? { ...project, ...patch, updatedAt: Date.now() } : project));
  }, [commit]);
  const updateFile = useCallback((id: string, path: string, content: string) => {
    commit(current => current.map(project => project.id === id ? { ...project, files: { ...project.files, [path]: content }, updatedAt: Date.now() } : project));
  }, [commit]);
  const duplicateProject = useCallback((id: string) => {
    const source = projects.find(project => project.id === id);
    if (!source) return undefined;
    const copy: Project = { ...source, id: `prj-${crypto.randomUUID()}`, name: `${source.name}-copy`, updatedAt: Date.now(), collaborators: [], files: { ...source.files } };
    commit(current => [copy, ...current]);
    return copy;
  }, [projects, commit]);
  const deleteProject = useCallback((id: string) => {
    const deleted = projects.find(project => project.id === id);
    if (deleted) commit(current => current.filter(project => project.id !== id));
    return deleted;
  }, [projects, commit]);
  const restoreProject = useCallback((project: Project) => commit(current => [project, ...current.filter(item => item.id !== project.id)]), [commit]);
  const value = useMemo(() => ({ projects, getProject, createProject, updateProject, updateFile, duplicateProject, deleteProject, restoreProject }), [projects, getProject, createProject, updateProject, updateFile, duplicateProject, deleteProject, restoreProject]);
  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProjects() {
  const value = useContext(ProjectContext);
  if (!value) throw new Error('useProjects must be used within ProjectProvider');
  return value;
}
