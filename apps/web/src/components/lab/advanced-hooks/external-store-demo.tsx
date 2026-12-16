'use client';

import { useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';

function createStore() {
  let count = 0;
  const listeners = new Set<() => void>();
  return {
    // Function identity ổn định; snapshot primitive không tạo object mới mỗi lần đọc.
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    getSnapshot: () => count,
    getServerSnapshot: () => 0,
    change(next: number) { count = next; listeners.forEach(listener => listener()); },
  };
}
type Store = ReturnType<typeof createStore>;
function StoreReader({ store, title }: { store: Store; title: string }) {
  // React tự subscribe/unsubscribe theo vòng đời. Server/hydration đều bắt đầu 0.
  const count = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return <p>{title}: <output>{count}</output></p>;
}
export function ExternalStoreDemo() {
  // Factory module-local nhưng dữ liệu mỗi instance riêng: không singleton SSR chung user.
  const [store] = useState(createStore);
  return <div className="space-y-3"><StoreReader store={store} title="Bộ đọc A" /><StoreReader store={store} title="Bộ đọc B" /><div className="flex gap-2"><Button onClick={() => store.change(store.getSnapshot() + 1)}>Tăng store local</Button><Button variant="outline" onClick={() => store.change(0)}>Đặt store về 0</Button></div><p className="text-sm text-muted-foreground">Hai subscriber dùng chung một store của demo này. Reload sẽ về 0; không dùng localStorage hay dữ liệu server chung.</p></div>;
}
