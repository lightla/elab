'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LearningInfo } from '@/components/learning/learning-info';
import { api } from '@/lib/sample-api';
import { useAuth } from '@/components/auth/auth-boundary';

type MenuItem = { id: string; name: string; description: string; price: number; isAvailable: boolean };
const field = 'mt-2 w-full rounded-lg border bg-background px-3 py-2.5 text-foreground';
const action = 'rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50';

export function MenuManager() {
  const { user } = useAuth();
  const canManage = ['owner', 'manager'].includes(user.role);
  // State độc lập, ít chuyển trạng thái nên useState dễ đọc hơn useReducer ở đây.
  const [items, setItems] = useState<MenuItem[]>([]);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // useEffect đồng bộ với API sau mount. Cleanup hủy request khi rời trang.
  // POST/PATCH/DELETE do thao tác người dùng nên đặt trong handler, không trong effect.
  useEffect(() => {
    const controller = new AbortController();
    api<MenuItem[]>('/menu', { signal: controller.signal }).then(setItems)
      .catch((err) => { if (!controller.signal.aborted) setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaving(true); setError(''); setNotice('');
    try {
      const item = await api<MenuItem>(editing ? `/menu/${editing.id}` : '/menu', {
        method: editing ? 'PATCH' : 'POST',
        body: JSON.stringify({ name: data.get('name'), description: data.get('description'), price: Number(data.get('price')), isAvailable: data.get('isAvailable') === 'on' }),
      });
      setItems((previous) => editing ? previous.map((row) => row.id === item.id ? item : row) : [...previous, item]);
      setEditing(null); form.reset(); setNotice('Đã lưu món.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Không lưu được món'); }
    finally { setSaving(false); }
  }

  async function remove(item: MenuItem) {
    if (!window.confirm(`Xóa món “${item.name}”?`)) return;
    setSaving(true); setError('');
    try {
      await api(`/menu/${item.id}`, { method: 'DELETE' });
      setItems((previous) => previous.filter((row) => row.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setNotice('Đã xóa món.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Không xóa được món'); }
    finally { setSaving(false); }
  }

  // Dữ liệu suy ra từ items + query không cần thêm state hoặc effect.
  const visible = items.filter((item) => item.name.toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi')));
  return (
    <div className="space-y-6">
      <div><p className="text-sm text-primary">Vận hành / Menu</p><h1 className="mt-2 text-3xl font-semibold">Menu quán</h1><p className="mt-2 text-muted-foreground">Quản lý món và giá bán. Bản mock: dữ liệu reset khi API khởi động lại.</p></div>
      <LearningInfo title="Menu, state và API" source="components/sample/menu/menu-manager.tsx · lib/sample-api.ts · apps/api/src/sample/menu/menu.service.ts">
        <p>useEffect tải menu lần đầu và hủy request khi rời trang. useState giữ danh sách, bộ lọc và món đang sửa. Không dùng reducer vì các state này còn đơn giản.</p>
        <p>Submit gọi POST/PATCH, xóa gọi DELETE. UI chỉ đổi khi server xác nhận. Next rewrite chuyển /api/menu tới Nest; controller chuyển dữ liệu cho service và repository in-memory.</p>
      </LearningInfo>
      {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-100/60 p-4 text-red-900">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-300 bg-emerald-100/60 p-4 text-emerald-900">{notice}</p>}
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_300px]">
        <section className="min-w-0 rounded-xl border bg-card p-5">
          <label className="mb-4 block text-sm font-medium">Tìm món<input className={field} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nhập tên món…" /></label>
          {loading ? <p role="status">Đang tải menu…</p> : visible.length === 0 ? <p className="py-8 text-muted-foreground">Chưa có món phù hợp.</p> : <ul className="divide-y divide-border">{visible.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div><Link className="font-semibold text-primary hover:underline" href={`/sample/menu/${item.id}`}>{item.name}</Link><p className="mt-1 text-sm text-muted-foreground">{item.description}</p><p className="mt-2 font-medium">{item.price.toLocaleString('vi-VN')} đ <span className="ml-2 text-xs text-muted-foreground">{item.isAvailable ? 'Đang bán' : 'Tạm ngừng'}</span></p></div>
              {canManage && <div className="flex gap-2"><button disabled={saving} className="rounded-lg border px-3 py-2 text-sm" onClick={() => setEditing(item)}>Sửa</button><button disabled={saving} className="rounded-lg border px-3 py-2 text-sm text-red-800" onClick={() => remove(item)}>Xóa</button></div>}
            </li>
          ))}</ul>}
        </section>
        {canManage && <form key={editing?.id ?? 'new'} onSubmit={save} className="space-y-4 rounded-xl border bg-card p-5">
          <h2 className="text-lg font-semibold">{editing ? 'Sửa món' : 'Thêm món'}</h2>
          <label className="block text-sm">Tên món<input required maxLength={120} name="name" defaultValue={editing?.name} className={field} /></label>
          <label className="block text-sm">Giá (đồng)<input required type="number" min="0" max="100000000" step="1" name="price" defaultValue={editing?.price} className={field} /></label>
          <label className="block text-sm">Mô tả<textarea maxLength={2000} name="description" defaultValue={editing?.description} className={field} rows={3} /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isAvailable" defaultChecked={editing?.isAvailable ?? true} />Đang bán</label>
          <div className="flex gap-2"><button disabled={saving || loading} className={action}>{saving ? 'Đang lưu…' : 'Lưu món'}</button>{editing && <button type="button" className="rounded-lg border px-4 py-2" onClick={() => setEditing(null)}>Hủy</button>}</div>
        </form>}
      </div>
    </div>
  );
}
