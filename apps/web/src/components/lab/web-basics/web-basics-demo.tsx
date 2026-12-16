import { LearningInfo } from '@/components/learning/learning-info';
import { webBasicsLessons } from '@/lib/web-basics-lessons';
import { SemanticHtmlDemo, AccessibilityDemo } from './html-demo';
import { CssLayoutDemo, ResponsiveCssDemo } from './layout-demo';
import { ClosuresDemo, ImmutableDataDemo } from './javascript-demo';
import { BrowserStorageDemo, EventLoopDemo } from './browser-demo';

const demos = {
  'semantic-html': SemanticHtmlDemo,
  'css-layout': CssLayoutDemo,
  'responsive-css': ResponsiveCssDemo,
  'javascript-closures': ClosuresDemo,
  'immutable-data': ImmutableDataDemo,
  'event-loop': EventLoopDemo,
  'browser-storage': BrowserStorageDemo,
  'web-accessibility': AccessibilityDemo,
};

export function WebBasicsDemo({ slug }: { slug: string }) {
  const lesson = webBasicsLessons.find(item => item.slug === slug);
  const Demo = Object.hasOwn(demos, slug) ? demos[slug as keyof typeof demos] : undefined;
  if (!Demo || !lesson) return null;
  return <section className="space-y-4 rounded-xl border border-border bg-card p-4 text-foreground">
    <h2 className="text-lg font-semibold">Thử tại trình duyệt · {lesson.title}</h2>
    <Demo key={slug} />
    <LearningInfo title={lesson.title} source={lesson.source}>
      <p>{lesson.why}</p><p>Bài tập: {lesson.exercise}</p><p>Kiểm tra: {lesson.check}</p>
    </LearningInfo>
  </section>;
}
