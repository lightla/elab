'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { getLearningProgressSnapshot, parseLearningProgress, setLessonCompleted, subscribeLearningProgress } from '@/lib/learning-progress';

export function LessonCompletion({ slug }: { slug: string }) {
  const snapshot = useSyncExternalStore(subscribeLearningProgress, getLearningProgressSnapshot, () => '');
  const progress = useMemo(() => parseLearningProgress(snapshot), [snapshot]);
  const completed = progress.completedLessonSlugs.includes(slug);

  return (
    <section className="rounded-xl border bg-card p-5" aria-label="Tiến độ bài học">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-semibold">{completed ? 'Bạn đã đánh dấu hoàn thành bài này' : 'Bạn đã hiểu và thử xong bài này?'}</p>
          <p className="mt-1 text-sm text-muted-foreground">Đánh dấu để Moka cập nhật lộ trình và đưa bạn tới bước tiếp theo.</p>
        </div>
        <button type="button" aria-pressed={completed}
          onClick={() => setLessonCompleted(progress, slug, !completed)}
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
          {completed ? <CheckCircle2 size={17} className="text-primary" /> : <Circle size={17} />}
          {completed ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
        </button>
      </div>
    </section>
  );
}
