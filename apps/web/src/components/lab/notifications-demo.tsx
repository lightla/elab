'use client';
import { useState, type CSSProperties } from 'react';
import { toast, Toaster } from 'sonner';
import { Button } from '@/components/ui/button';
import { LearningInfo } from '@/components/learning/learning-info';
export function NotificationsDemo() {
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState('Chưa thử thao tác.');
  async function save(fail: boolean) {
    setBusy(true);
    try {
      // Delay giả lập để học toast.promise, không tuyên bố đã lưu backend.
      const request = new Promise<void>((resolve, reject) => setTimeout(() => fail ? reject(new Error('Lỗi mô phỏng')) : resolve(), 700));
      toast.promise(request, { loading: 'Đang mô phỏng lưu…', success: 'Demo thành công!', error: 'Demo thất bại, thử lại.' });
      await request; setLast('Mô phỏng thành công. Không có dữ liệu nào được lưu.');
    } catch { setLast('Mô phỏng thất bại. Có thể thử lại.'); }
    finally { setBusy(false); }
  }
  return <div className="space-y-4"><Toaster closeButton theme="light" style={{ '--normal-bg': 'var(--card)', '--normal-text': 'var(--foreground)', '--normal-border': 'var(--border)' } as CSSProperties} toastOptions={{ style: { background: 'var(--card)', color: 'var(--foreground)', borderColor: 'var(--border)' } }} /><h2 className="text-lg font-semibold">Phản hồi sau thao tác bằng Sonner</h2><div className="flex flex-wrap gap-3"><Button disabled={busy} onClick={() => save(false)}>Thử lưu thành công</Button><Button variant="outline" disabled={busy} onClick={() => save(true)}>Thử lưu thất bại</Button><Button variant="secondary" onClick={() => toast.info('Toast là thông báo ngắn; lỗi form vẫn nên ở cạnh input.')}>Thông tin</Button></div><p role="status" className="rounded-lg border bg-background p-4 text-sm">{last}</p><LearningInfo title="Sonner dùng khi nào?" source="components/lab/notifications-demo.tsx"><p>Sonner quản lý hiển thị/đóng/hàng đợi thông báo. toast.promise nối pending/success/error với một Promise, không thay API request hay validation. App thật thường đặt Toaster một lần trong provider; Lab đặt tại demo để không thêm toast vào mọi bài.</p><p>Không dùng toast làm nơi duy nhất chứa lỗi quan trọng vì nó sẽ biến mất. Demo giữ kết quả trong role=status, form vẫn giữ lỗi cạnh trường.</p></LearningInfo></div>;
}
