import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('../apps/web/node_modules/typescript');

require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText;
  module._compile(output, filename);
};

const { learningGoals } = require('../apps/web/src/lib/learning-map.ts');
const { lessons } = require('../apps/web/src/lib/lessons.ts');
const { projectPaths } = require('../apps/web/src/lib/project-paths.ts');
const { buildProjectExecutionGuide } = require('../apps/web/src/lib/project-execution-guide.ts');
const knownGoals = new Set(learningGoals.map((goal) => goal.id));
const knownLessons = new Set(lessons.map((lesson) => lesson.slug));
const pathErrors = [];

if (projectPaths.length !== learningGoals.length) pathErrors.push('Every learning goal must have exactly one project path.');
for (const path of projectPaths) {
  if (!knownGoals.has(path.goalId)) pathErrors.push(`${path.goalId}: unknown goal`);
  if (!path.milestones.length) pathErrors.push(`${path.goalId}: empty milestones`);
  const milestoneIds = new Set();
  for (const milestone of path.milestones) {
    if (milestoneIds.has(milestone.id)) pathErrors.push(`${path.goalId}: duplicate milestone ${milestone.id}`);
    milestoneIds.add(milestone.id);
    if (!milestone.steps.length || !milestone.verify || !milestone.pitfalls.length) pathErrors.push(`${path.goalId}/${milestone.id}: missing steps, verification or pitfalls`);
    for (const slug of milestone.lessonSlugs) if (!knownLessons.has(slug)) pathErrors.push(`${path.goalId}/${milestone.id}: unknown lesson ${slug}`);
  }
}
if (pathErrors.length) {
  console.error(pathErrors.join('\n'));
  process.exit(1);
}

for (const path of projectPaths) {
  const guide = buildProjectExecutionGuide(path, []);
  assert.equal(guide.length, path.milestones.length);
  for (const step of guide) {
    assert.ok(step.instructions.length >= 3, `${path.goalId}/${step.id}: missing instructions`);
    assert.ok(step.actions.length > 0, `${path.goalId}/${step.id}: missing actions`);
    assert.ok(step.filePaths.length > 0, `${path.goalId}/${step.id}: missing file references`);
    assert.ok(step.codeDiff.includes('+'), `${path.goalId}/${step.id}: missing code diff`);
    assert.ok(step.verifyCommand.startsWith('pnpm --filter '), `${path.goalId}/${step.id}: missing verify command`);
    assert.ok(step.expectedResult.length >= 2, `${path.goalId}/${step.id}: missing expected result`);
    assert.ok(step.nextStep.length > 10, `${path.goalId}/${step.id}: missing next step`);
    assert.ok(step.pitfalls.length > 0, `${path.goalId}/${step.id}: missing troubleshooting`);
  }
}

const values = new Map();
globalThis.window = {
  localStorage: { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) },
  addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
};
const progress = require('../apps/web/src/lib/project-progress.ts');
let state = progress.writeProjectProgress({ goalId: 'fullstack-crud', projectName: 'Books', completedMilestoneIds: [], completedStepIds: [] });
state = progress.toggleProjectStep(state, 'scope:0', true, 'scope');
assert.ok(progress.parseProjectProgress(progress.getProjectProgressSnapshot()).completedStepIds.includes('scope:0'));
state = progress.completeProjectMilestone(state, 'scope');
assert.ok(progress.parseProjectProgress(progress.getProjectProgressSnapshot()).completedMilestoneIds.includes('scope'));
state = progress.toggleProjectStep(state, 'scope:0', false, 'scope');
assert.ok(!progress.parseProjectProgress(progress.getProjectProgressSnapshot()).completedMilestoneIds.includes('scope'));
assert.ok(!progress.parseProjectProgress(progress.getProjectProgressSnapshot()).completedStepIds.includes('scope:0'));
console.log(`PASS: ${projectPaths.length} guided paths, all lesson links valid, checklist/milestone progress works.`);
