// ISS-008: the same port tests as the in-memory repository, on a real Postgres
// (npm run check:pg; needs DATABASE_URL). Not loaded by `node --test`.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createPgRepository } from '../../../src/lib/repo/pg.js';
import { createAccountService } from '../../../src/lib/services/accounts.js';
import { DuplicateEmailError } from '../../../src/lib/repo/errors.js';
import { portContract } from '../../unit/port-contract.js';
import { isolatedSchema } from './lib/schema.js';

const db = await isolatedSchema('port');
const pool = db.newPool(10);
const repo = createPgRepository(pool);
after(async () => { await pool.end(); await db.close(); });

portContract('postgres', () => repo);

let admin;
before(async () => {
  admin = await repo.withTransaction((t) => t.insertAccount({ email: `records.admin.${Date.now()}@check.test`, displayName: 'Records Admin', role: 'administrator' }));
});

test('two concurrent creations with one email: the unique index refuses the second with DuplicateEmailError', async () => {
  const email = `race.${Date.now()}@check.test`;
  const results = await Promise.allSettled([1, 2].map((n) =>
    repo.withTransaction((t) => t.insertAccount({ email, displayName: `Race ${n}`, role: 'member' }))));
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  const rejected = results.find((r) => r.status === 'rejected');
  assert.ok(rejected.reason instanceof DuplicateEmailError);
  const svc = createAccountService(repo);
  const r = await svc.createAccount({ id: admin.id, role: 'administrator', status: 'active' }, { email, displayName: 'Again', role: 'member' });
  assert.equal(r.code, 'VALIDATION');
  assert.ok(r.errors.email);
});

test('an account change record is written in the same transaction as the change (NFR-009)', async () => {
  const target = await repo.withTransaction((t) => t.insertAccount({ email: `rec.${Date.now()}@check.test`, displayName: 'Rec', role: 'member' }));
  await assert.rejects(repo.withTransaction(async (t) => {
    await t.updateAccountIfVersion(target.id, 1, { status: 'disabled', invalidateSessions: true });
    await t.insertAccountChange({ actorAccountId: admin.id, targetAccountId: target.id, change: 'disabled' });
    throw new Error('fail before commit');
  }), /fail before commit/);
  const after1 = await repo.withTransaction((t) => t.findAccountById(target.id));
  assert.equal(after1.status, 'active');
  assert.equal((await repo.withTransaction((t) => t.listAccountChanges(target.id))).length, 0);

  const svc = createAccountService(repo);
  const actor = { id: admin.id, role: 'administrator', status: 'active' };
  let a = (await svc.changeRole(actor, target.id, 1, 'administrator')).value;
  a = (await svc.disableAccount(actor, a.id, a.version)).value;
  a = (await svc.enableAccount(actor, a.id, a.version)).value;
  const recs = await repo.withTransaction((t) => t.listAccountChanges(target.id));
  assert.deepEqual(recs.map((r) => r.change), ['role_changed', 'disabled', 'enabled']);
  assert.ok(recs.every((r) => r.actorAccountId === admin.id && r.changedAt instanceof Date));
  const disabledRow = await db.client.query('SELECT sessions_valid_after FROM accounts WHERE id = $1', [target.id]);
  assert.ok(disabledRow.rows[0].sessions_valid_after instanceof Date);
});

test('the sign-in lookup returns the database clock and the session check compares in SQL', async () => {
  const email = `session.${Date.now()}@check.test`;
  const acc = await repo.withTransaction((t) => t.insertAccount({ email, displayName: 'Session', role: 'member' }));
  const signIn = await repo.findAccountForSignIn(email.toUpperCase());
  assert.equal(signIn.id, acc.id);
  assert.match(signIn.signedInAt, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(\.\d+)?[+-]\d{2}/);
  assert.equal((await repo.findActorForSession(email, signIn.signedInAt)).sessionRevoked, false);
  const svc = createAccountService(repo);
  const actor = { id: admin.id, role: 'administrator', status: 'active' };
  const disabled = (await svc.disableAccount(actor, acc.id, 1)).value;
  await svc.enableAccount(actor, acc.id, disabled.version);
  const after1 = await repo.findActorForSession(email, signIn.signedInAt);
  assert.equal(after1.status, 'active');
  assert.equal(after1.sessionRevoked, true, 'a session signed in before the disable stays refused after re-enabling');
  const fresh = await repo.findAccountForSignIn(email);
  assert.equal((await repo.findActorForSession(email, fresh.signedInAt)).sessionRevoked, false);
});
