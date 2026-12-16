'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { captureCount, toggleStudyItem } from './data-helpers';
import type { StudyItem } from './data-helpers';

const initialItems: StudyItem[] = [
  { id: 1, title: 'Đọc HTML', progress: { done: false } },
  { id: 2, title: 'Thử CSS', progress: { done: false } },
];

export function ClosuresDemo() {
  const [count, setCount] = useState(0);
  // Lazy initializer trả về function cần lưu. Setter cũng phải bọc để không gọi nó như updater.
  const [readSnapshot, setReadSnapshot] = useState<() => number>(() => captureCount(0));
  const [result, setResult] = useState('Chưa gọi closure.');
  return <div className="space-y-3">
    <p>Giá trị hiện tại: {count}. Closure đang giữ snapshot: {readSnapshot()}.</p>
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => setCount(value => value + 1)}>Tăng giá trị hiện tại</Button>
      <Button variant="outline" onClick={() => setReadSnapshot(() => captureCount(count))}>Chụp closure mới</Button>
      <Button variant="outline" onClick={() => setResult(`Closure trả ${readSnapshot()}, handler hiện tại thấy ${count}.`)}>Gọi closure đã chụp</Button>
    </div>
    <p role="status">{result}</p>
    <p>Ở đây mỗi lần gọi captureCount tạo binding tham số mới cho một số. Closure nói chung giữ truy cập lexical binding, không tự deep-clone object.</p>
  </div>;
}

export function ImmutableDataDemo() {
  // Giữ snapshot trước cập nhật để thấy map/spread không làm đổi dữ liệu cũ.
  const [items, setItems] = useState(initialItems);
  const [before, setBefore] = useState(initialItems);
  function update(next: StudyItem[]) { setBefore(items); setItems(next); }
  return <div className="space-y-3">
    <ul className="space-y-2">{items.map(item => <li className="flex flex-wrap items-center gap-3" key={item.id}>
      <span>{item.title}: {item.progress.done ? 'đã xong' : 'chưa xong'}</span>
      <Button variant="outline" onClick={() => update(toggleStudyItem(items, item.id))}>Đổi trạng thái {item.title}</Button>
      <Button variant="outline" onClick={() => update(items.filter(value => value.id !== item.id))}>Xóa {item.title}</Button>
    </li>)}</ul>
    <Button onClick={() => update(initialItems)}>Đặt lại danh sách</Button>
    <p>map tạo array mới; spread sao chép từng tầng cần đổi; phần tử không đổi giữ cùng reference. filter tạo array khi xóa.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      <pre className="overflow-auto rounded bg-muted p-3 text-xs" aria-label="Snapshot trước cập nhật">Trước: {JSON.stringify(before, null, 2)}</pre>
      <pre className="overflow-auto rounded bg-muted p-3 text-xs" aria-label="Dữ liệu sau cập nhật">Sau: {JSON.stringify(items, null, 2)}</pre>
    </div>
  </div>;
}
