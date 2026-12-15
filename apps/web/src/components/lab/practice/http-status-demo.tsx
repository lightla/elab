'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { LearningInfo } from '@/components/learning/learning-info';

const routes = [
  { path: '/lab/notes', expected: 200 },
  { path: '/lab/notes/missing', expected: 404 },
  { path: '/lab/notes?fail=true', expected: 503 },
] as const;
type Entry = { path: string; status: number; ok: boolean; body: string };

export function HttpStatusDemo() {
  const active = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState('');
  useEffect(() => () => { active.current?.abort(); }, []);

  async function request(path: typeof routes[number]['path']) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true); setError('');
    try {
      // Giữ cả body lỗi để học HTTP; không throw trước khi đọc response.
      const response = await fetch('/api' + path, { method: 'GET', signal: controller.signal, cache: 'no-store' });
      const body = await response.text();
      if (!controller.signal.aborted) setEntries(previous => [{ path, status: response.status, ok: response.ok, body }, ...previous].slice(0, 6));
    } catch (failure) {
      if (!controller.signal.aborted) setError(`Lỗi mạng, chưa có HTTP response: ${failure instanceof Error ? failure.message : String(failure)}`);
    } finally {
      if (!controller.signal.aborted) { active.current = null; setBusy(false); }
    }
  }
  return <div className="space-y-4" aria-busy={busy}>
    <div className="flex flex-wrap gap-2">{routes.map(route => <Button key={route.path} disabled={busy} onClick={() => void request(route.path)}>GET · mong đợi {route.expected}</Button>)}</div>
    <p role="status">{busy ? 'Đang gọi Nest API thật…' : `${entries.length} response gần nhất (tối đa 6).`}</p>
    {error && <p role="alert" className="text-destructive">{error}</p>}
    <ol className="space-y-3">{entries.map((entry, index) => <li key={index} className="rounded-xl border border-border bg-card p-4">
      <p className="break-all">GET /api{entry.path} · HTTP {entry.status} · ok = {String(entry.ok)}</p>
      <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all text-sm">{entry.body || '(body rỗng)'}</pre>
    </li>)}</ol>
    <LearningInfo title="HTTP lỗi vẫn là response" source="components/lab/practice/http-status-demo.tsx">
      <p>200 thành công, 404 thiếu note, 503 backend mô phỏng không sẵn sàng. Đây là GET thật tới ba endpoint cố định; không tạo/sửa/xóa dữ liệu.</p>
      <p>fetch resolve cả 404/503: đọc status, ok và body. Lỗi mạng đi vào catch và không có status HTTP. Nếu backend/proxy dừng, kết quả thực tế có thể khác mong đợi.</p>
    </LearningInfo>
  </div>;
}
