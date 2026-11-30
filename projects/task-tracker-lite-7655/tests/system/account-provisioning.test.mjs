// TC-001 to TC-005: the single account is managed only by the provisioning step at deploy.
// FR-001, FR-007, FR-020, FR-021, FR-023, FR-025, FR-026, NFR-004 (ISS-003, ISS-004).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Environment, DEMO, REAL } from './support/harness.mjs';

const ERROR = 'Email or password is incorrect';

test('TC-001 first deploy creates one account; a redeploy with the same credentials changes nothing (AC-001)', async () => {
  const env = new Environment();
  assert.equal((await env.deploy(REAL)).code, 0);
  const first = env.db.dump().account;
  assert.equal(first.length, 1);
  assert.equal(first[0].id, 1);

  const b = env.browser();
  assert.equal((await b.signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD)).path, '/');

  assert.equal((await env.deploy(REAL)).code, 0);
  assert.deepEqual(env.db.dump().account, first, 'account row unchanged by an identical redeploy');
  const b2 = env.browser();
  assert.equal((await b2.signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD)).path, '/');
});

test('TC-002 password change at deploy: old password refused, new works, earlier sessions end, tasks untouched (AC-031)', async () => {
  const env = new Environment();
  await env.deploy(REAL);
  const before = env.browser();
  await before.signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD);
  await before.createTask('Kept through password change');
  const tasks = env.storedTasks();

  const NEW = { ...REAL, ACCOUNT_PASSWORD: 'Brand-new-pass-2' };
  assert.equal((await env.deploy(NEW)).code, 0);

  assert.equal((await before.open('/')).path, '/sign-in', 'the earlier session has ended');
  const old = env.browser();
  const refused = await old.signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD);
  assert.equal(refused.path, '/sign-in');
  assert.equal(refused.actionResult.error, ERROR);
  assert.equal(old.hasSessionCookie(), false);

  const fresh = env.browser();
  assert.equal((await fresh.signIn(NEW.ACCOUNT_EMAIL, NEW.ACCOUNT_PASSWORD)).path, '/');
  assert.deepEqual(env.storedTasks(), tasks, 'FR-023: no task changed');
});

test('TC-003 a different email fails the deploy and changes nothing; the email cannot change (FR-007)', async () => {
  const env = new Environment();
  await env.deploy(REAL);
  const before = env.db.dump();
  const r = await env.deploy({ ...REAL, ACCOUNT_EMAIL: 'other@example.com' });
  assert.notEqual(r.code, 0, 'deploy fails');
  assert.deepEqual(env.db.dump(), before);
  assert.ok(!r.output.includes(REAL.ACCOUNT_PASSWORD), 'the password is never printed');
});

test('TC-004 removal at deploy: removed credentials refused, re-creation restores access to every task with its latest status (AC-032, AC-033)', async () => {
  const env = new Environment();
  await env.deploy(REAL);
  const user = env.browser();
  await user.signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD);
  await user.createTask('Alpha');
  await user.createTask('Beta');
  const alpha = env.storedTasks().find((t) => t.title === 'Alpha');
  await user.setStatus(alpha.id, 'done');
  const tasks = env.storedTasks();

  assert.equal((await env.deploy({ ...REAL, ACCOUNT_REMOVE: 'true' })).code, 0);
  assert.equal(env.db.dump().account.length, 0);
  assert.equal(env.db.dump().session.length, 0, 'sessions removed with the account');
  assert.equal((await user.open('/')).path, '/sign-in', 'an open session no longer works');

  const attempt = env.browser();
  const refused = await attempt.signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD);
  assert.equal(refused.actionResult.error, ERROR, 'FR-025');
  assert.equal(attempt.hasSessionCookie(), false);
  assert.deepEqual(env.storedTasks(), tasks, 'FR-023: removal keeps every task');

  assert.equal((await env.deploy(REAL)).code, 0, 'FR-026: provisioning creates the account again');
  const back = env.browser();
  const list = await back.signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD);
  assert.equal(list.path, '/');
  assert.deepEqual(
    list.list.items.map((i) => [i.title, i.statusLabel]),
    [['Beta', 'To do'], ['Alpha', 'Done']],
  );
});

test('TC-005 UAT demo identity and production real account are separate; demo credentials fail in production (FR-021, AC-036)', async () => {
  const uat = new Environment();
  const prod = new Environment();
  await uat.deploy(DEMO);
  await prod.deploy(REAL);

  assert.equal((await uat.browser().signIn(DEMO.ACCOUNT_EMAIL, DEMO.ACCOUNT_PASSWORD)).path, '/');
  assert.equal((await prod.browser().signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD)).path, '/');
  const cross = await prod.browser().signIn(DEMO.ACCOUNT_EMAIL, DEMO.ACCOUNT_PASSWORD);
  assert.equal(cross.path, '/sign-in');
  assert.equal(cross.actionResult.error, ERROR);
  const cross2 = await uat.browser().signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD);
  assert.equal(cross2.actionResult.error, ERROR);
});

test('TC-005 a deploy with no account credentials fails rather than leaving an unknown account', async () => {
  const env = new Environment();
  const r = await env.deploy({});
  assert.notEqual(r.code, 0);
  assert.equal(env.db.dump().account.length, 0);
});
