'use client';

import { Component, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { LearningInfo } from '@/components/learning/learning-info';

class RenderBoundary extends Component<{ children: ReactNode; onReset: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div role="alert" className="rounded-xl border border-border bg-muted p-4">
      <p>Boundary đã bắt lỗi render. Phần giao diện ngoài boundary vẫn hoạt động.</p>
      <Button onClick={this.props.onReset}>Reset và render lại</Button>
    </div>;
    return this.props.children;
  }
}

function FragilePreview({ crash }: { crash: boolean }) {
  // Throw trong render để React chuyển sang boundary gần nhất.
  if (crash) throw new Error('Lỗi render có chủ đích của bài học');
  return <p className="rounded-xl border border-border bg-card p-4">Preview đang render bình thường.</p>;
}

export function ErrorBoundaryDemo() {
  const [crash, setCrash] = useState(false);
  const [generation, setGeneration] = useState(0);
  const [clicks, setClicks] = useState(0);
  function reset() {
    // Xóa nguyên nhân trước khi mount boundary mới, nếu không fallback sẽ xuất hiện lại.
    setCrash(false); setGeneration(n => n + 1);
  }
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2"><Button disabled={crash} onClick={() => setCrash(true)}>Gây lỗi render ở con</Button><Button variant="outline" onClick={() => setClicks(n => n + 1)}>Ngoài boundary: {clicks}</Button></div>
    <RenderBoundary key={generation} onReset={reset}><FragilePreview crash={crash} /></RenderBoundary>
    <LearningInfo title="Boundary bắt lỗi ở đâu?" source="components/lab/practice/error-boundary-demo.tsx">
      <p>Handler chỉ đổi crash; component con throw trong lần render kế tiếp. Boundary class dùng getDerivedStateFromError để hiển thị fallback.</p>
      <p>Boundary không bắt lỗi từ event handler, Promise bất đồng bộ, server render hoặc chính boundary. Dùng try/catch trong handler cho lỗi thao tác. Dev overlay có thể hiện lỗi có chủ đích; đóng overlay để xem fallback.</p>
    </LearningInfo>
  </div>;
}
