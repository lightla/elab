'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { LearningInfo } from '@/components/learning/learning-info';

export function useCounter(initial = 0) {
  const [count, setCount] = useState(initial);
  // Chia sẻ logic, không chia sẻ state: mỗi lần gọi hook thuộc một instance React.
  return { count, increase: () => setCount(n => n + 1), reset: () => setCount(initial) };
}

function Counter({ name, initial }: { name: string; initial: number }) {
  const counter = useCounter(initial);
  return <section className="space-y-3 rounded-xl border border-border bg-card p-4">
    <h3>{name} · <output aria-live="polite">{counter.count}</output></h3>
    <div className="flex flex-wrap gap-2">
      <Button onClick={counter.increase}>Tăng {name}</Button>
      <Button variant="outline" onClick={counter.reset}>Reset {name} về {initial}</Button>
    </div>
  </section>;
}

export function CustomHooksDemo() {
  const [generation, setGeneration] = useState(0);
  return <div className="space-y-4">
    <div key={generation} className="grid gap-4 sm:grid-cols-2"><Counter name="A" initial={0} /><Counter name="B" initial={10} /></div>
    <Button variant="secondary" onClick={() => setGeneration(n => n + 1)}>Remount cả hai</Button>
    <LearningInfo title="Hook và ranh giới state" source="components/lab/practice/custom-hooks-demo.tsx">
      <p>Tăng A không đổi B. Reset chỉ đổi instance tương ứng. Đổi key của cây cha hủy cả hai instance và khởi tạo lại A = 0, B = 10.</p>
      <p>Hook tái sử dụng quy tắc; muốn chia sẻ dữ liệu phải nâng state lên cha hoặc dùng context.</p>
    </LearningInfo>
  </div>;
}
