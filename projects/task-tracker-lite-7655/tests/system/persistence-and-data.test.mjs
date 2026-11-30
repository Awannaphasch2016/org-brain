// TC-026 to TC-029: tasks persist; the provisioning step never touches tasks; stored data
// holds no plain password and no personal data beyond the account email; nothing expires.
// FR-018, FR-023, NFR-004, NFR-005, NFR-006 (ISS-002, ISS-003). Includes SC-01 and SC-02.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Environment, DEMO, REAL, HOUR } from './support/harness.mjs';
import { MIGRATIONS } from '../../src/lib/db/migrations.js';
import { SQL } from '../../src/lib/db/statements.js';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));
const ERROR = 'Email or password is incorrect';

function sourceFiles(dir = SRC) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? sourceFiles(p) : [{ path: p, text: readFileSync(p, 'utf8') }];
  });
}

test('TC-026 SC-01 UAT walkthrough: tasks and statuses survive sign-out and a new browser (AC-019, FR-018)', async () => {
  const env = new Environment();
  await env.deploy(DEMO);
  const b = env.browser();
  assert.equal((await b.open('/')).path, '/sign-in'); // step 1
  assert.equal((await b.signIn(DEMO.ACCOUNT_EMAIL, 'wrong')).actionResult.error, ERROR); // step 2
  const empty = await b.signIn(DEMO.ACCOUNT_EMAIL, DEMO.ACCOUNT_PASSWORD); // step 3
  assert.equal(empty.list.emptyText, 'No tasks yet');
  assert.ok((await b.createTask('')).actionResult.fieldErrors.title); // step 4
  assert.equal(env.storedTasks().length, 0);
  await b.createTask('Prepare report', 'Q4 figures'); // step 5
  env.advance(1000);
  const list = await b.createTask('Book venue');
  assert.deepEqual(list.list.items.map((i) => [i.title, i.statusLabel]), [['Book venue', 'To do'], ['Prepare report', 'To do']]);
  const a = list.list.items[1];
  const detail = await b.open(a.href); // step 6
  assert.deepEqual([detail.task.title, detail.task.description, detail.task.statusLabel], ['Prepare report', 'Q4 figures', 'To do']);
  await b.setStatus(detail.task.id, 'in_progress'); // step 7
  await b.setStatus(detail.task.id, 'done');
  await b.signOut(a.href); // step 8

  const reopened = env.browser(); // closing the browser: a new browser with no cookies
  const final = await reopened.signIn(DEMO.ACCOUNT_EMAIL, DEMO.ACCOUNT_PASSWORD);
  assert.deepEqual(final.list.items.map((i) => [i.title, i.statusLabel]), [['Book venue', 'To do'], ['Prepare report', 'Done']]);
});

test('TC-027 SC-02 tasks survive session expiry and a redeploy that re-runs provisioning (AC-020, FR-018, FR-023)', async () => {
  const env = new Environment();
  await env.deploy(REAL);
  const b = env.browser();
  await b.signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD);
  await b.createTask('First task');
  env.advance(9 * HOUR); // session expires
  assert.equal((await b.open('/')).path, '/sign-in');

  const before = env.storedTasks();
  const n = env.db.statements.length;
  assert.equal((await env.deploy(REAL)).code, 0); // redeploy: new app process, migrations re-checked
  const provisioningSql = env.db.statements.slice(n).map((s) => s.text);
  assert.ok(!provisioningSql.some((t) => /\btask\b/i.test(t) && !MIGRATIONS.some((m) => m.sql === t)), 'FR-023: provisioning sends no task statement');
  assert.deepEqual(env.storedTasks(), before);

  const list = await env.browser().signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD);
  assert.deepEqual(list.list.items.map((i) => [i.title, i.statusLabel]), [['First task', 'To do']]);
});

test('TC-028 the password is stored only as a salted hash and appears nowhere in stored data or deploy logs (AC-026, NFR-004)', async () => {
  const a = new Environment();
  const b = new Environment();
  await a.deploy(REAL);
  await b.deploy(REAL);
  const ha = a.db.dump().account[0].password_hash;
  const hb = b.db.dump().account[0].password_hash;
  assert.match(ha, /^scrypt\$/);
  assert.notEqual(ha, hb, 'salted: the same password gives different hashes');

  const user = a.browser();
  await user.signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD);
  await user.createTask('Something', 'else');
  await a.deploy({ ...REAL, ACCOUNT_PASSWORD: 'Second-pass-9' });
  const stored = JSON.stringify(a.db.dump());
  for (const secret of [REAL.ACCOUNT_PASSWORD, 'Second-pass-9']) {
    assert.ok(!stored.includes(secret), 'plain password in stored data');
    assert.ok(!a.logs.join('\n').includes(secret), 'plain password in deploy output');
    assert.ok(!a.db.statements.some((s) => s.params.some((p) => String(p).includes(secret))), 'plain password sent to the database');
  }
});

test('TC-029 stored personal data is only the account email (AC-028, NFR-006)', async () => {
  const env = new Environment();
  await env.deploy(REAL);
  const b = env.browser();
  await b.signIn(REAL.ACCOUNT_EMAIL, REAL.ACCOUNT_PASSWORD);
  await b.createTask('Call supplier', 'Ask about the order');
  const dump = env.db.dump();
  assert.deepEqual(Object.keys(dump.account[0]).sort(), ['created_at', 'email', 'id', 'password_hash']);
  assert.deepEqual(Object.keys(dump.session[0]).sort(), ['account_id', 'created_at', 'last_seen_at', 'token_hash']);
  assert.deepEqual(Object.keys(dump.task[0]).sort(), ['created_at', 'description', 'id', 'status', 'title']);
  const schema = MIGRATIONS.map((m) => m.sql).join('\n');
  assert.ok(!/\b(ip_address|user_agent|full_name|phone|postal)\b/i.test(schema), 'no other personal columns');
  assert.ok(!/REFERENCES account/.test(schema.split('CREATE TABLE IF NOT EXISTS task')[1]), 'tasks do not reference the account');
});

test('TC-030 no automatic deletion or expiry of task data, and no task delete path (AC-027, NFR-005)', () => {
  const all = [...MIGRATIONS.map((m) => m.sql), ...Object.values(SQL)].join('\n');
  assert.ok(!/DELETE FROM task|TRUNCATE|DROP TABLE|ttl|expire|pg_cron|cron\./i.test(all));
  const code = sourceFiles().map((f) => f.text).join('\n');
  assert.ok(!/DELETE FROM task|setInterval|cron/i.test(code), 'no scheduled or task deletion in the product code');
});
