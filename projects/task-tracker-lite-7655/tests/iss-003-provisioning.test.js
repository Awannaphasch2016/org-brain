// ISS-003: provisioning step at deploy (FR-001, FR-007, FR-020, FR-021, FR-023, FR-025,
// FR-026, NFR-004).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MIGRATIONS } from '../src/lib/db/migrations.js';
import { createDataAccess } from '../src/lib/db/data.js';
import { runProvisioning } from '../src/lib/provision.js';
import { verifyPassword, hashPassword } from '../src/lib/auth/password.js';
import { main } from '../src/scripts/provision.js';
import { FakeDb } from './helpers/fake-db.js';

const PROD = { ACCOUNT_EMAIL: 'anak@example.com', ACCOUNT_PASSWORD: 'real-secret-1' };
const DEMO = { ACCOUNT_EMAIL: 'demo@example.com', ACCOUNT_PASSWORD: 'demo-secret-1' };
const migrationSql = new Set(MIGRATIONS.map((m) => m.sql));

function quietMain(env, db) {
  const out = [];
  const io = { connect: async () => db, log: (m) => out.push(m), error: (m) => out.push(m) };
  return main(env, io).then((code) => ({ code, out }));
}

test('first run applies migrations and creates account id 1 with a salted scrypt hash', async () => {
  const db = new FakeDb({ migrated: false });
  const result = await runProvisioning(db, PROD);
  assert.deepEqual(result, { migrated: [1], account: 'created' });
  assert.equal(db.account.id, 1);
  assert.equal(db.account.email, 'anak@example.com');
  assert.match(db.account.password_hash, /^scrypt\$16384\$8\$1\$[^$]+\$[^$]+$/);
  assert.ok(await verifyPassword('real-secret-1', db.account.password_hash));
  assert.notEqual(await hashPassword('same'), await hashPassword('same'), 'a new random salt each time');
});

test('re-running with the same credentials changes nothing (AC-001)', async () => {
  const db = new FakeDb({ migrated: false });
  await runProvisioning(db, PROD);
  const before = { ...db.account };
  db.sessions.set('h', { token_hash: 'h', account_id: 1, created_at: new Date(), last_seen_at: new Date() });
  const writes = db.writes;
  const result = await runProvisioning(db, PROD);
  assert.deepEqual(result, { migrated: [], account: 'unchanged' });
  assert.deepEqual(db.account, before);
  assert.equal(db.sessions.size, 1);
  assert.equal(db.writes, writes, 'no write at all');
});

test('a changed password updates the hash and deletes all sessions (AC-031)', async () => {
  const db = new FakeDb();
  await runProvisioning(db, PROD);
  db.sessions.set('h', { token_hash: 'h', account_id: 1, created_at: new Date(), last_seen_at: new Date() });
  const result = await runProvisioning(db, { ...PROD, ACCOUNT_PASSWORD: 'new-secret-2' });
  assert.equal(result.account, 'password-changed');
  assert.equal(db.sessions.size, 0);
  assert.ok(await verifyPassword('new-secret-2', db.account.password_hash));
  assert.ok(!(await verifyPassword('real-secret-1', db.account.password_hash)));
});

test('a different email fails the deploy with a non-zero exit and changes nothing', async () => {
  const db = new FakeDb();
  await runProvisioning(db, PROD);
  const before = { ...db.account };
  const { code, out } = await quietMain({ ACCOUNT_EMAIL: 'other@example.com', ACCOUNT_PASSWORD: 'x' }, db);
  assert.notEqual(code, 0);
  assert.match(out.join('\n'), /cannot be changed/);
  assert.deepEqual(db.account, before);
});

test('missing credentials fail the deploy', async () => {
  const { code } = await quietMain({ ACCOUNT_EMAIL: 'a@b.c' }, new FakeDb());
  assert.notEqual(code, 0);
});

test('ACCOUNT_REMOVE=true deletes the account and its sessions; tasks stay (AC-032, AC-033)', async () => {
  const db = new FakeDb();
  const data = createDataAccess(db);
  await runProvisioning(db, PROD);
  const a = await data.insertTask('Prepare report', 'Q4 figures');
  await data.updateTaskStatus(a.id, 'in_progress');
  await data.insertTask('Book venue', null);
  db.sessions.set('h', { token_hash: 'h', account_id: 1, created_at: new Date(), last_seen_at: new Date() });

  const removed = await quietMain({ ...PROD, ACCOUNT_REMOVE: 'true' }, db);
  assert.equal(removed.code, 0);
  assert.equal(db.account, null);
  assert.equal(db.sessions.size, 0);
  assert.equal(db.taskCount(), 2);

  const recreated = await runProvisioning(db, PROD);
  assert.equal(recreated.account, 'created');
  const tasks = await data.listTasks();
  assert.equal(tasks.length, 2);
  assert.equal(tasks.find((t) => t.id === a.id).status, 'in_progress', 'latest status kept');
});

test('the step never reads or writes the task table (AC-020)', async () => {
  const db = new FakeDb({ migrated: false });
  await runProvisioning(db, PROD);
  await runProvisioning(db, { ...PROD, ACCOUNT_PASSWORD: 'changed' });
  await runProvisioning(db, { ACCOUNT_REMOVE: 'true' });
  const statements = db.log.map((e) => e.text).filter((t) => !migrationSql.has(t));
  for (const text of statements) assert.doesNotMatch(text, /\btask\b/, text);
});

test('the plain password is never written to the database or the log (AC-026)', async () => {
  const db = new FakeDb({ migrated: false });
  const { out } = await quietMain(PROD, db);
  await quietMain({ ...PROD, ACCOUNT_PASSWORD: 'second-secret' }, db);
  const stored = JSON.stringify(db.account);
  const sent = JSON.stringify(db.log);
  for (const pw of ['real-secret-1', 'second-secret']) {
    assert.ok(!stored.includes(pw));
    assert.ok(!sent.includes(pw));
    assert.ok(!out.join('\n').includes(pw));
  }
});

test('demo credentials from Preview fail in production (AC-036)', async () => {
  const uat = new FakeDb();
  const prod = new FakeDb();
  await runProvisioning(uat, DEMO);
  await runProvisioning(prod, PROD);
  const prodAccount = await createDataAccess(prod).getAccount();
  assert.notEqual(prodAccount.email, DEMO.ACCOUNT_EMAIL);
  assert.equal(await verifyPassword(DEMO.ACCOUNT_PASSWORD, prodAccount.passwordHash), false);
});

test('the application has no registration route and only provisioning creates the account (AC-035)', () => {
  const src = fileURLToPath(new URL('../src', import.meta.url));
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) {
        assert.doesNotMatch(name, /regist|sign-?up|account|password|reset/i, `no route folder ${path}`);
        walk(path);
      } else files.push(path);
    }
  };
  walk(src);
  const creators = files.filter((f) => /insertAccount\(/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(creators.map((f) => f.slice(src.length)).sort(), ['/lib/db/data.js', '/lib/provision.js']);
});
