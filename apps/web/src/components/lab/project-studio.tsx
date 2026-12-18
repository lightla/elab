'use client';

import Link from 'next/link';
import { useState, useSyncExternalStore, type ChangeEvent, type FormEvent } from 'react';
import { ArrowDownToLine, ArrowRight, CheckCircle2, ClipboardList, Sparkles } from 'lucide-react';
import { learningGoals } from '@/lib/learning-map';
import { buildProjectBlueprint, projectIdeaSchema, type ProjectBlueprint, type ProjectIdea } from '@/lib/project-blueprint';
import { buildStarterFiles, createProjectZip } from '@/lib/project-generator';
import { activateSavedProject, getProjectWorkspaceSnapshot, importProjectBlueprint, parseProjectWorkspace, removeSavedProject, saveProjectBlueprint, subscribeProjectWorkspace } from '@/lib/project-workspace-store';
import { getProjectPath } from '@/lib/project-paths';
import { getProjectSessionsSnapshot, parseProjectSessions, getProjectSession, upsertProjectSession, deleteProjectSession, subscribeProjectSessions } from '@/lib/project-session-store';
import { buildProjectExecutionGuide } from '@/lib/project-execution-guide';
import { ProjectBlueprintEditor } from './project-blueprint-editor';
import { ProjectCloudSyncPanel } from './project-cloud-sync-panel';

const initialIdea: ProjectIdea = {
  name: '',
  description: '',
  goalId: 'fullstack-crud',
  targetUsers: '',
  problem: '',
  coreFeatures: [''],
  constraints: [],
  level: 'beginner',
};

export function ProjectStudio() {
  const [idea, setIdea] = useState<ProjectIdea>(initialIdea);
  const [blueprint, setBlueprint] = useState<ProjectBlueprint>();
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [constraintText, setConstraintText] = useState('');
  const workspaceSnapshot = useSyncExternalStore(subscribeProjectWorkspace, getProjectWorkspaceSnapshot, () => '');
  const workspace = parseProjectWorkspace(workspaceSnapshot);
  const sessionsSnapshot = useSyncExternalStore(subscribeProjectSessions, getProjectSessionsSnapshot, () => '');
  const sessionsState = parseProjectSessions(sessionsSnapshot);
  const generatedFiles = blueprint ? buildStarterFiles(blueprint) : [];
  const generatedBytes = generatedFiles.reduce((total, file) => total + new TextEncoder().encode(file.content).byteLength, 0);
  const executionGuide = blueprint ? buildProjectExecutionGuide(getProjectPath(blueprint.project.goalId), generatedFiles) : [];
  const selectedGoal = learningGoals.find((goal) => goal.id === idea.goalId) ?? learningGoals[0];

  function updateFeature(index: number, value: string) {
    setIdea((current) => ({ ...current, coreFeatures: current.coreFeatures.map((feature, i) => i === index ? value : feature) }));
  }

  function createBlueprint(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = projectIdeaSchema.safeParse(idea);
    if (!parsed.success) {
      setErrors(parsed.error.issues.map((issue) => issue.message));
      setBlueprint(undefined);
      return;
    }
    setErrors([]);
    const nextBlueprint = buildProjectBlueprint(parsed.data);
    setBlueprint(nextBlueprint);
    const saved = saveProjectBlueprint(nextBlueprint);
    if (saved && !getProjectSession(parseProjectSessions(getProjectSessionsSnapshot()), saved.id)) {
      upsertProjectSession(parseProjectSessions(getProjectSessionsSnapshot()), { projectId: saved.id, goalId: saved.blueprint.project.goalId, projectName: saved.blueprint.project.name, completedMilestoneIds: [], completedStepIds: [], completedLessonSlugs: [] });
    }
    setNotice(saved ? 'Đã lưu Blueprint và tạo phiên học riêng cho project trên trình duyệt này.' : 'Không thể lưu tự động; hãy tải Blueprint JSON để giữ bản sao.');
  }

  function downloadBlueprint() {
    if (!blueprint) return;
    const blob = new Blob([JSON.stringify(blueprint, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${blueprint.project.slug}-blueprint.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function downloadStarterProject() {
    if (!blueprint) return;
    try {
    const archive = createProjectZip(generatedFiles);
    const blob = new Blob([archive as BlobPart], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${blueprint.project.slug}-starter.zip`;
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice(`Đã tạo ZIP gồm ${generatedFiles.length} file (${Math.ceil(generatedBytes / 1024)} KB). Hãy giải nén vào thư mục project mới.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Không thể tạo starter ZIP.');
    }
  }

  async function handleImportBlueprint(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      setNotice('File Blueprint vượt quá giới hạn 1 MB.');
      event.target.value = '';
      return;
    }
    const result = importProjectBlueprint(await file.text());
    if (result.success) {
      try {
        buildStarterFiles(result.project.blueprint);
        if (!getProjectSession(parseProjectSessions(getProjectSessionsSnapshot()), result.project.id)) upsertProjectSession(parseProjectSessions(getProjectSessionsSnapshot()), { projectId: result.project.id, goalId: result.project.blueprint.project.goalId, projectName: result.project.blueprint.project.name, completedMilestoneIds: [], completedStepIds: [], completedLessonSlugs: [] });
        setBlueprint(result.project.blueprint);
        setNotice(`Đã nhập Blueprint “${result.project.blueprint.project.name}”.`);
      } catch (error) {
        removeSavedProject(workspace, result.project.id);
        setNotice(error instanceof Error ? error.message : 'Blueprint không tương thích với generator.');
      }
    } else {
      setNotice(result.error);
    }
    event.target.value = '';
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <nav className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="text-sm text-primary underline underline-offset-4">← Dashboard</Link>
        <span className="text-xs text-muted-foreground">PROJECT STUDIO · BLUEPRINT V2</span>
      </nav>

      <header className="rounded-2xl border bg-card p-6 md:p-8">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary"><Sparkles size={16} /> TỪ Ý TƯỞNG ĐẾN BẢN THIẾT KẾ</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Mô tả project bạn muốn xây.</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">Moka sẽ chuyển ý tưởng thành blueprint có phạm vi, dữ liệu, màn hình, API và tiêu chí kiểm tra. Bản đầu tiên dùng quy tắc rõ ràng, bạn có thể xem và chỉnh trước khi tạo source project.</p>
      </header>

      <section className="rounded-2xl border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Project đã lưu</h2><p className="mt-1 text-xs text-muted-foreground">Lưu trên trình duyệt này; có thể tải JSON để sao lưu hoặc chuyển thiết bị.</p></div><label className="cursor-pointer rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-muted">Nhập Blueprint JSON<input type="file" accept="application/json,.json" onChange={handleImportBlueprint} className="sr-only" /></label></div>
        {notice && <p role="status" className="mt-3 rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">{notice}</p>}
        {workspace.projects.length ? <ul className="mt-4 grid gap-2 sm:grid-cols-2">{workspace.projects.map((saved) => <li key={saved.id} className="flex items-center gap-2 rounded-lg border p-3"><button type="button" onClick={() => { activateSavedProject(workspace, saved.id); setBlueprint(saved.blueprint); setNotice(`Đã mở “${saved.blueprint.project.name}”.`); }} className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-semibold">{saved.blueprint.project.name}</span><span className="mt-1 block text-xs text-muted-foreground">Cập nhật {new Date(saved.updatedAt).toLocaleDateString('vi-VN')}</span></button><Link href={`/build?goal=${saved.blueprint.project.goalId}&projectId=${encodeURIComponent(saved.id)}&name=${encodeURIComponent(saved.blueprint.project.name)}`} className="shrink-0 rounded-md border px-2 py-1 text-xs font-semibold text-primary">Tiếp tục · {getProjectSession(sessionsState, saved.id)?.completedMilestoneIds.length ?? 0} chặng</Link><button type="button" aria-label={`Xóa ${saved.blueprint.project.name}`} onClick={() => { removeSavedProject(workspace, saved.id); deleteProjectSession(saved.id); }} className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted">×</button></li>)}</ul> : <p className="mt-3 text-sm text-muted-foreground">Chưa có project nào. Tạo Blueprint đầu tiên ở bên dưới.</p>}
      </section>

      <ProjectCloudSyncPanel />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <form noValidate onSubmit={createBlueprint} className="space-y-5 rounded-2xl border bg-card p-5 md:p-7">
          <section className="space-y-4">
            <div><p className="text-xs font-semibold uppercase tracking-wide text-primary">01 · Ý tưởng</p><h2 className="mt-1 text-xl font-semibold">Bạn đang muốn giải quyết việc gì?</h2></div>
            <div className="space-y-2">
              <label htmlFor="studio-name" className="text-sm font-medium">Tên project</label>
              <input id="studio-name" required maxLength={60} value={idea.name} onChange={(event) => setIdea({ ...idea, name: event.target.value })} placeholder="Ví dụ: Thư viện sách cá nhân" className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </div>
            <div className="space-y-2">
              <label htmlFor="studio-description" className="text-sm font-medium">Mô tả ngắn</label>
              <textarea id="studio-description" required maxLength={500} rows={3} value={idea.description} onChange={(event) => setIdea({ ...idea, description: event.target.value })} placeholder="Ứng dụng giúp tôi lưu sách, theo dõi trạng thái đọc và tìm lại sách nhanh." className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><label htmlFor="studio-users" className="text-sm font-medium">Ai sẽ dùng?</label><input id="studio-users" required maxLength={180} value={idea.targetUsers} onChange={(event) => setIdea({ ...idea, targetUsers: event.target.value })} placeholder="Ví dụ: Cá nhân yêu sách" className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm" /></div>
              <div className="space-y-2"><label htmlFor="studio-level" className="text-sm font-medium">Mức độ hiện tại</label><select id="studio-level" value={idea.level} onChange={(event) => setIdea({ ...idea, level: event.target.value as ProjectIdea['level'] })} className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"><option value="beginner">Mới bắt đầu</option><option value="intermediate">Đã biết cơ bản</option><option value="advanced">Đã có kinh nghiệm</option></select></div>
            </div>
            <div className="space-y-2"><label htmlFor="studio-problem" className="text-sm font-medium">Vấn đề chính cần giải quyết</label><textarea id="studio-problem" required maxLength={240} rows={2} value={idea.problem} onChange={(event) => setIdea({ ...idea, problem: event.target.value })} placeholder="Tôi thường quên mình có sách nào và đang đọc đến đâu." className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm" /></div>
          </section>

          <section className="space-y-4 border-t pt-5">
            <div><p className="text-xs font-semibold uppercase tracking-wide text-primary">02 · Chức năng</p><h2 className="mt-1 text-xl font-semibold">Project cần làm được những gì?</h2><p className="mt-1 text-sm text-muted-foreground">Liệt kê 1–8 chức năng cốt lõi, mỗi dòng một chức năng.</p></div>
            {idea.coreFeatures.map((feature, index) => <div key={index} className="space-y-1"><label htmlFor={`studio-feature-${index}`} className="text-sm font-medium">Chức năng {index + 1}</label><input id={`studio-feature-${index}`} required maxLength={120} value={feature} onChange={(event) => updateFeature(index, event.target.value)} placeholder={index === 0 ? 'Ví dụ: Thêm sách vào thư viện' : 'Một chức năng khác'} className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm" /></div>)}
            {idea.coreFeatures.length < 8 && <button type="button" onClick={() => setIdea({ ...idea, coreFeatures: [...idea.coreFeatures, ''] })} className="text-sm font-semibold text-primary underline underline-offset-4">+ Thêm chức năng</button>}
            <div className="space-y-2"><label htmlFor="studio-constraints" className="text-sm font-medium">Ràng buộc (không bắt buộc)</label><div className="flex gap-2"><input id="studio-constraints" maxLength={160} value={constraintText} onChange={(event) => setConstraintText(event.target.value)} placeholder="Ví dụ: Ưu tiên miễn phí, chạy local" className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-2.5 text-sm" /><button type="button" disabled={!constraintText.trim() || idea.constraints.length >= 6} onClick={() => { setIdea({ ...idea, constraints: [...idea.constraints, constraintText.trim()] }); setConstraintText(''); }} className="rounded-lg border px-3 text-sm font-medium disabled:opacity-40">Thêm</button></div>{idea.constraints.length > 0 && <ul className="flex flex-wrap gap-2">{idea.constraints.map((item) => <li key={item} className="rounded-full bg-muted px-3 py-1 text-xs">{item}<button type="button" aria-label={`Xóa ràng buộc ${item}`} onClick={() => setIdea({ ...idea, constraints: idea.constraints.filter((value) => value !== item) })} className="ml-2 font-bold">×</button></li>)}</ul>}</div>
          </section>

          <section className="space-y-4 border-t pt-5">
            <div><p className="text-xs font-semibold uppercase tracking-wide text-primary">03 · Hướng học</p><h2 className="mt-1 text-xl font-semibold">Chọn mục tiêu xây dựng</h2></div>
            <div className="space-y-2"><label htmlFor="studio-goal" className="text-sm font-medium">Moka sẽ ưu tiên lộ trình nào?</label><select id="studio-goal" value={idea.goalId} onChange={(event) => setIdea({ ...idea, goalId: event.target.value as ProjectIdea['goalId'] })} className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm">{learningGoals.map((goal) => <option key={goal.id} value={goal.id}>{goal.title}</option>)}</select><p className="text-sm text-muted-foreground">{selectedGoal.outcome}</p></div>
          </section>

          {errors.length > 0 && <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm"><p className="font-semibold">Cần kiểm tra lại thông tin:</p><ul className="mt-2 list-disc space-y-1 pl-5">{errors.map((error, index) => <li key={index}>{error}</li>)}</ul></div>}
          <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Tạo blueprint <ArrowRight size={16} /></button>
          <p className="text-xs text-muted-foreground">Blueprint được tạo ngay trong trình duyệt và giữ local cho tới khi bạn chủ động đồng bộ lên tài khoản Moka.</p>
        </form>

        <aside className="h-fit space-y-4 rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-2"><ClipboardList size={18} className="text-primary" /><h2 className="font-semibold">Moka sẽ tạo gì?</h2></div>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {['Phạm vi và yêu cầu cốt lõi', 'Stack và quyết định kiến trúc', 'Entity và các màn hình', 'API và luồng dữ liệu', 'Cấu trúc thư mục', 'Tiêu chí nghiệm thu'].map((item) => <li key={item} className="flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-primary" />{item}</li>)}
          </ul>
          <div className="rounded-lg bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">Mẹo: bắt đầu với một nhóm người dùng và vài chức năng cốt lõi. Có thể mở rộng sau khi vertical slice đầu tiên chạy được.</div>
        </aside>
      </div>

      {blueprint && <section className="space-y-5 rounded-2xl border bg-card p-5 md:p-7" aria-live="polite">
        <ProjectBlueprintEditor key={blueprint.project.slug} blueprint={blueprint} onApply={(nextBlueprint) => {
          const saved = saveProjectBlueprint(nextBlueprint);
          if (!saved) { setNotice('Không thể lưu Blueprint đã chỉnh sửa. Hãy tải JSON để sao lưu và thử lại.'); return false; }
          setBlueprint(saved.blueprint);
          setNotice('Blueprint đã được validate và lưu. File preview, execution guide và ZIP đã cập nhật theo phiên bản mới.');
          return true;
        }} />
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-primary">BLUEPRINT SẴN SÀNG · V2</p><h2 className="mt-1 text-2xl font-semibold">{blueprint.project.name}</h2><p className="mt-1 text-sm text-muted-foreground">{blueprint.project.description}</p></div><button type="button" onClick={downloadBlueprint} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-muted"><ArrowDownToLine size={16} /> Tải Blueprint JSON</button></div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-muted/50 p-4"><h3 className="font-semibold">Yêu cầu</h3><p className="mt-2 text-sm text-muted-foreground">{blueprint.requirements.problem}</p><p className="mt-2 text-xs text-muted-foreground">Người dùng: {blueprint.requirements.targetUsers.join(', ')}</p><ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{blueprint.requirements.coreFeatures.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
          <div className="rounded-xl bg-muted/50 p-4"><h3 className="font-semibold">Stack đề xuất</h3><ul className="mt-3 space-y-2 text-sm">{blueprint.architecture.stack.map((item) => <li key={item} className="flex items-center gap-2"><CheckCircle2 size={15} className="text-primary" />{item}</li>)}</ul><h4 className="mt-4 text-sm font-semibold">Quyết định</h4>{blueprint.architecture.decisions.map((decision) => <details key={decision.choice} className="mt-2 text-xs"><summary className="cursor-pointer font-semibold">{decision.choice}</summary><p className="mt-1 text-muted-foreground">Vì sao: {decision.reason}</p><p className="mt-1 text-muted-foreground">Đánh đổi: {decision.tradeoff}</p><p className="mt-1 text-muted-foreground">Xem xét lại khi: {decision.revisitWhen}</p><p className="mt-1 text-muted-foreground">Mức độ: {decision.level === 'beginner' ? 'Cơ bản' : decision.level === 'intermediate' ? 'Trung cấp' : 'Nâng cao'}</p></details>)}</div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border p-4"><h3 className="font-semibold">Phạm vi MVP và user stories</h3><p className="mt-2 text-sm text-muted-foreground">{blueprint.requirements.scope.verticalSlice}</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><div><h4 className="text-xs font-semibold uppercase text-primary">Làm trước</h4><ul className="mt-1 list-disc pl-5 text-sm">{blueprint.requirements.scope.mustHave.map((item) => <li key={item}>{item}</li>)}</ul></div><div><h4 className="text-xs font-semibold uppercase text-muted-foreground">Để sau</h4><ul className="mt-1 list-disc pl-5 text-sm">{blueprint.requirements.scope.later.length ? blueprint.requirements.scope.later.map((item) => <li key={item}>{item}</li>) : <li>Chưa có</li>}</ul></div></div>{blueprint.requirements.userStories.map((story, index) => <p key={index} className="mt-3 text-xs text-muted-foreground">Là {story.role}, tôi muốn {story.action} để {story.benefit}. <strong className="text-foreground">Đạt khi:</strong> {story.acceptance}</p>)}</div>
          <div className="rounded-xl border p-4"><h3 className="font-semibold">Dữ liệu và màn hình</h3>{blueprint.architecture.entities.map((entity) => <div key={entity.name} className="mt-2 text-sm"><strong>{entity.name}</strong><p className="text-xs text-muted-foreground">{entity.description} {entity.reason}</p><ul className="mt-1 grid gap-1 sm:grid-cols-2">{entity.fields.map((field) => <li key={field.name} className="rounded bg-muted/50 px-2 py-1 text-xs"><strong>{field.name}</strong>: {field.type}{field.required ? ' · bắt buộc' : ' · tùy chọn'} — {field.description}</li>)}</ul></div>)}{blueprint.architecture.screens.map((screen) => <p key={screen.name} className="mt-2 text-sm text-muted-foreground"><strong className="text-foreground">{screen.name}:</strong> {screen.purpose}</p>)}{blueprint.architecture.routes.map((route) => <p key={route.path} className="mt-1 font-mono text-xs">{route.path} <span className="font-sans text-muted-foreground">→ {route.screen}</span></p>)}</div>
          <div className="rounded-xl border p-4"><h3 className="font-semibold">API và cấu trúc</h3>{blueprint.architecture.apiEndpoints.length ? blueprint.architecture.apiEndpoints.map((api) => <p key={api.method + api.path} className="mt-2 font-mono text-xs">{api.method} {api.path} <span className="font-sans text-muted-foreground">— {api.purpose}</span><span className="mt-1 block font-sans text-muted-foreground">Request: {api.request.join(', ')} · Response: {api.response.join(', ')} · HTTP {api.statusCodes.join(', ')}</span></p>) : <p className="mt-2 text-sm text-muted-foreground">MVP này chưa cần backend API.</p>}<h4 className="mt-3 text-xs font-semibold uppercase tracking-wide">Data flow</h4><ol className="mt-1 list-decimal space-y-1 pl-5 text-xs text-muted-foreground">{blueprint.architecture.dataFlow.map((step, index) => <li key={index}>{step}</li>)}</ol><h4 className="mt-3 text-xs font-semibold uppercase tracking-wide">Folder map</h4><ul className="mt-1 space-y-1 text-xs text-muted-foreground">{blueprint.architecture.folderMap.map((folder) => <li key={folder}>{folder}</li>)}</ul></div>
        </div>
        <section className="rounded-xl border p-4"><h3 className="font-semibold">Milestone roadmap</h3><p className="mt-1 text-xs text-muted-foreground">Mỗi milestone tạo một kết quả nhỏ; prerequisite giúp biết nên làm gì trước.</p><ol className="mt-3 grid gap-2 sm:grid-cols-2">{blueprint.milestones.map((milestone, index) => <li key={milestone.id} className="rounded-lg bg-muted/50 p-3"><p className="text-xs font-semibold text-primary">MILESTONE {index + 1}</p><h4 className="mt-1 text-sm font-semibold">{milestone.title}</h4><p className="mt-1 text-xs">{milestone.outcome}</p><p className="mt-1 text-xs text-muted-foreground">Vì sao: {milestone.why}</p>{milestone.dependsOn.length > 0 && <p className="mt-1 text-xs text-muted-foreground">Cần hoàn thành: {milestone.dependsOn.join(', ')}</p>}</li>)}</ol></section>
        <div className="rounded-xl border p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-semibold">Starter project preview</h3><p className="mt-1 text-xs text-muted-foreground">Moka tạo {generatedFiles.length} file ({Math.ceil(generatedBytes / 1024)} KB) từ template allowlist dựa trên domain model và API contract. ZIP chỉ chứa các đường dẫn đã preview; Moka không ghi hay ghi đè file trên máy.</p></div><button type="button" onClick={downloadStarterProject} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"><ArrowDownToLine size={15} /> Tải starter ZIP</button></div><ul className="mt-3 grid gap-1 sm:grid-cols-2">{generatedFiles.map((file) => <li key={file.path} className="rounded-md bg-muted/50 px-3 py-2"><span className="block break-all font-mono text-xs">{file.path}</span><span className="mt-1 block text-xs text-muted-foreground">{new TextEncoder().encode(file.content).byteLength.toLocaleString('vi-VN')} bytes</span></li>)}</ul></div>
        <section className="space-y-3 rounded-xl border p-4"><div><h3 className="font-semibold">Lộ trình thực hiện theo file</h3><p className="mt-1 text-xs text-muted-foreground">Mỗi chặng chỉ rõ file nên mở, kiến thức liên quan và lệnh kiểm tra. Moka không tự chạy lệnh trên máy bạn.</p></div>{executionGuide.map((step, index) => <details key={step.id} className="rounded-lg bg-muted/40 p-3"><summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">{index + 1}</span>{step.title}</summary><p className="mt-3 text-sm">{step.outcome}</p><p className="mt-1 text-xs text-muted-foreground">{step.why}</p><p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Hướng dẫn</p><ol className="mt-1 list-decimal space-y-1 pl-5 text-xs">{step.instructions.map((instruction, instructionIndex) => <li key={instructionIndex}>{instruction}</li>)}</ol><p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">File nên mở</p><ul className="mt-1 space-y-1">{step.filePaths.map((path) => <li key={path} className="font-mono text-xs">{path}</li>)}</ul><p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bài học liên quan</p><div className="mt-1 flex flex-wrap gap-2">{step.lessonSlugs.map((slug) => <Link key={slug} href={`/learn/${slug}?fromGoal=${blueprint.project.goalId}&step=${step.id}&projectId=${encodeURIComponent(workspace.projects.find((saved) => saved.blueprint.project.slug === blueprint.project.slug)?.id ?? '')}`} className="text-xs text-primary underline underline-offset-2">{slug}</Link>)}</div><div className="mt-3 rounded-md border p-2"><p className="text-xs font-semibold">Tự kiểm tra</p><p className="mt-1 text-xs text-muted-foreground">{step.verify}</p><code className="mt-2 block break-all text-xs">{step.verifyCommand}</code><p className="mt-2 text-xs font-semibold">Code diff tham khảo</p><pre className="mt-1 overflow-x-auto rounded bg-background p-2 text-xs" tabIndex={0}><code>{step.codeDiff}</code></pre><p className="mt-2 text-xs font-semibold">Kết quả mong đợi</p><ul className="mt-1 list-disc pl-5 text-xs">{step.expectedResult.map((result, resultIndex) => <li key={resultIndex}>{result}</li>)}</ul><p className="mt-2 text-xs font-semibold">Bước tiếp theo</p><p className="mt-1 text-xs text-muted-foreground">{step.nextStep}</p></div>{step.pitfalls.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted-foreground">{step.pitfalls.map((pitfall) => <li key={pitfall}>{pitfall}</li>)}</ul>}</details>)}</section>
        <div className="rounded-xl bg-muted/50 p-4"><h3 className="font-semibold">Tiêu chí nghiệm thu</h3><ul className="mt-2 grid gap-2 sm:grid-cols-2">{blueprint.acceptanceCriteria.map((item) => <li key={item.id} className="flex items-start gap-2 text-sm"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary" /><span><strong>{item.criterion}</strong><span className="mt-1 block text-xs text-muted-foreground">Kiểm tra: {item.verification}</span></span></li>)}</ul></div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"><p className="text-xs text-muted-foreground">Blueprint có thể tải riêng; ZIP chỉ có file trong manifest đã duyệt. Không có thao tác ghi file vào repository hay chạy shell. Khi giải nén, hãy chọn một thư mục project mới để tránh ghi đè file bạn đang có.</p><Link href={`/build?goal=${blueprint.project.goalId}&projectId=${encodeURIComponent(workspace.projects.find((saved) => saved.blueprint.project.slug === blueprint.project.slug)?.id ?? '')}&name=${encodeURIComponent(blueprint.project.name)}`} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Mở lộ trình học tương ứng <ArrowRight size={15} /></Link></div>
      </section>}
    </div>
  );
}
