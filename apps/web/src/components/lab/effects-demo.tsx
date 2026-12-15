'use client';

import { useEffect, useId, useState } from 'react';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';

function IntervalCounter() {
  const id = useId();
  const [ticks, setTicks] = useState(0);
  const [running, setRunning] = useState(false);
  const [period, setPeriod] = useState(1000);
  // Interval là tài nguyên bên ngoài React nên cần effect và cleanup khi đổi deps/unmount.
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setTicks((value) => value + 1), period);
    return () => window.clearInterval(timer);
  }, [running, period]);

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4">
      <p role="status">Số nhịp: {ticks} · {running ? 'Đang chạy' : 'Đã dừng'}</p>
      <label htmlFor={id} className="block text-sm font-medium">Chu kỳ</label>
      <select id={id} className="rounded-lg border border-input bg-background p-2 text-foreground" value={period} onChange={(event) => setPeriod(Number(event.target.value))}>
        <option value={500}>0,5 giây</option><option value={1000}>1 giây</option><option value={2000}>2 giây</option>
      </select>
      <div><Button type="button" aria-pressed={running} onClick={() => setRunning((value) => !value)}>{running ? 'Dừng' : 'Chạy'}</Button></div>
    </div>
  );
}

export function EffectsDemo() {
  const [mounted, setMounted] = useState(true);
  return (
    <section aria-label="Demo effect và cleanup" className="space-y-4">
      <Button type="button" variant="outline" aria-pressed={mounted} onClick={() => setMounted((value) => !value)}>{mounted ? 'Gỡ bộ đếm (unmount)' : 'Gắn lại bộ đếm'}</Button>
      {mounted ? <IntervalCounter /> : <p role="status">Đã gỡ bộ đếm và dọn interval. Gắn lại sẽ bắt đầu từ 0.</p>}
      <LearningInfo title="useEffect và vòng đời" source="apps/web/src/components/lab/effects-demo.tsx">
        <p>Effect đồng bộ interval với trạng thái chạy và chu kỳ. React gọi cleanup trước khi chạy lại effect và khi unmount, kể cả chu kỳ kiểm tra của Strict Mode. Cập nhật state bằng hàm giúp callback luôn dùng số nhịp mới nhất.</p>
      </LearningInfo>
    </section>
  );
}
