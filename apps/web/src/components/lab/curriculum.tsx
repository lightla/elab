import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { lessons, lessonSections } from '@/lib/lessons';
export function Curriculum() {
  return <section aria-label="Các chủ đề học" className="space-y-8">{lessonSections.map((section) => <section key={section.title} className="space-y-4"><h2 className="text-xl font-semibold">{section.title}</h2><div className="grid gap-4 lg:grid-cols-2">{section.slugs.map((slug) => {
    const index = lessons.findIndex((item) => item.slug === slug);
    const lesson = lessons[index];
    return <Link key={slug} href={`/learn/${slug}`} className="rounded-xl border bg-card p-6 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"><div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-wider text-primary">{String(index + 1).padStart(2, '0')} / {lesson.group}</span><ArrowUpRight size={18} className="text-muted-foreground" /></div><h3 className="mt-4 text-lg font-semibold">{lesson.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{lesson.description}</p></Link>;
  })}</div></section>)}</section>;
}
