'use client';
import { useState } from 'react';
// State ở layout giữ nguyên khi children đổi sang route con: minh họa persistence.
export function LessonFrame({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState(0);
  return <div><div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed px-4 py-3 text-xs text-muted-foreground"><span>Khung layout dùng chung trong chủ đề này</span><button className="rounded border px-3 py-2 text-foreground hover:bg-muted" onClick={() => setCount((value) => value + 1)}>Bộ đếm layout: {count}</button></div>{children}</div>;
}
