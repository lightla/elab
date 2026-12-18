import { getProjectWorkspaceSnapshot, parseProjectWorkspace } from './project-workspace-store';
import { parseLearningProgress } from './learning-progress';
import { parseProjectProgress } from './project-progress';

export const PROJECT_SESSIONS_KEY = 'moka.project-sessions.v2';
const PROJECT_SESSIONS_EVENT = 'moka:project-sessions';
const LEGACY_PROGRESS_KEY = 'moka.guided-project.v1';
const LEGACY_LEARNING_KEY = 'moka.learning-progress.v1';

export type ProjectVerification = { milestoneId: string; source: 'learner-reported'; status: 'learner-passed' | 'learner-failed'; command: string; evidence: string; recordedAt: string };

export type ProjectSession = {
  projectId: string;
  goalId: string;
  projectName: string;
  completedMilestoneIds: string[];
  completedStepIds: string[];
  completedLessonSlugs: string[];
  verifications?: ProjectVerification[];
  lastMilestoneId?: string;
  lastLessonSlug?: string;
  updatedAt: string;
};
export type ProjectSessionsState = { schemaVersion: 2; activeProjectId?: string; sessions: ProjectSession[] };

export interface ProjectSessionRepository {
  load(): ProjectSessionsState;
  save(state: ProjectSessionsState): boolean;
  subscribe(callback: () => void): () => void;
}
// The local repository remains the source of truth on this device. The opt-in cloud adapter
// maps local project IDs to account-owned remote IDs and uses server revisions for conflicts.
export interface AccountProjectSessionRepository {
  load(projectId: string, signal?: AbortSignal): Promise<ProjectSession | undefined>;
  save(session: ProjectSession, expectedUpdatedAt?: string, signal?: AbortSignal): Promise<ProjectSession>;
  list(signal?: AbortSignal): Promise<ProjectSession[]>;
}

const emptyState: ProjectSessionsState = { schemaVersion: 2, sessions: [] };

function normalizeSession(value: unknown): ProjectSession | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const item = value as Partial<ProjectSession>;
  if (typeof item.projectId !== 'string' || typeof item.goalId !== 'string' || typeof item.projectName !== 'string') return undefined;
  const strings = (value: unknown) => Array.isArray(value) ? [...new Set(value.filter((entry): entry is string => typeof entry === 'string'))] : [];
  return {
    projectId: item.projectId, goalId: item.goalId, projectName: item.projectName,
    completedMilestoneIds: strings(item.completedMilestoneIds), completedStepIds: strings(item.completedStepIds),
    completedLessonSlugs: strings(item.completedLessonSlugs),
    verifications: Array.isArray(item.verifications) ? item.verifications.flatMap((entry) => {
      if (!entry || typeof entry !== 'object') return [];
      const record = entry as Partial<ProjectVerification>;
      if (typeof record.milestoneId !== 'string' || !record.milestoneId || !['learner-passed', 'learner-failed'].includes(String(record.status)) || typeof record.command !== 'string' || record.command.length > 500 || typeof record.evidence !== 'string' || typeof record.recordedAt !== 'string' || !Number.isFinite(Date.parse(record.recordedAt))) return [];
      // Older v2 sessions did not carry an explicit source; they were all entered by the learner.
      // Never infer an automated result from local data or a status string.
      return [{ milestoneId: record.milestoneId, source: 'learner-reported', status: record.status as ProjectVerification['status'], command: record.command, evidence: record.evidence.slice(0, 1000), recordedAt: record.recordedAt }];
    }) : [],
    lastMilestoneId: typeof item.lastMilestoneId === 'string' ? item.lastMilestoneId : undefined,
    lastLessonSlug: typeof item.lastLessonSlug === 'string' ? item.lastLessonSlug : undefined,
    updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date(0).toISOString(),
  };
}

export function parseProjectSessions(raw: string): ProjectSessionsState {
  if (!raw) return emptyState;
  try {
    const parsed = JSON.parse(raw) as Partial<ProjectSessionsState>;
    const sessions = Array.isArray(parsed.sessions) ? parsed.sessions.map(normalizeSession).filter((item): item is ProjectSession => Boolean(item)) : [];
    const activeProjectId = typeof parsed.activeProjectId === 'string' && sessions.some((item) => item.projectId === parsed.activeProjectId) ? parsed.activeProjectId : sessions[0]?.projectId;
    return { schemaVersion: 2, activeProjectId, sessions };
  } catch { return emptyState; }
}

function readRaw(key: string) {
  try { return typeof window === 'undefined' ? '' : window.localStorage.getItem(key) ?? ''; } catch { return ''; }
}

function migrateLegacyState(): ProjectSessionsState {
  const workspace = parseProjectWorkspace(getProjectWorkspaceSnapshot());
  const oldProject = parseProjectProgress(readRaw(LEGACY_PROGRESS_KEY));
  const oldLearning = parseLearningProgress(readRaw(LEGACY_LEARNING_KEY));
  const sessions: ProjectSession[] = workspace.projects.map((project) => ({
    projectId: project.id,
    goalId: project.blueprint.project.goalId,
    projectName: project.blueprint.project.name,
    completedMilestoneIds: [], completedStepIds: [], completedLessonSlugs: [],
    updatedAt: project.updatedAt,
  }));
  if (oldProject) {
    const matching = sessions.find((item) => item.goalId === oldProject.goalId && item.projectName === oldProject.projectName)
      ?? sessions.find((item) => item.goalId === oldProject.goalId);
    const legacyId = matching?.projectId ?? `legacy:${oldProject.goalId}:${oldProject.projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const session: ProjectSession = {
      projectId: legacyId, goalId: oldProject.goalId, projectName: oldProject.projectName,
      completedMilestoneIds: oldProject.completedMilestoneIds, completedStepIds: oldProject.completedStepIds,
      completedLessonSlugs: oldLearning.completedLessonSlugs,
      lastLessonSlug: oldLearning.lastLessonSlug,
      updatedAt: oldProject.updatedAt ?? new Date().toISOString(),
    };
    const index = sessions.findIndex((item) => item.projectId === legacyId);
    if (index >= 0) sessions[index] = session; else sessions.unshift(session);
  } else if (sessions.length && oldLearning.completedLessonSlugs.length) {
    sessions[0] = { ...sessions[0], completedLessonSlugs: oldLearning.completedLessonSlugs, lastLessonSlug: oldLearning.lastLessonSlug };
  }
  return { schemaVersion: 2, activeProjectId: sessions[0]?.projectId, sessions };
}

function dispatchChange() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(PROJECT_SESSIONS_EVENT));
}

export function getProjectSessionsSnapshot() {
  if (typeof window === 'undefined') return '';
  const current = readRaw(PROJECT_SESSIONS_KEY);
  if (current) return current;
  const migrated = migrateLegacyState();
  if (migrated.sessions.length) {
    try { window.localStorage.setItem(PROJECT_SESSIONS_KEY, JSON.stringify(migrated)); } catch { /* surfaced by save result */ }
  }
  return JSON.stringify(migrated);
}

export function subscribeProjectSessions(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const listener = () => callback();
  window.addEventListener('storage', listener);
  window.addEventListener(PROJECT_SESSIONS_EVENT, listener);
  return () => { window.removeEventListener('storage', listener); window.removeEventListener(PROJECT_SESSIONS_EVENT, listener); };
}

function writeState(state: ProjectSessionsState) {
  if (typeof window === 'undefined') return false;
  try { window.localStorage.setItem(PROJECT_SESSIONS_KEY, JSON.stringify(state)); dispatchChange(); return true; } catch { return false; }
}

export const localProjectSessionRepository: ProjectSessionRepository = {
  load: () => parseProjectSessions(getProjectSessionsSnapshot()),
  save: (state) => writeState({ ...state, schemaVersion: 2 }),
  subscribe: subscribeProjectSessions,
};

export function getProjectSession(state: ProjectSessionsState, projectId?: string, goalId?: string) {
  if (projectId) return state.sessions.find((item) => item.projectId === projectId);
  return goalId ? state.sessions.find((item) => item.goalId === goalId) : undefined;
}

export function upsertProjectSession(state: ProjectSessionsState, session: Omit<ProjectSession, 'updatedAt'> & { updatedAt?: string }) {
  const normalized = normalizeSession({ ...session, updatedAt: session.updatedAt ?? new Date().toISOString() });
  if (!normalized) return false;
  const sessions = state.sessions.filter((item) => item.projectId !== normalized.projectId);
  sessions.unshift(normalized);
  return localProjectSessionRepository.save({ schemaVersion: 2, activeProjectId: normalized.projectId, sessions });
}

export function deleteProjectSession(projectId: string) {
  const state = localProjectSessionRepository.load();
  return localProjectSessionRepository.save({ ...state, activeProjectId: state.activeProjectId === projectId ? state.sessions.find((item) => item.projectId !== projectId)?.projectId : state.activeProjectId, sessions: state.sessions.filter((item) => item.projectId !== projectId) });
}

export function updateProjectSession(projectId: string, updater: (session: ProjectSession) => ProjectSession) {
  const state = localProjectSessionRepository.load();
  const current = state.sessions.find((item) => item.projectId === projectId);
  if (!current) return false;
  const next = normalizeSession({ ...updater(current), updatedAt: new Date().toISOString() });
  if (!next) return false;
  return localProjectSessionRepository.save({ ...state, activeProjectId: projectId, sessions: state.sessions.map((item) => item.projectId === projectId ? next : item) });
}
