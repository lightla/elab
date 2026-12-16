#!/usr/bin/env node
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

const { learningAreas, learningGoals, validateLearningMap } = require('../apps/web/src/lib/learning-map.ts');
const result = validateLearningMap();
const goalErrors = [];

for (const goal of learningGoals) {
  const recommended = new Set(goal.recommendedLessons);
  const duplicates = goal.recommendedLessons.filter((slug, index) => goal.recommendedLessons.indexOf(slug) !== index);
  const overlap = goal.optionalLessons.filter((slug) => recommended.has(slug));
  if (duplicates.length) goalErrors.push(`${goal.id}: duplicate recommended lessons ${duplicates.join(', ')}`);
  if (overlap.length) goalErrors.push(`${goal.id}: optional lessons duplicated in recommended path ${overlap.join(', ')}`);
  if (goal.recommendedLessons.length === 0) goalErrors.push(`${goal.id}: empty recommended path`);
}

if (result.missing.length || result.cycles.length || result.mappedLessons !== result.totalLessons || goalErrors.length) {
  console.error(JSON.stringify({ ...result, goalErrors }, null, 2));
  process.exit(1);
}

console.log(`PASS: ${result.mappedLessons}/${result.totalLessons} lessons mapped, ${learningAreas.length} areas, ${learningGoals.length} goals, no missing references or prerequisite cycles.`);
