'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';

type CounterContextValue = { count: number; tone: 'muted' | 'accent'; increment: () => void; toggleTone: () => void };
const CounterContext = createContext<CounterContextValue | null>(null);
function CounterProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  const [tone, setTone] = useState<'muted' | 'accent'>('muted');
  // Mỗi provider sở hữu state riêng; không ghi class/theme lên document.
  return <CounterContext.Provider value={{ count, tone, increment: () => setCount(value => value + 1), toggleTone: () => setTone(value => value === 'muted' ? 'accent' : 'muted') }}>{children}</CounterContext.Provider>;
}
function useCounter() {
  const value = useContext(CounterContext);
  if (!value) throw new Error('Counter consumer cần CounterProvider.');
  return value;
}
function CounterBadge() {
  const { count, tone } = useCounter();
  return <p role="status" className={`rounded-lg p-3 ${tone === 'accent' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>Badge: {count} · {tone}</p>;
}
function CounterControls() {
  const { increment, toggleTone } = useCounter();
  return <div className="flex flex-wrap gap-2"><Button onClick={increment}>Tăng trong vùng này</Button><Button variant="outline" onClick={toggleTone}>Đổi màu badge</Button></div>;
}
function CounterPanel({ title }: { title: string }) {
  // Panel không cần nhận/chuyển tiếp count: hai con đọc provider gần nhất.
  return <article className="space-y-3 rounded-xl border border-border bg-card p-4"><h3 className="font-semibold">{title}</h3><CounterBadge /><CounterControls /></article>;
}
export function ContextDemo() {
  return <section aria-label="Demo context có phạm vi" className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-2"><CounterProvider><CounterPanel title="Provider A" /></CounterProvider><CounterProvider><CounterPanel title="Provider B" /></CounterProvider></div>
    <LearningInfo title="Context theo cây component" source="apps/web/src/components/lab/fundamentals/context-demo.tsx">
      <p>Badge và controls dùng chung state của provider gần nhất mà không truyền props qua panel. Hai provider độc lập: tăng A không tăng B. Màu chỉ áp dụng badge, không đổi theme toàn app. Context chuyển dữ liệu; useState trong provider mới giữ dữ liệu. Props vẫn phù hợp cho dữ liệu chỉ đi một tầng.</p>
    </LearningInfo>
  </section>;
}
