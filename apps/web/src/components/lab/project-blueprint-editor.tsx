'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { projectBlueprintSchema, type ProjectBlueprint } from '@/lib/project-blueprint';

type Props = { blueprint: ProjectBlueprint; onApply: (blueprint: ProjectBlueprint) => boolean | void };
const lines = (value: string) => value.split('\n').map((item) => item.trim()).filter(Boolean);
const fieldClass = 'w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';
const parseRoutes = (value: string) => lines(value).map((line) => {
  const [path = '', screen = '', purpose = ''] = line.split('|').map((part) => part.trim());
  return { path, screen, purpose };
});

export function ProjectBlueprintEditor({ blueprint, onApply }: Props) {
  const [problem, setProblem] = useState(blueprint.requirements.problem);
  const [targetUsers, setTargetUsers] = useState(blueprint.requirements.targetUsers.join('\n'));
  const [features, setFeatures] = useState(blueprint.requirements.coreFeatures.join('\n'));
  const [constraints, setConstraints] = useState(blueprint.requirements.constraints.join('\n'));
  const [mustHave, setMustHave] = useState(blueprint.requirements.scope.mustHave.join('\n'));
  const [later, setLater] = useState(blueprint.requirements.scope.later.join('\n'));
  const [verticalSlice, setVerticalSlice] = useState(blueprint.requirements.scope.verticalSlice);
  const [stack, setStack] = useState(blueprint.architecture.stack.join('\n'));
  const [domains, setDomains] = useState(blueprint.architecture.entities.map((entity) => `${entity.name} | ${entity.description}`).join('\n'));
  const [routes, setRoutes] = useState(blueprint.architecture.routes.map((route) => `${route.path} | ${route.screen} | ${route.purpose}`).join('\n'));
  const [feedback, setFeedback] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  const candidate = useMemo(() => ({
    ...blueprint,
    requirements: {
      ...blueprint.requirements,
      problem,
      targetUsers: lines(targetUsers),
      coreFeatures: lines(features),
      constraints: lines(constraints),
      scope: { mustHave: lines(mustHave), later: lines(later), verticalSlice },
    },
    architecture: {
      ...blueprint.architecture,
      stack: lines(stack),
      entities: lines(domains).map((line, index) => {
        const [name = '', description = ''] = line.split('|').map((part) => part.trim());
        const existing = blueprint.architecture.entities[index] ?? blueprint.architecture.entities[0];
        return { ...existing, name, description };
      }),
      routes: parseRoutes(routes),
    },
  }), [blueprint, problem, targetUsers, features, constraints, mustHave, later, verticalSlice, stack, domains, routes]);
  const validation = useMemo(() => projectBlueprintSchema.safeParse(candidate), [candidate]);
  const changes = useMemo(() => {
    const pairs: [string, boolean][] = [
      ['Vấn đề', problem !== blueprint.requirements.problem],
      ['Người dùng', targetUsers !== blueprint.requirements.targetUsers.join('\n')],
      ['Chức năng', features !== blueprint.requirements.coreFeatures.join('\n')],
      ['Ràng buộc', constraints !== blueprint.requirements.constraints.join('\n')],
      ['Phạm vi MVP', mustHave !== blueprint.requirements.scope.mustHave.join('\n') || later !== blueprint.requirements.scope.later.join('\n') || verticalSlice !== blueprint.requirements.scope.verticalSlice],
      ['Domain model', domains !== blueprint.architecture.entities.map((entity) => `${entity.name} | ${entity.description}`).join('\n')],
      ['Routes', routes !== blueprint.architecture.routes.map((route) => `${route.path} | ${route.screen} | ${route.purpose}`).join('\n')],
      ['Stack', stack !== blueprint.architecture.stack.join('\n')],
    ];
    return pairs.filter(([, changed]) => changed).map(([label]) => label);
  }, [blueprint, problem, targetUsers, features, constraints, mustHave, later, verticalSlice, domains, routes, stack]);

  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isApplying) return;
    if (!validation.success) {
      setFeedback(`Chưa thể áp dụng: ${validation.error.issues.map((issue) => issue.message).join(' ')}`);
      return;
    }
    setIsApplying(true);
    setFeedback('Đang áp dụng Blueprint…');
    await new Promise((resolve) => setTimeout(resolve, 0));
    try {
      const saved = onApply(validation.data);
      setFeedback(saved === false ? 'Không lưu được Blueprint. Dữ liệu nháp vẫn được giữ để bạn thử lại.' : 'Đã áp dụng Blueprint. File preview, routes và ZIP đang phản ánh phiên bản mới.');
    } catch {
      setFeedback('Có lỗi khi lưu Blueprint. Dữ liệu nháp vẫn được giữ để bạn thử lại.');
    } finally {
      setIsApplying(false);
    }
  }

  const field = (id: string, label: string, value: string, setValue: (value: string) => void, hint: string, options: { rows?: number; maxLength?: number } = {}) => (
    <div className="space-y-1"><label htmlFor={id} className="text-sm font-medium">{label}</label><textarea id={id} rows={options.rows ?? 3} maxLength={options.maxLength} className={fieldClass} value={value} onChange={(event) => { setValue(event.target.value); setFeedback(''); }} aria-invalid={!validation.success} aria-describedby={`${id}-hint`} /><p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p></div>
  );

  return (
    <section className="rounded-xl border p-4" aria-labelledby="blueprint-editor-title">
      <button type="button" aria-expanded={expanded} aria-controls="blueprint-editor-panel" onClick={() => setExpanded((value) => !value)} className="flex w-full items-center justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md">
        <span><span id="blueprint-editor-title" className="block text-sm font-semibold">Chỉnh sửa Blueprint trước khi sinh source</span><span className="mt-1 block text-xs text-muted-foreground">Requirements · scope · domain · routes · stack</span></span><span aria-hidden="true" className="text-sm">{expanded ? 'Thu gọn −' : 'Mở trình chỉnh sửa +'}</span>
      </button>
      {expanded && <form id="blueprint-editor-panel" onSubmit={apply} className="mt-4 space-y-5" aria-busy={isApplying}>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/50 p-3" aria-live="polite">
          <p className="text-sm">{validation.success ? '✓ Dữ liệu nháp hợp lệ theo Blueprint v2.' : `Cần sửa ${validation.error.issues.length} lỗi trước khi áp dụng.`}</p>
          <span className="text-xs text-muted-foreground">{changes.length} nhóm thay đổi chưa áp dụng</span>
        </div>
        {field('blueprint-problem', 'Vấn đề cần giải quyết', problem, setProblem, 'Tối đa 240 ký tự.', { rows: 2, maxLength: 240 })}
        {field('blueprint-target-users', 'Nhóm người dùng (mỗi dòng một nhóm)', targetUsers, setTargetUsers, '1–8 nhóm, tối đa 100 ký tự mỗi dòng.')}
        {field('blueprint-features', 'Chức năng cốt lõi (mỗi dòng một chức năng)', features, setFeatures, '1–8 mục, tối đa 160 ký tự mỗi dòng.')}
        <div className="grid gap-4 sm:grid-cols-2">
          {field('blueprint-must', 'Phạm vi làm trước', mustHave, setMustHave, '1–8 mục, mỗi dòng một mục.')}
          {field('blueprint-later', 'Để ở phiên bản sau', later, setLater, 'Tối đa 8 mục.')}
        </div>
        {field('blueprint-slice', 'Vertical slice đầu tiên', verticalSlice, setVerticalSlice, 'Tối đa 240 ký tự.', { rows: 2, maxLength: 240 })}
        {field('blueprint-constraints', 'Ràng buộc (mỗi dòng một mục)', constraints, setConstraints, 'Tối đa 6 mục, mỗi mục 160 ký tự.')}
        <div className="border-t pt-4"><h3 className="mb-3 text-sm font-semibold">Domain model</h3>{field('blueprint-domains', 'Entity | mô tả (mỗi dòng một entity)', domains, setDomains, 'Tối đa 10 entity. Ví dụ: Book | Sách trong thư viện.', { rows: 3 })}</div>
        <div><h3 className="mb-3 text-sm font-semibold">Routes</h3>{field('blueprint-routes', 'Path | screen | purpose (mỗi dòng một route)', routes, setRoutes, 'Path phải bắt đầu bằng /. Ví dụ: /books | BookList | Danh sách sách.', { rows: 4 })}</div>
        {field('blueprint-stack', 'Stack đề xuất (mỗi dòng một công nghệ)', stack, setStack, '1–10 mục. Generator chỉ dùng template và dependency trong allowlist.', { rows: 3 })}
        {changes.length > 0 && <section className="rounded-lg border p-3" aria-label="Review thay đổi"><h3 className="text-sm font-semibold">Review thay đổi</h3><p className="mt-1 text-xs text-muted-foreground">Các nhóm sau sẽ thay đổi khi áp dụng:</p><ul className="mt-2 flex flex-wrap gap-2">{changes.map((change) => <li key={change} className="rounded-full bg-muted px-3 py-1 text-xs">{change}</li>)}</ul></section>}
        {!validation.success && <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm"><p className="font-semibold">Blueprint chưa hợp lệ</p><ul className="mt-2 list-disc space-y-1 pl-5">{validation.error.issues.map((issue, index) => <li key={`${issue.path.join('.')}-${index}`}>{issue.path.join('.')}: {issue.message}</li>)}</ul></div>}
        {feedback && <p role="status" className="rounded-lg bg-muted p-3 text-sm">{feedback}</p>}
        <div className="flex flex-wrap items-center gap-2"><button type="submit" disabled={!validation.success || changes.length === 0 || isApplying} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40">{isApplying ? 'Đang áp dụng…' : 'Validate và áp dụng'}</button><button type="button" onClick={() => { setProblem(blueprint.requirements.problem); setTargetUsers(blueprint.requirements.targetUsers.join('\n')); setFeatures(blueprint.requirements.coreFeatures.join('\n')); setConstraints(blueprint.requirements.constraints.join('\n')); setMustHave(blueprint.requirements.scope.mustHave.join('\n')); setLater(blueprint.requirements.scope.later.join('\n')); setVerticalSlice(blueprint.requirements.scope.verticalSlice); setStack(blueprint.architecture.stack.join('\n')); setDomains(blueprint.architecture.entities.map((entity) => `${entity.name} | ${entity.description}`).join('\n')); setRoutes(blueprint.architecture.routes.map((route) => `${route.path} | ${route.screen} | ${route.purpose}`).join('\n')); setFeedback('Đã hoàn tác các thay đổi nháp.'); }} className="rounded-lg border px-4 py-2.5 text-sm font-semibold">Hoàn tác nháp</button></div>
      </form>}
    </section>
  );
}
