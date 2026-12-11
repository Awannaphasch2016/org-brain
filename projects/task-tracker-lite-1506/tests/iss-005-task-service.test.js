// ISS-005: task service with typed outcomes (FR-001, FR-004, FR-008, FR-010 to FR-013, FR-022, FR-023, P-009 unit part).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createTask, listTasks, getTask, editTask, setStatus, deleteTask } from '../src/lib/task-service.mjs';
import { createMemoryTaskStore } from '../src/lib/memory-task-store.mjs';
import { logEvent } from '../src/lib/log.mjs';
import { MESSAGES } from '../src/lib/messages.mjs';

const MISSING = '00000000-0000-4000-8000-000000000000';
const KINDS = new Set(['ok', 'invalid', 'invalid_status', 'not_found', 'error']);

function logger() {
  const lines = [];
  return { lines, log: (fields) => logEvent(fields, (l) => lines.push(l)) };
}

test('createTask stores a valid task with status todo and the trimmed title', async () => {
  const store = createMemoryTaskStore();
  const r = await createTask(store, { title: '  Write SRS ', description: 'Task Tracker Lite' });
  assert.equal(r.kind, 'ok');
  assert.equal(r.task.status, 'todo');
  assert.equal(r.task.title, 'Write SRS');
  assert.equal(r.task.description, 'Task Tracker Lite');
  const list = await listTasks(store);
  assert.equal(list.kind, 'ok');
  assert.deepEqual(list.tasks.map((t) => t.title), ['Write SRS']);
});

test('createTask invalid: nothing stored, the submitted values and field messages returned', async () => {
  const store = createMemoryTaskStore();
  const r = await createTask(store, { title: '   ', description: 'kept description' });
  assert.equal(r.kind, 'invalid');
  assert.deepEqual(r.values, { title: '   ', description: 'kept description' });
  assert.equal(r.errors.title, MESSAGES.titleRequired);
  assert.equal(store.calls.insert, 0);
  const long = await createTask(store, { title: 'ok', description: 'x'.repeat(5001) });
  assert.equal(long.kind, 'invalid');
  assert.equal(long.errors.description, MESSAGES.descriptionTooLong);
  assert.equal(store.snapshot().length, 0);
});

test('listTasks returns newest first; getTask returns the task or not_found', async () => {
  const store = createMemoryTaskStore();
  const a = (await createTask(store, { title: 'A', description: '' })).task;
  await createTask(store, { title: 'B', description: '' });
  assert.deepEqual((await listTasks(store)).tasks.map((t) => t.title), ['B', 'A']);
  assert.equal((await getTask(store, a.id)).task.title, 'A');
  assert.equal((await getTask(store, MISSING)).kind, 'not_found');
});

test('a missing or malformed id gives not_found without reaching the store', async () => {
  const store = createMemoryTaskStore();
  for (const id of [undefined, '', 'abc', '1', "1' OR 1=1", MISSING.slice(1)]) {
    assert.equal((await getTask(store, id)).kind, 'not_found');
    assert.equal((await editTask(store, id, { title: 'x', description: '' })).kind, 'not_found');
    assert.equal((await setStatus(store, id, 'done')).kind, 'not_found');
    assert.equal((await deleteTask(store, id)).kind, 'not_found');
  }
  assert.deepEqual(Object.values(store.calls), [0, 0, 0, 0, 0, 0]);
  assert.equal((await editTask(store, MISSING, { title: 'x', description: '' })).kind, 'not_found');
  assert.equal((await setStatus(store, MISSING, 'done')).kind, 'not_found');
  assert.equal((await deleteTask(store, MISSING)).kind, 'not_found');
});

test('editTask stores valid input, refuses invalid input keeping the typed values', async () => {
  const store = createMemoryTaskStore();
  const t = (await createTask(store, { title: 'Book UAT slot', description: '' })).task;
  const bad = await editTask(store, t.id, { title: 'x'.repeat(201), description: 'typed' });
  assert.equal(bad.kind, 'invalid');
  assert.deepEqual(bad.values, { title: 'x'.repeat(201), description: 'typed' });
  assert.equal(bad.errors.title, MESSAGES.titleTooLong);
  assert.equal((await getTask(store, t.id)).task.title, 'Book UAT slot');
  const ok = await editTask(store, t.id, { title: 'Book UAT slot for Monday', description: 'd' });
  assert.equal(ok.kind, 'ok');
  assert.equal((await getTask(store, t.id)).task.title, 'Book UAT slot for Monday');
});

test('two successive edits keep the one saved last (FR-013)', async () => {
  const store = createMemoryTaskStore();
  const t = (await createTask(store, { title: 'Buy paper', description: '' })).task;
  await editTask(store, t.id, { title: 'Buy A4 paper', description: '' });
  await editTask(store, t.id, { title: 'Buy A3 paper', description: 'Large' });
  const now = (await getTask(store, t.id)).task;
  assert.equal(now.title, 'Buy A3 paper');
  assert.equal(now.description, 'Large');
});

test('setStatus stores an allowed status and refuses any other with invalid_status', async () => {
  const store = createMemoryTaskStore();
  const t = (await createTask(store, { title: 'A', description: '' })).task;
  assert.equal((await setStatus(store, t.id, 'in_progress')).kind, 'ok');
  assert.equal((await setStatus(store, t.id, 'done')).task.status, 'done');
  assert.equal((await setStatus(store, t.id, 'archived')).kind, 'invalid_status');
  assert.equal((await getTask(store, t.id)).task.status, 'done');
});

test('deleteTask removes permanently; deleting again gives not_found and changes nothing else', async () => {
  const store = createMemoryTaskStore();
  const a = (await createTask(store, { title: 'A', description: '' })).task;
  await createTask(store, { title: 'B', description: '' });
  assert.equal((await deleteTask(store, a.id)).kind, 'ok');
  assert.equal((await deleteTask(store, a.id)).kind, 'not_found');
  assert.equal((await setStatus(store, a.id, 'done')).kind, 'not_found');
  assert.equal((await editTask(store, a.id, { title: 'x', description: '' })).kind, 'not_found');
  assert.deepEqual((await listTasks(store)).tasks.map((t) => t.title), ['B']);
});

test('with a failing store every change returns error, calls the store once, changes nothing, logs code only', async () => {
  const store = createMemoryTaskStore();
  const t = (await createTask(store, { title: 'Write SRS', description: 'Task Tracker Lite' })).task;
  const before = store.snapshot();
  store.failWith('ECONNRESET');
  const { lines, log } = logger();
  const typed = { title: 'Secret typed title', description: 'Secret typed description' };

  const before1 = { ...store.calls };
  const c = await createTask(store, typed, { log });
  assert.equal(c.kind, 'error');
  assert.deepEqual(c.values, typed);
  assert.equal(store.calls.insert - before1.insert, 1);

  const e = await editTask(store, t.id, typed, { log });
  assert.equal(e.kind, 'error');
  assert.deepEqual(e.values, typed);
  assert.equal(store.calls.update, 1);

  assert.equal((await setStatus(store, t.id, 'done', { log })).kind, 'error');
  assert.equal(store.calls.updateStatus, 1);
  assert.equal((await deleteTask(store, t.id, { log })).kind, 'error');
  assert.equal(store.calls.remove, 1);
  assert.equal((await listTasks(store, { log })).kind, 'error');
  assert.equal((await getTask(store, t.id, { log })).kind, 'error');

  store.failWith(null);
  assert.deepEqual(store.snapshot(), before);
  assert.equal(lines.length, 6);
  const ops = lines.map((l) => JSON.parse(l));
  assert.deepEqual(ops.map((o) => o.operation), ['createTask', 'editTask', 'setStatus', 'deleteTask', 'listTasks', 'getTask']);
  for (const [i, o] of ops.entries()) {
    assert.equal(o.event, 'server_error');
    assert.equal(o.errorCode, 'ECONNRESET');
    assert.deepEqual(Object.keys(o).sort(), ['errorCode', 'errorName', 'event', 'operation', 'time']);
    assert.ok(!lines[i].includes('Secret') && !lines[i].includes('Write SRS'));
  }
});

test('the service never throws, whatever the store or the input does', async () => {
  const throwing = new Proxy({}, { get: () => () => { throw new TypeError('sync failure'); } });
  const { log } = logger();
  const id = '7f1c2a8e-3b4d-4e5f-9a0b-1c2d3e4f5a6b';
  const outcomes = [
    await createTask(throwing, { title: 'x', description: '' }, { log }),
    await createTask(throwing, null, { log }),
    await listTasks(throwing, { log }),
    await getTask(throwing, id, { log }),
    await editTask(throwing, id, { title: 'x' }, { log }),
    await setStatus(throwing, id, 'todo', { log }),
    await deleteTask(throwing, id, { log }),
    await createTask(throwing, { title: 'x' }, { log: () => { throw new Error('log down'); } }),
  ];
  for (const o of outcomes) assert.ok(KINDS.has(o.kind), o.kind);
});
