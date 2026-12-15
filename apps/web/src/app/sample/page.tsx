import Link from 'next/link';
export const instant = false;
export default function SamplePage() {
  // Render nội dung thật: redirect ở segment bị client auth gate ẩn có thể chưa được mount.
  return <section className="space-y-4 rounded-xl border bg-card p-6"><h1 className="text-2xl font-semibold">Cafe · Sample full-stack</h1><p className="leading-relaxed text-muted-foreground">Ví dụ mở rộng để đọc luồng route → API → service → repository, state order và guard quyền. Các bài học chính của Lab không phụ thuộc vào sample này.</p><Link href="/sample/menu" className="inline-flex rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">Mở menu mẫu</Link></section>;
}
