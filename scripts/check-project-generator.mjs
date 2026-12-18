import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';

const require = createRequire(new URL('../apps/web/package.json', import.meta.url));
const ts = require('typescript');

function loadTypeScript(path, injected = {}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const localRequire = (id) => Object.hasOwn(injected, id) ? injected[id] : require(id);
  let uuidCounter = 0;
  const sandbox = { module: { exports: {} }, exports: {}, require: localRequire, TextEncoder, Uint8Array, DataView, Blob, Set, Date, JSON, Event, crypto: { randomUUID: () => `test-project-${++uuidCounter}` }, window: injected.window };
  sandbox.exports = sandbox.module.exports;
  vm.runInNewContext(compiled, sandbox);
  return sandbox.module.exports;
}

const blueprintModule = loadTypeScript('../apps/web/src/lib/project-blueprint.ts');
const generator = loadTypeScript('../apps/web/src/lib/project-generator.ts', { './project-blueprint': blueprintModule });
const executionGuideModule = loadTypeScript('../apps/web/src/lib/project-execution-guide.ts');
const idea = {
  name: 'Thư viện sách',
  description: 'Ứng dụng quản lý sách cá nhân và trạng thái đọc.',
  goalId: 'fullstack-crud',
  targetUsers: 'Người đọc sách',
  problem: 'Khó theo dõi sách đang có và tiến độ đọc.',
  coreFeatures: ['Thêm sách', 'Tìm sách', 'Theo dõi trạng thái đọc'],
  constraints: ['Ưu tiên chạy local'],
  level: 'beginner',
};
const blueprint = blueprintModule.buildProjectBlueprint(idea);
assert.equal(blueprint.schemaVersion, 2);
assert.ok(blueprint.requirements.scope.verticalSlice.length > 0);
assert.ok(blueprint.architecture.entities[0].fields.some((field) => field.type === 'id'));
assert.ok(blueprint.architecture.routes.length > 0);
assert.ok(blueprint.architecture.apiEndpoints.every((api) => api.request.length && api.response.length && api.statusCodes.length));
assert.ok(blueprint.milestones.length >= 3);
assert.ok(blueprint.acceptanceCriteria.every((item) => item.verification.length > 0));
const legacyBlueprint = {
  schemaVersion: 1, project: { name: 'Old Shelf', slug: 'old-shelf', description: 'Legacy sample', goalId: 'fullstack-crud', level: 'beginner' },
  requirements: { problem: 'Track books', targetUsers: 'Readers', coreFeatures: ['Add book'], constraints: [] },
  architecture: { stack: ['Next.js'], entities: [{ name: 'Book', fields: ['id', 'title'], reason: 'Simple' }], screens: [{ name: 'Home', purpose: 'List' }], apiEndpoints: [{ method: 'GET', path: '/api/items', purpose: 'List' }], dataFlow: ['UI to API'], folderMap: ['src/'], decisions: [{ choice: 'Simple', reason: 'Easy' }] },
  acceptanceCriteria: ['Can add a book'], createdAt: new Date().toISOString(),
};
const migrated = blueprintModule.parseProjectBlueprint(legacyBlueprint);
assert.equal(migrated?.schemaVersion, 2);
assert.equal(migrated?.project.name, 'Old Shelf');
assert.equal(blueprint.project.slug, 'thu-vien-sach');
assert.ok(blueprintModule.projectBlueprintSchema.safeParse(blueprint).success);
assert.ok(blueprint.architecture.apiEndpoints.some((item) => item.method === 'POST'));
assert.throws(() => blueprintModule.buildProjectBlueprint({ ...idea, goalId: 'unknown-goal' }));
assert.throws(() => blueprintModule.buildProjectBlueprint({ ...idea, name: '' }));
assert.equal(blueprintModule.projectBlueprintSchema.safeParse({ ...blueprint, project: { ...blueprint.project, slug: '../escape' } }).success, false);
const hostileBlueprint = blueprintModule.buildProjectBlueprint({ ...idea, name: '<script>alert(1)</script>', description: 'Use {state} & <input> safely' });
const hostilePage = generator.buildStarterFiles(hostileBlueprint).find((file) => file.path === 'apps/web/src/app/page.tsx').content;
assert.ok(hostilePage.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
assert.ok(hostilePage.includes('&#123;state&#125; &amp; &lt;input&gt;'));

const files = generator.buildStarterFiles(blueprint);
for (const file of files.filter((item) => item.path.endsWith('.ts') || item.path.endsWith('.tsx'))) {
  const checked = ts.transpileModule(file.content, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX }, reportDiagnostics: true });
  const errors = (checked.diagnostics ?? []).filter((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error);
  assert.equal(errors.length, 0, `Generated source syntax error in ${file.path}: ${errors.map((error) => ts.flattenDiagnosticMessageText(error.messageText, ' ')).join('; ')}`);
}
assert.ok(files.some((file) => file.path === 'README.md'));
assert.ok(files.some((file) => file.path === 'apps/api/src/items/items.controller.ts'));
assert.ok(files.some((file) => file.path === 'apps/web/src/lib/book.ts' && file.content.includes('title: string')));
assert.ok(files.some((file) => file.path === 'apps/api/src/items/item.model.ts' && file.content.includes('title: string')));
assert.ok(files.some((file) => file.path === 'apps/web/src/app/bookList/page.tsx'));
assert.ok(files.find((file) => file.path === 'apps/web/src/app/page.tsx').content.includes('Domain model:'));
assert.ok(files.find((file) => file.path === 'apps/api/src/items/items.service.ts').content.includes('import type { Book }'));
assert.ok(files.find((file) => file.path === 'apps/api/src/items/items.controller.ts').content.includes('@Patch'));
assert.throws(() => generator.buildStarterFiles({ ...blueprint, architecture: { ...blueprint.architecture, routes: [{ path: '/bad?query=1', screen: 'Bad', purpose: 'Unsafe route' }] } }), /Web route/);
assert.throws(() => generator.buildStarterFiles({ ...blueprint, architecture: { ...blueprint.architecture, entities: [{ ...blueprint.architecture.entities[0], fields: [{ ...blueprint.architecture.entities[0].fields[0], name: 'title;injected' }] }] } }), (error) => error.message.includes('entity/field'));
assert.throws(() => generator.buildStarterFiles({ ...blueprint, architecture: { ...blueprint.architecture, entities: [{ ...blueprint.architecture.entities[0], name: 'class' }] } }), /entity\/field/);
assert.throws(() => generator.buildStarterFiles({ ...blueprint, architecture: { ...blueprint.architecture, apiEndpoints: [{ method: 'GET', path: '/api/items?x=1', purpose: 'Unsafe', request: [], response: [], statusCodes: [200] }] } }), /API path/);
assert.throws(() => generator.buildStarterFiles({ ...blueprint, architecture: { ...blueprint.architecture, apiEndpoints: [{ method: 'GET', path: '/api/:resource', purpose: 'Unsafe resource', request: [], response: [], statusCodes: [200] }] } }), /resource path/);
assert.throws(() => generator.validateGeneratedFiles([{ path: 'README.md', content: 'x'.repeat(500_001) }]), /500 KB/);
assert.ok(files.every((file) => file.content.length > 0));
for (const goalId of blueprintModule.validGoalIds) {
  const goalBlueprint = blueprintModule.buildProjectBlueprint({ ...idea, goalId });
  const goalFiles = generator.buildStarterFiles(goalBlueprint);
  assert.ok(goalFiles.some((file) => file.path === 'apps/web/src/app/page.tsx'));
  for (const file of goalFiles.filter((item) => item.path.endsWith('.ts') || item.path.endsWith('.tsx'))) {
    const checked = ts.transpileModule(file.content, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX }, reportDiagnostics: true });
    assert.equal((checked.diagnostics ?? []).filter((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error).length, 0, `Invalid generated source for ${goalId}: ${file.path}`);
  }
}
const executionGuide = executionGuideModule.buildProjectExecutionGuide({ milestones: [{ id: 'scope', title: 'Scope', outcome: 'Có scope', why: 'Giảm rủi ro', lessonSlugs: ['structure'], steps: [], verify: 'Đọc README', pitfalls: [] }, { id: 'api-contract', title: 'API', outcome: 'API chạy', why: 'Tách lớp', lessonSlugs: ['api'], steps: [], verify: 'Gọi endpoint', pitfalls: [] }] }, files);
assert.ok(executionGuide[0].filePaths.includes('README.md'));
assert.equal(executionGuide[0].verifyCommand, 'pnpm --filter web build');
assert.ok(executionGuide[1].filePaths.some((path) => path.startsWith('apps/api/')));
assert.equal(executionGuide[1].verifyCommand, 'pnpm --filter api build');
assert.equal(generator.validateGeneratedPaths(files.map((file) => file.path)), true);
assert.throws(() => generator.validateGeneratedPaths(['src/page.tsx', '../outside.txt']), /không an toàn/);
assert.throws(() => generator.validateGeneratedPaths(['/etc/passwd']), /không hợp lệ/);
assert.throws(() => generator.validateGeneratedPaths(['src/page.tsx', 'src/page.tsx']), /trùng nhau/);
assert.throws(() => generator.validateGeneratedPaths(['src/page.tsx', 'SRC/PAGE.TSX']), /trùng nhau/);
assert.throws(() => generator.validateGeneratedPaths(['src/' + String.fromCharCode(0) + 'page.tsx']), /không hợp lệ/);
assert.throws(() => generator.validateGeneratedPaths(['a'.repeat(241)]), /không hợp lệ/);
assert.throws(() => generator.validateGeneratedFiles([{ path: 'src/file.ts', content: 'bad' + String.fromCharCode(0) + 'content' }]), /không hợp lệ/);
for (const hostilePath of [
  '../escape', 'src\\..\\escape', '/root/file', 'C:/Windows/system.ini',
  'src//empty', 'src/./page.tsx', 'src/CON.txt', 'src/nul', 'src/LPT1.log',
  'src/trailing./file.ts', 'src/trailing /file.ts', 'src/name:stream',
  'src/name?.tsx', 'src/ảnh.tsx',
]) {
  assert.throws(() => generator.validateGeneratedPaths([hostilePath]), `Expected unsafe path to be rejected: ${hostilePath}`);
}
assert.throws(() => generator.validateGeneratedPaths(Array.from({ length: 41 }, (_, index) => `file-${index}.txt`)), /số lượng file/i);
assert.throws(() => generator.validateGeneratedFiles([{ path: 'large.txt', content: 'x'.repeat(250_001) }, { path: 'large-2.txt', content: 'y'.repeat(250_000) }]), /500 KB/);
assert.throws(() => generator.validateGeneratedFiles([{ path: 'not-string.txt', content: null }]), /không hợp lệ/);
for (const malformed of [null, undefined, [], 'not-a-blueprint', { ...blueprint, schemaVersion: 999 }]) {
  assert.throws(() => generator.validateBlueprintForGeneration(malformed));
}
// Deterministic mutation corpus: hostile separators, traversal tokens, controls and reserved names never pass.
const pathSeeds = ['safe/file.ts', 'apps/web/page.tsx', 'docs/README.md'];
const pathMutations = ['../', './', '//', '\\\\', ':', '?', '*', String.fromCharCode(0)];
for (const seed of pathSeeds) {
  for (const mutation of pathMutations) {
    const candidate = `${seed.split('/')[0]}/${mutation}${seed.split('/').at(-1)}`;
    assert.throws(() => generator.validateGeneratedPaths([candidate]), `Mutation unexpectedly accepted: ${candidate}`);
  }
}
assert.deepEqual(generator.buildStarterFiles(blueprint), generator.buildStarterFiles(blueprint), 'Generated manifest must be deterministic for the same Blueprint.');
// Generator is a pure in-memory transform: filesystem/process APIs are intentionally absent.
const generatorSource = readFileSync(new URL('../apps/web/src/lib/project-generator.ts', import.meta.url), 'utf8');
assert.doesNotMatch(generatorSource, /from ['"](?:node:)?(?:fs|child_process|process)['"]|require\(['"](?:node:)?(?:fs|child_process)['"]\)|\beval\s*\(|\bnew Function\b/);

const storage = new Map();
const windowMock = {
  localStorage: {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  },
  dispatchEvent: () => true,
  addEventListener: () => {},
  removeEventListener: () => {},
};
const store = loadTypeScript('../apps/web/src/lib/project-workspace-store.ts', {
  './project-blueprint': blueprintModule,
  window: windowMock,
});
const saved = store.saveProjectBlueprint(blueprint);
assert.ok(saved?.id);
let workspace = store.parseProjectWorkspace(store.getProjectWorkspaceSnapshot());
assert.equal(workspace.projects.length, 1);
assert.equal(workspace.activeProjectId, saved.id);
const imported = store.importProjectBlueprint(JSON.stringify({ ...blueprint, project: { ...blueprint.project, name: 'Imported Shelf', slug: 'imported-shelf' } }));
assert.equal(imported.success, true);
workspace = store.parseProjectWorkspace(store.getProjectWorkspaceSnapshot());
assert.equal(workspace.projects.length, 2);
assert.equal(store.importProjectBlueprint('{broken').success, false);
assert.equal(store.removeSavedProject(workspace, saved.id), true);
workspace = store.parseProjectWorkspace(store.getProjectWorkspaceSnapshot());
assert.equal(workspace.projects.length, 1);
for (let index = 0; index < 24; index++) {
  store.saveProjectBlueprint({ ...blueprint, project: { ...blueprint.project, name: `Shelf ${index}`, slug: `shelf-${index}` } });
}
assert.equal(store.parseProjectWorkspace(store.getProjectWorkspaceSnapshot()).projects.length, 25);
assert.equal(store.saveProjectBlueprint({ ...blueprint, project: { ...blueprint.project, name: 'Over limit', slug: 'over-limit' } }), undefined);

const archive = generator.createProjectZip(files);
assert.equal(new DataView(archive.buffer).getUint32(0, true), 0x04034b50);
const temp = mkdtempSync(join(tmpdir(), 'moka-generator-'));
try {
  const zipPath = join(temp, 'starter.zip');
  writeFileSync(zipPath, archive);
  execFileSync('unzip', ['-t', zipPath], { stdio: 'pipe' });
  const listing = execFileSync('unzip', ['-Z1', zipPath], { encoding: 'utf8' });
  assert.ok(listing.includes('project-blueprint.json'));
  assert.ok(listing.includes('apps/web/src/app/page.tsx'));
  assert.ok(listing.includes('apps/api/src/items/items.service.ts'));
} finally {
  rmSync(temp, { recursive: true, force: true });
}
console.log(`Project Studio checks passed: schema, multi-project persistence, ${files.length} generated files, valid ZIP, unsafe paths rejected.`);
