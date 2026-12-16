'use client';

import { useActionState, useId, useOptimistic, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLocalRequest } from './local-request';

type Result = { message: string; error: boolean };
const initial: Result = { message: 'Chưa gửi dữ liệu local.', error: false };

function StatusButton() {
  // Phải là component con bên trong form; đọc form gần nhất, không phải form cùng component.
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending}>{pending ? 'Đang gửi local…' : 'Gửi bằng trạng thái form'}</Button>;
}

function LocalActionForm({ statusButton }: { statusButton: boolean }) {
  const id = useId();
  const wait = useLocalRequest();
  // Action nhận previousState trước FormData; lỗi dự kiến trả thành state để sửa lại.
  const [result, action, pending] = useActionState(async (_previous: Result, data: FormData): Promise<Result> => {
    const name = String(data.get('name') ?? '').trim();
    const fail = data.has('fail');
    if (!await wait()) return initial;
    if (fail) return { message: 'Lỗi xử lý giả lập local. Thử bỏ chọn lỗi rồi gửi lại.', error: true };
    if (name.length < 2) return { message: 'Tên cần ít nhất 2 ký tự sau khi bỏ khoảng trắng.', error: true };
    return { message: `Đã xác nhận local: ${name}.`, error: false };
  }, initial);
  return <form action={action} className="space-y-3" aria-busy={pending}>
    <label htmlFor={id}>Tên cần xác nhận local</label>
    <Input id={id} name="name" required defaultValue="An" disabled={pending} aria-invalid={result.error} aria-describedby={`${id}-result`} />
    <label className="flex items-center gap-2"><input type="checkbox" name="fail" disabled={pending} />Mô phỏng lỗi xử lý (không có server thật)</label>
    <div className="flex flex-wrap gap-2">{statusButton ? <StatusButton /> : <Button type="submit" disabled={pending}>{pending ? 'Đang xác nhận local…' : 'Xác nhận tên local'}</Button>}</div>
    <p id={`${id}-result`} role={result.error ? 'alert' : 'status'}>{result.message}</p>
    <p className="text-sm text-muted-foreground">Chờ 900 ms bằng timer local. Form Action hoàn tất bình thường sẽ reset input uncontrolled, kể cả khi trả state lỗi; thông báo lỗi vẫn giữ để đọc.</p>
  </form>;
}

export function ActionDemo({ statusButton = false }: { statusButton?: boolean }) {
  const [version, setVersion] = useState(0);
  // Đổi key từ handler remount cả state Action và form; cleanup hủy timer đang chờ.
  return <div className="space-y-3"><LocalActionForm key={version} statusButton={statusButton} /><Button variant="outline" onClick={() => setVersion(value => value + 1)}>Đặt lại form và kết quả</Button></div>;
}

function OptimisticCounter() {
  const wait = useLocalRequest();
  const id = useId();
  const [confirmed, setConfirmed] = useState(0);
  const [optimistic, addOptimistic] = useOptimistic(confirmed, (count: number, amount: number) => count + amount);
  const [result, action, pending] = useActionState(async (_previous: Result, data: FormData): Promise<Result> => {
    // form action tạo Action context; không gọi optimistic setter từ onClick thông thường.
    addOptimistic(1);
    if (!await wait()) return initial;
    if (data.has('fail')) return { message: 'Local từ chối: số tạm tự rollback về số xác nhận.', error: true };
    setConfirmed(value => value + 1);
    return { message: 'Local xác nhận thành công.', error: false };
  }, initial);
  return <form action={action} className="space-y-3" aria-busy={pending}>
    <p role="status">Số hiển thị: {optimistic} · Số đã xác nhận: {confirmed}{pending ? ' · Đang chờ local…' : ''}</p>
    <label htmlFor={id} className="flex items-center gap-2"><input id={id} type="checkbox" name="fail" disabled={pending} />Mô phỏng thất bại để xem rollback</label>
    <Button type="submit" disabled={pending}>Tăng lạc quan local</Button>
    <p role={result.error ? 'alert' : 'status'}>{result.message}</p>
    <p className="text-sm text-muted-foreground">State gốc chỉ tăng khi local thành công; optimistic layer kết thúc cùng Action. Không gửi API.</p>
  </form>;
}

export function OptimisticDemo() {
  const [version, setVersion] = useState(0);
  return <div className="space-y-3"><OptimisticCounter key={version} /><Button variant="outline" onClick={() => setVersion(value => value + 1)}>Đặt lại bộ đếm lạc quan</Button></div>;
}
