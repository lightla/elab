'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

function MeasuredBox({ expanded }: { expanded: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const output = useRef<HTMLOutputElement>(null);
  useLayoutEffect(() => {
    const node = box.current;
    const result = output.current;
    if (!node || !result) return;
    // Đo sau commit trước paint. Chỉ quản lý output rỗng và transform riêng,
    // không setState đồng bộ trong effect, không đổi kích thước box đang đo.
    const measure = () => {
      const { height } = node.getBoundingClientRect();
      result.textContent = `Chiều cao: ${Math.round(height)} px — đo trước paint`;
      result.style.transform = `translateY(${height + 8}px)`;
    };
    measure();
    window.addEventListener('resize', measure);
    // Gỡ listener và hoàn tác DOM để Strict Mode setup/cleanup có thể lặp lại.
    return () => {
      window.removeEventListener('resize', measure);
      result.textContent = '';
      result.style.removeProperty('transform');
    };
  }, [expanded]);
  return <div className="relative pb-16"><div ref={box} className="rounded-lg border border-border bg-muted p-4">Khối cần đo.{expanded && <p className="mt-4">Thêm một đoạn nội dung để chiều cao đổi theo bố cục thực tế.</p>}</div><output ref={output} className="absolute left-0 top-0 text-sm text-primary" aria-live="polite" /></div>;
}

export function LayoutDemo() {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  return <div className="space-y-3"><p>Chỉ mount phần đo sau thao tác trong browser; server không có layout để đo. Resize cửa sổ để đo lại.</p><div className="flex flex-wrap gap-2"><Button onClick={() => setVisible(value => !value)}>{visible ? 'Ẩn phần đo' : 'Mở phần đo'}</Button><Button variant="outline" disabled={!visible} onClick={() => setExpanded(value => !value)}>Đổi chiều cao</Button></div>{visible && <MeasuredBox expanded={expanded} />}</div>;
}
