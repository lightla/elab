'use client';
import { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
export function ArchitectureDemo() {
  const [trace, setTrace] = useState<unknown>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // Thao tác chủ động chỉ gọi khi nhấn: không cần effect cho nút gửi request.
  return <div className="space-y-4"><h2 className="text-lg font-semibold">Lần theo một request NestJS</h2><ol className="grid gap-3 text-sm sm:grid-cols-3">{['Controller: nhận HTTP', 'Service: kiểm tra quy tắc', 'Repository: đọc/ghi memory'].map((step) => <li key={step} className="rounded-lg border bg-background p-4">{step}</li>)}</ol><Button disabled={busy} onClick={async () => { setBusy(true); setError(''); try { setTrace(await api('/lab/architecture')); } catch (err) { setError(err instanceof Error ? err.message : 'API chưa sẵn sàng'); } finally { setBusy(false); } }}>{busy ? 'Đang gọi…' : 'Gọi API xem sơ đồ xử lý'}</Button>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}{trace !== null && <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs leading-relaxed">{JSON.stringify(trace, null, 2)}</pre>}<p className="text-sm text-muted-foreground">Endpoint này trả sơ đồ minh họa tĩnh, không phải runtime debugger. Để thực hành CRUD thật, <Link href="/learn/api" className="text-primary underline">mở bài HTTP & CRUD</Link>.</p></div>;
}
