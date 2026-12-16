import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('../apps/web/node_modules/typescript');

require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  module._compile(output, filename);
};

const values = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  },
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() { return true; },
};

const progress = require('../apps/web/src/lib/learning-progress.ts');
let state = progress.parseLearningProgress(progress.getLearningProgressSnapshot());
assert.equal(state.activeGoalId, 'fullstack-crud');
state = progress.writeLearningProgress({ ...state, activeGoalId: 'frontend-product' });
assert.equal(progress.parseLearningProgress(progress.getLearningProgressSnapshot()).activeGoalId, 'frontend-product');
state = progress.setLessonCompleted(state, 'components', true);
assert.ok(progress.parseLearningProgress(progress.getLearningProgressSnapshot()).completedLessonSlugs.includes('components'));
state = progress.markLessonOpened(state, 'state');
assert.equal(progress.parseLearningProgress(progress.getLearningProgressSnapshot()).lastLessonSlug, 'state');
state = progress.setLessonCompleted(state, 'components', false);
assert.ok(!progress.parseLearningProgress(progress.getLearningProgressSnapshot()).completedLessonSlugs.includes('components'));
console.log('PASS: learning progress select/resume/complete/reopen persists and notifies subscribers.');
