'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/sample-api';
import { useAuth } from '@/components/auth/auth-boundary';
import { LearningInfo } from '@/components/learning/learning-info';
type Settings = { name: string; address: string; phone: string; receiptNote: string };
const labels: Record<keyof Settings, string> = { name: 'Tên quán', address: 'Địa chỉ', phone: 'Điện thoại', receiptNote: 'Lời cảm ơn trên hóa đơn' };
export function SettingsForm() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const allowed = ['owner', 'manager'].includes(user.role);
  useEffect(() => {
    const controller = new AbortController();
    api<Settings>('/settings', { signal: controller.signal }).then(setSettings).catch((err) => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, []);
  return <div className="max-w-2xl space-y-6"><h1 className="text-3xl font-semibold">Cấu hình quán</h1>
    <LearningInfo title="Cấu hình và form" source="components/sample/settings/settings-form.tsx · apps/api/src/sample/settings/settings.controller.ts"><p>Effect tải cấu hình lúc mở trang, cleanup hủy request. Form sample cũ dùng defaultValue và FormData để đối chiếu với bài form hiện tại dùng React Hook Form + Zod. Server kiểm tra trường được phép và role trước khi cập nhật. Bản mock chưa giữ cấu hình qua lần restart.</p></LearningInfo>
    {error && <p role="alert" className="text-red-800">{error}</p>}{notice && <p role="status" className="text-primary">{notice}</p>}
    {!settings && !error && <p role="status">Đang tải…</p>}
    {settings && <form className="space-y-5 rounded-xl border bg-card p-6" onSubmit={async (event) => {
      event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget)); setBusy(true); setError(''); setNotice('');
      try { setSettings(await api<Settings>('/settings', { method: 'PATCH', body: JSON.stringify(values) })); setNotice('Đã lưu cấu hình quán.'); }
      catch (err) { setError(err instanceof Error ? err.message : 'Không lưu được'); }
      finally { setBusy(false); }
    }}>{(Object.keys(labels) as (keyof Settings)[]).map((key) => <label key={key} className="block text-sm">{labels[key]}<input name={key} defaultValue={settings[key]} disabled={!allowed} required={key === 'name'} maxLength={300} className="mt-2 w-full rounded-lg border bg-background px-3 py-3 disabled:opacity-70" /></label>)}{allowed && <button disabled={busy} className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">{busy ? 'Đang lưu…' : 'Lưu cấu hình'}</button>}</form>}
  </div>;
}
