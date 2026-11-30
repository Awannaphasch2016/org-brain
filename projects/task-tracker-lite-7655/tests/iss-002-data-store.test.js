// ISS-002: Postgres schema, versioned migrations and the data-access module
// (FR-018, FR-019, FR-023, NFR-005, NFR-006).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MIGRATIONS } from '../src/lib/db/migrations.js';
import { SQL } from '../src/lib/db/statements.js';
import { migrate } from '../src/lib/db/migrate.js';
import { createDataAccess } from '../src/lib/db/data.js';
import { connectionOptions } from '../src/lib/db/connection.js';
import { FakeDb } from './helpers/fake-db.js';

const ddl = MIGRATIONS.map((m) => m.sql).join('\n');
const table = (name) => {
  const m = ddl.match(new RegExp(`CREATE TABLE IF NOT EXISTS ${name} \\(([\\s\\S]*?)\\n\\);`));
  assert.ok(m, `table ${name} is created`);
  return m[1];
};

test('migrations are versioned, ordered and unique', () => {
  const versions = MIGRATIONS.map((m) => m.version);
  assert.deepEqual(versions, [...new Set(versions)].sort((a, b) => a - b));
  for (const m of MIGRATIONS) assert.ok(m.name && m.sql);
});

test('account table: CHECK id = 1, unique email, password_hash, created_at', () => {
  const t = table('account');
  assert.match(t, /id smallint PRIMARY KEY CHECK \(id = 1\)/);
  assert.match(t, /email text NOT NULL UNIQUE/);
  assert.match(t, /password_hash text NOT NULL/);
  assert.match(t, /created_at timestamptz/);
});

test('session table: token_hash primary key, account foreign key with cascade delete', () => {
  const t = table('session');
  assert.match(t, /token_hash text PRIMARY KEY/);
  assert.match(t, /account_id smallint NOT NULL REFERENCES account \(id\) ON DELETE CASCADE/);
  assert.match(t, /created_at timestamptz/);
  assert.match(t, /last_seen_at timestamptz/);
});

test('task table: uuid id, title 1-200, description <= 2000, status CHECK with default todo, created_at now()', () => {
  const t = table('task');
  assert.match(t, /id uuid PRIMARY KEY/);
  assert.match(t, /title varchar\(200\) NOT NULL CHECK \(char_length\(title\) BETWEEN 1 AND 200\)/);
  assert.match(t, /description varchar\(2000\) CHECK \(description IS NULL OR char_length\(description\) <= 2000\)/);
  assert.match(t, /description varchar\(2000\)(?! NOT NULL)/, 'description is nullable');
  assert.match(t, /status text NOT NULL DEFAULT 'todo' CHECK \(status IN \('todo', 'in_progress', 'done'\)\)/);
  assert.match(t, /created_at timestamptz NOT NULL DEFAULT now\(\)/);
  assert.doesNotMatch(t, /REFERENCES/, 'task has no foreign key to account (FR-023)');
});

test('no TTL, scheduled deletion or task delete anywhere in the schema or statements (AC-027)', () => {
  const all = ddl + '\n' + Object.values(SQL).join('\n');
  assert.doesNotMatch(all, /DELETE FROM task/i);
  assert.doesNotMatch(all, /TRUNCATE|DROP\s/i);
  assert.doesNotMatch(all, /pg_cron|cron\.schedule|ttl|expire/i);
  assert.doesNotMatch(all, /UPDATE task SET (title|description)/i, 'no task edit path');
});

test('the only personal data column is account.email (AC-028)', () => {
  const columns = [...ddl.matchAll(/^\s+([a-z_]+) (?:smallint|text|varchar|uuid|timestamptz)/gm)].map((m) => m[1]);
  assert.deepEqual(columns.sort(), [
    'account_id', 'created_at', 'created_at', 'created_at', 'description', 'email', 'id', 'id',
    'last_seen_at', 'password_hash', 'status', 'title', 'token_hash',
  ].sort());
  assert.doesNotMatch(ddl, /name|phone|address|ip_address|user_agent/i);
});

test('migrate applies each migration once; re-running on redeploy changes nothing (AC-019, AC-020)', async () => {
  const db = new FakeDb({ migrated: false });
  assert.deepEqual(await migrate(db), MIGRATIONS.map((m) => m.version));
  const data = createDataAccess(db);
  await data.insertTask('Prepare report', 'Q4 figures');
  assert.deepEqual(await migrate(db), []);
  assert.equal((await data.listTasks()).length, 1, 'tasks survive a redeploy');
});

test('a failed migration rolls back and fails', async () => {
  const db = new FakeDb({ migrated: false });
  db.fail((text) => text === SQL.INSERT_APPLIED_MIGRATION);
  await assert.rejects(migrate(db));
  db.restore();
  assert.equal(db.appliedMigrations.size, 0);
  assert.equal(db.schema, false);
});

test('every data-access call sends one reviewed statement with values only as parameters', async () => {
  const sent = [];
  const recorder = {
    async query(text, params = []) {
      sent.push({ text, params });
      if (text === SQL.INSERT_TASK) return { rows: [{ id: 'x', title: 't', description: null, status: 'todo', created_at: new Date() }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    },
  };
  const data = createDataAccess(recorder);
  const evil = "x'); DROP TABLE task; --";
  const calls = [
    () => data.getAccount(),
    () => data.insertAccount(evil, evil),
    () => data.changePassword(evil),
    () => data.deleteAccount(),
    () => data.insertSession(evil, new Date()),
    () => data.findSession(evil),
    () => data.touchSession(evil, new Date()),
    () => data.deleteSession(evil),
    () => data.insertTask(evil, evil),
    () => data.listTasks(),
    () => data.getTask(evil),
    () => data.updateTaskStatus(evil, 'done'),
  ];
  const reviewed = new Set(Object.values(SQL));
  for (const call of calls) {
    const before = sent.length;
    await call();
    assert.equal(sent.length - before, 1, 'exactly one statement per call');
    const { text } = sent.at(-1);
    assert.ok(reviewed.has(text), `reviewed statement: ${text}`);
    assert.ok(!text.includes(evil), 'value is never inside the SQL text');
  }
  assert.ok(sent.some((s) => s.params.includes(evil)));
});

test('a forced failure while saving leaves no partial row (AC-021, AC-022)', async () => {
  const db = new FakeDb();
  const data = createDataAccess(db);
  const task = await data.insertTask('Keep me', null);
  db.fail();
  await assert.rejects(data.insertTask('Lost', null));
  await assert.rejects(data.updateTaskStatus(task.id, 'done'));
  db.restore();
  assert.equal(db.taskCount(), 1);
  assert.equal((await data.getTask(task.id)).status, 'todo');
});

test('the database rejects values that break the CHECK constraints', async () => {
  const data = createDataAccess(new FakeDb());
  await assert.rejects(data.insertTask('', null));
  await assert.rejects(data.insertTask('x'.repeat(201), null));
  await assert.rejects(data.insertTask('ok', 'x'.repeat(2001)));
  const t = await data.insertTask('ok', null);
  await assert.rejects(data.updateTaskStatus(t.id, 'archived'));
});

test('connections use DATABASE_URL over TLS', () => {
  const opts = connectionOptions({ DATABASE_URL: 'postgres://u:p@db.example.com/app?sslmode=require' });
  assert.equal(opts.connectionString, 'postgres://u:p@db.example.com/app?sslmode=require');
  assert.deepEqual(opts.ssl, { rejectUnauthorized: true });
  assert.throws(() => connectionOptions({ DATABASE_URL: 'postgres://u:p@db/app?sslmode=disable' }), /TLS/);
  assert.throws(() => connectionOptions({ DATABASE_URL: 'mysql://db/app' }), /postgres/);
  assert.throws(() => connectionOptions({}), /DATABASE_URL/);
});
