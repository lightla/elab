import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, CircleHelp } from 'lucide-react';
import { lessons, getLesson } from '@/lib/lessons';
import { getLearningAreaForLesson, getLessonPrerequisites } from '@/lib/learning-map';
import { getProjectApplications, projectPaths } from '@/lib/project-paths';
import { LearningInfo } from '@/components/learning/learning-info';
import { LessonDemo } from '@/components/lab/lesson-demo';
import { LessonCompletion } from '@/components/lab/lesson-completion';
import { CodeExample } from '@/components/learning/code-example';
import { lessonExamples } from '@/lib/lesson-examples';

export function generateStaticParams() { return lessons.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; return { title: getLesson(slug)?.title ?? 'Không tìm thấy bài' };
}
export default function LessonPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ fromGoal?: string; step?: string; projectId?: string }> }) {
  return <Suspense fallback={<div role="status" className="rounded-xl border bg-card p-8">Đang mở bài học…</div>}><LessonContent params={params} searchParams={searchParams} /></Suspense>;
}

async function LessonContent({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ fromGoal?: string; step?: string; projectId?: string }> }) {
  const [{ slug }, { fromGoal, step, projectId }] = await Promise.all([params, searchParams]);
  const lesson = getLesson(slug);
  if (!lesson) notFound();

  const index = lessons.findIndex((row) => row.slug === slug);
  const area = getLearningAreaForLesson(slug);
  const levelLabel = area?.level === 'foundation' ? 'Nền tảng' : area?.level === 'advanced' ? 'Đào sâu' : 'Cốt lõi';
  const prerequisiteSlugs = getLessonPrerequisites(slug);
  const prerequisites = prerequisiteSlugs.map((prerequisite) => getLesson(prerequisite)).filter((item) => item !== undefined);
  const examples = lessonExamples[slug] ?? [];
  const projectApplications = getProjectApplications(slug);
  const returnPath = projectPaths.find((path) => path.goalId === fromGoal);
  const returnMilestone = returnPath?.milestones.find((milestone) => milestone.id === step);

  return (
    <div className="space-y-6">
      <nav aria-label="Đường dẫn bài học">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-primary underline underline-offset-4"><ArrowLeft size={15} /> Về lộ trình</Link>
      </nav>

      <header>
        <p className="text-sm font-medium text-primary">{area?.title ?? lesson.group} · {levelLabel} · Bài {index + 1}/{lessons.length}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{lesson.title}</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">{lesson.description}</p>
      </header>

      {returnMilestone && returnPath && (
        <Link href={`/build?goal=${returnPath.goalId}&projectId=${encodeURIComponent(projectId ?? '')}&step=${returnMilestone.id}#milestone-${returnMilestone.id}`} className="flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm font-medium text-primary">
          <ArrowLeft size={15} /> Quay lại chặng “{returnMilestone.title}” trong project “{returnPath.title}”
        </Link>
      )}

      {projectApplications.length > 0 && (
        <details className="rounded-xl border bg-card p-4">
          <summary className="cursor-pointer text-sm font-semibold">Dùng kiến thức này trong project nào?</summary>
          <div className="mt-3 space-y-2">
            {projectApplications.map((application) => (
              <Link key={`${application.goalId}-${application.milestone.id}`} href={`/build?goal=${application.goalId}&projectId=${encodeURIComponent(projectId ?? '')}&step=${application.milestone.id}#milestone-${application.milestone.id}`} className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm hover:bg-muted">
                <span><span className="block font-medium">{application.milestone.title}</span><span className="mt-1 block text-xs text-muted-foreground">{application.goalTitle}</span></span>
                <ArrowRight size={15} className="shrink-0 text-primary" />
              </Link>
            ))}
          </div>
        </details>
      )}

      <section className="rounded-xl border bg-card p-5">
        <div className="flex items-center gap-2 text-sm font-semibold"><CheckCircle2 size={17} className="text-primary" /> Sau bài này, bạn cần hiểu</div>
        <p className="mt-2 leading-relaxed">{lesson.check}</p>
        {prerequisites.length > 0 && (
          <div className="mt-4 border-t pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Kiến thức nên biết trước</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {prerequisites.map((item) => <Link key={item.slug} href={`/learn/${item.slug}`} className="rounded-full border px-3 py-1.5 text-sm text-primary hover:bg-muted">{item.title}</Link>)}
            </div>
          </div>
        )}
      </section>

      <section aria-label="Demo tương tác" className="space-y-3 rounded-xl border bg-card p-5 md:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Thử trước khi đọc</p>
          <h2 className="mt-1 text-xl font-semibold">Tự thao tác và quan sát kết quả</h2>
          <p className="mt-1 text-sm text-muted-foreground">Thử demo trước. Đoán điều gì sẽ xảy ra, thao tác một lần rồi so sánh kết quả.</p>
        </div>
        <LessonDemo slug={slug} />
      </section>

      <LearningInfo title="Giải thích ngắn gọn" source={lesson.source}>
        <p>{lesson.why}</p>
      </LearningInfo>

      <details className="rounded-xl border bg-card p-5">
        <summary className="flex cursor-pointer items-center gap-2 font-semibold"><BookOpen size={17} className="text-primary" /> Đọc code theo từng phần · {examples.length} ví dụ</summary>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Mỗi đoạn được rút gọn để tập trung vào một ý. Mở từng ví dụ khi cần xem cơ chế chi tiết hơn.</p>
        <div className="mt-4 space-y-4">
          {examples.map((example) => <CodeExample key={example.title} {...example} />)}
        </div>
      </details>

      <section className="rounded-xl border bg-muted/60 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Đến lượt bạn · Thực hành</p>
        <h2 className="mt-1 text-xl font-semibold">Tự làm một thay đổi nhỏ</h2>
        <p className="mt-3 leading-relaxed">{lesson.exercise}</p>
        <details className="mt-4 rounded-lg border bg-card p-4 text-sm">
          <summary className="cursor-pointer font-medium text-primary">Tự kiểm tra: mình đã hiểu đúng chưa?</summary>
          <p className="mt-3 leading-relaxed">{lesson.check}</p>
        </details>
        <details className="mt-3 rounded-lg border bg-card p-4 text-sm">
          <summary className="flex cursor-pointer items-center gap-2 font-medium"><CircleHelp size={16} /> Nếu bị kẹt, thử cách này</summary>
          <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-muted-foreground">
            <li>Quay lại trạng thái ban đầu và chỉ thay đổi một thứ mỗi lần.</li>
            <li>Đọc thông báo lỗi cụ thể ở trang hoặc Console/Network thay vì đoán nguyên nhân.</li>
            <li>So sánh kết quả thực tế với điều bạn dự đoán; ghi lại điểm khác nhau trước khi sửa tiếp.</li>
          </ol>
        </details>
      </section>

      <LessonCompletion slug={slug} projectId={projectId} />

      <nav aria-label="Bài học trước và tiếp theo" className="flex flex-wrap items-center justify-between gap-4 border-t pt-5 text-sm">
        {index > 0 ? <Link href={`/learn/${lessons[index - 1].slug}`} className="inline-flex items-center gap-2 text-primary underline"><ArrowLeft size={15} /> {lessons[index - 1].title}</Link> : <span />}
        {index < lessons.length - 1 && <Link href={`/learn/${lessons[index + 1].slug}`} className="inline-flex items-center gap-2 text-primary underline">{lessons[index + 1].title} <ArrowRight size={15} /></Link>}
      </nav>
    </div>
  );
}
