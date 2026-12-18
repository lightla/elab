import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const ts = require('../apps/web/node_modules/typescript');
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  module._compile(output, filename);
};

const memory = new Map();
global.window = {
  localStorage: {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
    removeItem: (key) => memory.delete(key),
  },
  dispatchEvent: () => true, addEventListener: () => {}, removeEventListener: () => {},
};
global.Event = class Event { constructor(type) { this.type = type; } };
global.crypto ??= { randomUUID: () => 'e2e-book-library-001' };

const blueprintLib = require('../apps/web/src/lib/project-blueprint.ts');
const generator = require('../apps/web/src/lib/project-generator.ts');
const workspaceStore = require('../apps/web/src/lib/project-workspace-store.ts');
const sessions = require('../apps/web/src/lib/project-session-store.ts');

const idea = {
  name: 'Personal Book Library', description: 'A small library to track books and reading status.',
  goalId: 'fullstack-crud', targetUsers: 'Readers', problem: 'I lose track of books I own.',
  coreFeatures: ['Add a book', 'Search the library', 'Update reading status'],
  constraints: ['Beginner friendly'], level: 'beginner',
};

// Idea intake -> validated Blueprint.
assert.equal(blueprintLib.projectIdeaSchema.safeParse({ ...idea, coreFeatures: [''] }).success, false, 'empty feature must be rejected');
const blueprint = blueprintLib.buildProjectBlueprint(idea);
assert.equal(blueprint.schemaVersion, 2);
assert.equal(blueprint.project.slug, 'personal-book-library');
assert.ok(blueprint.acceptanceCriteria.length > 0);

// Blueprint -> persisted workspace/session.
const saved = workspaceStore.saveProjectBlueprint(blueprint);
assert.ok(saved, 'valid blueprint should persist');
assert.equal(workspaceStore.parseProjectWorkspace(workspaceStore.getProjectWorkspaceSnapshot()).projects.length, 1);
assert.equal(sessions.upsertProjectSession(sessions.localProjectSessionRepository.load(), {
  projectId: saved.id, goalId: idea.goalId, projectName: idea.name,
  completedMilestoneIds: [], completedStepIds: [], completedLessonSlugs: [],
}), true);

// Blueprint -> deterministic safe source manifest + valid ZIP.
const files = generator.buildStarterFiles(blueprint);
assert.ok(files.length > 0 && files.length <= 40);
assert.equal(generator.validateGeneratedFiles(files).fileCount, files.length);
const zip = generator.createProjectZip(files);
assert.ok(zip instanceof Uint8Array || Buffer.isBuffer(zip));
assert.ok(zip.length > 100);
assert.throws(() => generator.validateGeneratedPaths(['../outside.txt']), /segment|đường dẫn/i);
assert.throws(() => generator.validateGeneratedPaths(['/absolute.txt']), /đường dẫn/i);
const unsafeRoute = structuredClone(blueprint);
unsafeRoute.architecture.routes[0].path = '/../escape';
assert.throws(() => generator.buildStarterFiles(unsafeRoute), /route/i);

// Milestone/checklist/lesson -> persisted project session.
const firstMilestone = blueprint.milestones[0];
assert.equal(sessions.updateProjectSession(saved.id, (session) => ({
  ...session,
  completedMilestoneIds: [firstMilestone.id],
  completedStepIds: [`${firstMilestone.id}:0`],
  completedLessonSlugs: ['react-basics'],
  lastMilestoneId: firstMilestone.id,
  lastLessonSlug: 'react-basics',
})), true);

// Simulate page reload: re-read durable localStorage snapshots from new module calls.
const resumedWorkspace = workspaceStore.parseProjectWorkspace(workspaceStore.getProjectWorkspaceSnapshot());
const resumedSessionState = sessions.localProjectSessionRepository.load();
const resumedProject = resumedWorkspace.projects.find((project) => project.id === saved.id);
const resumedSession = sessions.getProjectSession(resumedSessionState, saved.id);
assert.equal(resumedProject.blueprint.project.name, idea.name);
assert.deepEqual(resumedSession.completedMilestoneIds, [firstMilestone.id]);
assert.deepEqual(resumedSession.completedStepIds, [`${firstMilestone.id}:0`]);
assert.deepEqual(resumedSession.completedLessonSlugs, ['react-basics']);
assert.equal(resumedSession.lastLessonSlug, 'react-basics');
assert.equal(resumedSession.lastMilestoneId, firstMilestone.id);

// Multi-project isolation and quota/invalid import edges.
const second = blueprintLib.buildProjectBlueprint({ ...idea, name: 'Reading Shelf' });
const secondSaved = workspaceStore.saveProjectBlueprint(second);
assert.ok(secondSaved && secondSaved.id !== saved.id);
assert.equal(sessions.upsertProjectSession(resumedSessionState, {
  projectId: secondSaved.id, goalId: idea.goalId, projectName: 'Reading Shelf',
  completedMilestoneIds: [], completedStepIds: [], completedLessonSlugs: [],
}), true);
assert.equal(sessions.localProjectSessionRepository.load().sessions.length, 2);
assert.equal(sessions.getProjectSession(sessions.localProjectSessionRepository.load(), saved.id).lastLessonSlug, 'react-basics');
assert.equal(workspaceStore.importProjectBlueprint('{broken').success, false);
assert.deepEqual(workspaceStore.parseProjectWorkspace('{broken').projects, []);
assert.deepEqual(sessions.parseProjectSessions('{broken').sessions, []);

// Static accessibility/responsive regression guards for the actual user-facing flow.
const studio = fs.readFileSync('apps/web/src/components/lab/project-studio.tsx', 'utf8');
const guided = fs.readFileSync('apps/web/src/components/lab/guided-project-workspace.tsx', 'utf8');
const lesson = fs.readFileSync('apps/web/src/components/lab/lesson-completion.tsx', 'utf8');
for (const id of ['studio-name', 'studio-description', 'studio-users', 'studio-level', 'studio-problem', 'studio-goal']) {
  assert.ok(studio.includes(`htmlFor="${id}"`) && studio.includes(`id="${id}"`), `label/input association missing: ${id}`);
}
assert.match(studio, /role="alert"/, 'form errors should be announced');
assert.match(studio, /role="status"/, 'save/import status should be announced');
assert.match(studio, /focus-visible:/, 'keyboard focus styling should be present');
assert.match(studio, /sm:grid-cols-2|md:grid-cols-2/, 'Studio should use responsive layouts');
assert.match(guided, /aria-label=|aria-labelledby=/, 'guided workspace should expose accessible landmarks');
assert.match(guided, /focus-visible:/, 'guided controls should expose keyboard focus');
assert.match(lesson, /aria-pressed=/, 'lesson completion toggle should expose pressed state');
assert.match(lesson, /aria-label="Tiến độ bài học"/, 'lesson completion region should be labelled');

console.log(`Project flow checks passed: idea → Blueprint → ${files.length} generated files/ZIP → milestone/lesson → reload/resume; invalid input/path/import, multi-project isolation, responsive and accessibility guards.`);
