'use client';

import { memo, useDeferredValue, useEffect, useRef, useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function TransitionsDemo() {
  const [result, setResult] = useState('Chưa lưu');
  const [draft, setDraft] = useState('Bản nháp');
  const [pending, startTransition] = useTransition();
  const work = useRef<{ timer: ReturnType<typeof setTimeout>; finish: () => void } | null>(null);
  // WHY: kết thúc Promise khi hủy timer để Action không treo sau unmount.
  useEffect(() => () => { if (work.current) { clearTimeout(work.current.timer); work.current.finish(); work.current = null; } }, []);
  function save() {
    const snapshot = draft;
    startTransition(async () => {
      await new Promise<void>(resolve => { work.current = { timer: setTimeout(resolve, 900), finish: resolve }; });
      if (!work.current) return;
      work.current = null;
      // WHY: cập nhật sau await cần startTransition riêng theo API hiện tại.
      startTransition(() => setResult(`Đã lưu local: ${snapshot}`));
    });
  }
  return <div className="space-y-3"><label>Bản nháp (vẫn gõ khi chờ)<Input value={draft} onChange={e => setDraft(e.target.value)} /></label><Button disabled={pending} onClick={save}>Lưu local bằng Action</Button><p role="status">{pending ? 'Đang chờ Action local…' : result}</p><p>Timeout mô phỏng I/O local, không gửi backend. Transition không chuyển JS sang worker, không làm vòng lặp CPU hết chặn; input vẫn cập nhật khẩn cấp.</p></div>;
}

const rows = Array.from({ length: 180 }, (_, i) => `Chủ đề ${i + 1}: ${['React', 'Next.js', 'NestJS'][i % 3]}`);
const DeferredList = memo(function DeferredList({ query }: { query: string }) {
  const filtered = rows.filter(row => row.toLowerCase().includes(query.toLowerCase()));
  return <ul className="max-h-64 overflow-auto" aria-label="Kết quả lọc trễ">{filtered.map(row => <li key={row}>{row}</li>)}</ul>;
});
export function DeferredValueDemo() {
  const [query, setQuery] = useState('');
  // WHY: phần list được ưu tiên thấp hơn input; memo cho phép bỏ qua list ở lượt render khẩn cấp.
  const deferred = useDeferredValue(query);
  return <div className="space-y-3"><label>Tìm trong 180 mục local<Input value={query} onChange={e => setQuery(e.target.value)} /></label><p role="status">{query !== deferred ? 'Đang hiển thị kết quả cũ' : 'Kết quả đã bắt kịp'}</p><DeferredList query={deferred} /><p>Không phải debounce: không có khoảng chờ cố định, không giảm request tự động. Máy nhanh có thể không thấy trạng thái trễ; demo không cố làm chậm CPU.</p></div>;
}
