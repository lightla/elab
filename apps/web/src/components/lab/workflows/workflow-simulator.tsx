'use client';
import { useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { runScenario, scenarioNames } from '@/lib/workflow-simulator';
import type { ScenarioName } from '@/lib/workflow-simulator';
import { workflowLessons } from '@/lib/workflow-learning';

function QueueView({ rows }: { rows: ReturnType<typeof runScenario>['steps'][number]['snapshot']['messages'] }) {
  return <div className="min-w-0 rounded-lg border bg-background p-4"><h4 className="font-semibold">Queue trong model</h4>{rows.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Chưa có message.</p> : <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr><th className="p-2">Message</th><th className="p-2">Attempt</th><th className="p-2">Status</th></tr></thead><tbody>{rows.map(row => <tr key={row.id} className="border-t"><td className="break-all p-2">{row.id}</td><td className="p-2">{row.attempt}</td><td className="p-2">{row.status}</td></tr>)}</tbody></table></div>}</div>;
}

export function WorkflowSimulator() {
  const id = useId();
  const [scenario, setScenario] = useState<ScenarioName>('happy-path');
  const [index, setIndex] = useState(0);
  // Engine thuần và deterministic. useMemo chỉ tránh tính lại khi bấm next;
  // không dùng cache để bảo đảm correctness, không gọi cloud/timer/network.
  const run = useMemo(() => runScenario(scenario), [scenario]);
  const step = run.steps[index];
  const previous = run.steps[index - 1]?.snapshot;
  const snapshot = step.snapshot;
  return <section className="min-w-0 space-y-5 rounded-xl border bg-card p-5" aria-label="Mô phỏng workflow">
    <div><label htmlFor={id} className="font-semibold">Chọn tình huống để thử</label><select id={id} value={scenario} onChange={event => { setScenario(event.target.value as ScenarioName); setIndex(0); }} className="mt-3 block w-full rounded-lg border bg-background p-3 text-sm text-foreground">{scenarioNames.map(name => <option key={name} value={name}>{workflowLessons.find(item => item.scenario === name)?.title ?? name}</option>)}</select><p className="mt-3 text-sm text-muted-foreground">Engine thực sự chuyển trạng thái rồi chụp snapshot độc lập. Bạn đang xem lại từng bước của một lần chạy deterministic; đây không phải worker hoặc queue AWS thật.</p></div>
    <div className="flex flex-wrap gap-2"><Button variant="outline" disabled={index === 0} onClick={() => setIndex(value => value - 1)}>Bước trước</Button><Button disabled={index === run.steps.length - 1} onClick={() => setIndex(value => value + 1)}>Bước tiếp</Button><Button variant="outline" onClick={() => setIndex(run.steps.length - 1)}>Xem kết quả cuối</Button><Button variant="outline" onClick={() => setIndex(0)}>Về bước đầu</Button></div>
    <div aria-live="polite" aria-atomic="true"><p className="text-sm text-primary">Bước {index + 1}/{run.steps.length} · clock logic {snapshot.clock}</p><h3 className="mt-2 text-lg font-semibold">{step.label}</h3><p className="mt-2 text-sm leading-relaxed">{step.explanation}</p></div>
    <p className="rounded-lg border bg-muted p-4 text-sm" data-testid="workflow-notifications">Bên nhận thông báo: {snapshot.receivedEvents.length} lượt giao · {snapshot.notificationEffects} tác động. Hai lượt giao cùng event không nhất thiết là hai tác động; consumer có marker chống trùng riêng trong model.</p>
    <dl className="grid gap-3 sm:grid-cols-3"><div className="rounded-lg border bg-background p-4"><dt className="text-xs text-muted-foreground">Job status</dt><dd className="mt-2 font-semibold" data-testid="workflow-job-status">{snapshot.jobStatus}</dd></div><div className="rounded-lg border bg-background p-4"><dt className="text-xs text-muted-foreground">Thay đổi được áp dụng</dt><dd className="mt-2 font-semibold" data-testid="workflow-effects">{snapshot.effects}</dd></div><div className="rounded-lg border bg-background p-4"><dt className="text-xs text-muted-foreground">Operation đã xử lý</dt><dd className="mt-2 font-semibold">{snapshot.processedOperations.length}</dd></div></dl>
    <p className="text-sm text-muted-foreground">So bước trước: effect Δ {previous ? snapshot.effects - previous.effects : 0}; sách {previous?.books.length ?? 0} → {snapshot.books.length}. Không tăng effect có thể là dedup, stale hoặc bị từ chối — đọc log, không suy mọi trường hợp đều thành công.</p>
    <div className="grid min-w-0 gap-4 lg:grid-cols-2"><div className="min-w-0 rounded-lg border bg-background p-4"><h4 className="font-semibold">Danh mục sách trong model</h4><ul className="mt-3 space-y-2 text-sm" data-testid="workflow-books">{snapshot.books.length ? snapshot.books.map(book => <li key={book.code} className="break-words">{book.code} · {book.title}</li>) : <li>Chưa có sách được ghi.</li>}</ul></div><QueueView rows={snapshot.messages} /></div>
    <div className="grid min-w-0 gap-4 lg:grid-cols-2"><div className="rounded-lg border bg-background p-4"><h4 className="font-semibold">Outbox</h4><ul className="mt-2 space-y-2 text-sm">{snapshot.outbox.length ? snapshot.outbox.map(event => <li key={event.id} className="break-all">{event.id} · {event.status}</li>) : <li>Chưa có intent.</li>}</ul></div><div className="rounded-lg border bg-background p-4"><h4 className="font-semibold">Quarantine / DLQ giả</h4><ul className="mt-2 space-y-2 text-sm">{snapshot.quarantine.length ? snapshot.quarantine.map((message, n) => <li key={`${n}-${message}`} className="break-words">{message}</li>) : <li>Không có message bị cách ly.</li>}</ul></div></div>
    <div className="rounded-lg border bg-background p-4"><h4 className="font-semibold">Log kỹ thuật tự tạo</h4><ol className="mt-3 space-y-2 break-words font-mono text-xs" data-testid="workflow-log">{snapshot.logs.map((line, n) => <li key={`${n}-${line}`}>{line}</li>)}</ol></div>
    <details><summary className="cursor-pointer text-sm font-semibold text-primary">Toàn bộ snapshot để kiểm tra kết quả</summary><pre tabIndex={0} className="mt-3 max-h-96 overflow-auto rounded-lg bg-background p-4 text-xs"><code>{JSON.stringify(snapshot, null, 2)}</code></pre></details>
    {index === run.steps.length - 1 && <div role="status" className="rounded-lg border bg-muted p-4 text-sm"><p className="font-semibold">Kết luận lần chạy: {run.summary}</p><p className="mt-3 text-muted-foreground">{run.limitations}</p></div>}
  </section>;
}
