'use client';

import { CustomHooksDemo } from './custom-hooks-demo';
import { AsyncAwaitDemo } from './async-await-demo';
import { HttpStatusDemo } from './http-status-demo';
import { ErrorBoundaryDemo } from './error-boundary-demo';
import { TestingDemo } from './testing-demo';

export function PracticeDemo({ slug }: { slug: string }) {
  switch (slug) {
    case 'custom-hooks': return <CustomHooksDemo />;
    case 'async-await': return <AsyncAwaitDemo />;
    case 'http-status': return <HttpStatusDemo />;
    case 'error-boundary': return <ErrorBoundaryDemo />;
    case 'testing': return <TestingDemo />;
    default: return null;
  }
}
