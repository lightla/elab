'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/sample-api';
import { LearningInfo } from '@/components/learning/learning-info';

export function MenuDetail({ id }: { id: string }) {
  const [item, setItem] = useState<{ name: string; description: string; price: number; isAvailable: boolean } | null>(null);
  const [error, setError] = useState('');
  // id là dependency: khi URL thay đổi, effect tải đúng món mới và hủy request cũ.
  useEffect(() => {
    const controller = new AbortController();
    api<NonNullable<typeof item>>(`/menu/${encodeURIComponent(id)}`, { signal: controller.signal }).then(setItem)
      .catch((err) => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [id]);
  return <section className="rounded-xl border bg-card p-6 md:p-8">
    <Link href="/sample/menu" className="text-sm text-primary hover:underline">← Về menu</Link>
    {error ? <p role="alert" className="mt-4 text-red-800">{error}</p> : !item ? <p role="status" className="mt-4">Đang tải món…</p> : <div className="mt-5 space-y-3"><h1 className="text-3xl font-semibold">{item.name}</h1><p>{item.description}</p><p className="text-xl font-medium">{item.price.toLocaleString('vi-VN')} đ</p><p>{item.isAvailable ? 'Đang bán' : 'Tạm ngừng bán'}</p></div>}
    <LearningInfo title="Dynamic route" source="app/sample/menu/[id]/page.tsx · components/sample/menu/menu-detail.tsx"><p>Next lấy id từ URL và truyền xuống component. Effect phụ thuộc id để tải lại khi chuyển món. API trả lỗi 404 nếu món đã bị xóa, thay vì hiển thị dữ liệu mẫu không tồn tại.</p></LearningInfo>
  </section>;
}
