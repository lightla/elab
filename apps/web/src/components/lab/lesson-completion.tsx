'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { getLearningProgressSnapshot, parseLearningProgress, setLessonCompleted, subscribeLearningProgress } from '@/lib/learning-progress';
import { getProjectSessionsSnapshot, parseProjectSessions, subscribeProjectSessions, getProjectSession, updateProjectSession } from '@/lib/project-session-store';

export function LessonCompletion({ slug, projectId }: { slug: string; projectId?: string }) {
  const learningSnapshot = useSyncExternalStore(subscribeLearningProgress, getLearningProgressSnapshot, () => '');
  const sessionSnapshot = useSyncExternalStore(subscribeProjectSessions, getProjectSessionsSnapshot, () => '');
  const progress = useMemo(() => parseLearningProgress(learningSnapshot), [learningSnapshot]);
  const sessions = useMemo(() => parseProjectSessions(sessionSnapshot), [sessionSnapshot]);
  const session = getProjectSession(sessions, projectId);
  useEffect(() => {
    if (projectId) updateProjectSession(projectId, (current) => ({ ...current, lastLessonSlug: slug }));
  }, [projectId, slug]);
  const completed = session ? session.completedLessonSlugs.includes(slug) : progress.completedLessonSlugs.includes(slug);

  function toggleCompletion() {
    setLessonCompleted(progress, slug, !completed);
    if (projectId) {
      updateProjectSession(projectId, (current) => ({
        ...current,
        completedLessonSlugs: completed ? current.completedLessonSlugs.filter((item) => item !== slug) : [...new Set([...current.completedLessonSlugs, slug])],
        lastLessonSlug: slug,
      }));
    }
  }

  return (
    <section className="rounded-xl border bg-card p-5" aria-label="Tiến độ bài học">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-semibold">{completed ? 'Bạn đã đánh dấu hoàn thành bài này' : 'Bạn đã hiểu và thử xong bài này?'}</p>
          <p className="mt-1 text-sm text-muted-foreground">{projectId ? 'Tiến độ được lưu cho project đang học và đồng bộ với danh sách bài học chung trên trình duyệt.' : 'Đánh dấu để Moka cập nhật lộ trình học chung trên trình duyệt.'}</p>
        </div>
        <button type="button" aria-pressed={completed}
          onClick={toggleCompletion}
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
          {completed ? <CheckCircle2 size={17} className="text-primary" /> : <Circle size={17} />}
          {completed ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
        </button>
      </div>
    </section>
  );
}
