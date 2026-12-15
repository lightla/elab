'use client';

import { useId, useState } from 'react';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

const topics = [{ id: 'props', title: 'Props', completed: true }, { id: 'events', title: 'Events', completed: false }, { id: 'context', title: 'Context', completed: false }, { id: 'refs', title: 'Refs', completed: true }];
export function DerivedStateDemo() {
  const id = useId();
  const [query, setQuery] = useState('');
  const [onlyPending, setOnlyPending] = useState(false);
  // Chỉ giữ lựa chọn người dùng; kết quả tính từ nguồn hiện tại để không bị lệch đồng bộ.
  const normalizedQuery = query.trim().toLowerCase();
  const visibleTopics = topics.filter(topic => topic.title.toLowerCase().includes(normalizedQuery) && (!onlyPending || !topic.completed));
  return <section aria-label="Demo derived state" className="space-y-4">
    <Field id={id} label="Tìm chủ đề"><Input id={id} value={query} onChange={event => setQuery(event.target.value)} /></Field>
    <div className="flex flex-wrap gap-2"><Button variant="outline" aria-pressed={onlyPending} onClick={() => setOnlyPending(value => !value)}>Chỉ bài chưa học: {onlyPending ? 'bật' : 'tắt'}</Button><Button variant="outline" onClick={() => { setQuery(''); setOnlyPending(false); }}>Xóa bộ lọc</Button></div>
    <p role="status">{visibleTopics.length}/{topics.length} chủ đề phù hợp</p>
    <ul className="space-y-2">{visibleTopics.map(topic => <li key={topic.id} className="rounded-lg bg-muted p-3">{topic.title} · {topic.completed ? 'Đã học' : 'Chưa học'}</li>)}</ul>
    {visibleTopics.length === 0 && <p>Không có kết quả. Thử xóa bộ lọc.</p>}
    <LearningInfo title="Tính từ state, không đồng bộ bằng effect" source="apps/web/src/components/lab/fundamentals/derived-state-demo.tsx">
      <p>query và onlyPending là state gốc. Danh sách và số kết quả tính ngay trong render, không cần state thứ hai hay effect set kết quả. Bốn hàng rất rẻ nên chưa cần useMemo. Với phép tính thật sự tốn kém đã đo, useMemo có thể cache theo dependencies; đó là tối ưu hiệu năng, không phải điều kiện để kết quả đúng.</p>
    </LearningInfo>
  </section>;
}
