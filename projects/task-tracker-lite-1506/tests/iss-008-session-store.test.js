// ISS-008: Postgres session store (FR-018, FR-019, FR-020).
import { stubs, resetStubs } from './helpers/stubs.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { createPgSessionStore, sessionStore } = await import('../src/app-server/pg-session-store.mjs');
const { taskStore } = await import('../src/app-server/pg-task-store.mjs');
const { getPool } = await import('../src/app-server/db.mjs');
const { createMemorySessionStore } = await import('../src/lib/memory-session-store.mjs');
const { newSessionToken } = await import('../src/lib/access.mjs');

const DAY = 24 * 60 * 60 * 1000;

function fakePool(answers = []) {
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

test('implements I-3 with parameterised statements and stores only the token hash', async () => {
  const { token, tokenHash } = newSessionToken();
  const created = new Date('2026-12-01T00:00:00Z');
  const pool = fakePool([
    { rows: [], rowCount: 1 },
    { rows: [{ token_hash: tokenHash, account_email: 'anak@example.com', created_at: created }], rowCount: 1 },
    { rows: [], rowCount: 1 },
  ]);
  const store = createPgSessionStore(pool);
  await store.create({ tokenHash, accountEmail: 'anak@example.com', createdAt: created });
  assert.deepEqual(await store.find(tokenHash), { tokenHash, accountEmail: 'anak@example.com', createdAt: created });
  await store.remove(tokenHash);
  assert.equal(pool.queries[0].text, 'INSERT INTO sessions (token_hash, account_email, created_at) VALUES ($1, $2, $3)');
  assert.deepEqual(pool.queries[0].params, [tokenHash, 'anak@example.com', created]);
  assert.equal(pool.queries[2].text, 'DELETE FROM sessions WHERE token_hash = $1');
  for (const q of pool.queries) {
    assert.ok(!JSON.stringify(q).includes(token), 'the raw token never reaches the database');
  }
});

test('find returns null when no row has the hash', async () => {
  assert.equal(await createPgSessionStore(fakePool([{ rows: [] }])).find('h'), null);
});

test('storage errors are not caught: every function rejects with code', async () => {
  const err = () => Object.assign(new Error('down'), { code: '08006' });
  const store = createPgSessionStore(fakePool([err(), err(), err(), err()]));
  await assert.rejects(store.create({ tokenHash: 'h', accountEmail: 'a', createdAt: new Date() }), { code: '08006' });
  await assert.rejects(store.find('h'), { code: '08006' });
  await assert.rejects(store.remove('h'), { code: '08006' });
  await assert.rejects(store.removeOlderThan(new Date()), { code: '08006' });
});

test('removeOlderThan(now - 30 days) deletes only older rows and returns the count', async () => {
  const pool = fakePool([{ rows: [], rowCount: 2 }]);
  const cutoff = new Date(Date.now() - 30 * DAY);
  assert.equal(await createPgSessionStore(pool).removeOlderThan(cutoff), 2);
  assert.equal(pool.queries[0].text, 'DELETE FROM sessions WHERE created_at < $1');
  assert.deepEqual(pool.queries[0].params, [cutoff]);

  const mem = createMemorySessionStore();
  const now = Date.now();
  await mem.create({ tokenHash: 'old', accountEmail: 'a', createdAt: new Date(now - 31 * DAY) });
  await mem.create({ tokenHash: 'edge', accountEmail: 'a', createdAt: new Date(now - 30 * DAY) });
  await mem.create({ tokenHash: 'new', accountEmail: 'a', createdAt: new Date(now - DAY) });
  assert.equal(await mem.removeOlderThan(new Date(now - 30 * DAY)), 1);
  assert.deepEqual([...mem.rows.keys()].sort(), ['edge', 'new']);
});

test('the session store runs on the same Pool as the task store', async () => {
  resetStubs();
  delete globalThis[Symbol.for('task-tracker-lite.pool')];
  stubs.pg.handler = async () => ({ rows: [], rowCount: 0 });
  await sessionStore().find('h');
  await taskStore().list();
  assert.equal(stubs.pg.pools.length, 1);
  assert.equal(getPool().queries.length, 2);
});
