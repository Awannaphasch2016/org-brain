// ISS-004: Postgres task store and in-memory task store (FR-014, NFR-009).
import { stubs, resetStubs, captureLog } from './helpers/stubs.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { createPgTaskStore, taskStore } = await import('../src/app-server/pg-task-store.mjs');
const { getPool } = await import('../src/app-server/db.mjs');
const { createMemoryTaskStore } = await import('../src/lib/memory-task-store.mjs');

const ID = '7f1c2a8e-3b4d-4e5f-9a0b-1c2d3e4f5a6b';
const ROW = { id: ID, title: 'Write SRS', description: 'Task Tracker Lite', status: 'todo', created_at: new Date('2026-12-01T00:00:00Z') };
const TASK = { id: ID, title: 'Write SRS', description: 'Task Tracker Lite', status: 'todo', createdAt: ROW.created_at };

function fakePool(answers) {
  const queries = [];
  return {
    queries,
    async query(text, params) {
      queries.push({ text, params });
      const a = answers.shift();
      if (a instanceof Error) throw a;
      return a ?? { rows: [], rowCount: 0 };
    },
  };
}

const placeholders = (text) => (text.match(/\$\d+/g) ?? []).length;

test('every I-2 function uses one parameterised statement and maps rows', async () => {
  const pool = fakePool([
    { rows: [ROW], rowCount: 1 },
    { rows: [ROW], rowCount: 1 },
    { rows: [ROW], rowCount: 1 },
    { rows: [{ ...ROW, title: 'New' }], rowCount: 1 },
    { rows: [{ ...ROW, status: 'done' }], rowCount: 1 },
    { rows: [], rowCount: 1 },
  ]);
  const store = createPgTaskStore(pool);
  assert.deepEqual(await store.insert({ title: 'Write SRS', description: 'Task Tracker Lite', status: 'todo' }), TASK);
  assert.deepEqual(await store.list(), [TASK]);
  assert.deepEqual(await store.get(ID), TASK);
  assert.equal((await store.update(ID, { title: 'New', description: '' })).title, 'New');
  assert.equal((await store.updateStatus(ID, 'done')).status, 'done');
  assert.equal(await store.remove(ID), true);
  assert.equal(pool.queries.length, 6);
  for (const q of pool.queries) {
    assert.ok(!q.text.includes(';'), 'single statement');
    assert.equal(placeholders(q.text), (q.params ?? []).length);
    assert.ok(!q.text.includes('Write SRS'), 'values are parameters, never inlined');
  }
  assert.deepEqual(pool.queries[0].params, ['Write SRS', 'Task Tracker Lite', 'todo']);
});

test('list() orders by created_at desc, then id desc', async () => {
  const pool = fakePool([{ rows: [] }]);
  await createPgTaskStore(pool).list();
  assert.match(pool.queries[0].text, /ORDER BY created_at DESC, id DESC$/);
});

test('update and updateStatus return null, remove returns false, when no row has the id', async () => {
  const store = createPgTaskStore(fakePool([{ rows: [], rowCount: 0 }, { rows: [], rowCount: 0 }, { rows: [], rowCount: 0 }, { rows: [], rowCount: 0 }]));
  assert.equal(await store.update(ID, { title: 'x', description: '' }), null);
  assert.equal(await store.updateStatus(ID, 'done'), null);
  assert.equal(await store.remove(ID), false);
  assert.equal(await store.get(ID), null);
});

test('storage errors reject with the driver error carrying code', async () => {
  const err = Object.assign(new Error('connection terminated'), { code: '57P01' });
  await assert.rejects(createPgTaskStore(fakePool([err])).list(), { code: '57P01' });
});

test('the shared Pool uses DATABASE_URL and reports its error event with the code only', async () => {
  resetStubs();
  delete globalThis[Symbol.for('task-tracker-lite.pool')];
  const pool = getPool({ DATABASE_URL: 'postgres://pooled/db' });
  assert.equal(getPool({ DATABASE_URL: 'postgres://other' }), pool, 'one shared pool');
  assert.equal(pool.config.connectionString, 'postgres://pooled/db');
  assert.equal(stubs.pg.pools.length, 1);
  const { lines } = await captureLog(() => pool.emit('error', Object.assign(new Error('terminating connection "Buy paper"'), { code: '57P01' })));
  assert.equal(lines.length, 1);
  const e = JSON.parse(lines[0]);
  assert.deepEqual(Object.keys(e).sort(), ['errorCode', 'event', 'operation', 'time']);
  assert.equal(e.errorCode, '57P01');
  assert.ok(!lines[0].includes('Buy paper'));
  // taskStore() runs on the same shared Pool
  stubs.pg.handler = async () => ({ rows: [ROW], rowCount: 1 });
  assert.deepEqual(await taskStore().list(), [TASK]);
  assert.equal(pool.queries.length, 1);
});

test('memory store implements I-2 with the same semantics', async () => {
  const store = createMemoryTaskStore();
  const a = await store.insert({ title: 'A', description: '', status: 'todo' });
  const b = await store.insert({ title: 'B', description: 'b', status: 'todo' });
  assert.deepEqual((await store.list()).map((t) => t.title), ['B', 'A']);
  assert.equal((await store.get(a.id)).title, 'A');
  assert.equal((await store.update(a.id, { title: 'A2', description: 'x' })).title, 'A2');
  assert.equal((await store.updateStatus(b.id, 'done')).status, 'done');
  assert.equal(await store.remove(a.id), true);
  assert.equal(await store.remove(a.id), false);
  assert.equal(await store.update(a.id, { title: 'x', description: '' }), null);
  assert.equal(await store.updateStatus(a.id, 'done'), null);
  assert.equal(await store.get(a.id), null);
});

test('memory store can be switched to reject every call with an error carrying code', async () => {
  const store = createMemoryTaskStore();
  const a = await store.insert({ title: 'A', description: '', status: 'todo' });
  store.failWith('ECONNREFUSED');
  for (const call of [
    () => store.insert({ title: 'x', description: '', status: 'todo' }),
    () => store.list(),
    () => store.get(a.id),
    () => store.update(a.id, { title: 'x', description: '' }),
    () => store.updateStatus(a.id, 'done'),
    () => store.remove(a.id),
  ]) {
    await assert.rejects(call(), { code: 'ECONNREFUSED' });
  }
  store.failWith(null);
  assert.deepEqual((await store.list()).map((t) => t.title), ['A']);
});
