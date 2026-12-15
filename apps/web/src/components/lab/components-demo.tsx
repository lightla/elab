'use client';

import { useId, useState, type ReactNode } from 'react';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

function DemoCard({ title, children }: { title: string; children: ReactNode }) {
  return <article className="space-y-2 rounded-xl border border-border bg-card p-4"><h3 className="font-semibold">{title}</h3>{children}</article>;
}

export function ComponentsDemo() {
  const id = useId();
  // State ở cha vì cha điều khiển dữ liệu; card chỉ nhận props để dễ tái sử dụng.
  const [title, setTitle] = useState('Góc học tập');
  const [showDetails, setShowDetails] = useState(true);
  return (
    <section aria-label="Demo component và props" className="space-y-4">
      <Field id={id} label="Tiêu đề card"><Input id={id} value={title} onChange={(event) => setTitle(event.target.value)} /></Field>
      <Button type="button" variant="outline" aria-pressed={showDetails} onClick={() => setShowDetails((value) => !value)}>Bật/tắt nội dung con</Button>
      <DemoCard title={title}>{showDetails ? <p>Nội dung này được cha truyền qua children.</p> : <p className="text-muted-foreground">Nội dung con đã được ẩn.</p>}</DemoCard>
      <LearningInfo title="Component, props và children" source="apps/web/src/components/lab/components-demo.tsx">
        <p>useState giúp cha nhớ tiêu đề và lựa chọn hiển thị qua mỗi lần render. Props truyền dữ liệu xuống card; children cho phép cha ghép nội dung bên trong card.</p>
      </LearningInfo>
    </section>
  );
}
