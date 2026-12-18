import { api, ApiError } from './api';
import { parseProjectBlueprint } from './project-blueprint';
import { getProjectWorkspaceSnapshot, parseProjectWorkspace, upsertSyncedProject, type SavedProjectBlueprint } from './project-workspace-store';
import { deleteProjectSession, getProjectSessionsSnapshot, parseProjectSessions, upsertProjectSession, type ProjectSession } from './project-session-store';

const SYNC_KEY = 'moka.project-cloud-sync.v1';
const BACKUP_VERSION = 1;

type RemoteProject = { id: string; revision: number; blueprint: unknown; createdAt: string; updatedAt: string; slug: string; name: string };
type RemoteSession = { projectId: string; revision: number; payload: unknown };
type SyncRecord = { remoteId: string; projectRevision: number; sessionRevision: number; localProjectUpdatedAt: string; localSessionUpdatedAt: string };
type Conflict = { id: string; localId: string; remoteId: string; kind: 'project' | 'session'; local: unknown; remote: unknown; remoteRevision: number; detectedAt: string };
type AccountSync = { records: Record<string, SyncRecord>; conflicts: Conflict[]; retryCount: number; nextRetryAt?: string; lastError?: string; lastSyncedAt?: string };
type SyncState = { schemaVersion: 1; accounts: Record<string, AccountSync> };
export type CloudSyncResult = { accountId: string; pushed: number; pulled: number; conflicts: number; syncedAt: string };
export type ProjectBackup = { format: 'moka-project-backup'; version: 1; exportedAt: string; workspace: ReturnType<typeof parseProjectWorkspace>; sessions: ReturnType<typeof parseProjectSessions> };

const emptyState: SyncState = { schemaVersion: 1, accounts: {} };
function readState(): SyncState {
  try {
    const parsed = JSON.parse(localStorage.getItem(SYNC_KEY) ?? '') as Partial<SyncState>;
    if (parsed.schemaVersion !== 1 || !parsed.accounts || typeof parsed.accounts !== 'object') return emptyState;
    return parsed as SyncState;
  } catch { return emptyState; }
}
function writeState(state: SyncState) { localStorage.setItem(SYNC_KEY, JSON.stringify(state)); window.dispatchEvent(new Event('moka:cloud-sync')); }
function accountState(accountId: string) {
  const state = readState();
  const account = state.accounts[accountId] ?? { records: {}, conflicts: [], retryCount: 0 };
  return { state, account };
}
export function getCloudSyncSnapshot() {
  if (typeof window === 'undefined') return '';
  try { return localStorage.getItem(SYNC_KEY) ?? ''; } catch { return ''; }
}
export function subscribeCloudSync(callback: () => void) {
  const listener = () => callback();
  window.addEventListener('storage', listener); window.addEventListener('moka:cloud-sync', listener);
  return () => { window.removeEventListener('storage', listener); window.removeEventListener('moka:cloud-sync', listener); };
}
export function getCloudSyncAccount(accountId: string) { return readState().accounts[accountId] ?? { records: {}, conflicts: [], retryCount: 0 }; }

async function listRemoteProjects(signal?: AbortSignal): Promise<RemoteProject[]> {
  const all: RemoteProject[] = [];
  for (let page = 1; page <= 100; page += 1) {
    const result = await api<{ items: RemoteProject[]; total: number }>(`/learning/projects?page=${page}&limit=50`, { signal });
    all.push(...result.items);
    if (all.length >= result.total || result.items.length === 0) break;
  }
  return all;
}
function localSessionFor(localId: string): ProjectSession | undefined {
  return parseProjectSessions(getProjectSessionsSnapshot()).sessions.find((item) => item.projectId === localId);
}
function saveLocalSession(session: ProjectSession) {
  const state = parseProjectSessions(getProjectSessionsSnapshot());
  return upsertProjectSession(state, session);
}
function sameJson(a: unknown, b: unknown) { return JSON.stringify(a) === JSON.stringify(b); }
function conflictId(localId: string, kind: Conflict['kind']) { return `${localId}:${kind}`; }

export async function syncLocalProjects(signal?: AbortSignal): Promise<CloudSyncResult> {
  if (!navigator.onLine) throw new Error('Đang offline. Dữ liệu vẫn được giữ trên thiết bị; hãy thử lại khi có mạng.');
  const user = await api<{ id: string }>('/auth/me', { signal });
  const { state, account } = accountState(user.id);
  const workspace = parseProjectWorkspace(getProjectWorkspaceSnapshot());
  const remoteProjects = await listRemoteProjects(signal);
  const byId = new Map(remoteProjects.map((project) => [project.id, project]));
  const records = { ...account.records };
  const conflicts = [...account.conflicts];
  let pushed = 0; let pulled = 0;
  const blocked = new Set(conflicts.map((item) => item.localId));

  for (const local of workspace.projects) {
    if (signal?.aborted) throw new DOMException('Sync cancelled', 'AbortError');
    if (blocked.has(local.id)) continue;
    let record = records[local.id];
    let remote = record ? byId.get(record.remoteId) : remoteProjects.find((item) => item.slug === local.blueprint.project.slug);
    if (!remote) {
      try {
        remote = await api<RemoteProject>('/learning/projects', { method: 'POST', signal, body: JSON.stringify(local.blueprint) });
        records[local.id] = { remoteId: remote.id, projectRevision: remote.revision, sessionRevision: 0, localProjectUpdatedAt: local.updatedAt, localSessionUpdatedAt: '' };
        byId.set(remote.id, remote); pushed += 1; record = records[local.id];
      } catch (error) {
        // Recover a lost local sync checkpoint after a successful remote create.
        if (!(error instanceof ApiError) || error.status !== 409) throw error;
        const refreshed = await listRemoteProjects(signal);
        remote = refreshed.find((item) => item.slug === local.blueprint.project.slug);
        if (!remote) throw error;
        if (!sameJson(remote.blueprint, local.blueprint)) {
          records[local.id] = { remoteId: remote.id, projectRevision: remote.revision, sessionRevision: 0, localProjectUpdatedAt: local.updatedAt, localSessionUpdatedAt: '' };
          conflicts.push({ id: conflictId(local.id, 'project'), localId: local.id, remoteId: remote.id, kind: 'project', local, remote, remoteRevision: remote.revision, detectedAt: new Date().toISOString() });
          blocked.add(local.id); continue;
        }
        records[local.id] = { remoteId: remote.id, projectRevision: remote.revision, sessionRevision: 0, localProjectUpdatedAt: local.updatedAt, localSessionUpdatedAt: '' };
        record = records[local.id]; byId.set(remote.id, remote);
      }
    } else if (!record) {
      const sameBlueprint = sameJson(remote.blueprint, local.blueprint);
      if (!sameBlueprint) {
        records[local.id] = { remoteId: remote.id, projectRevision: remote.revision, sessionRevision: 0, localProjectUpdatedAt: local.updatedAt, localSessionUpdatedAt: '' };
        conflicts.push({ id: conflictId(local.id, 'project'), localId: local.id, remoteId: remote.id, kind: 'project', local, remote, remoteRevision: remote.revision, detectedAt: new Date().toISOString() });
        blocked.add(local.id); continue;
      }
      record = records[local.id] = { remoteId: remote.id, projectRevision: remote.revision, sessionRevision: 0, localProjectUpdatedAt: local.updatedAt, localSessionUpdatedAt: '' };
    }
    if (!record || !remote) continue;

    const currentLocal = parseProjectWorkspace(getProjectWorkspaceSnapshot()).projects.find((item) => item.id === local.id) ?? local;
    const localDirty = currentLocal.updatedAt !== record.localProjectUpdatedAt;
    const remoteDirty = remote.revision !== record.projectRevision;
    if (localDirty && remoteDirty && !sameJson(currentLocal.blueprint, remote.blueprint)) {
      conflicts.push({ id: conflictId(local.id, 'project'), localId: local.id, remoteId: remote.id, kind: 'project', local: currentLocal, remote, remoteRevision: remote.revision, detectedAt: new Date().toISOString() });
      blocked.add(local.id); continue;
    }
    if (remoteDirty && !localDirty) {
      const remoteBlueprint = parseProjectBlueprint(remote.blueprint);
      if (remoteBlueprint) {
        upsertSyncedProject({ ...currentLocal, blueprint: remoteBlueprint, updatedAt: remote.updatedAt });
        records[local.id] = { ...record, projectRevision: remote.revision, localProjectUpdatedAt: remote.updatedAt };
        pulled += 1;
      }
    } else if (localDirty && !sameJson(currentLocal.blueprint, remote.blueprint)) {
      try {
        remote = await api<RemoteProject>(`/learning/projects/${remote.id}`, { method: 'PUT', signal, body: JSON.stringify({ revision: record.projectRevision, blueprint: currentLocal.blueprint }) });
        records[local.id] = { ...record, projectRevision: remote.revision, localProjectUpdatedAt: currentLocal.updatedAt };
        pushed += 1;
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 409) throw error;
        const latest = await api<RemoteProject>(`/learning/projects/${record.remoteId}`, { signal });
        conflicts.push({ id: conflictId(local.id, 'project'), localId: local.id, remoteId: latest.id, kind: 'project', local: currentLocal, remote: latest, remoteRevision: latest.revision, detectedAt: new Date().toISOString() });
        blocked.add(local.id); continue;
      }
    } else if (localDirty && remoteDirty) {
      records[local.id] = { ...record, projectRevision: remote.revision, localProjectUpdatedAt: currentLocal.updatedAt };
    }

    const localSession = localSessionFor(local.id);
    if (localSession) {
      const remoteSession = await api<RemoteSession>(`/learning/projects/${remote.id}/session`, { signal });
      const localSessionDirty = localSession.updatedAt !== records[local.id].localSessionUpdatedAt;
      const remoteSessionDirty = remoteSession.revision !== records[local.id].sessionRevision;
      const remotePayload = remoteSession.payload && typeof remoteSession.payload === 'object' ? { ...(remoteSession.payload as ProjectSession), projectId: local.id } : undefined;
      if (localSessionDirty && remoteSessionDirty && !sameJson({ ...localSession, updatedAt: undefined }, remotePayload && { ...remotePayload, updatedAt: undefined })) {
        conflicts.push({ id: conflictId(local.id, 'session'), localId: local.id, remoteId: remote.id, kind: 'session', local: localSession, remote: remotePayload, remoteRevision: remoteSession.revision, detectedAt: new Date().toISOString() });
        blocked.add(local.id); continue;
      }
      if (remoteSessionDirty && !localSessionDirty && remotePayload) {
        saveLocalSession({ ...remotePayload, projectId: local.id, updatedAt: localSession.updatedAt });
        records[local.id] = { ...records[local.id], sessionRevision: remoteSession.revision, localSessionUpdatedAt: localSession.updatedAt };
        pulled += 1;
      } else if (localSessionDirty && !sameJson({ ...localSession, updatedAt: undefined }, remotePayload && { ...remotePayload, updatedAt: undefined })) {
        try {
          const saved = await api<RemoteSession>(`/learning/projects/${remote.id}/session`, { method: 'PUT', signal, body: JSON.stringify({ revision: remoteSession.revision, payload: { ...localSession, projectId: remote.id } }) });
          records[local.id] = { ...records[local.id], sessionRevision: saved.revision, localSessionUpdatedAt: localSession.updatedAt };
          pushed += 1;
        } catch (error) {
          if (!(error instanceof ApiError) || error.status !== 409) throw error;
          const latest = await api<RemoteSession>(`/learning/projects/${remote.id}/session`, { signal });
          const latestPayload = latest.payload && typeof latest.payload === 'object' ? { ...(latest.payload as ProjectSession), projectId: local.id } : undefined;
          conflicts.push({ id: conflictId(local.id, 'session'), localId: local.id, remoteId: remote.id, kind: 'session', local: localSession, remote: latestPayload, remoteRevision: latest.revision, detectedAt: new Date().toISOString() });
          blocked.add(local.id); continue;
        }
      } else {
        records[local.id] = { ...records[local.id], sessionRevision: remoteSession.revision, localSessionUpdatedAt: localSession.updatedAt };
      }
      if (localSessionDirty && remoteSessionDirty && sameJson({ ...localSession, updatedAt: undefined }, remotePayload && { ...remotePayload, updatedAt: undefined })) {
        records[local.id] = { ...records[local.id], sessionRevision: remoteSession.revision, localSessionUpdatedAt: localSession.updatedAt };
      }
    }
  }

  // Projects created on another device are added locally without overwriting existing local IDs.
  const knownRemoteIds = new Set(Object.values(records).map((item) => item.remoteId));
  for (const remote of remoteProjects) {
    if (knownRemoteIds.has(remote.id)) continue;
    const blueprint = parseProjectBlueprint(remote.blueprint);
    if (!blueprint) continue;
    const localId = globalThis.crypto.randomUUID();
    const localProject: SavedProjectBlueprint = { id: localId, blueprint, createdAt: remote.createdAt, updatedAt: remote.updatedAt };
    if (!upsertSyncedProject(localProject)) continue;
    const remoteSession = await api<RemoteSession>(`/learning/projects/${remote.id}/session`, { signal });
    let sessionUpdatedAt = '';
    if (remoteSession.payload && typeof remoteSession.payload === 'object') {
      const payload = remoteSession.payload as ProjectSession;
      saveLocalSession({ ...payload, projectId: localId });
      sessionUpdatedAt = payload.updatedAt ?? '';
    }
    records[localId] = { remoteId: remote.id, projectRevision: remote.revision, sessionRevision: remoteSession.revision, localProjectUpdatedAt: remote.updatedAt, localSessionUpdatedAt: sessionUpdatedAt };
    knownRemoteIds.add(remote.id); pulled += 1;
  }

  const syncedAt = new Date().toISOString();
  state.accounts[user.id] = { records, conflicts, retryCount: 0, lastSyncedAt: syncedAt };
  writeState(state);
  return { accountId: user.id, pushed, pulled, conflicts: conflicts.length, syncedAt };
}

export function resolveCloudConflict(localId: string, kind: Conflict['kind'], choice: 'local' | 'remote') {
  const state = readState();
  for (const [accountId, account] of Object.entries(state.accounts)) {
    const conflict = account.conflicts.find((item) => item.localId === localId && item.kind === kind);
    if (!conflict) continue;
    const record = account.records[localId];
    if (!record) return false;
    if (choice === 'remote') {
      if (kind === 'project' && conflict.remote && typeof conflict.remote === 'object') {
        const local = conflict.local as SavedProjectBlueprint;
        const remote = conflict.remote as RemoteProject;
        const blueprint = parseProjectBlueprint(remote.blueprint);
        if (!blueprint || !upsertSyncedProject({ ...local, blueprint, updatedAt: remote.updatedAt })) return false;
        record.localProjectUpdatedAt = remote.updatedAt; record.projectRevision = remote.revision;
      }
      if (kind === 'session') {
        const remote = conflict.remote as ProjectSession | undefined;
        if (remote) saveLocalSession({ ...remote, projectId: localId });
        else deleteProjectSession(localId);
        record.localSessionUpdatedAt = remote?.updatedAt ?? '';
        record.sessionRevision = conflict.remoteRevision;
      }
    } else {
      if (kind === 'project') record.projectRevision = conflict.remoteRevision;
      else record.sessionRevision = conflict.remoteRevision;
      // Preserve local snapshot; next explicit sync will push it against the latest remote revision.
      if (kind === 'project') record.localProjectUpdatedAt = '__force-local-push__';
      else record.localSessionUpdatedAt = '__force-local-push__';
    }
    account.conflicts = account.conflicts.filter((item) => item.id !== conflict.id);
    state.accounts[accountId] = account;
    writeState(state); return true;
  }
  return false;
}

export function createProjectBackup(): ProjectBackup {
  return { format: 'moka-project-backup', version: BACKUP_VERSION, exportedAt: new Date().toISOString(), workspace: parseProjectWorkspace(getProjectWorkspaceSnapshot()), sessions: parseProjectSessions(getProjectSessionsSnapshot()) };
}
export function parseProjectBackup(raw: string): ProjectBackup | undefined {
  try {
    const value = JSON.parse(raw) as ProjectBackup;
    if (value.format !== 'moka-project-backup' || value.version !== BACKUP_VERSION || typeof value.exportedAt !== 'string' || !Number.isFinite(Date.parse(value.exportedAt)) || !value.workspace || !Array.isArray(value.workspace.projects) || !value.sessions || !Array.isArray(value.sessions.sessions)) return undefined;
    const workspace = parseProjectWorkspace(JSON.stringify(value.workspace));
    const sessions = parseProjectSessions(JSON.stringify(value.sessions));
    if (workspace.projects.length !== value.workspace.projects.length) return undefined;
    return { format: value.format, version: value.version, exportedAt: value.exportedAt, workspace, sessions };
  } catch { return undefined; }
}
export function importProjectBackup(backup: ProjectBackup) {
  const current = parseProjectWorkspace(getProjectWorkspaceSnapshot());
  const idMap = new Map<string, string>();
  const newlyImported = new Set<string>();
  for (const project of backup.workspace.projects) {
    const sameSlug = current.projects.find((item) => item.blueprint.project.slug === project.blueprint.project.slug);
    const id = sameSlug?.id ?? (current.projects.some((item) => item.id === project.id) ? globalThis.crypto.randomUUID() : project.id);
    idMap.set(project.id, id);
    if (!sameSlug && upsertSyncedProject({ ...project, id })) newlyImported.add(project.id);
  }
  for (const session of backup.sessions.sessions) {
    const mappedId = idMap.get(session.projectId);
    if (mappedId && newlyImported.has(session.projectId)) saveLocalSession({ ...session, projectId: mappedId });
  }
  return { imported: newlyImported.size };
}

export async function recordSyncFailure(error: unknown, knownAccountId?: string) {
  const state = readState();
  try {
    const accountId = knownAccountId ?? (await api<{ id: string }>('/auth/me')).id;
    const account = state.accounts[accountId] ?? { records: {}, conflicts: [], retryCount: 0 };
    account.retryCount += 1;
    account.lastError = error instanceof Error ? error.message : 'Đồng bộ thất bại';
    account.nextRetryAt = new Date(Date.now() + Math.min(60_000, 2 ** Math.min(account.retryCount, 6) * 1000)).toISOString();
    state.accounts[accountId] = account; writeState(state);
  } catch {
    // Auth/offline failures are visible to the UI but never clear local work.
  }
}
