import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import vm from 'node:vm';

const require = createRequire(new URL('../apps/web/package.json', import.meta.url));
const ts = require('typescript');
function loadTypeScript(path, injected = {}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const localRequire = (id) => Object.hasOwn(injected, id) ? injected[id] : require(id);
  const sandbox = { module: { exports: {} }, exports: {}, require: localRequire, TextEncoder, Uint8Array, DataView, Blob, Set, Date, JSON, Event, crypto: { randomUUID: () => 'generated-test-id' } };
  sandbox.exports = sandbox.module.exports;
  vm.runInNewContext(compiled, sandbox);
  return sandbox.module.exports;
}
const blueprintModule = loadTypeScript('../apps/web/src/lib/project-blueprint.ts');
const generator = loadTypeScript('../apps/web/src/lib/project-generator.ts', { './project-blueprint': blueprintModule });
const baseIdea = { name: 'Starter Smoke Test', description: 'A fictional learning starter for clean-room validation.', goalId: 'frontend-product', targetUsers: 'Learners', problem: 'Need a safe starter.', coreFeatures: ['Create item', 'List items'], constraints: ['Local development'], level: 'beginner' };
const targets = [
  { name: 'frontend', goalId: 'frontend-product', expectApi: false },
  { name: 'fullstack', goalId: 'fullstack-crud', expectApi: true },
];

async function waitForHttp(url, child, timeoutMs = 30_000) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < timeoutMs) {
    if (child.exitCode !== null) throw new Error(`Server exited early (${child.exitCode}) while waiting for ${url}`);
    try {
      const response = await fetch(url);
      if (response.status < 500) return response;
    } catch (error) { lastError = error; }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`Timed out waiting for ${url}: ${lastError ?? 'no response'}`);
}

async function stopChild(child) {
  if (child.exitCode !== null) return;
  try { if (process.platform !== 'win32') process.kill(-child.pid, 'SIGTERM'); else child.kill('SIGTERM'); } catch {}
  await Promise.race([new Promise((resolve) => child.once('exit', resolve)), new Promise((resolve) => setTimeout(resolve, 3000))]);
  if (child.exitCode === null) { try { if (process.platform !== 'win32') process.kill(-child.pid, 'SIGKILL'); else child.kill('SIGKILL'); } catch {} }
}
const root = mkdtempSync(join(tmpdir(), 'moka-generated-cleanroom-'));
try {
  for (const target of targets) {
    const projectRoot = join(root, target.name);
    const blueprint = blueprintModule.buildProjectBlueprint({ ...baseIdea, goalId: target.goalId, name: `Moka ${target.name} smoke` });
    const files = generator.buildStarterFiles(blueprint);
    assert.equal(files.some((file) => file.path.startsWith('apps/api/')), target.expectApi);
    for (const file of files) {
      const destination = join(projectRoot, file.path);
      mkdirSync(dirname(destination), { recursive: true });
      writeFileSync(destination, file.content, 'utf8');
    }
    const zip = generator.createProjectZip(files);
    const zipPath = join(root, `${target.name}.zip`);
    writeFileSync(zipPath, zip);
    execFileSync('unzip', ['-t', zipPath], { stdio: 'pipe' });
    console.log(`[${target.name}] generated ${files.length} files; ZIP integrity PASS`);
    execFileSync('pnpm', ['install', '--no-frozen-lockfile'], { cwd: projectRoot, stdio: 'inherit', timeout: 240_000 });
    execFileSync('pnpm', ['--filter', 'web', 'exec', 'tsc', '--noEmit'], { cwd: projectRoot, stdio: 'inherit', timeout: 120_000 });
    execFileSync('pnpm', ['--filter', 'web', 'build'], { cwd: projectRoot, stdio: 'inherit', timeout: 240_000 });
    if (target.expectApi) execFileSync('pnpm', ['--filter', 'api', 'build'], { cwd: projectRoot, stdio: 'inherit', timeout: 240_000 });

    const webServer = spawn('pnpm', ['--filter', 'web', 'exec', 'next', 'start', '--port', '3100'], { cwd: projectRoot, stdio: 'ignore', detached: process.platform !== 'win32' });
    try {
      const webResponse = await waitForHttp('http://127.0.0.1:3100', webServer);
      assert.equal(webResponse.status, 200);
      assert.ok((await webResponse.text()).includes(`Moka ${target.name} smoke`));
    } finally { await stopChild(webServer); }
    console.log(`[${target.name}] frontend HTTP smoke PASS`);

    if (target.expectApi) {
      const apiServer = spawn('pnpm', ['--filter', 'api', 'start'], { cwd: projectRoot, stdio: 'ignore', detached: process.platform !== 'win32', env: { ...process.env, PORT: '33101' } });
      try {
        const apiResponse = await waitForHttp('http://127.0.0.1:33101/api/items', apiServer);
        assert.equal(apiResponse.status, 200);
        const created = await fetch('http://127.0.0.1:33101/api/items', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: 'Smoke item' }) });
        assert.equal(created.status, 201);
        const listed = await fetch('http://127.0.0.1:33101/api/items');
        assert.ok((await listed.text()).includes('Smoke item'));
      } finally { await stopChild(apiServer); }
      console.log('[fullstack] API GET/POST/list HTTP smoke PASS');
    }
    console.log(`[${target.name}] clean-room install/typecheck/build/smoke PASS`);
  }
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log('Generated starter clean-room matrix passed.');
