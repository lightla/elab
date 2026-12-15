'use client';
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api, ApiError } from '@/lib/api';
import type { components } from '@/lib/generated/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Field } from '@/components/ui/field';
import { LearningInfo } from '@/components/learning/learning-info';
import { noteListOptions, noteKeys } from '@/features/notes/note-queries';

type Note = components['schemas']['NoteDto'];
const schema = z.object({ title: z.string().trim().min(1, 'Nhập tiêu đề.').max(120, 'Tối đa 120 ký tự.'), content: z.string().max(2000, 'Tối đa 2000 ký tự.') });
type Values = z.infer<typeof schema>;
export function NotesDemo() {
  // Một QueryClient cho mỗi phiên mount; không tạo mới mỗi lần render hoặc chia cache giữa request SSR.
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 15000, retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 1 } } }));
  return <QueryClientProvider client={client}><NotesPanel /></QueryClientProvider>;
}
function NotesPanel() {
  const client = useQueryClient();
  const [simulateError, setSimulateError] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const [notice, setNotice] = useState('');
  // Query quản lý server state/cache/loading/retry; không tự viết useEffect để tải danh sách.
  // Key chứa mọi tham số ảnh hưởng dữ liệu. Signal được chuyển cho fetch để hủy request.
  const notes = useQuery({ ...noteListOptions(simulateError), retry: simulateError ? false : undefined });
  const mutation = useMutation({
    mutationFn: ({ path, method, body }: { path: string; method: string; body?: unknown }) => api(path, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: noteKeys.all }); },
  });
  async function save(values: Values) {
    setNotice('');
    try { await mutation.mutateAsync({ path: editing ? `/lab/notes/${editing.id}` : '/lab/notes', method: editing ? 'PATCH' : 'POST', body: values }); setEditing(null); setNotice('Server đã lưu ghi chú.'); return true; }
    catch { return false; }
  }
  return <div className="space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Ghi chú thực hành · Nest API thật</h2><div className="flex flex-wrap gap-2"><Button variant="outline" disabled={notes.isFetching} onClick={() => notes.refetch()}>Tải lại</Button><Button variant="outline" onClick={() => setSimulateError((value) => !value)}>{simulateError ? 'Tắt mô phỏng lỗi' : 'Mô phỏng HTTP 503'}</Button></div></div>
    <p className="text-sm text-muted-foreground">Dữ liệu dùng chung trong bộ nhớ API local; restart backend sẽ reset. Đây không phải dịch vụ lưu ghi chú cá nhân.</p>
    {notes.isPending && <p role="status">Đang tải ghi chú…</p>}
    {notes.error && <div role="alert" className="rounded-lg border border-destructive/40 p-4 text-sm text-destructive">{notes.error.message} {simulateError ? 'Tắt mô phỏng lỗi để tải lại bình thường.' : 'Kiểm tra API và bấm Tải lại.'}</div>}
    {mutation.error && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}
    {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_280px]"><div className="space-y-3">{notes.data?.length === 0 && <p>Chưa có ghi chú. Tạo ghi chú đầu tiên ở form bên cạnh.</p>}{notes.data?.map((note) => <article key={note.id} className="space-y-3 rounded-xl border bg-background p-4"><div className="flex items-start gap-3"><input aria-label={`Hoàn thành ${note.title}`} type="checkbox" checked={note.completed} disabled={mutation.isPending} className="mt-1" onChange={() => { setNotice(''); mutation.mutate({ path: `/lab/notes/${note.id}`, method: 'PATCH', body: { completed: !note.completed } }); }} /><div className="min-w-0"><h3 className={`break-words font-medium ${note.completed ? 'text-muted-foreground line-through' : ''}`}>{note.title}</h3><p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{note.content}</p></div></div><div className="flex gap-2"><Button size="sm" variant="outline" disabled={mutation.isPending} onClick={() => { mutation.reset(); setEditing(note); }}>Sửa</Button><Button size="sm" variant="destructive" disabled={mutation.isPending} onClick={() => { if (window.confirm(`Xóa ghi chú “${note.title}”?`)) mutation.mutate({ path: `/lab/notes/${note.id}`, method: 'DELETE' }, { onSuccess: () => { if (editing?.id === note.id) setEditing(null); setNotice('Đã xóa ghi chú.'); } }); }}>Xóa</Button></div></article>)}</div>
      <NoteEditor key={editing?.id ?? 'new'} editing={editing} save={save} cancel={() => setEditing(null)} />
    </div>
    <LearningInfo title="TanStack Query + React Hook Form" source="components/lab/notes-demo.tsx · lib/generated/api.d.ts"><p>useQuery giữ dữ liệu server, cache và trạng thái request. useMutation ghi dữ liệu rồi invalidateQueries để tải nguồn thật. Chưa dùng optimistic update vì muốn quan sát kết quả server trước, không phải viết rollback.</p><p>React Hook Form quản lý form; Zod kiểm tra đầu vào. Kiểu Note được generate từ Swagger, không khai báo tay. Query chuyển AbortSignal vào fetch để dọn request khi không còn dùng.</p></LearningInfo>
  </div>;
}
function NoteEditor({ editing, save, cancel }: { editing: Note | null; save: (values: Values) => Promise<boolean>; cancel: () => void }) {
  const id = useId();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { title: editing?.title ?? '', content: editing?.content ?? '' } });
  return <form noValidate className="space-y-4 rounded-xl border bg-background p-4" onSubmit={handleSubmit(async (values) => { if (await save(values)) reset({ title: '', content: '' }); })}><h3 className="font-semibold">{editing ? 'Sửa ghi chú' : 'Ghi chú mới'}</h3><Field id={`${id}-title`} label="Tiêu đề" error={errors.title?.message}><Input id={`${id}-title`} aria-invalid={!!errors.title} aria-describedby={errors.title ? `${id}-title-error` : undefined} {...register('title')} /></Field><Field id={`${id}-content`} label="Nội dung" error={errors.content?.message}><Textarea id={`${id}-content`} rows={3} aria-invalid={!!errors.content} aria-describedby={errors.content ? `${id}-content-error` : undefined} {...register('content')} /></Field><div className="flex flex-wrap gap-2"><Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Đang lưu…' : 'Lưu ghi chú'}</Button>{editing && <Button variant="outline" disabled={isSubmitting} onClick={cancel}>Hủy</Button>}</div></form>;
}
