import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { LearningInfo } from '@/components/learning/learning-info';
export function generateStaticParams() { return [{ slug: 'routing', id: 'alpha' }, { slug: 'routing', id: 'beta' }]; }
export default function RouteExample({ params }: { params: Promise<{ slug: string; id: string }> }) {
  return <Suspense fallback={<p role="status">Đang đọc URL…</p>}><RouteContent params={params} /></Suspense>;
}
async function RouteContent({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  if (slug !== 'routing' || !['alpha', 'beta'].includes(id)) notFound();
  return <div className="space-y-5 rounded-xl border bg-card p-6"><p className="text-sm text-primary">Dynamic route thật</p><h1 className="text-2xl font-semibold">params.id = {id}</h1><p className="text-muted-foreground">Đổi Alpha/Beta và quan sát bộ đếm layout phía trên không reset.</p><nav className="flex flex-wrap gap-3">{['alpha', 'beta'].map((value) => <Link key={value} href={`/learn/routing/examples/${value}`} className="rounded-lg border px-4 py-2 hover:bg-muted">{value}</Link>)}<Link href="/learn/routing" className="rounded-lg bg-primary px-4 py-2 text-primary-foreground">Về bài Routing</Link></nav><LearningInfo title="params và layout" source="app/learn/[slug]/examples/[id]/page.tsx"><p>Đây là Server Component. Next truyền params dạng Promise, page await để đọc id. Link thay page bên trong layout; state của LessonFrame vẫn nằm trong cùng layout.</p></LearningInfo></div>;
}
