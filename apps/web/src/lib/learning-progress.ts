export const LEARNING_PROGRESS_KEY = 'moka.learning-progress.v1';
const LEARNING_PROGRESS_EVENT = 'moka:learning-progress';

export type LearningProgress = {
  activeGoalId: string;
  completedLessonSlugs: string[];
  lastLessonSlug?: string;
  updatedAt?: string;
};

export const emptyLearningProgress: LearningProgress = {
  activeGoalId: 'fullstack-crud',
  completedLessonSlugs: [],
};

export function getLearningProgressSnapshot() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(LEARNING_PROGRESS_KEY) ?? '';
  } catch {
    return '';
  }
}

export function parseLearningProgress(raw: string): LearningProgress {
  if (!raw) return emptyLearningProgress;
  try {
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      activeGoalId: typeof parsed.activeGoalId === 'string' ? parsed.activeGoalId : emptyLearningProgress.activeGoalId,
      completedLessonSlugs: Array.isArray(parsed.completedLessonSlugs)
        ? parsed.completedLessonSlugs.filter((slug): slug is string => typeof slug === 'string')
        : [],
      lastLessonSlug: typeof parsed.lastLessonSlug === 'string' ? parsed.lastLessonSlug : undefined,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined,
    };
  } catch {
    return emptyLearningProgress;
  }
}

export function subscribeLearningProgress(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const onChange = () => callback();
  window.addEventListener('storage', onChange);
  window.addEventListener(LEARNING_PROGRESS_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(LEARNING_PROGRESS_EVENT, onChange);
  };
}

export function writeLearningProgress(progress: LearningProgress) {
  if (typeof window === 'undefined') return;
  const next = { ...progress, updatedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(LEARNING_PROGRESS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(LEARNING_PROGRESS_EVENT));
    return next;
  } catch {
    return undefined;
  }
}

export function markLessonCompleted(progress: LearningProgress, slug: string) {
  return writeLearningProgress({
    ...progress,
    completedLessonSlugs: [...new Set([...progress.completedLessonSlugs, slug])],
    lastLessonSlug: slug,
  });
}

export function markLessonOpened(progress: LearningProgress, slug: string) {
  return writeLearningProgress({ ...progress, lastLessonSlug: slug });
}

export function setLessonCompleted(progress: LearningProgress, slug: string, completed: boolean) {
  const completedLessonSlugs = completed
    ? [...new Set([...progress.completedLessonSlugs, slug])]
    : progress.completedLessonSlugs.filter((item) => item !== slug);
  return writeLearningProgress({ ...progress, completedLessonSlugs, lastLessonSlug: slug });
}
