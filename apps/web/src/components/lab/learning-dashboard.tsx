'use client';

import Link from 'next/link';
import { useMemo, useSyncExternalStore } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Compass, Layers3, Sparkles } from 'lucide-react';
import { learningGoals } from '@/lib/learning-map';
import { lessons } from '@/lib/lessons';
import { getLearningProgressSnapshot, markLessonOpened, parseLearningProgress, subscribeLearningProgress, writeLearningProgress } from '@/lib/learning-progress';
import { Curriculum } from '@/components/lab/curriculum';

export function LearningDashboard() {
  const progressSnapshot = useSyncExternalStore(subscribeLearningProgress, getLearningProgressSnapshot, () => '');
  const progress = useMemo(() => parseLearningProgress(progressSnapshot), [progressSnapshot]);

  const goal = learningGoals.find((item) => item.id === progress.activeGoalId) ?? learningGoals[0];
  const completed = useMemo(() => new Set(progress.completedLessonSlugs), [progress.completedLessonSlugs]);
  const recommended = goal.recommendedLessons;
  const nextSlug = recommended.find((slug) => !completed.has(slug));
  const lastSlug = progress.lastLessonSlug && recommended.includes(progress.lastLessonSlug) && !completed.has(progress.lastLessonSlug)
    ? progress.lastLessonSlug
    : nextSlug;
  const nextLesson = lastSlug ? lessons.find((lesson) => lesson.slug === lastSlug) : undefined;
  const completedCount = recommended.filter((slug) => completed.has(slug)).length;
  const percent = Math.round((completedCount / recommended.length) * 100);

  function chooseGoal(goalId: string) {
    writeLearningProgress({ ...progress, activeGoalId: goalId });
  }

  function startLearning() {
    if (!nextLesson) return;
    markLessonOpened(progress, nextLesson.slug);
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border bg-card p-6 md:p-9">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary"><Sparkles size={17} /> MOKA · LEARNING WORKSPACE</p>
        <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Bắt đầu từ project bạn muốn làm.</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">Moka sẽ chỉ cho bạn kiến thức cần ở từng bước. Không cần đọc hết 52 bài trước khi bắt tay xây sản phẩm.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#choose-goal" className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Chọn mục tiêu <ArrowRight size={16} /></a>
          <a href="#continue-learning" className="inline-flex items-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold">Tiếp tục học <BookOpen size={16} /></a>
        </div>
      </section>

      <section id="choose-goal" className="scroll-mt-6 space-y-4">
        <div>
          <p className="text-sm font-semibold text-primary">BƯỚC 1 · CHỌN ĐÍCH ĐẾN</p>
          <h2 className="mt-2 text-2xl font-semibold">Bạn muốn xây gì?</h2>
          <p className="mt-2 text-sm text-muted-foreground">Chọn mục tiêu gần nhất. Bạn có thể đổi lộ trình bất cứ lúc nào.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {learningGoals.map((item) => {
            const selected = item.id === goal.id;
            return (
              <button key={item.id} type="button" onClick={() => chooseGoal(item.id)} aria-pressed={selected}
                className={`rounded-xl border p-5 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${selected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'bg-card'}`}>
                <span className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{item.title}</span>
                  {selected ? <CheckCircle2 size={18} className="shrink-0 text-primary" /> : <Compass size={18} className="shrink-0 text-muted-foreground" />}
                </span>
                <span className="mt-3 block text-sm leading-relaxed text-muted-foreground">{item.description}</span>
                <span className="mt-4 block text-xs font-medium text-primary">{item.estimatedMilestones} chặng thực hành · {item.recommendedLessons.length} bài cốt lõi</span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="continue-learning" className="scroll-mt-6 rounded-2xl border bg-card p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">BƯỚC 2 · LỘ TRÌNH CỦA BẠN</p>
            <h2 className="mt-2 text-xl font-semibold">{goal.title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{goal.outcome}</p>
          </div>
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{`${completedCount}/${recommended.length} bài hoàn thành`}</span>
        </div>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Tiến độ lộ trình" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bước tiếp theo</p>
            <p className="mt-1 font-semibold">{nextLesson?.title ?? 'Bạn đã hoàn thành lộ trình này'}</p>
            <p className="mt-1 text-sm text-muted-foreground">{nextLesson?.description ?? 'Có thể chọn mục tiêu khác hoặc mở phần tra cứu nâng cao.'}</p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link href={`/build?goal=${goal.id}`} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Bắt đầu project cùng Moka <ArrowRight size={16} /></Link>
            {nextLesson && <Link href={`/learn/${lastSlug}`} onClick={startLearning} className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold hover:bg-muted">Học bài tiếp theo: {nextLesson.title}</Link>}
          </div>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Tiến độ hiện được lưu trên trình duyệt này, không đồng bộ giữa thiết bị hoặc tài khoản.</p>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <Link href="/workflows" className="flex items-start gap-3 rounded-xl border bg-card p-5 transition-colors hover:bg-muted">
          <Layers3 className="mt-1 text-primary" size={20} />
          <span><span className="block font-semibold">Thử các workflow thực tế</span><span className="mt-1 block text-sm text-muted-foreground">Mô phỏng retry, lỗi, queue và phục hồi theo từng bước.</span></span>
        </Link>
        <Link href="/react-guide" className="flex items-start gap-3 rounded-xl border bg-card p-5 transition-colors hover:bg-muted">
          <BookOpen className="mt-1 text-primary" size={20} />
          <span><span className="block font-semibold">Tra cứu React & Hooks</span><span className="mt-1 block text-sm text-muted-foreground">Mở khi cần hiểu sâu một API hoặc cơ chế.</span></span>
        </Link>
      </section>

      <details id="knowledge-map" className="rounded-xl border bg-card p-5">
        <summary className="cursor-pointer font-semibold">Mở toàn bộ bản đồ kiến thức · 52 bài / 8 chặng</summary>
        <p className="mb-5 mt-3 text-sm text-muted-foreground">Đây là thư viện tra cứu đầy đủ, không phải checklist bắt buộc phải học hết.</p>
        <Curriculum />
      </details>
    </div>
  );
}
