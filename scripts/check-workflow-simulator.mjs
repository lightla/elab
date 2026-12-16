import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const requireWeb = createRequire(new URL('../apps/web/package.json', import.meta.url));
const ts = requireWeb('typescript');
const source = readFileSync(new URL('../apps/web/src/lib/workflow-simulator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  reportDiagnostics: true,
});
assert.equal(compiled.diagnostics?.length ?? 0, 0, 'Mã mô phỏng phải chuyển đổi được');
const module = { exports: {} };
vm.runInNewContext(compiled.outputText, { module, exports: module.exports }, { timeout: 1000 });
const { scenarioNames, runScenario } = module.exports;
const plain = (value) => JSON.parse(JSON.stringify(value));
assert.deepEqual(plain(scenarioNames), ['happy-path', 'duplicate-event', 'crash-after-write', 'lease-recovery', 'poison-message', 'permission-denied', 'stale-event', 'outbox-recovery']);

for (const name of scenarioNames) {
  const result = runScenario(name);
  const saved = plain(result);
  assert.deepEqual(plain(runScenario(name)), saved, `${name}: kết quả phải xác định`);
  assert.ok(result.title && result.summary && result.limitations);
  assert.ok(result.steps.length >= 2);
  let clock = 0;
  let effects = 0;
  let notificationEffects = 0;
  let deliveries = 0;
  for (const { label, explanation, snapshot: state } of result.steps) {
    assert.ok(label && explanation);
    assert.ok(state.clock >= clock);
    assert.ok(state.effects >= effects);
    assert.ok(state.notificationEffects >= notificationEffects);
    assert.ok(state.receivedEvents.length >= deliveries);
    notificationEffects = state.notificationEffects;
    deliveries = state.receivedEvents.length;
    assert.equal(state.notificationEffects, new Set(state.receivedEvents).size, 'Mỗi sự kiện chỉ tạo một tác động tại bên nhận');
    assert.ok(state.notificationEffects <= state.effects);
    assert.ok(state.receivedEvents.every((id) => state.outbox.some((intent) => intent.id === id)));
    assert.ok(state.outbox.filter((intent) => intent.status === 'Đã phát').every((intent) => state.receivedEvents.includes(intent.id)));
    clock = state.clock;
    effects = state.effects;
    assert.equal(state.effects, state.processedOperations.length);
    assert.equal(state.outbox.length, state.effects, 'Ghi sách và ý định phát phải cùng tồn tại');
    assert.equal(new Set(state.processedOperations).size, state.effects);
    assert.equal(new Set(state.books.map((book) => book.code)).size, state.books.length);
    assert.ok(state.books.every((book) => book.code && book.title));
    assert.ok(state.messages.every((message) => message.attempt >= 0 && message.attempt <= 3));
    assert.equal(state.quarantine.length, state.messages.filter((message) => message.status === 'Đã cách ly').length);
  }
  const last = result.steps.at(-1).snapshot;
  if (['happy-path', 'duplicate-event', 'crash-after-write', 'lease-recovery', 'outbox-recovery'].includes(name)) {
    assert.equal(last.effects, 1);
    assert.equal(last.books.length, 1);
    assert.ok(last.messages.every((message) => message.status === 'Đã xác nhận'));
  }
  if (name === 'happy-path') {
    assert.equal(last.messages[0].attempt, 1);
    const queued = result.steps.find(step => step.label === 'Đưa vào hàng đợi').snapshot;
    assert.equal(queued.messages.length, 1);
    assert.equal(queued.messages[0].attempt, 0);
    assert.equal(queued.effects, 0);
    assert.equal(queued.books.length, 0);
  }
  if (name === 'duplicate-event') assert.equal(last.messages.length, 2);
  if (name === 'crash-after-write') {
    assert.equal(last.messages[0].attempt, 2);
    const stopped = result.steps.find((step) => step.label === 'Dừng trước xác nhận').snapshot;
    assert.equal(stopped.effects, 1);
    assert.equal(stopped.messages[0].status, 'Chờ thử lại');
  }
  if (name === 'lease-recovery') {
    const rejected = result.steps.find((step) => step.label === 'Chặn ghi từ chủ cũ').snapshot;
    assert.equal(rejected.effects, 0);
    assert.equal(rejected.outbox.length, 0);
    assert.ok(rejected.logs.some((line) => line.includes('Từ chối chủ cũ')));
    assert.equal(last.messages[0].attempt, 2);
  }
  if (name === 'poison-message' || name === 'permission-denied') {
    assert.equal(last.effects, 0);
    assert.equal(last.books.length, 0);
    assert.equal(last.outbox.length, 0);
    assert.equal(last.processedOperations.length, 0);
    assert.equal(last.quarantine.length, name === 'poison-message' ? 1 : 0);
    assert.equal(last.notificationEffects, 0);
    assert.equal(last.receivedEvents.length, 0);
    if (name === 'poison-message') assert.equal(last.messages[0].attempt, 3);
    else {
      assert.equal(last.jobStatus, 'Bị từ chối quyền');
      for (const step of result.steps) {
        assert.equal(step.snapshot.messages.length, 0, 'Từ chối quyền trước enqueue ở mọi bước');
        assert.equal(step.snapshot.clock, 0);
      }
    }
  }
  if (name === 'stale-event') {
    assert.equal(last.effects, 2);
    assert.equal(last.books[0].title, 'Khu vườn trên gác — bản sửa');
    assert.ok(!last.processedOperations.includes('ban-cu-003'));
  }
  if (name === 'outbox-recovery') {
    const crashed = result.steps.find((step) => step.label === 'Phát rồi dừng').snapshot;
    assert.equal(crashed.outbox[0].status, 'Chờ phát');
    assert.equal(crashed.receivedEvents.length, 1);
    assert.equal(crashed.notificationEffects, 1);
    assert.equal(last.outbox[0].status, 'Đã phát');
    assert.deepEqual(plain(last.receivedEvents), [last.outbox[0].id, last.outbox[0].id]);
    assert.equal(last.notificationEffects, 1, 'Hai lượt giao chỉ tạo một tác động thông báo');
    assert.equal(last.logs.filter((line) => line.startsWith('Bên nhận nhận')).length, 2);
  }
  // Tất cả object/array trong các snapshot phải tách biệt, kể cả sách đã tồn tại.
  const references = new Set();
  function inspect(value) {
    if (!value || typeof value !== 'object') return;
    assert.ok(!references.has(value), `${name}: snapshot dùng chung tham chiếu`);
    references.add(value);
    for (const child of Object.values(value)) inspect(child);
  }
  for (const step of result.steps) inspect(step.snapshot);
  result.steps.at(-1).snapshot.logs.push('Kiểm tra sửa bản sao');
  result.steps.at(-1).snapshot.receivedEvents.push('su-kien-thu');
  result.steps.at(-1).snapshot.books.push({ code: 'THU', title: 'Sách thử' });
  assert.deepEqual(plain(result.steps.slice(0, -1)), saved.steps.slice(0, -1));
  assert.deepEqual(plain(runScenario(name)), saved, 'Lần chạy sau phải độc lập');
}
for (const invalid of ['khong-ton-tai', 'toString', '__proto__', '', null, undefined, 123]) {
  assert.throws(() => runScenario(invalid), /Kịch bản không được hỗ trợ/);
}
console.log('Đạt: tám kịch bản, bất biến, chống trùng, hàng rào, cách ly, outbox, bản sao độc lập và đầu vào sai.');
