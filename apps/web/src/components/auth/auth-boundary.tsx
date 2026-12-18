'use client';
import { createContext, useContext, useEffect, useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api, ApiError } from '@/lib/api';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Nhập tài khoản.').max(40, 'Tài khoản tối đa 40 ký tự.'),
  password: z.string().min(1, 'Nhập mật khẩu.').max(128, 'Mật khẩu tối đa 128 ký tự.'),
});
type LoginValues = z.infer<typeof loginSchema>;

export type User = { id: string; name: string; username: string; role: 'owner' | 'manager' | 'staff' | 'cashier'; active: boolean };
const AuthContext = createContext<{ user: User; logout: () => Promise<void> } | null>(null);
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth phải nằm trong AuthBoundary');
  return value;
}
export function AuthBoundary({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const id = useId();
  // RHF giữ trạng thái form và pending; Zod kiểm tra dữ liệu trước khi gọi API.
  // Input native hỗ trợ ref nên register là đủ, không cần Controller hay FormData.
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });
  // Context chia sẻ người dùng cho header/sidebar mà không truyền props qua từng tầng.
  // Cookie HttpOnly do browser quản lý; React không đọc token hay giữ token trong localStorage.
  useEffect(() => {
    const controller = new AbortController();
    const expire = () => { setUser(null); setError('Phiên đã hết hạn. Vui lòng đăng nhập lại.'); };
    window.addEventListener('lab:session-expired', expire);
    api<User>('/auth/me', { signal: controller.signal }).then(setUser).catch((err) => {
      if (!controller.signal.aborted && (!(err instanceof ApiError) || err.status !== 401)) setError('Không kết nối được API. Kiểm tra pnpm dev.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => { controller.abort(); window.removeEventListener('lab:session-expired', expire); };
  }, []);
  async function logout() {
    try { await api('/auth/logout', { method: 'POST' }); setUser(null); }
    catch (err) { setError(err instanceof Error ? err.message : 'Không đăng xuất được'); }
  }
  async function login(values: LoginValues) {
    setError('');
    try { setUser(await api<User>('/auth/login', { method: 'POST', body: JSON.stringify(values) })); }
    catch (err) { setError(err instanceof Error ? err.message : 'Đăng nhập thất bại'); }
  }
  if (loading) return <div role="status" className="p-10 text-center">Đang kiểm tra phiên…</div>;
  if (!user) return <section className="mx-auto flex max-w-md flex-col px-2 py-6">
    <p className="text-sm font-semibold text-primary">LAB / AUTH DEMO</p><h2 className="mt-3 text-2xl font-semibold">Thử một phiên đăng nhập</h2><p className="mt-3 text-muted-foreground">Chỉ bài auth và sample cần đăng nhập. Các bài học còn lại luôn mở.</p>
    <form noValidate aria-busy={isSubmitting} className="mt-7 space-y-5 rounded-2xl border bg-card p-6" onSubmit={handleSubmit(login)}>
      <Field id={`${id}-username`} label="Tài khoản" error={errors.username?.message}>
        <Input id={`${id}-username`} autoComplete="username" required maxLength={40} readOnly={isSubmitting} aria-invalid={!!errors.username} aria-describedby={errors.username ? `${id}-username-error` : undefined} {...register('username')} />
      </Field>
      <Field id={`${id}-password`} label="Mật khẩu" error={errors.password?.message}>
        <Input id={`${id}-password`} type="password" autoComplete="current-password" required maxLength={128} readOnly={isSubmitting} aria-invalid={!!errors.password} aria-describedby={errors.password ? `${id}-password-error` : undefined} {...register('password')} />
      </Field>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={isSubmitting} className="w-full">{isSubmitting ? 'Đang đăng nhập…' : 'Đăng nhập'}</Button>
      <p className="text-xs leading-relaxed text-muted-foreground">Không có tài khoản mặc định. Tạo owner development theo hướng dẫn trong README; account và phiên được lưu trong PostgreSQL.</p>
    </form>
    <LearningInfo title="Đăng nhập và cookie" source="components/auth/auth-boundary.tsx · api/src/auth/">
      <p>useEffect kiểm tra phiên khi AuthBoundary được gắn và dọn listener khi gỡ. useState giữ người dùng và lỗi API; React Hook Form giữ lỗi từng trường và isSubmitting trong lúc chờ đăng nhập. register nối input native với form, zodResolver kiểm tra schema trước khi gọi API.</p>
      <p>Server tra account bền vững trong PostgreSQL, băm mật khẩu bằng scrypt và lưu SHA-256 của token session (không lưu raw token). Cookie HttpOnly có thời hạn 8 giờ; session vẫn hợp lệ qua API restart cho tới khi hết hạn hoặc bị thu hồi.</p>
      <pre className="overflow-x-auto rounded-lg bg-background p-3 text-xs"><code>{`const form = useForm({ resolver: zodResolver(loginSchema) });
// Input: {...form.register('username')}
// Form: onSubmit={form.handleSubmit(login)}
await api('/auth/login', {
  method: 'POST', body: JSON.stringify(values),
});
// Server đặt cookie HttpOnly; browser gửi cookie khi gọi /auth/me.`}</code></pre>
      <p>Guard backend kiểm tra phiên và role từng API. Context chỉ giúp hiển thị đúng giao diện; kiểm tra quyền ở UI không thay thế bảo vệ server.</p>
    </LearningInfo>
  </section>;
  return <AuthContext.Provider value={{ user, logout }}>{error && <p role="alert" className="bg-muted p-3 text-center text-destructive">{error}</p>}{children}</AuthContext.Provider>;
}
export function UserMenu() {
  const { user, logout } = useAuth();
  return <div className="flex flex-wrap items-center gap-3 text-sm"><span>{user.name} <span className="text-muted-foreground">· {user.role}</span></span><button className="rounded-lg border px-3 py-2 hover:bg-muted" onClick={logout}>Đăng xuất</button></div>;
}
