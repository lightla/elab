'use client';

import Link from 'next/link';
import { useMemo, useState, useSyncExternalStore, type FormEvent } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Flag, Plus, RotateCcw } from 'lucide-react';
import { learningGoals } from '@/lib/learning-map';
import { lessons } from '@/lib/lessons';
import { getProjectPath } from '@/lib/project-paths';
import { completeProjectMilestone, getProjectProgressSnapshot, parseProjectProgress, subscribeProjectProgress, toggleProjectStep, writeProjectProgress } from '@/lib/project-progress';

export function GuidedProjectWorkspace({ goalId, focusMilestoneId }: { goalId: string; focusMilestoneId?: string }) {
  const goal = learningGoals.find((item) => item.id === goalId) ?? learningGoals[0];
  const path = getProjectPath(goal.id);
  const snapshot = useSyncExternalStore(subscribeProjectProgress, getProjectProgressSnapshot, () => '');
  const storedProject = useMemo(() => parseProjectProgress(snapshot), [snapshot]);
  const activeProject = storedProject?.goalId === goal.id ? storedProject : undefined;
  const [projectName, setProjectName] = useState('Project mới');

  function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = projectName.trim();
    if (!name) return;
    writeProjectProgress({ goalId: goal.id, projectName: name, completedMilestoneIds: [], completedStepIds: [] });
  }

  const completedMilestones = new Set(activeProject?.completedMilestoneIds ?? []);
  const completedCount = path.milestones.filter((milestone) => completedMilestones.has(milestone.id)).length;
  const percent = Math.round((completedCount / path.milestones.length) * 100);
  const currentIndex = path.milestones.findIndex((milestone) => !completedMilestones.has(milestone.id));

  if (!activeProject) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Link href="/" className="text-sm text-primary underline underline-offset-4">← Về Dashboard</Link>
        <section className="rounded-2xl border bg-card p-6 md:p-9">
          <p className="text-sm font-semibold text-primary">BUILD WITH MOKA · TẠO PROJECT MỚI</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">Bắt đầu từ một project thật.</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">{path.description} Moka chia công việc thành từng chặng nhỏ; bạn tự xây trong editor, Moka chỉ ra kiến thức cần học và cách kiểm tra đầu ra.</p>
          <div className="mt-6 rounded-xl bg-muted/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mục tiêu đã chọn</p>
            <h2 className="mt-1 text-lg font-semibold">{goal.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{goal.outcome}</p>
          </div>
          {storedProject && <p className="mt-4 rounded-lg border border-border p-3 text-sm text-muted-foreground">Bạn đang có project “{storedProject.projectName}” theo mục tiêu “{learningGoals.find((item) => item.id === storedProject.goalId)?.title ?? storedProject.goalId}”. Tạo project mới sẽ thay thế tiến độ local hiện tại.</p>}
          <form onSubmit={createProject} className="mt-6 space-y-3">
            <label htmlFor="project-name" className="block text-sm font-semibold">Đặt tên project</label>
            <input id="project-name" name="projectName" required maxLength={80} value={projectName} onChange={(event) => setProjectName(event.target.value)}
              className="w-full rounded-lg border bg-background px-4 py-3 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Ví dụ: Thư viện sách cá nhân" />
            <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Tạo lộ trình <ArrowRight size={16} /></button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <nav className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="text-sm text-primary underline underline-offset-4">← Dashboard</Link>
        <span className="text-xs text-muted-foreground">Tiến độ được lưu trên trình duyệt này</span>
      </nav>
      <header className="rounded-2xl border bg-card p-6 md:p-8">
        <p className="text-sm font-semibold text-primary">BUILD WITH MOKA · PROJECT ĐANG LÀM</p>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div><h1 className="text-3xl font-semibold tracking-tight">{activeProject.projectName}</h1><p className="mt-2 text-sm text-muted-foreground">{goal.title}</p></div>
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{completedCount}/{path.milestones.length} chặng</span>
        </div>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{path.description}</p>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Tiến độ project" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
        </div>
      </header>

      <section className="space-y-4">
        <div>
          <p className="text-sm font-semibold text-primary">LỘ TRÌNH THỰC HÀNH</p>
          <h2 className="mt-1 text-2xl font-semibold">Đi từng chặng, kiểm tra rồi mới sang bước tiếp.</h2>
          <p className="mt-2 text-sm text-muted-foreground">Mở chặng hiện tại trước. Các chặng sau có thể xem trước nhưng nên hoàn thành theo thứ tự.</p>
        </div>
        {path.milestones.map((milestone, index) => {
          const done = completedMilestones.has(milestone.id);
          const current = index === currentIndex;
          const stepIds = milestone.steps.map((_, stepIndex) => `${milestone.id}:${stepIndex}`);
          const checkedSteps = new Set(activeProject.completedStepIds);
          const allStepsDone = stepIds.every((id) => checkedSteps.has(id));
          return (
            <details key={milestone.id} id={`milestone-${milestone.id}`} open={current || milestone.id === focusMilestoneId} className="rounded-xl border bg-card p-5">
              <summary className="flex cursor-pointer list-none items-center gap-3">
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${done ? 'bg-primary text-primary-foreground' : current ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>{done ? <CheckCircle2 size={17} /> : index + 1}</span>
                <span className="min-w-0 flex-1"><span className="block font-semibold">{milestone.title}</span><span className="mt-1 block text-xs text-muted-foreground">{done ? 'Đã hoàn thành' : current ? 'Chặng hiện tại' : `Chặng ${index + 1}`}</span></span>
                {done && <CheckCircle2 size={18} className="text-primary" />}
              </summary>
              <div className="mt-5 space-y-5 border-t pt-5">
                <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Đầu ra cần đạt</p><p className="mt-1 leading-relaxed">{milestone.outcome}</p></div>
                <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Vì sao làm bước này?</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{milestone.why}</p></div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Kiến thức cần dùng</p>
                  <div className="mt-2 flex flex-wrap gap-2">{milestone.lessonSlugs.map((slug) => {
                    const lesson = lessons.find((item) => item.slug === slug);
                    return lesson ? <Link key={slug} href={`/learn/${slug}?fromGoal=${goal.id}&step=${milestone.id}`} className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm text-primary hover:bg-muted"><BookOpen size={13} /> {lesson.title}</Link> : null;
                  })}</div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Checklist thực hiện</p>
                  <div className="mt-2 space-y-2">
                    {milestone.steps.map((step, stepIndex) => {
                      const id = stepIds[stepIndex];
                      const checked = checkedSteps.has(id);
                      return <label key={id} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm leading-relaxed hover:bg-muted/60">
                        <input type="checkbox" checked={checked} onChange={(event) => toggleProjectStep(activeProject, id, event.target.checked, milestone.id)} className="mt-1 size-4 accent-[var(--primary)]" />
                        <span className={checked ? 'text-muted-foreground line-through' : ''}>{step}</span>
                      </label>;
                    })}
                  </div>
                </div>
                <div className="rounded-lg bg-muted/60 p-4"><p className="text-sm font-semibold">Cách tự kiểm tra</p><p className="mt-1 text-sm leading-relaxed">{milestone.verify}</p></div>
                <details className="rounded-lg border p-4 text-sm">
                  <summary className="cursor-pointer font-medium">Lỗi thường gặp ở chặng này</summary>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">{milestone.pitfalls.map((pitfall) => <li key={pitfall}>{pitfall}</li>)}</ul>
                </details>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <span className="text-xs text-muted-foreground">{stepIds.filter((id) => checkedSteps.has(id)).length}/{stepIds.length} việc đã làm</span>
                  {done ? <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><CheckCircle2 size={16} /> Đã hoàn thành</span> : <button type="button" disabled={!allStepsDone} onClick={() => completeProjectMilestone(activeProject, milestone.id)}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40">Hoàn thành chặng <Flag size={15} /></button>}
                </div>
              </div>
            </details>
          );
        })}
      </section>

      {currentIndex < 0 && <section className="rounded-xl border border-primary bg-primary/5 p-6"><CheckCircle2 className="text-primary" size={24} /><h2 className="mt-2 text-xl font-semibold">Bạn đã hoàn thành lộ trình!</h2><p className="mt-2 text-sm text-muted-foreground">Hãy chạy lại toàn bộ ứng dụng, kiểm tra các luồng quan trọng và ghi lại điều bạn muốn cải thiện tiếp theo.</p><Link href="/" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary underline">Về Dashboard <ArrowRight size={15} /></Link></section>}

      <details className="rounded-xl border bg-card p-5">
        <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><Plus size={16} /> Tạo project khác</summary>
        <form onSubmit={createProject} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input aria-label="Tên project mới" maxLength={80} required value={projectName} onChange={(event) => setProjectName(event.target.value)} className="min-w-0 flex-1 rounded-lg border bg-background px-4 py-3 text-sm" placeholder="Tên project mới" />
          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold hover:bg-muted"><RotateCcw size={15} /> Đặt lại tiến độ</button>
        </form>
        <p className="mt-2 text-xs text-muted-foreground">Tạo project mới sẽ thay thế project đang lưu trên trình duyệt này.</p>
      </details>
    </div>
  );
}
