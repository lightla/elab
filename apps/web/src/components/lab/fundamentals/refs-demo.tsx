'use client';

import { useId, useRef, useState } from 'react';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export function RefsDemo() {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const clicksRef = useRef(0);
  const [visibleClicks, setVisibleClicks] = useState(0);
  const [text, setText] = useState('');
  return <section aria-label="Demo refs và state" className="space-y-4">
    <Field id={id} label="Ô nhập được focus qua ref"><Input id={id} ref={inputRef} value={text} onChange={event => setText(event.target.value)} /></Field>
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => inputRef.current?.focus()}>Focus ô nhập</Button>
      <Button variant="outline" onClick={() => { clicksRef.current += 1; }}>Tăng ref ẩn</Button>
      <Button variant="outline" onClick={() => setVisibleClicks(clicksRef.current)}>Đọc ref vào state</Button>
    </div>
    <p role="status" className="rounded-xl bg-muted p-4">Snapshot ref đã đọc: {visibleClicks}. Nội dung state: {text || '(trống)'}</p>
    <LearningInfo title="Ref giữ giá trị, state cập nhật UI" source="apps/web/src/components/lab/fundamentals/refs-demo.tsx">
      <p>Bấm Tăng ref ẩn nhiều lần rồi Đọc ref vào state. Đổi current không yêu cầu render; state mới là dữ liệu dùng hiển thị. Chỉ đọc/ghi ref trong handler ở đây, không đọc ref trong render. Ref DOM dành cho thao tác như focus, không thay state quản lý nội dung input.</p>
    </LearningInfo>
  </section>;
}
