import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('../apps/web/node_modules/typescript');
require.extensions['.ts'] = (module, filename) => {
  const source = require('node:fs').readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  module._compile(output, filename);
};
const memory = new Map([
  ['moka.guided-project.v1', JSON.stringify({ goalId: 'fullstack-crud', projectName: 'Personal Book Library', completedMilestoneIds: ['scope'], completedStepIds: ['scope:0'], updatedAt: '2026-01-01T00:00:00.000Z' })],
  ['moka.learning-progress.v1', JSON.stringify({ activeGoalId: 'fullstack-crud', completedLessonSlugs: ['react-basics'], lastLessonSlug: 'react-basics' })],
]);
global.window = {
  localStorage: {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
  },
  dispatchEvent: () => true,
  addEventListener: () => {},
  removeEventListener: () => {},
};
const store = require('../apps/web/src/lib/project-session-store.ts');
const migrated = store.parseProjectSessions(store.getProjectSessionsSnapshot());
assert.equal(migrated.schemaVersion, 2);
assert.equal(migrated.sessions.length, 1);
assert.equal(migrated.sessions[0].projectName, 'Personal Book Library');
assert.deepEqual(migrated.sessions[0].completedMilestoneIds, ['scope']);
assert.deepEqual(migrated.sessions[0].completedStepIds, ['scope:0']);
assert.deepEqual(migrated.sessions[0].completedLessonSlugs, ['react-basics']);
assert.equal(migrated.sessions[0].lastLessonSlug, 'react-basics');
assert.ok(memory.has('moka.project-sessions.v2'), 'migration should persist v2 snapshot');

assert.equal(store.upsertProjectSession(migrated, {
  projectId: 'project-2', goalId: 'frontend', projectName: 'Reading Shelf',
  completedMilestoneIds: [], completedStepIds: [], completedLessonSlugs: [],
}), true);
let current = store.parseProjectSessions(store.getProjectSessionsSnapshot());
assert.equal(current.sessions.length, 2, 'multiple projects should coexist');
assert.equal(store.updateProjectSession('project-2', (session) => ({
  ...session, completedMilestoneIds: ['ui-list'], completedStepIds: ['ui-list:0'],
  completedLessonSlugs: ['react-basics'], lastMilestoneId: 'ui-list', lastLessonSlug: 'react-basics',
  verifications: [{ milestoneId: 'ui-list', status: 'learner-passed', command: 'pnpm --filter web build', evidence: 'Build PASS', recordedAt: '2026-12-17T10:00:00.000Z' }],
})), true);
current = store.parseProjectSessions(store.getProjectSessionsSnapshot());
const resumed = store.getProjectSession(current, 'project-2');
assert.deepEqual(resumed.completedMilestoneIds, ['ui-list']);
assert.deepEqual(resumed.completedStepIds, ['ui-list:0']);
assert.deepEqual(resumed.completedLessonSlugs, ['react-basics']);
assert.equal(resumed.verifications[0].status, 'learner-passed');
assert.equal(resumed.verifications[0].evidence, 'Build PASS');
assert.equal(resumed.verifications[0].source, 'learner-reported', 'legacy verification records must be explicitly classified as learner reported');
const unsafeVerification = store.parseProjectSessions(JSON.stringify({ schemaVersion: 2, sessions: [{ projectId: 'unsafe', goalId: 'frontend', projectName: 'Unsafe', completedMilestoneIds: [], completedStepIds: [], completedLessonSlugs: [], verifications: [
  { milestoneId: 'bad-date', status: 'learner-passed', command: 'pnpm test', evidence: 'PASS', recordedAt: 'not-a-date' },
  { milestoneId: 'long-command', status: 'learner-passed', command: 'x'.repeat(501), evidence: 'PASS', recordedAt: '2026-12-17T10:00:00.000Z' },
] }] }));
assert.deepEqual(unsafeVerification.sessions[0].verifications, [], 'invalid timestamps and oversized commands must not be accepted as verification evidence');
assert.equal(current.sessions.find((item) => item.projectId.startsWith('legacy:')).completedMilestoneIds[0], 'scope');
assert.deepEqual(store.parseProjectSessions('{broken').sessions, []);
console.log('Project session checks passed: legacy migration, per-project milestones/lessons, multi-project resume and corrupt storage recovery.');
