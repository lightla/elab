import Link from 'next/link';
import { ArrowUpRight, FlaskConical } from 'lucide-react';
import { lessons, lessonSections } from '@/lib/lessons';
import { LearningInfo } from '@/components/learning/learning-info';
import { Curriculum } from '@/components/lab/curriculum';

export default function HomePage() {
  return <div className="space-y-8">
    <section className="rounded-2xl border bg-card p-6 md:p-9">
      <p className="flex items-center gap-2 text-sm font-semibold text-primary"><FlaskConical size={18} /> LEARNING BY DOING</p>
      <h1 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">Hiểu một thứ.<br />Tự sửa được một thứ.</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">Không cần học hết frontend cùng lúc. Chọn một chủ đề, đoán kết quả trước khi bấm, thử demo rồi tự thay một đoạn code nhỏ.</p>
      <p className="mt-4 text-sm font-medium text-primary">{lessons.length} bài thực hành · {lessonSections.length} chặng · Từ nền tảng web tới React nâng cao</p>
      <Link href="/learn/structure" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Bắt đầu từ cấu trúc Next.js + NestJS <ArrowUpRight size={16} /></Link>
    </section>
    <div className="grid gap-4 lg:grid-cols-2"><Link href="/react-guide" className="rounded-xl border bg-card p-5 text-primary underline">Tra cứu React & Hooks: cơ chế, giới hạn, lỗi hay gặp →</Link><Link href="/stack" className="rounded-xl border bg-card p-5 text-primary underline">So sánh các lựa chọn FE/BE/hạ tầng →</Link></div>
    <Link href="/workflows" className="block rounded-xl border bg-card p-5 text-primary underline">Workflow Lab: thử 8 tình huống lỗi, replay và phục hồi dữ liệu →</Link>
    <Curriculum />
    <LearningInfo title="Dùng Lab để học" source="apps/web/src/lib/lessons.ts · src/app/learn/[slug]/page.tsx"><p>Mỗi bài có demo, giải thích vì sao, file nguồn và bài tập. Đọc giải thích sau khi tự dự đoán kết quả. Khi dùng AI, nhờ review thay đổi của bạn trước khi xin lời giải.</p><p>Lab là ví dụ học tập local. Các API ghi chú public dùng in-memory, dữ liệu reset khi backend restart. Sample cafe được giữ riêng để đọc luồng full-stack lớn hơn.</p></LearningInfo>
    <Link href="/sample" className="inline-flex items-center gap-2 text-sm text-primary underline underline-offset-4">Mở sample cafe full-stack <ArrowUpRight size={15} /></Link>
  </div>;
}
