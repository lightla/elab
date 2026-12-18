'use client';

import Link from 'next/link';
import { useMemo, useState, useSyncExternalStore, type FormEvent } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Flag, Plus, RotateCcw } from 'lucide-react';
import { learningGoals } from '@/lib/learning-map';
import { lessons } from '@/lib/lessons';
import { getProjectPath } from '@/lib/project-paths';
import { buildMilestoneExecutionDetails } from '@/lib/project-execution-guide';
import { getProjectSessionsSnapshot, parseProjectSessions, subscribeProjectSessions, getProjectSession, upsertProjectSession, updateProjectSession } from '@/lib/project-session-store';

export function GuidedProjectWorkspace({ goalId, focusMilestoneId, initialProjectName, projectId }: { goalId: string; focusMilestoneId?: string; initialProjectName?: string; projectId?: string }) {
  const goal = learningGoals.find((item) => item.id === goalId) ?? learningGoals[0];
  const path = getProjectPath(goal.id);
  const snapshot = useSyncExternalStore(subscribeProjectSessions, getProjectSessionsSnapshot, () => '');
  const sessionsState = useMemo(() => parseProjectSessions(snapshot), [snapshot]);
  const activeProject = getProjectSession(sessionsState, projectId, goal.id);
  const [projectName, setProjectName] = useState(initialProjectName?.slice(0, 80) || 'Project mới');
  const [verificationEvidence, setVerificationEvidence] = useState<Record<string, string>>({});

  function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = projectName.trim();
    if (!name) return;
    const id = projectId ?? `local:${goal.id}:${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    upsertProjectSession(sessionsState, { projectId: id, goalId: goal.id, projectName: name, completedMilestoneIds: [], completedStepIds: [], completedLessonSlugs: [] });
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
        <span className="text-xs text-muted-foreground">Tiến độ được lưu riêng theo project trên trình duyệt này</span>
      </nav>
      <header className="rounded-2xl border bg-card p-6 md:p-8">
        <p className="text-sm font-semibold text-primary">BUILD WITH MOKA · PROJECT ĐANG LÀM</p>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div><h1 className="text-3xl font-semibold tracking-tight">{activeProject.projectName}</h1><p className="mt-2 text-sm text-muted-foreground">{goal.title}</p></div>
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{completedCount}/{path.milestones.length} chặng</span>
        </div>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{path.description}</p>
        {activeProject.lastLessonSlug && lessons.some((lesson) => lesson.slug === activeProject.lastLessonSlug) && <Link href={`/learn/${activeProject.lastLessonSlug}?fromGoal=${goal.id}&step=${encodeURIComponent(activeProject.lastMilestoneId ?? '')}&projectId=${encodeURIComponent(activeProject.projectId)}`} className="mt-3 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold text-primary"><BookOpen size={15} /> Tiếp tục bài học: {lessons.find((lesson) => lesson.slug === activeProject.lastLessonSlug)?.title}</Link>}
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Tiến độ project" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
        </div>
      </header>

      {sessionsState.sessions.length > 1 && <nav aria-label="Các project đã lưu" className="rounded-xl border bg-card p-4"><p className="text-sm font-semibold">Tiếp tục project khác</p><div className="mt-2 flex flex-wrap gap-2">{sessionsState.sessions.filter((session) => session.projectId !== activeProject.projectId).map((session) => <Link key={session.projectId} href={`/build?goal=${session.goalId}&projectId=${encodeURIComponent(session.projectId)}&name=${encodeURIComponent(session.projectName)}`} className="rounded-full border px-3 py-1.5 text-xs text-primary hover:bg-muted">{session.projectName}</Link>)}</div></nav>}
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
          const guide = buildMilestoneExecutionDetails(milestone, path);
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
                <section className="rounded-lg border p-4">
                  <h3 className="text-sm font-semibold">Hướng dẫn thực hiện</h3>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed">{guide.instructions.map((instruction, instructionIndex) => <li key={instructionIndex}>{instruction}</li>)}</ol>
                  <h4 className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">File cần mở / liên quan</h4>
                  <ul className="mt-2 space-y-1">{guide.filePaths.map((filePath) => <li key={filePath} className="break-all rounded bg-muted/60 px-2 py-1 font-mono text-xs">{filePath}</li>)}</ul>
                </section>
                <section className="rounded-lg border p-4">
                  <h3 className="text-sm font-semibold">Code diff tham khảo</h3>
                  <p className="mt-1 text-xs text-muted-foreground">Đây là ví dụ minh họa pattern cho milestone; điều chỉnh tên type/field theo Blueprint và source thực tế.</p>
                  <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs leading-relaxed text-slate-100" tabIndex={0}><code>{guide.codeDiff}</code></pre>
                </section>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Kiến thức cần dùng</p>
                  <div className="mt-2 flex flex-wrap gap-2">{milestone.lessonSlugs.map((slug) => {
                    const lesson = lessons.find((item) => item.slug === slug);
                    return lesson ? <Link key={slug} href={`/learn/${slug}?fromGoal=${goal.id}&step=${milestone.id}&projectId=${activeProject.projectId}`} className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm text-primary hover:bg-muted"><BookOpen size={13} /> {lesson.title}</Link> : null;
                  })}</div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Checklist thực hiện</p>
                  <div className="mt-2 space-y-2">
                    {milestone.steps.map((step, stepIndex) => {
                      const id = stepIds[stepIndex];
                      const checked = checkedSteps.has(id);
                      return <label key={id} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm leading-relaxed hover:bg-muted/60">
                        <input type="checkbox" checked={checked} onChange={(event) => updateProjectSession(activeProject.projectId, (session) => ({ ...session, completedStepIds: event.target.checked ? [...new Set([...session.completedStepIds, id])] : session.completedStepIds.filter((item) => item !== id), completedMilestoneIds: event.target.checked ? session.completedMilestoneIds : session.completedMilestoneIds.filter((item) => item !== milestone.id), lastMilestoneId: milestone.id }))} className="mt-1 size-4 accent-[var(--primary)]" />
                        <span className={checked ? 'text-muted-foreground line-through' : ''}>{step}</span>
                      </label>;
                    })}
                  </div>
                </div>
                <section className="rounded-lg bg-muted/60 p-4">
                  <h3 className="text-sm font-semibold">Verify command</h3>
                  <p className="mt-1 text-sm leading-relaxed">{guide.verify}</p>
                  <pre className="mt-2 overflow-x-auto rounded bg-background p-3 text-xs" tabIndex={0}><code>{guide.verifyCommand}</code></pre>
                  <p className="mt-2 text-xs text-muted-foreground">Chạy tại thư mục gốc của starter đã giải nén. Lệnh build chỉ kiểm tra compile; vẫn cần chạy app và thử luồng thực tế.</p>
                  <h4 className="mt-4 text-xs font-semibold uppercase tracking-wide">Kết quả mong đợi</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{guide.expectedResult.map((result, resultIndex) => <li key={resultIndex}>{result}</li>)}</ul>
                  <div className="mt-4 border-t pt-4">
                    <h4 className="text-sm font-semibold">Ghi nhận kết quả kiểm tra</h4>
                    <p className="mt-1 text-xs text-muted-foreground">Moka không chạy lệnh trên máy của bạn. Chọn trạng thái theo kết quả bạn tự chạy và ghi lại output/evidence; đây là xác nhận của người học, không phải automated PASS.</p>
                    <label htmlFor={`verification-${milestone.id}`} className="mt-3 block text-xs font-medium">Evidence / output (tối đa 1.000 ký tự)</label>
                    <textarea id={`verification-${milestone.id}`} maxLength={1000} rows={3} value={verificationEvidence[milestone.id] ?? activeProject.verifications?.find((record) => record.milestoneId === milestone.id)?.evidence ?? ''} onChange={(event) => setVerificationEvidence((current) => ({ ...current, [milestone.id]: event.target.value }))} className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm" placeholder="Dán output lệnh hoặc mô tả kết quả quan sát được…" />
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button type="button" disabled={!(verificationEvidence[milestone.id] ?? activeProject.verifications?.find((record) => record.milestoneId === milestone.id)?.evidence ?? '').trim()} onClick={() => updateProjectSession(activeProject.projectId, (session) => ({ ...session, verifications: [...(session.verifications ?? []).filter((record) => record.milestoneId !== milestone.id), { milestoneId: milestone.id, source: 'learner-reported', status: 'learner-passed', command: guide.verifyCommand, evidence: (verificationEvidence[milestone.id] ?? activeProject.verifications?.find((record) => record.milestoneId === milestone.id)?.evidence ?? '').trim(), recordedAt: new Date().toISOString() }] }))} className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-40">Tôi đã chạy và đạt</button>
                      <button type="button" disabled={!(verificationEvidence[milestone.id] ?? activeProject.verifications?.find((record) => record.milestoneId === milestone.id)?.evidence ?? '').trim()} onClick={() => updateProjectSession(activeProject.projectId, (session) => ({ ...session, verifications: [...(session.verifications ?? []).filter((record) => record.milestoneId !== milestone.id), { milestoneId: milestone.id, source: 'learner-reported', status: 'learner-failed', command: guide.verifyCommand, evidence: (verificationEvidence[milestone.id] ?? activeProject.verifications?.find((record) => record.milestoneId === milestone.id)?.evidence ?? '').trim(), recordedAt: new Date().toISOString() }] }))} className="rounded-lg border px-3 py-2 text-xs font-semibold">Tôi đã chạy nhưng lỗi</button>
                    </div>
                    {activeProject.verifications?.find((record) => record.milestoneId === milestone.id) && <><p role="status" className="mt-2 text-xs text-muted-foreground">Learner-reported · {activeProject.verifications.find((record) => record.milestoneId === milestone.id)?.status === 'learner-passed' ? 'Người học xác nhận đạt' : 'Người học xác nhận lỗi'} · {new Date(activeProject.verifications.find((record) => record.milestoneId === milestone.id)!.recordedAt).toLocaleString('vi-VN')}</p>{activeProject.verifications.find((record) => record.milestoneId === milestone.id)?.status === 'learner-failed' && <p className="mt-2 text-xs text-muted-foreground">Gợi ý xử lý: đối chiếu output với kết quả mong đợi, kiểm tra các lỗi thường gặp bên dưới, sửa lỗi đầu tiên rồi chạy lại đúng lệnh trên. Ghi nhận mới sẽ thay thế kết quả cũ.</p>}</>}
                  </div>
                </section>
                <section className="rounded-lg border border-primary/30 bg-primary/5 p-4">
                  <h3 className="text-sm font-semibold">Bước tiếp theo</h3>
                  <p className="mt-1 text-sm leading-relaxed">{guide.nextStep}</p>
                </section>
                <details className="rounded-lg border p-4 text-sm">
                  <summary className="cursor-pointer font-medium">Lỗi thường gặp ở chặng này</summary>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">{milestone.pitfalls.map((pitfall) => <li key={pitfall}>{pitfall}</li>)}</ul>
                </details>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <span className="text-xs text-muted-foreground">{stepIds.filter((id) => checkedSteps.has(id)).length}/{stepIds.length} việc đã làm</span>
                  {done ? <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><CheckCircle2 size={16} /> Đã hoàn thành</span> : <button type="button" disabled={!allStepsDone} onClick={() => updateProjectSession(activeProject.projectId, (session) => ({ ...session, completedMilestoneIds: [...new Set([...session.completedMilestoneIds, milestone.id])], lastMilestoneId: milestone.id }))}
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
        <p className="mt-2 text-xs text-muted-foreground">Tạo project mới sẽ tạo một phiên riêng; các project và tiến độ cũ vẫn được giữ lại.</p>
      </details>
    </div>
  );
}
