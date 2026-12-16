'use client';

import { LearningInfo } from '@/components/learning/learning-info';
import { RenderCycleDemo, StateSnapshotsDemo, EffectDependenciesDemo, MemoizationDemo } from './core-demos';
import { TransitionsDemo, DeferredValueDemo } from './concurrency-demos';
import { SuspenseDemo } from './suspense-demo';
import { PortalsDemo } from './portals-demo';
import { renderingLessons } from '@/lib/rendering-lessons';

const demos = {
  'render-cycle': RenderCycleDemo,
  'state-snapshots': StateSnapshotsDemo,
  'effect-dependencies': EffectDependenciesDemo,
  memoization: MemoizationDemo,
  transitions: TransitionsDemo,
  'deferred-value': DeferredValueDemo,
  suspense: SuspenseDemo,
  portals: PortalsDemo,
};
export function RenderingDemo({ slug }: { slug: string }) {
  const Demo = demos[slug as keyof typeof demos];
  if (!Demo) return null;
  const lesson = renderingLessons.find(item => item.slug === slug);
  const links = lesson?.source.match(/https:\/\/\S+/g) ?? [];
  return <section className="rounded-xl border border-border bg-card p-5"><Demo /><LearningInfo title="Render, lịch cập nhật và vòng đời" source={lesson?.source ?? 'components/lab/rendering/'}><p>Mọi dữ liệu và thao tác ở đây là local. Render phải thuần; event xử lý ý định người dùng, effect đồng bộ tài nguyên sau commit và trả cleanup.</p><p>Strict Mode có thể kiểm tra thêm render/setup/cleanup ở development. Không dùng số lần render hay việc thấy pending để suy ra benchmark.</p>{links.map(url => <p key={url}><a className="text-primary underline" href={url}>Tài liệu chính thức: {url}</a></p>)}</LearningInfo></section>;
}
