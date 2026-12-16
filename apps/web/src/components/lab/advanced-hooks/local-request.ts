'use client';

import { useEffect, useRef } from 'react';

// Chỉ tạo timer sau thao tác; không có request mạng hoặc Promise trong render.
export function useLocalRequest() {
  const cancellations = useRef(new Set<() => void>());
  useEffect(() => {
    const pending = cancellations.current;
    // Resolve false để Action kết thúc, đồng thời bỏ mọi cập nhật sau unmount.
    return () => { pending.forEach(cancel => cancel()); pending.clear(); };
  }, []);
  return () => new Promise<boolean>(resolve => {
    const pending = cancellations.current;
    const cancel = () => { clearTimeout(timer); resolve(false); };
    const timer = setTimeout(() => { pending.delete(cancel); resolve(true); }, 900);
    pending.add(cancel);
  });
}
