import Link from 'next/link';
import { ComponentsDemo } from './components-demo';
import { StateDemo } from './state-demo';
import { EffectsDemo } from './effects-demo';
import { FormsDemo } from './forms-demo';
import { NotesDemo } from './notes-demo';
import { AuthDemo } from './auth-demo';
import { ArchitectureDemo } from './architecture-demo';
import { FeatureArchitectureDemo } from './feature-architecture-demo';
import { UrlStateDemo } from './url-state-demo';
import { NotificationsDemo } from './notifications-demo';
import { AppStructureDemo } from './app-structure-demo';
import { FundamentalsDemo } from './fundamentals/fundamentals-demo';
import { PracticeDemo } from './practice/practice-demo';
import { WebBasicsDemo } from './web-basics/web-basics-demo';
import { RenderingDemo } from './rendering/rendering-demo';
import { AdvancedHooksDemo } from './advanced-hooks/advanced-hooks-demo';
import { ActivityDemo, HydrationDemo, FrontendSecurityDemo } from './boundaries/browser-boundaries-demo';
import { ServerClientDemo } from './boundaries/server-client-demo';

// Page vẫn là Server Component; chỉ các demo có tương tác mới là Client Component.
export function LessonDemo({ slug }: { slug: string }) {
  switch (slug) {
    case 'server-client': return <ServerClientDemo />;
    case 'hydration': return <HydrationDemo />;
    case 'activity': return <ActivityDemo />;
    case 'frontend-security': return <FrontendSecurityDemo />;
    case 'semantic-html': case 'css-layout': case 'responsive-css': case 'javascript-closures': case 'immutable-data': case 'event-loop': case 'browser-storage': case 'web-accessibility':
      return <WebBasicsDemo slug={slug} />;
    case 'render-cycle': case 'state-snapshots': case 'effect-dependencies': case 'memoization': case 'transitions': case 'deferred-value': case 'suspense': case 'portals':
      return <RenderingDemo slug={slug} />;
    case 'use-id': case 'layout-effect': case 'imperative-handle': case 'external-store': case 'action-state': case 'optimistic-ui': case 'form-status': case 'effect-event':
      return <AdvancedHooksDemo slug={slug} />;
    case 'structure': return <AppStructureDemo />;
    case 'typescript': case 'events': case 'lists': case 'refs': case 'context': case 'derived-state':
      return <FundamentalsDemo slug={slug} />;
    case 'custom-hooks': case 'async-await': case 'http-status': case 'error-boundary': case 'testing':
      return <PracticeDemo slug={slug} />;
    case 'architecture': return <FeatureArchitectureDemo />;
    case 'url-state': return <UrlStateDemo />;
    case 'notifications': return <NotificationsDemo />;
    case 'components': return <ComponentsDemo />;
    case 'state': return <StateDemo />;
    case 'effects': return <EffectsDemo />;
    case 'forms': return <FormsDemo />;
    case 'api': return <NotesDemo />;
    case 'nestjs': return <ArchitectureDemo />;
    case 'auth': return <AuthDemo />;
    case 'routing': return <div className="space-y-4"><h2 className="text-lg font-semibold">Thử một dynamic route thật</h2><p className="text-sm leading-relaxed text-muted-foreground">Bấm tăng bộ đếm layout phía trên, rồi mở Alpha/Beta. URL đổi và page đổi nhưng khung layout giữ state.</p><nav className="flex flex-wrap gap-3">{['alpha', 'beta'].map((id) => <Link key={id} className="rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground" href={`/learn/routing/examples/${id}`}>Mở {id}</Link>)}</nav></div>;
    case 'openapi': return <div className="space-y-4"><h2 className="text-lg font-semibold">Một hợp đồng cho hai app</h2><p className="text-sm leading-relaxed text-muted-foreground">Demo ghi chú dùng NoteDto được generate thật từ Nest Swagger. Chạy lệnh dưới đây ở root, không cần bật API hay database trước.</p><pre className="overflow-x-auto rounded-lg bg-background p-4 text-sm"><code>pnpm api:generate</code></pre><div className="flex flex-wrap gap-3"><a href="http://localhost:20482/docs" target="_blank" rel="noreferrer" className="rounded-lg border px-4 py-2 text-sm text-primary">Mở Swagger ↗</a><a href="http://localhost:20482/docs-json" target="_blank" rel="noreferrer" className="rounded-lg border px-4 py-2 text-sm text-primary">Xem schema JSON ↗</a><Link href="/learn/api" className="rounded-lg border px-4 py-2 text-sm text-primary">Thử client có type →</Link></div><p className="text-xs text-muted-foreground">Swagger cần API đang chạy trên port 20482. File generated: apps/web/src/lib/generated/api.d.ts.</p></div>;
    default: return null;
  }
}
