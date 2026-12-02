// ISS-006: database schema and migration runner (FR-025, FR-012, NFR-007).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadMigrations, runMigrations, MIGRATION_LOCK_KEY } from '../../src/lib/migrate/runner.js';
import { createFakeClient } from './fake-pg-client.js';

const dir = fileURLToPath(new URL('../../src/migrations/', import.meta.url));
const migrations = loadMigrations(dir);
const allSql = migrations.map((m) => m.sql).join('\n');
const strip = (sql) => sql.replace(/--.*$/gm, '');

describe('schema (architecture Data section)', () => {
  test('creates accounts, tasks and account_changes; the runner creates schema_migrations', () => {
    assert.ok(migrations.length >= 1);
    for (const table of ['accounts', 'tasks', 'account_changes']) {
      assert.match(allSql, new RegExp(`CREATE TABLE ${table} \\(`), table);
    }
    const runnerSrc = readFileSync(fileURLToPath(new URL('../../src/lib/migrate/runner.js', import.meta.url)), 'utf8');
    assert.match(runnerSrc, /CREATE TABLE IF NOT EXISTS schema_migrations \(name text PRIMARY KEY, applied_at timestamptz/);
  });

  test('accounts has its columns, check constraints and a unique index on email', () => {
    for (const col of ['id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY', 'email text NOT NULL', 'display_name text NOT NULL',
      'role text NOT NULL', 'status text NOT NULL', 'version integer NOT NULL DEFAULT 1', 'sessions_valid_after timestamptz NULL',
      'created_at timestamptz NOT NULL DEFAULT now()', 'updated_at timestamptz NOT NULL DEFAULT now()']) {
      assert.ok(allSql.includes(col), col);
    }
    assert.match(allSql, /CHECK \(role IN \('member', 'administrator'\)\)/);
    assert.match(allSql, /CHECK \(status IN \('active', 'disabled'\)\)/);
    assert.match(allSql, /CHECK \(email = lower\(email\)/);
    assert.match(allSql, /char_length\(display_name\) BETWEEN 1 AND 100/);
    assert.match(allSql, /CREATE UNIQUE INDEX accounts_email_key ON accounts \(email\)/);
  });

  test('tasks has its columns, check constraints and the list and assignee indexes', () => {
    for (const col of ['title text NOT NULL', "description text NOT NULL DEFAULT ''", "status text NOT NULL DEFAULT 'todo'",
      'creator_id bigint NOT NULL REFERENCES accounts (id)', 'assignee_id bigint NULL REFERENCES accounts (id)']) {
      assert.ok(allSql.includes(col), col);
    }
    assert.match(allSql, /char_length\(btrim\(title\)\) BETWEEN 1 AND 200/);
    assert.match(allSql, /char_length\(description\) <= 5000/);
    assert.match(allSql, /CHECK \(status IN \('todo', 'in_progress', 'done'\)\)/);
    assert.match(allSql, /ON tasks \(created_at DESC, id DESC\)/);
    assert.match(allSql, /ON tasks \(assignee_id\)/);
  });

  test('account_changes records actor, target, change, detail and time', () => {
    for (const col of ['actor_account_id bigint NULL REFERENCES accounts (id)', 'target_account_id bigint NOT NULL REFERENCES accounts (id)',
      'change text NOT NULL', "detail jsonb NOT NULL DEFAULT '{}'::jsonb", 'changed_at timestamptz NOT NULL DEFAULT now()']) {
      assert.ok(allSql.includes(col), col);
    }
    assert.match(allSql, /CHECK \(change IN \('created', 'role_changed', 'disabled', 'enabled'\)\)/);
  });

  test('no migration deletes, truncates or drops accounts, and no foreign key cascades a delete', () => {
    const code = strip(allSql);
    assert.doesNotMatch(code, /DELETE\s+FROM\s+accounts/i);
    assert.doesNotMatch(code, /TRUNCATE/i);
    assert.doesNotMatch(code, /DROP\s+TABLE/i);
    assert.doesNotMatch(code, /ON DELETE CASCADE/i);
  });
});

describe('runMigrations', () => {
  test('holds the advisory lock, applies each file once in its own transaction', async () => {
    const client = createFakeClient();
    const files = [{ name: '001-a.sql', sql: 'CREATE TABLE a ()' }, { name: '002-b.sql', sql: 'CREATE TABLE b ()' }];
    const applied = await runMigrations(client, files);
    assert.deepEqual(applied, ['001-a.sql', '002-b.sql']);
    const sql = client.log.map((q) => q.sql);
    assert.match(sql[0], /^SELECT pg_advisory_lock/);
    assert.deepEqual(client.log[0].params, [MIGRATION_LOCK_KEY]);
    assert.match(sql.at(-1), /^SELECT pg_advisory_unlock/);
    const body = sql.slice(1, -1).filter((s) => !/schema_migrations \(name text|SELECT name FROM/.test(s));
    assert.deepEqual(body, [
      'BEGIN', 'CREATE TABLE a ()', 'INSERT INTO schema_migrations (name) VALUES ($1)', 'COMMIT',
      'BEGIN', 'CREATE TABLE b ()', 'INSERT INTO schema_migrations (name) VALUES ($1)', 'COMMIT',
    ]);
    assert.equal(client.state.locked, false);
  });

  test('a second run against the same database applies nothing', async () => {
    const client = createFakeClient();
    await runMigrations(client, migrations);
    const before = client.log.length;
    const applied = await runMigrations(client, migrations);
    assert.deepEqual(applied, []);
    const second = client.log.slice(before).map((q) => q.sql);
    assert.ok(!second.includes('BEGIN'));
    assert.match(second[0], /pg_advisory_lock/);
    assert.match(second.at(-1), /pg_advisory_unlock/);
  });

  test('a failing file is rolled back, not recorded, and the lock is released', async () => {
    const client = createFakeClient({ failOn: (sql) => sql === 'BROKEN' });
    await assert.rejects(runMigrations(client, [{ name: '001-a.sql', sql: 'OK' }, { name: '002-b.sql', sql: 'BROKEN' }]), /002-b\.sql failed/);
    assert.deepEqual([...client.state.migrations], ['001-a.sql']);
    assert.ok(client.log.some((q) => q.sql === 'ROLLBACK'));
    assert.equal(client.state.locked, false);
  });

  test('afterMigrate runs while the lock is held', async () => {
    const client = createFakeClient();
    let lockedDuring;
    await runMigrations(client, [], { afterMigrate: async () => { lockedDuring = client.state.locked; } });
    assert.equal(lockedDuring, true);
    assert.equal(client.state.locked, false);
  });

  test('the migrate script uses DATABASE_URL_UNPOOLED, not the pooled URL', () => {
    const src = readFileSync(fileURLToPath(new URL('../../src/scripts/migrate.js', import.meta.url)), 'utf8');
    assert.match(src, /process\.env\.DATABASE_URL_UNPOOLED/);
    assert.doesNotMatch(src, /process\.env\.DATABASE_URL\b(?!_)/);
  });
});
