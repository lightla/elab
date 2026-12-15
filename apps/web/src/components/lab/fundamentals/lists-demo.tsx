'use client';

import { useId, useState } from 'react';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type Item = { id: string; title: string };
function ListRow({ item, onRemove }: { item: Item; onRemove: (id: string) => void }) {
  const [done, setDone] = useState(false);
  return <li className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3">
    <Button variant="outline" aria-pressed={done} onClick={() => setDone(value => !value)}>{done ? 'Đã học' : 'Chưa học'}: {item.title}</Button>
    <code className="text-xs text-muted-foreground">{item.id}</code>
    <Button variant="ghost" aria-label={`Xóa ${item.title}`} onClick={() => onRemove(item.id)}>Xóa</Button>
  </li>;
}

export function ListsDemo() {
  const id = useId();
  const [title, setTitle] = useState('');
  const [items, setItems] = useState<Item[]>([{ id: 'seed-props', title: 'Props' }, { id: 'seed-state', title: 'State' }]);
  return <section aria-label="Demo danh sách và key" className="space-y-4">
    <form className="space-y-3" onSubmit={event => {
      event.preventDefault();
      if (!title.trim()) return;
      // Tạo ID trong event một lần; không tạo trong render hoặc updater thuần.
      const item = { id: crypto.randomUUID(), title: title.trim() };
      setItems(previous => [...previous, item]);
      setTitle('');
    }}>
      <Field id={id} label="Chủ đề mới"><Input id={id} value={title} maxLength={60} onChange={event => setTitle(event.target.value)} /></Field>
      <Button type="submit" disabled={!title.trim()}>Thêm chủ đề</Button>
    </form>
    <Button variant="outline" disabled={items.length < 2} onClick={() => setItems(previous => [...previous].reverse())}>Đảo thứ tự</Button>
    <ul className="space-y-2">{items.map(item => <ListRow key={item.id} item={item} onRemove={removedId => setItems(previous => previous.filter(entry => entry.id !== removedId))} />)}</ul>
    <p role="status">{items.length ? `${items.length} chủ đề` : 'Danh sách trống. Hãy thêm chủ đề.'}</p>
    <LearningInfo title="ID bền vững giữ đúng hàng" source="apps/web/src/components/lab/fundamentals/lists-demo.tsx">
      <p>Đánh dấu một hàng rồi đảo thứ tự hoặc xóa hàng khác: state Đã học đi theo ID. key giúp React nhận diện sibling qua các render; index có thể gắn nhầm state khi thứ tự đổi. key không được truyền thành prop nên hàng vẫn nhận item.id riêng. Xóa hàng làm mất state cục bộ của hàng đó.</p>
    </LearningInfo>
  </section>;
}
