import { LessonFrame } from '@/components/lab/lesson-frame';
export default function LessonLayout({ children }: { children: React.ReactNode }) {
  return <LessonFrame>{children}</LessonFrame>;
}
