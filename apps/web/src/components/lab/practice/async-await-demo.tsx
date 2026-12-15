'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { LearningInfo } from '@/components/learning/learning-info';

function delayResult(name: string, ms: number, signal: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const abort = () => { clearTimeout(timer); reject(new Error('Đã hủy')); };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve(`${name}: ${ms} ms`);
    }, ms);
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) abort();
  });
}

function AsyncRunner() {
  const current = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('Chưa chạy');
  useEffect(() => () => { current.current?.abort(); }, []);

  async function run(parallel: boolean) {
    if (current.current) return;
    const controller = new AbortController();
    current.current = controller;
    setBusy(true);
    setResult('Đang chạy hai tác vụ giả lập…');
    const started = performance.now();
    try {
      // Chỉ bắt đầu B sau A ở nhánh tuần tự; Promise.all bắt đầu cả hai ngay.
      const values = parallel
        ? await Promise.all([delayResult('A', 400, controller.signal), delayResult('B', 700, controller.signal)])
        : [await delayResult('A', 400, controller.signal), await delayResult('B', 700, controller.signal)];
      if (!controller.signal.aborted) setResult(`${parallel ? 'Song song' : 'Tuần tự'}: ${values.join(' → ')}. Tổng thực tế ${Math.round(performance.now() - started)} ms.`);
    } catch (error) {
      if (!controller.signal.aborted) setResult(error instanceof Error ? error.message : 'Lỗi tác vụ');
    } finally {
      // Cleanup abort trước unmount: mọi nhánh cập nhật state đều kiểm tra signal.
      if (!controller.signal.aborted) { current.current = null; setBusy(false); }
    }
  }
  return <section className="space-y-3 rounded-xl border border-border bg-card p-4" aria-busy={busy}>
    <p>Timer giả lập, không gọi mạng: A = 400 ms, B = 700 ms.</p>
    <div className="flex flex-wrap gap-2"><Button disabled={busy} onClick={() => void run(false)}>Chạy tuần tự</Button><Button disabled={busy} onClick={() => void run(true)}>Chạy song song</Button></div>
    <p role="status">{result}</p>
  </section>;
}

export function AsyncAwaitDemo() {
  const [visible, setVisible] = useState(true);
  return <div className="space-y-4">
    <Button variant="outline" onClick={() => setVisible(v => !v)}>{visible ? 'Ẩn và hủy tác vụ' : 'Mount runner mới'}</Button>
    {visible && <AsyncRunner />}
    <LearningInfo title="await và Promise.all" source="components/lab/practice/async-await-demo.tsx">
      <p>Tuần tự khoảng 1100 ms; song song khoảng 700 ms, có thể lâu hơn do lịch timer. Promise.all giữ thứ tự đầu vào, không phải thứ tự hoàn tất. Chỉ chạy song song khi B không cần kết quả A.</p>
      <p>Ẩn runner khi đang chạy để hủy timer. AbortSignal ngăn continuation ghi state sau unmount; Promise.all tự nó không hủy tác vụ khác khi một tác vụ lỗi.</p>
    </LearningInfo>
  </div>;
}
