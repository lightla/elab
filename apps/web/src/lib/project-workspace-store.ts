import { parseProjectBlueprint, type ProjectBlueprint } from './project-blueprint';

export const PROJECT_WORKSPACE_KEY = 'moka.project-studio.v1';
const PROJECT_WORKSPACE_EVENT = 'moka:project-studio';

export type SavedProjectBlueprint = {
  id: string;
  blueprint: ProjectBlueprint;
  createdAt: string;
  updatedAt: string;
};

export type ProjectWorkspace = {
  activeProjectId?: string;
  projects: SavedProjectBlueprint[];
};

const emptyWorkspace: ProjectWorkspace = { projects: [] };

export function getProjectWorkspaceSnapshot() {
  if (typeof window === 'undefined') return '';
  try { return window.localStorage.getItem(PROJECT_WORKSPACE_KEY) ?? ''; }
  catch { return ''; }
}

export function parseProjectWorkspace(raw: string): ProjectWorkspace {
  if (!raw) return emptyWorkspace;
  try {
    const parsed = JSON.parse(raw) as Partial<ProjectWorkspace>;
    const projects = Array.isArray(parsed.projects) ? parsed.projects.flatMap((item) => {
      if (!item || typeof item !== 'object') return [];
      const candidate = item as Partial<SavedProjectBlueprint>;
      const blueprint = parseProjectBlueprint(candidate.blueprint);
      if (!blueprint || typeof candidate.id !== 'string') return [];
      const now = new Date().toISOString();
      return [{
        id: candidate.id,
        blueprint,
        createdAt: typeof candidate.createdAt === 'string' ? candidate.createdAt : now,
        updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : now,
      }];
    }) : [];
    const activeProjectId = typeof parsed.activeProjectId === 'string' && projects.some((project) => project.id === parsed.activeProjectId)
      ? parsed.activeProjectId : projects[0]?.id;
    return { activeProjectId, projects };
  } catch { return emptyWorkspace; }
}

export function subscribeProjectWorkspace(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const onChange = () => callback();
  window.addEventListener('storage', onChange);
  window.addEventListener(PROJECT_WORKSPACE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(PROJECT_WORKSPACE_EVENT, onChange);
  };
}

function writeWorkspace(workspace: ProjectWorkspace) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(PROJECT_WORKSPACE_KEY, JSON.stringify(workspace));
    window.dispatchEvent(new Event(PROJECT_WORKSPACE_EVENT));
    return true;
  } catch { return false; }
}

export function saveProjectBlueprint(blueprint: ProjectBlueprint) {
  const parsed = parseProjectBlueprint(blueprint);
  if (!parsed) return undefined;
  const current = parseProjectWorkspace(getProjectWorkspaceSnapshot());
  const existing = current.projects.find((project) => project.blueprint.project.slug === blueprint.project.slug);
  if (!existing && current.projects.length >= 25) return undefined;
  const now = new Date().toISOString();
  const saved: SavedProjectBlueprint = existing
    ? { ...existing, blueprint: parsed, updatedAt: now }
    : { id: globalThis.crypto?.randomUUID?.() ?? `project-${Date.now()}`, blueprint: parsed, createdAt: now, updatedAt: now };
  const projects = existing
    ? current.projects.map((project) => project.id === existing.id ? saved : project)
    : [saved, ...current.projects];
  const next = { activeProjectId: saved.id, projects };
  return writeWorkspace(next) ? saved : undefined;
}

export function upsertSyncedProject(project: SavedProjectBlueprint) {
  const blueprint = parseProjectBlueprint(project.blueprint);
  if (!blueprint || !project.id) return false;
  const current = parseProjectWorkspace(getProjectWorkspaceSnapshot());
  const duplicate = current.projects.find((item) => item.id !== project.id && item.blueprint.project.slug === blueprint.project.slug);
  if (duplicate) return false;
  const exists = current.projects.some((item) => item.id === project.id);
  const projects = exists
    ? current.projects.map((item) => item.id === project.id ? { ...project, blueprint } : item)
    : [{ ...project, blueprint }, ...current.projects];
  return writeWorkspace({ activeProjectId: current.activeProjectId ?? project.id, projects });
}

export function activateSavedProject(workspace: ProjectWorkspace, projectId: string) {
  if (!workspace.projects.some((project) => project.id === projectId)) return false;
  return writeWorkspace({ ...workspace, activeProjectId: projectId });
}

export function removeSavedProject(workspace: ProjectWorkspace, projectId: string) {
  const projects = workspace.projects.filter((project) => project.id !== projectId);
  const activeProjectId = workspace.activeProjectId === projectId ? projects[0]?.id : workspace.activeProjectId;
  return writeWorkspace({ activeProjectId, projects });
}

export function importProjectBlueprint(raw: string) {
  try {
    const parsed = parseProjectBlueprint(JSON.parse(raw));
    if (!parsed) return { success: false as const, error: 'File không phải Blueprint Moka hợp lệ.' };
    const saved = saveProjectBlueprint(parsed);
    return saved
      ? { success: true as const, project: saved }
      : { success: false as const, error: 'Đã đạt giới hạn 25 project hoặc trình duyệt không còn dung lượng lưu trữ.' };
  } catch {
    return { success: false as const, error: 'Không đọc được JSON. Hãy chọn file Blueprint hợp lệ.' };
  }
}
