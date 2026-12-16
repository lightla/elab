export const PROJECT_PROGRESS_KEY = 'moka.guided-project.v1';
const PROJECT_PROGRESS_EVENT = 'moka:guided-project';

export type ProjectProgress = {
  goalId: string;
  projectName: string;
  completedMilestoneIds: string[];
  completedStepIds: string[];
  updatedAt?: string;
};

export function getProjectProgressSnapshot() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(PROJECT_PROGRESS_KEY) ?? '';
  } catch {
    return '';
  }
}

export function parseProjectProgress(raw: string): ProjectProgress | undefined {
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw) as Partial<ProjectProgress>;
    if (typeof parsed.goalId !== 'string' || typeof parsed.projectName !== 'string') return undefined;
    return {
      goalId: parsed.goalId,
      projectName: parsed.projectName,
      completedMilestoneIds: Array.isArray(parsed.completedMilestoneIds)
        ? parsed.completedMilestoneIds.filter((id): id is string => typeof id === 'string')
        : [],
      completedStepIds: Array.isArray(parsed.completedStepIds)
        ? parsed.completedStepIds.filter((id): id is string => typeof id === 'string')
        : [],
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined,
    };
  } catch {
    return undefined;
  }
}

export function subscribeProjectProgress(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const onChange = () => callback();
  window.addEventListener('storage', onChange);
  window.addEventListener(PROJECT_PROGRESS_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(PROJECT_PROGRESS_EVENT, onChange);
  };
}

export function writeProjectProgress(progress: ProjectProgress) {
  if (typeof window === 'undefined') return;
  const next = { ...progress, updatedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(PROJECT_PROGRESS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(PROJECT_PROGRESS_EVENT));
    return next;
  } catch {
    return undefined;
  }
}

export function toggleProjectStep(progress: ProjectProgress, stepId: string, checked: boolean, milestoneId?: string) {
  const completedStepIds = checked
    ? [...new Set([...progress.completedStepIds, stepId])]
    : progress.completedStepIds.filter((id) => id !== stepId);
  const completedMilestoneIds = !checked && milestoneId
    ? progress.completedMilestoneIds.filter((id) => id !== milestoneId)
    : progress.completedMilestoneIds;
  return writeProjectProgress({ ...progress, completedStepIds, completedMilestoneIds });
}

export function completeProjectMilestone(progress: ProjectProgress, milestoneId: string) {
  return writeProjectProgress({
    ...progress,
    completedMilestoneIds: [...new Set([...progress.completedMilestoneIds, milestoneId])],
  });
}
