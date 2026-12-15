import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import { lessons, getLesson } from '@/lib/lessons';
import { LearningInfo } from '@/components/learning/learning-info';
import { LessonDemo } from '@/components/lab/lesson-demo';
import { CodeExample } from '@/components/learning/code-example';
import { lessonExamples } from '@/lib/lesson-examples';

export function generateStaticParams() { return lessons.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; return { title: getLesson(slug)?.title ?? 'Không tìm thấy bài' };
}
export default function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  // Partial prefetch giữ shell chung; chỉ phần đọc params chờ sau Suspense.
  return <Suspense fallback={<div role="status" className="rounded-xl border bg-card p-8">Đang mở bài học…</div>}><LessonContent params={params} /></Suspense>;
}
async function LessonContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getLesson(slug); if (!lesson) notFound();
  const index = lessons.findIndex((row) => row.slug === slug);
  return <div className="space-y-6"><header><p className="text-sm font-medium text-primary">Bài {index + 1} · {lesson.group}</p><h1 className="mt-3 text-3xl font-semibold">{lesson.title}</h1><p className="mt-3 leading-relaxed text-muted-foreground">{lesson.description}</p></header>
    <section aria-label="Demo tương tác" className="rounded-xl border bg-card p-5 md:p-7"><LessonDemo slug={slug} /></section>
    <LearningInfo title="Vì sao viết như vậy?" source={lesson.source}><p>{lesson.why}</p></LearningInfo>
    <section className="min-w-0 space-y-4" aria-label="Code ví dụ từng phần"><h2 className="text-xl font-semibold">Đọc code theo từng phần</h2><p className="text-sm text-muted-foreground">Đoạn dưới đây rút gọn để tập trung từng ý; file nguồn là bản đầy đủ đang chạy trong demo.</p>{(lessonExamples[slug] ?? []).map((example) => <CodeExample key={example.title} {...example} source={lesson.source} />)}</section>
    <section className="rounded-xl border bg-muted/60 p-5"><h2 className="font-semibold">Đến lượt bạn thử</h2><p className="mt-3 text-sm leading-relaxed">{lesson.exercise}</p><details className="mt-4 text-sm"><summary className="cursor-pointer text-primary">Đã thử xong? Xem điều cần hiểu</summary><p className="mt-3 leading-relaxed">{lesson.check}</p></details></section>
    <nav className="flex flex-wrap justify-between gap-4 text-sm">{index > 0 && <Link href={`/learn/${lessons[index - 1].slug}`} className="text-primary underline">← {lessons[index - 1].title}</Link>}{index < lessons.length - 1 && <Link href={`/learn/${lessons[index + 1].slug}`} className="text-primary underline">{lessons[index + 1].title} →</Link>}</nav>
  </div>;
}
