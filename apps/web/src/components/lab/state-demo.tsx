'use client';

import { useId, useReducer, useState } from 'react';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type CounterAction = { type: 'increase' | 'decrease'; step: number } | { type: 'reset' };

// Reducer thuần: chỉ tính state mới, không sửa state cũ hay gây side effect.
function counterReducer(count: number, action: CounterAction): number {
  if (action.type === 'reset') return 0;
  return Math.max(0, count + (action.type === 'increase' ? action.step : -action.step));
}

export function StateDemo() {
  const id = useId();
  // Giá trị đơn giản dùng useState; nhiều hành động chung một quy tắc dùng reducer.
  const [step, setStep] = useState(1);
  const [count, dispatch] = useReducer(counterReducer, 0);
  return (
    <section aria-label="Demo state và reducer" className="space-y-4">
      <Field id={id} label="Bước thay đổi (1–100)"><Input id={id} type="number" min={1} max={100} step={1} value={step} onChange={(event) => {
        const value = event.target.valueAsNumber;
        setStep(Number.isFinite(value) ? Math.min(100, Math.max(1, Math.trunc(value))) : 1);
      }} /></Field>
      <p role="status" className="rounded-xl border border-border bg-card p-4 text-lg">Bộ đếm: {count}</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => dispatch({ type: 'increase', step })}>Tăng {step}</Button>
        <Button type="button" variant="outline" disabled={count === 0} onClick={() => dispatch({ type: 'decrease', step })}>Giảm {step}</Button>
        <Button type="button" variant="secondary" onClick={() => dispatch({ type: 'reset' })}>Đặt lại</Button>
      </div>
      <LearningInfo title="useState và useReducer" source="apps/web/src/components/lab/state-demo.tsx">
        <p>useState giữ bước thay đổi. useReducer tập trung tăng, giảm và reset vào một hàm thuần, luôn chặn kết quả dưới 0. Reset bộ đếm không thay đổi bước đã chọn.</p>
      </LearningInfo>
    </section>
  );
}
