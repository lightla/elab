// Kiểm tra dữ liệu curriculum thuần, không chạy Next/dev server hoặc gọi API.
// node scripts/check-learning-content.mjs
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root = resolve(import.meta.dirname, '..');
const ts = createRequire(resolve(root, 'apps/web/package.json'))('typescript');
const cache = new Map();
function load(relativePath) {
  const file = resolve(root, relativePath);
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} };
  cache.set(file, module);
  const source = readFileSync(file, 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const localRequire = specifier => {
    assert.ok(specifier.startsWith('.'), `Nội dung học không được tải package/runtime: ${specifier}`);
    return load(resolve(dirname(file), specifier + '.ts'));
  };
  new vm.Script(`(function(require,module,exports){${outputText}\n})`, { filename: file }).runInNewContext({ URL })(localRequire, module, module.exports);
  return module.exports;
}
const { lessons, lessonSections, getLesson } = load('apps/web/src/lib/lessons.ts');
const { lessonExamples } = load('apps/web/src/lib/lesson-examples.ts');
const { reactHookGuide } = load('apps/web/src/lib/react-hook-guide.ts');
assert.equal(lessons.length, 52);
assert.equal(new Set(lessons.map(lesson => lesson.slug)).size, lessons.length);
assert.equal(lessonSections.flatMap(section => section.slugs).length, lessons.length);
assert.equal(lessons[0].slug, 'structure');
for (const lesson of lessons) {
  assert.match(lesson.slug, /^[a-z0-9-]+$/);
  for (const field of ['title', 'description', 'why', 'source', 'code', 'exercise', 'check']) assert.ok(lesson[field]?.trim(), `${lesson.slug}: thiếu ${field}`);
  assert.equal(getLesson(lesson.slug), lesson);
  assert.ok(lessonExamples[lesson.slug]?.length >= 2, `${lesson.slug}: cần ít nhất 2 code examples`);
  for (const example of lessonExamples[lesson.slug]) for (const field of ['title', 'code', 'explanation']) assert.ok(example[field]?.trim(), `${lesson.slug}: thiếu example ${field}`);
  for (const path of lesson.source.split(' · ').filter(path => path.startsWith('apps/'))) assert.ok(existsSync(resolve(root, path)), `${lesson.slug}: source không tồn tại ${path}`);
}
for (const field of ['description', 'exercise', 'check']) {
  const values = lessons.map((lesson) => lesson[field].trim());
  assert.equal(new Set(values).size, values.length, `Nội dung ${field} bị trùng lặp`);
}
const learningInfoUi = readFileSync(resolve(root, 'apps/web/src/components/learning/learning-info.tsx'), 'utf8');
const codeExampleUi = readFileSync(resolve(root, 'apps/web/src/components/learning/code-example.tsx'), 'utf8');
assert.ok(!learningInfoUi.includes('Đọc code:') && !learningInfoUi.includes('{source}'), 'Learning UI không hiển thị internal source path');
assert.ok(!codeExampleUi.includes('Đọc bản đầy đủ:') && !codeExampleUi.includes('{source}'), 'Code example không hiển thị internal source path');
assert.equal(reactHookGuide.length, 20);
assert.equal(reactHookGuide.filter(hook => hook.href.startsWith('https://react.dev/reference/react/')).length, 19); // 18 hooks + API use
for (const hook of reactHookGuide) if (hook.lesson) assert.ok(getLesson(hook.lesson), `Hook link hỏng: ${hook.name}`);
assert.equal(getLesson('missing-lesson'), undefined);
const { safeHttpUrl } = load('apps/web/src/components/lab/boundaries/security-policy.ts');
for (const value of ['javascript:alert(1)', 'data:text/html,hello', '/relative', 'not a url', 'https://user:password@example.com']) assert.equal(safeHttpUrl(value), null);
assert.equal(safeHttpUrl('https://example.com'), 'https://example.com/');
assert.equal(safeHttpUrl('http://localhost:20481/path'), 'http://localhost:20481/path');
const { captureCount, toggleStudyItem } = load('apps/web/src/components/lab/web-basics/data-helpers.ts');
assert.equal(captureCount(3)(), 3);
const input = Object.freeze([Object.freeze({ id: 1, title: 'A', progress: Object.freeze({ done: false }) }), Object.freeze({ id: 2, title: 'B', progress: Object.freeze({ done: true }) })]);
const output = toggleStudyItem(input, 1);
assert.equal(input[0].progress.done, false);
assert.equal(output[0].progress.done, true);
assert.notEqual(output[0], input[0]);
assert.equal(output[1], input[1]);
const { toolPurpose } = load('apps/web/src/lib/tool-purpose.ts');
const catalog = JSON.parse(readFileSync(resolve(root, 'apps/web/src/lib/tool-catalog.json'), 'utf8'));
assert.equal(new Set(catalog).size, catalog.length);
for (const name of catalog) assert.ok(toolPurpose(name).trim(), 'Thiếu mục đích ' + name);
assert.ok(catalog.every(name => typeof name === 'string' && /^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/i.test(name)), 'Catalog chỉ chứa tên package, không chứa đường dẫn/metadata');
for (const file of ['apps/web/src/app/stack/page.tsx', 'apps/web/src/components/layout/site-sidebar.tsx', 'apps/web/src/lib/tool-purpose.ts']) {
  const content = readFileSync(resolve(root, file), 'utf8');
  assert.ok(!/\/references\/|Ví dụ đường dẫn import|Phạm vi manifest|project tham khảo|\/home\/|workspace\//i.test(content), 'Nội dung học phải trung tính: ' + file);
}
const { stackOptions } = load('apps/web/src/lib/stack-options.ts');
assert.equal(new Set(stackOptions.map(group => group.id)).size, stackOptions.length);
assert.equal(stackOptions.length, 25);
const { workflowLessons, workflowFailureMatrix } = load('apps/web/src/lib/workflow-learning.ts');
const { scenarioNames } = load('apps/web/src/lib/workflow-simulator.ts');
assert.deepEqual([...workflowLessons.map(item => item.scenario)].sort(), [...scenarioNames].sort());
assert.equal(workflowLessons.length, 8);
assert.ok(workflowFailureMatrix.length >= 7);
for (const lesson of workflowLessons) for (const field of ['title', 'problem', 'invariant', 'naive', 'code', 'test', 'durable']) assert.ok(lesson[field]?.trim(), `Workflow thiếu ${field}`);
console.log(`PASS: ${lessons.length} unique lessons, ${lessonSections.length} sections, examples and ${reactHookGuide.length} API guide entries.`);
console.log('PASS: immutable update invariants, closure, URL protocol policy, neutral tool catalog and 25 option groups.');
if (process.argv[2]) {
  const base = new URL(process.argv[2]);
  assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname), 'Smoke test chỉ cho local host');
  const routes = ['/', '/build', '/build?goal=fullstack-crud', '/build?goal=frontend-product', '/build?goal=fullstack-crud&step=scope', '/learn/structure?fromGoal=fullstack-crud&step=scope', '/react-guide', '/stack', '/libraries', '/workflows', ...lessons.map(lesson => `/learn/${lesson.slug}`)];
  for (let offset = 0; offset < routes.length; offset += 6) {
    await Promise.all(routes.slice(offset, offset + 6).map(async path => {
      const response = await fetch(new URL(path, base));
      assert.equal(response.status, 200, `HTTP ${path}`);
      const html = await response.text();
      assert.ok(html.includes('<h1'), `Thiếu heading ${path}`);
      assert.ok(!/Ví dụ đường dẫn import|Phạm vi manifest|project tham khảo|\/references\//i.test(html), 'Không hiển thị provenance: ' + path);
    }));
  }
  const missing = await fetch(new URL('/learn/lesson-does-not-exist', base));
  const missingHtml = await missing.text();
  // Next streaming có thể gửi header 200 trước notFound; phải kiểm tra UI + noindex.
  assert.ok([200, 404].includes(missing.status));
  assert.ok(missingHtml.includes('This page could not be found'));
  assert.ok(missingHtml.includes('content="noindex"'));
  console.log(`PASS: ${routes.length} public routes HTTP 200; unknown lesson renders not-found + noindex (streaming HTTP ${missing.status}).`);
}
