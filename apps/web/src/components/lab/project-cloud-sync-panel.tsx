'use client';

import { useEffect, useState, useSyncExternalStore, type ChangeEvent } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { createProjectBackup, getCloudSyncAccount, getCloudSyncSnapshot, importProjectBackup, parseProjectBackup, recordSyncFailure, resolveCloudConflict, subscribeCloudSync, syncLocalProjects, type CloudSyncResult } from '@/lib/project-cloud-sync';

function subscribeOnline(callback: () => void) {
  window.addEventListener('online', callback); window.addEventListener('offline', callback);
  return () => { window.removeEventListener('online', callback); window.removeEventListener('offline', callback); };
}
function getOnlineSnapshot() { return navigator.onLine; }

export function ProjectCloudSyncPanel() {
  const snapshot = useSyncExternalStore(subscribeCloudSync, getCloudSyncSnapshot, () => '');
  const [accountId, setAccountId] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<CloudSyncResult>();
  const online = useSyncExternalStore(subscribeOnline, getOnlineSnapshot, () => true);
  const [now, setNow] = useState(0);
  const account = accountId ? getCloudSyncAccount(accountId) : undefined;

  useEffect(() => {
    const controller = new AbortController();
    api<{ id: string }>('/auth/me', { signal: controller.signal }).then((user) => setAccountId(user.id)).catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const onOnline = () => setMessage('Đã có mạng trở lại. Bạn có thể thử đồng bộ lại.');
    const onOffline = () => setMessage('Đang offline. Thay đổi vẫn được giữ cục bộ; đồng bộ sẽ chờ kết nối.');
    window.addEventListener('online', onOnline); window.addEventListener('offline', onOffline);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  async function sync() {
    if (busy) return;
    setBusy(true); setMessage('');
    try {
      const next = await syncLocalProjects();
      setAccountId(next.accountId); setResult(next);
      setMessage(`Đồng bộ xong · ${next.pushed} thay đổi tải lên · ${next.pulled} thay đổi tải xuống · ${next.conflicts} xung đột cần xử lý.`);
    } catch (error) {
      const text = error instanceof ApiError && error.status === 401
        ? 'Bạn cần đăng nhập trước khi đồng bộ. Mở trang Build theo bước để đăng nhập.'
        : error instanceof Error ? error.message : 'Không thể đồng bộ lúc này.';
      setMessage(text);
      if (!(error instanceof ApiError && error.status === 401)) await recordSyncFailure(error, accountId || undefined);
    } finally { setBusy(false); }
  }

  function downloadBackup() {
    const backup = createProjectBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a'); anchor.href = url;
    anchor.download = `moka-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click(); URL.revokeObjectURL(url);
    setMessage('Đã xuất bản sao gồm Blueprint và tiến độ local. Hãy lưu file ở nơi an toàn.');
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; if (!file) return;
    try {
      if (file.size > 5_000_000) throw new Error('Backup vượt quá 5 MB.');
      const backup = parseProjectBackup(await file.text());
      if (!backup) throw new Error('File backup không hợp lệ hoặc không tương thích.');
      const imported = importProjectBackup(backup);
      setMessage(`Đã nhập ${imported.imported} project. Nếu cùng slug đã tồn tại, bản hiện tại được giữ nguyên để tránh ghi đè.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Không thể nhập backup.'); }
    finally { event.target.value = ''; }
  }

  function resolve(localId: string, kind: 'project' | 'session', choice: 'local' | 'remote') {
    if (!resolveCloudConflict(localId, kind, choice)) { setMessage('Không thể xử lý xung đột này. Dữ liệu local vẫn được giữ.'); return; }
    setMessage(choice === 'local' ? 'Đã chọn bản local; lần đồng bộ tiếp theo sẽ đẩy bản này lên.' : 'Đã chọn bản cloud; bản local được cập nhật theo cloud.');
  }

  const retryAt = account?.nextRetryAt ? Date.parse(account.nextRetryAt) : 0;
  const retryWait = retryAt > now ? Math.ceil((retryAt - now) / 1000) : 0;
  const conflicts = account?.conflicts ?? [];

  return <section data-sync-revision={snapshot.length} className="rounded-2xl border bg-card p-5" aria-labelledby="cloud-sync-title">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 id="cloud-sync-title" className="font-semibold">Đồng bộ tài khoản & sao lưu</h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">Chỉ đồng bộ khi bạn chủ động bấm nút và đã đăng nhập. Local vẫn là bản lưu an toàn; đăng xuất không xóa dữ liệu trên thiết bị.</p></div>
      <span className={online ? 'rounded-full bg-emerald-500/10 px-2 py-1 text-xs text-emerald-700' : 'rounded-full bg-amber-500/10 px-2 py-1 text-xs text-amber-700'}>{online ? 'Online' : 'Offline'}</span>
    </div>
    <div className="mt-4 flex flex-wrap gap-2">
      <button type="button" onClick={sync} disabled={busy || !online || retryWait > 0} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-40">{busy ? 'Đang đồng bộ…' : retryWait ? `Thử lại sau ${retryWait}s` : 'Đồng bộ ngay'}</button>
      <button type="button" onClick={downloadBackup} className="rounded-lg border px-4 py-2 text-sm font-semibold">Xuất backup JSON</button>
      <label className="cursor-pointer rounded-lg border px-4 py-2 text-sm font-semibold">Nhập backup<input type="file" accept="application/json,.json" onChange={importBackup} className="sr-only" /></label>
      <Link href="/build" className="rounded-lg border px-4 py-2 text-sm font-semibold">Đăng nhập / Build</Link>
    </div>
    {message && <p role="status" className="mt-3 rounded-lg bg-muted p-3 text-sm">{message}</p>}
    {account?.lastSyncedAt && <p className="mt-2 text-xs text-muted-foreground">Lần sync gần nhất: {new Date(account.lastSyncedAt).toLocaleString('vi-VN')} · retry count: {account.retryCount}</p>}
    {account?.lastError && <p className="mt-1 text-xs text-destructive">Lỗi gần nhất: {account.lastError}</p>}
    {conflicts.length > 0 && <div className="mt-4 space-y-3">
      <h3 className="text-sm font-semibold">Cần chọn phiên bản khi có xung đột ({conflicts.length})</h3>
      {conflicts.map((conflict) => <article key={conflict.id} className="rounded-lg border border-amber-500/40 p-3">
        <p className="text-sm font-medium">{conflict.kind === 'project' ? 'Blueprint thay đổi ở cả hai nơi' : 'Tiến độ học thay đổi ở cả hai nơi'}</p>
        <p className="mt-1 text-xs text-muted-foreground">Không tự ghi đè. Chọn một phiên bản; bản còn lại có thể khôi phục từ backup nếu đã xuất trước đó.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => resolve(conflict.localId, conflict.kind, 'local')} className="rounded-md border px-3 py-2 text-xs font-semibold">Giữ bản trên thiết bị</button>
          <button type="button" onClick={() => resolve(conflict.localId, conflict.kind, 'remote')} className="rounded-md border px-3 py-2 text-xs font-semibold">Dùng bản cloud</button>
        </div>
      </article>)}
    </div>}
    {result && <p className="mt-2 text-xs text-muted-foreground">Account ID: {result.accountId.slice(0, 8)}… · Không có token đăng nhập nào được ghi vào localStorage.</p>}
  </section>;
}
