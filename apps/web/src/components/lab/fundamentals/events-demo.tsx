'use client';

import { useState } from 'react';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';

export function EventsDemo() {
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState('Chọn một cách cập nhật.');
  function addThree() {
    // Updater thuần nối tiếp nhau trong queue, không ghi log hoặc đổi state khác bên trong.
    setCount(previous => previous + 1);
    setCount(previous => previous + 1);
    setCount(previous => previous + 1);
    setMessage(`Handler đọc snapshot ${count}; kết quả sau commit là ${count + 3}.`);
  }
  function snapshotExample() {
    // Cố ý minh họa ba replacement cùng đọc snapshot, không phải cách tăng ba lần.
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    setMessage(`Ba replacement cùng dùng ${count} + 1 nên chỉ tăng 1.`);
  }
  return <section aria-label="Demo events và batching" className="space-y-4">
    <p className="text-2xl font-semibold">Bộ đếm: {count}</p>
    <div className="flex flex-wrap gap-2">
      <Button onClick={addThree}>Tăng 3 bằng updater</Button>
      <Button variant="outline" onClick={snapshotExample}>Thử snapshot: chỉ tăng 1</Button>
      <Button variant="outline" onClick={() => { setCount(0); setMessage('Đã đặt lại.'); }}>Đặt lại</Button>
    </div>
    <p role="status" className="rounded-xl bg-muted p-4">{message}</p>
    <LearningInfo title="Handler, snapshot và batching" source="apps/web/src/components/lab/fundamentals/events-demo.tsx">
      <p>Truyền hàm vào onClick để chạy khi bấm. React gom các cập nhật trong handler; biến count vẫn là snapshot của render hiện tại. Khi giá trị mới phụ thuộc giá trị trước, dùng functional updater. Batching không có nghĩa bỏ mất các updater.</p>
    </LearningInfo>
  </section>;
}
