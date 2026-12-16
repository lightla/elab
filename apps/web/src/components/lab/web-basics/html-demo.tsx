'use client';

import { useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function SemanticHtmlDemo() {
  const id = useId();
  // State giữ phản hồi local; HTML đảm nhận submit/validation và bàn phím.
  const [message, setMessage] = useState('Chưa gửi form local.');
  return <div className="space-y-4">
    <p>Link điều hướng; button thực hiện hành động; form gom dữ liệu và hỗ trợ Enter.</p>
    <a className="text-primary underline focus-visible:outline-2" href="#semantic-result">Đi tới kết quả form</a>
    <form className="space-y-3" onSubmit={event => {
      event.preventDefault();
      const name = String(new FormData(event.currentTarget).get('name') ?? '').trim();
      setMessage(name ? `Đã nhận tên ${name} tại trình duyệt, chưa gửi server.` : 'Vui lòng nhập tên không chỉ gồm khoảng trắng.');
    }}>
      <label className="block" htmlFor={id}>Tên người học</label>
      <Input id={id} name="name" required maxLength={60} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Gửi form local</Button>
        <Button type="button" variant="outline" onClick={() => setMessage('Nút type=button không gửi form.')}>Thử nút hành động</Button>
      </div>
    </form>
    <p id="semantic-result" role="status" tabIndex={-1} className="rounded border border-border bg-muted p-3 focus-visible:outline-2">{message}</p>
  </div>;
}

export function AccessibilityDemo() {
  const id = useId();
  // Ref chỉ được đọc trong handler để focus DOM, không đọc/sửa khi render.
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [status, setStatus] = useState('Dùng Tab, Shift+Tab và Enter để thử form.');
  return <form className="space-y-3" noValidate onSubmit={event => {
    event.preventDefault();
    const valid = name.trim().length > 0;
    setInvalid(!valid);
    setStatus(valid ? `Đã xác nhận ${name.trim()} tại local.` : 'Chưa xác nhận: cần nhập tên.');
    if (!valid) input.current?.focus();
  }}>
    <label className="block" htmlFor={id}>Tên hiển thị (bắt buộc)</label>
    <Input ref={input} id={id} value={name} maxLength={60} aria-invalid={invalid} aria-describedby={`${id}-hint ${invalid ? `${id}-error` : ''}`} onChange={event => setName(event.target.value)} />
    <p id={`${id}-hint`} className="text-sm text-muted-foreground">Label có thể bấm; Tab theo thứ tự DOM, không dùng tabIndex dương.</p>
    {invalid && <p id={`${id}-error`} className="text-destructive">Nhập tên không chỉ gồm khoảng trắng.</p>}
    <div className="flex flex-wrap gap-2">
      <Button type="submit">Xác nhận tên</Button>
      <Button type="button" variant="outline" onClick={() => input.current?.focus()}>Đưa focus về tên</Button>
    </div>
    <p role="status" aria-atomic="true">{status}</p>
    <p className="text-sm text-muted-foreground">Thử với bàn phím và trình đọc màn hình thật; demo không chứng nhận toàn trang đạt WCAG.</p>
  </form>;
}
