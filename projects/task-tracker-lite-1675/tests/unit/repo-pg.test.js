// ISS-008: the Postgres repository's SQL, error mapping and transaction handling, against a fake pool.
// The same port tests run against a real Postgres in tests/checks/pg/port.check.js.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createPgRepository, SQL, isDuplicateEmail } from '../../src/lib/repo/pg.js';
import { DuplicateEmailError, RetryExhaustedError } from '../../src/lib/repo/errors.js';
import { TRANSACTION_FUNCTIONS } from '../../src/lib/repo/port.js';

function fakePool(respond = () => ({ rows: [], rowCount: 0 })) {
  const log = [];
  let released = 0;
  const client = {
    async query(text, params) {
      log.push({ text: String(text).replace(/\s+/g, ' ').trim(), params });
      const r = await respond(String(text), params, log);
      return r ?? { rows: [], rowCount: 0 };
    },
    release() { released += 1; },
  };
  return {
    log,
    get released() { return released; },
    connect: async () => client,
    query: (text, params) => client.query(text, params),
  };
}

const accountRow = (over = {}) => ({
  id: '7', email: 'a@x.test', display_name: 'A', role: 'member', status: 'active', version: 1,
  sessions_valid_after: null, created_at: new Date(), updated_at: new Date(), ...over,
});

describe('createPgRepository', () => {
  test('wraps the function in BEGIN and COMMIT and releases the client', async () => {
    const pool = fakePool();
    const repo = createPgRepository(pool);
    const r = await repo.withTransaction(async (tx) => {
      assert.deepEqual(Object.keys(tx).sort(), [...TRANSACTION_FUNCTIONS].sort());
      return 'done';
    });
    assert.equal(r, 'done');
    assert.deepEqual(pool.log.map((q) => q.text), ['BEGIN', 'COMMIT']);
    assert.equal(pool.released, 1);
  });

  test('rolls back and retries on 40P01 and 40001, up to 3 attempts', async () => {
    let commits = 0;
    const pool = fakePool((text) => {
      if (text === 'COMMIT') {
        commits += 1;
        if (commits <= 2) throw Object.assign(new Error('x'), { code: commits === 1 ? '40P01' : '40001' });
      }
    });
    const repo = createPgRepository(pool);
    await repo.withTransaction(async () => 1);
    assert.deepEqual(pool.log.map((q) => q.text), ['BEGIN', 'COMMIT', 'ROLLBACK', 'BEGIN', 'COMMIT', 'ROLLBACK', 'BEGIN', 'COMMIT']);
    assert.equal(pool.released, 3);
  });

  test('gives up after 3 deadlocks', async () => {
    const pool = fakePool((text) => { if (/^SELECT/.test(text)) throw Object.assign(new Error('deadlock'), { code: '40P01' }); });
    const repo = createPgRepository(pool);
    await assert.rejects(repo.withTransaction((tx) => tx.listAccounts()), RetryExhaustedError);
    assert.equal(pool.log.filter((q) => q.text === 'BEGIN').length, 3);
  });

  test('maps SQLSTATE 23505 on the email index to DuplicateEmailError, and nothing else', async () => {
    assert.equal(isDuplicateEmail({ code: '23505', constraint: 'accounts_email_key' }), true);
    assert.equal(isDuplicateEmail({ code: '23505', constraint: 'other_key' }), false);
    assert.equal(isDuplicateEmail({ code: '23514', constraint: 'accounts_email_key' }), false);
    const pool = fakePool((text) => {
      if (/^INSERT INTO accounts/.test(text)) throw Object.assign(new Error('dup'), { code: '23505', constraint: 'accounts_email_key' });
    });
    const repo = createPgRepository(pool);
    await assert.rejects(repo.withTransaction((tx) => tx.insertAccount({ email: 'A@x.test', displayName: 'A', role: 'member' })), DuplicateEmailError);
    assert.ok(pool.log.some((q) => q.text === 'ROLLBACK'));
    assert.equal(pool.log.filter((q) => q.text === 'BEGIN').length, 1, 'a duplicate is not retried');
  });

  test('locks the target and every Active Administrator in one statement, in id order', async () => {
    const pool = fakePool((text) => (/FOR UPDATE/.test(text)
      ? { rows: [accountRow({ id: '1', role: 'administrator' }), accountRow({ id: '7' })] }
      : undefined));
    const repo = createPgRepository(pool);
    const r = await repo.withTransaction((tx) => tx.lockTargetAndActiveAdministrators(7));
    assert.equal(r.target.id, 7);
    assert.deepEqual(r.activeAdministrators.map((a) => a.id), [1]);
    assert.match(SQL.lockTargetAndActiveAdministrators, /WHERE id = \$1 OR \(role = 'administrator' AND status = 'active'\)\s+ORDER BY id FOR UPDATE$/);
  });

  test('reads a new assignee FOR SHARE when asked', async () => {
    const pool = fakePool();
    const repo = createPgRepository(pool);
    await repo.withTransaction((tx) => tx.findAccountById(3, { share: true }));
    assert.match(pool.log[1].text, /WHERE id = \$1 FOR SHARE$/);
  });

  test('conditional updates compare version, increment it, and only touch allowed columns', async () => {
    const pool = fakePool((text) => (/^UPDATE accounts/.test(text) ? { rows: [accountRow({ version: 3, status: 'disabled' })] } : undefined));
    const repo = createPgRepository(pool);
    const a = await repo.withTransaction((tx) => tx.updateAccountIfVersion(7, 2, { status: 'disabled', invalidateSessions: true, email: 'evil@x.test' }));
    assert.equal(a.version, 3);
    const upd = pool.log.find((q) => /^UPDATE accounts/.test(q.text));
    assert.equal(upd.text, `UPDATE accounts SET status = $3, sessions_valid_after = now(), version = version + 1, updated_at = now() WHERE id = $1 AND version = $2 RETURNING ${'id, email, display_name, role, status, version, sessions_valid_after, created_at, updated_at'}`);
    assert.deepEqual(upd.params, [7, 2, 'disabled']);
    assert.doesNotMatch(upd.text, /email =/);

    const pool2 = fakePool();
    const repo2 = createPgRepository(pool2);
    assert.equal(await repo2.withTransaction((tx) => tx.updateTaskIfVersion(5, 1, { title: 'T', assigneeId: null })), null);
    const t = pool2.log.find((q) => /^UPDATE tasks/.test(q.text));
    assert.equal(t.text, 'UPDATE tasks SET title = $3, assignee_id = $4, version = version + 1, updated_at = now() WHERE id = $1 AND version = $2 RETURNING id');
    assert.deepEqual(t.params, [5, 1, 'T', null]);
  });

  test('maps rows: bigint ids become numbers and tasks carry creator and assignee summaries', async () => {
    const pool = fakePool((text) => (/FROM tasks t/.test(text)
      ? { rows: [{ id: '9', title: 'T', description: '', status: 'todo', creator_id: '1', assignee_id: '2', version: 1, created_at: new Date(), updated_at: new Date(), creator_name: 'C', creator_status: 'active', assignee_name: 'B', assignee_status: 'disabled' }] }
      : undefined));
    const repo = createPgRepository(pool);
    const [t] = await repo.withTransaction((tx) => tx.listTasks({ assigneeId: 2, status: 'todo' }));
    assert.deepEqual([t.id, t.creatorId, t.assigneeId], [9, 1, 2]);
    assert.deepEqual(t.assignee, { id: 2, displayName: 'B', status: 'disabled' });
    assert.deepEqual(pool.log[1].params, [2, 'todo']);
    assert.match(SQL.listTasks, /ORDER BY t\.created_at DESC, t\.id DESC$/);
  });

  test('session lookups use the database clock and compare times in SQL', async () => {
    assert.match(SQL.findAccountForSignIn, /now\(\)::text AS signed_in_at/);
    assert.match(SQL.findActorForSession, /sessions_valid_after IS NOT NULL AND sessions_valid_after >= \$2::timestamptz/);
    const pool = fakePool(() => ({ rows: [{ id: '4', email: 'a@x.test', display_name: 'A', role: 'member', status: 'active', session_revoked: false }] }));
    const repo = createPgRepository(pool);
    assert.deepEqual(await repo.findActorForSession('A@x.test', '2026-12-01 09:00:00.123456+00'),
      { id: 4, email: 'a@x.test', displayName: 'A', role: 'member', status: 'active', sessionRevoked: false });
  });

  test('the Postgres repository issues no delete on accounts and no purge', () => {
    const src = readFileSync(fileURLToPath(new URL('../../src/lib/repo/pg.js', import.meta.url)), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(src, /DELETE\s+FROM\s+accounts/i);
    assert.doesNotMatch(src, /TRUNCATE|DELETE\s+FROM\s+account_changes/i);
    assert.equal((src.match(/DELETE FROM/g) || []).length, 1);
    assert.match(src, /DELETE FROM tasks WHERE id = \$1/);
  });
});
