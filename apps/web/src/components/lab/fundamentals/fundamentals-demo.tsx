'use client';

import { TypescriptDemo } from './typescript-demo';
import { EventsDemo } from './events-demo';
import { ListsDemo } from './lists-demo';
import { RefsDemo } from './refs-demo';
import { ContextDemo } from './context-demo';
import { DerivedStateDemo } from './derived-state-demo';

// Dispatcher chỉ chọn demo; mỗi bài tự sở hữu state và giải thích của mình.
export function FundamentalsDemo({ slug }: { slug: string }) {
  switch (slug) {
    case 'typescript': return <TypescriptDemo />;
    case 'events': return <EventsDemo />;
    case 'lists': return <ListsDemo />;
    case 'refs': return <RefsDemo />;
    case 'context': return <ContextDemo />;
    case 'derived-state': return <DerivedStateDemo />;
    default: return null;
  }
}
