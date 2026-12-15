'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth, type User } from "@/components/auth/auth-boundary";
import { LearningInfo } from '@/components/learning/learning-info';
const field = 'mt-2 w-full rounded-lg border bg-background px-3 py-2.5';
export function StaffManager() {
  const { user } = useAuth();
  const [staff, setStaff] = useState<User[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (user.role !== 'owner') return;
    const controller = new AbortController();
    api<User[]>('/staff', { signal: controller.signal }).then(setStaff).catch((err) => { if (!controller.signal.aborted) setError(err.message); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [user.role]);
  if (user.role !== 'owner') return <p className="rounded-xl border bg-card p-6">Chỉ chủ quán được quản lý tài khoản nhân viên.</p>;
  async function update(person: User, patch: Partial<User>) {
    setBusy(true); setError('');
    try {
      const updated = await api<User>(`/staff/${person.id}`, { method: 'PATCH', body: JSON.stringify(patch) });
      setStaff((previous) => previous.map((row) => row.id === updated.id ? updated : row));
    } catch (err) { setError(err instanceof Error ? err.message : 'Không cập nhật được'); }
    finally { setBusy(false); }
  }
  return <div className="space-y-6"><h1 className="text-3xl font-semibold">Nhân viên & quyền</h1>
    <LearningInfo title="Tài khoản và phân quyền" source="components/sample/staff-manager.tsx · apps/api/src/auth/auth.service.ts · auth.guard.ts">
      <p>Chỉ owner quản lý tài khoản. Owner/manager sửa menu và bàn; staff xử lý order; cashier được thu tiền. Backend dùng Roles và guard để từ chối request không đủ quyền.</p>
      <p>Không xóa lịch sử của nhân viên: khóa tài khoản thay cho xóa. Đổi role/khóa thu hồi phiên cũ ngay. Server luôn giữ ít nhất một owner hoạt động. Mật khẩu chỉ được nhập khi tạo và không được API trả về.</p>
      <p>useState đủ cho danh sách và form độc lập. Effect tải danh sách khi mở trang; các mutation nằm trong handler để không chạy lại ngoài ý muốn.</p>
    </LearningInfo>
    {error && <p role="alert" className="rounded-lg border border-red-300 p-4 text-red-800">{error}</p>}
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_300px]"><section className="space-y-4 rounded-xl border bg-card p-5">{loading && <p role="status">Đang tải…</p>}{staff.map((person) => <article key={person.id} className="space-y-3 rounded-lg border p-4"><div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-semibold">{person.name}</h2><p className="text-sm text-muted-foreground">{person.username} · {person.active ? 'Hoạt động' : 'Đã khóa'}</p></div><label className="text-sm">Vai trò<select aria-label={`Vai trò ${person.name}`} value={person.role} disabled={busy || person.id === user.id} onChange={(event) => update(person, { role: event.target.value as User['role'] })} className="ml-2 rounded border bg-background p-2">{['owner', 'manager', 'staff', 'cashier'].map((role) => <option key={role}>{role}</option>)}</select></label></div>{person.id !== user.id && <button disabled={busy} className="rounded-lg border px-3 py-2 text-sm" onClick={() => update(person, { active: !person.active })}>{person.active ? 'Khóa tài khoản' : 'Mở khóa'}</button>}</article>)}</section>
      <form className="space-y-4 rounded-xl border bg-card p-5" onSubmit={async (event) => {
        event.preventDefault(); const form = event.currentTarget; const values = new FormData(form); setBusy(true); setError('');
        try { const person = await api<User>('/staff', { method: 'POST', body: JSON.stringify(Object.fromEntries(values)) }); setStaff((previous) => [...previous, person]); form.reset(); }
        catch (err) { setError(err instanceof Error ? err.message : 'Không tạo được nhân viên'); }
        finally { setBusy(false); }
      }}><h2 className="text-lg font-semibold">Thêm tài khoản</h2><label className="block text-sm">Tên<input name="name" required maxLength={100} className={field} /></label><label className="block text-sm">Username<input name="username" required minLength={3} maxLength={40} pattern="[a-zA-Z0-9._\-]+" autoComplete="off" className={field} /></label><label className="block text-sm">Mật khẩu<input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className={field} /></label><label className="block text-sm">Vai trò<select name="role" className={field} defaultValue="staff">{['staff', 'cashier', 'manager', 'owner'].map((role) => <option key={role}>{role}</option>)}</select></label><button disabled={busy} className="rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">Tạo tài khoản</button></form>
    </div></div>;
}
