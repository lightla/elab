import { Suspense } from 'react';
import { GuidedProjectWorkspace } from '@/components/lab/guided-project-workspace';

export default function BuildPage({ searchParams }: { searchParams: Promise<{ goal?: string; step?: string; name?: string; projectId?: string }> }) {
  return (
    <Suspense fallback={<div role="status" className="mx-auto max-w-3xl rounded-xl border bg-card p-8">Đang chuẩn bị lộ trình project…</div>}>
      <BuildContent searchParams={searchParams} />
    </Suspense>
  );
}

async function BuildContent({ searchParams }: { searchParams: Promise<{ goal?: string; step?: string; name?: string; projectId?: string }> }) {
  const { goal = 'fullstack-crud', step, name, projectId } = await searchParams;
  return <GuidedProjectWorkspace goalId={goal} focusMilestoneId={step} initialProjectName={name} projectId={projectId} />;
}
