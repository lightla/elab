'use client';

import { Component, Suspense, use, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

type Resource = { promise: Promise<string>; cancel: () => void };
function createResource(fail: boolean): Resource {
  let cancel = () => {};
  const promise = new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => fail ? reject(new Error('Lỗi dữ liệu local')) : resolve('Dữ liệu local đã sẵn sàng'), 800);
    // WHY: hủy luôn settle Promise, không để tài nguyên pending vô hạn.
    cancel = () => { clearTimeout(timer); resolve('Đã hủy'); };
  });
  // WHY: đánh dấu rejection đã có handler ngay cả khi unmount trước khi React đọc; promise gốc vẫn reject cho boundary.
  void promise.catch(() => {});
  return { promise, cancel: () => cancel() };
}
function Result({ promise }: { promise: Promise<string> }) {
  const value = use(promise);
  return <p role="status">{value}</p>;
}
class LocalBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p role="alert">Lỗi local đã được boundary bắt. Bấm tải lại để reset.</p> : this.props.children; }
}
export function SuspenseDemo() {
  const [resource, setResource] = useState<Resource | null>(null);
  const [attempt, setAttempt] = useState(0);
  const active = useRef<Resource | null>(null);
  // WHY: timer của request local phải hủy khi rời bài.
  useEffect(() => () => active.current?.cancel(), []);
  function load(fail: boolean) {
    active.current?.cancel();
    // WHY: cache identity trong state từ event; không tạo Promise mỗi lần render/retry Suspense.
    const next = createResource(fail);
    active.current = next;
    setResource(next);
    setAttempt(n => n + 1);
  }
  return <div className="space-y-3"><Button onClick={() => load(false)}>Tải lại thành công</Button><Button onClick={() => load(true)}>Tải với lỗi local</Button>{resource && <LocalBoundary key={attempt}><Suspense fallback={<p role="status">Đang chờ Promise local…</p>}><Result promise={resource.promise} /></Suspense></LocalBoundary>}<p>use là API đọc resource, không phải hook thông thường. Promise ổn định giữa retry; pending tới Suspense, rejection tới Error Boundary. Đây là cache một request trong state để học, không phải tầng cache production.</p></div>;
}
