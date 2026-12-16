'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Code2, Layers3 } from 'lucide-react';
import { lessons, lessonSections } from '@/lib/lessons';

export function SiteSidebar() {
  // usePathname chỉ cần ở navigation để tô bài hiện tại; không biến mọi page thành client.
  const pathname = usePathname();
  const links = [{ href: '/', title: 'Lộ trình học' }, { href: '/react-guide', title: 'React & Hooks tra cứu' }, { href: '/workflows', title: 'Workflow & thử lỗi' }, { href: '/stack', title: 'Lựa chọn full-stack' }, { href: '/libraries', title: 'Thư viện đang dùng' }, { href: '/sample', title: 'Sample / Cafe' }];
  return <aside className="w-full shrink-0 border-b bg-card p-4 md:w-64 md:border-r md:border-b-0 md:p-5"><p className="mb-4 flex items-center gap-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><BookOpen size={15} /> Khám phá Lab · {lessons.length} bài</p><nav aria-label="Chủ đề học" className="space-y-2">{links.slice(0, 1).map((link) => {
    const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
    return <Link key={link.href} href={link.href} aria-current={active ? 'page' : undefined} className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm transition-colors ${active ? 'bg-primary font-medium text-primary-foreground' : 'text-foreground hover:bg-muted'}`}>{link.href === '/sample' ? <Layers3 size={15} /> : <Code2 size={15} />} {link.title}</Link>;
  })}{lessonSections.map((section, index) => <details key={section.title} open={section.slugs.some((slug) => pathname.startsWith(`/learn/${slug}`)) || (pathname === '/' && index === 0)} className="rounded-lg border border-border/70 p-2"><summary className="cursor-pointer py-2 text-xs font-semibold text-muted-foreground">{section.title}</summary><div className="mt-1 space-y-1">{section.slugs.map((slug) => {
    const lesson = lessons.find((row) => row.slug === slug)!;
    const active = pathname.startsWith(`/learn/${slug}`);
    return <Link key={slug} href={`/learn/${slug}`} aria-current={active ? 'page' : undefined} className={`flex items-center gap-2 rounded-lg px-2 py-2 text-sm ${active ? 'bg-primary font-medium text-primary-foreground' : 'hover:bg-muted'}`}><Code2 size={14} className="shrink-0" />{lesson.title}</Link>;
  })}</div></details>)}{links.slice(1).map((link) => <Link key={link.href} href={link.href} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-muted"><Layers3 size={15} />{link.title}</Link>)}</nav><p className="mt-6 hidden px-2 text-xs leading-relaxed text-muted-foreground md:block">Đoán → thử → tự sửa → đối chiếu.<br />Một bài nhỏ cũng là tiến bộ.</p></aside>;
}
