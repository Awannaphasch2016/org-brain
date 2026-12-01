// ISS-003: database migration in the build, and package scripts (FR-014, FR-021, P-002 check part).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { migrate, migrationConnectionString, MIGRATION_STATEMENTS, MIGRATION_LOCK_KEY, resetForCheck } from '../src/lib/migrate-core.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const norm = (s) => s.replace(/\s+/g, ' ').trim();

// A fake Postgres that tracks which objects exist, to show a second run changes nothing.
function fakeDatabase() {
  const objects = new Set();
  const log = [];
  const changes = [];
  return {
    objects,
    log,
    changes,
    client: {
      async query(text, params) {
        log.push({ text: norm(text), params });
        const m = norm(text).match(/^CREATE (TABLE|INDEX) IF NOT EXISTS (\w+)/);
        if (m && !objects.has(m[2])) {
          objects.add(m[2]);
          changes.push(m[2]);
        }
        return { rows: [], rowCount: 0 };
      },
    },
  };
}

test('creates tasks, tasks_created_at_idx and sessions exactly as in the architecture Data section', () => {
  const [tasks, index, sessions] = MIGRATION_STATEMENTS.map(norm);
  assert.equal(
    tasks,
    "CREATE TABLE IF NOT EXISTS tasks ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200), description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 5000), status text NOT NULL CHECK (status IN ('todo', 'in_progress', 'done')), created_at timestamptz NOT NULL DEFAULT now() )"
  );
  assert.equal(index, 'CREATE INDEX IF NOT EXISTS tasks_created_at_idx ON tasks (created_at DESC, id DESC)');
  assert.equal(sessions, 'CREATE TABLE IF NOT EXISTS sessions ( token_hash text PRIMARY KEY, account_email text NOT NULL, created_at timestamptz NOT NULL )');
  assert.ok(!/updated_at|expires_at/.test(MIGRATION_STATEMENTS.join(' ')));
});

test('runs under pg_advisory_lock and releases it', async () => {
  const db = fakeDatabase();
  await migrate(db.client);
  assert.equal(db.log[0].text, 'SELECT pg_advisory_lock($1)');
  assert.deepEqual(db.log[0].params, [MIGRATION_LOCK_KEY]);
  assert.equal(db.log.at(-1).text, 'SELECT pg_advisory_unlock($1)');
  assert.equal(db.log.length, MIGRATION_STATEMENTS.length + 2);
});

test('releases the lock when a statement fails', async () => {
  const seen = [];
  const client = {
    async query(text) {
      seen.push(norm(text));
      if (text.startsWith('CREATE INDEX')) throw Object.assign(new Error('fail'), { code: '42P01' });
      return { rows: [] };
    },
  };
  await assert.rejects(migrate(client), { code: '42P01' });
  assert.equal(seen.at(-1), 'SELECT pg_advisory_unlock($1)');
});

test('a second run changes nothing (additive and idempotent, never drops)', async () => {
  const db = fakeDatabase();
  await migrate(db.client);
  assert.deepEqual(db.changes, ['tasks', 'tasks_created_at_idx', 'sessions']);
  await migrate(db.client);
  assert.deepEqual(db.changes, ['tasks', 'tasks_created_at_idx', 'sessions']);
  for (const s of MIGRATION_STATEMENTS) {
    assert.match(s, /IF NOT EXISTS/);
    assert.doesNotMatch(s, /\b(DROP|TRUNCATE|DELETE|ALTER)\b/i);
  }
});

test('uses DATABASE_URL_UNPOOLED, else DATABASE_URL, else nothing', () => {
  assert.equal(migrationConnectionString({ DATABASE_URL_UNPOOLED: 'postgres://direct', DATABASE_URL: 'postgres://pooled' }), 'postgres://direct');
  assert.equal(migrationConnectionString({ DATABASE_URL: 'postgres://pooled' }), 'postgres://pooled');
  assert.equal(migrationConnectionString({ DATABASE_URL_UNPOOLED: '', DATABASE_URL: 'postgres://pooled' }), 'postgres://pooled');
  assert.equal(migrationConnectionString({}), null);
});

function runScript(script, env) {
  return spawnSync(process.execPath, [script], { cwd: root, env: { PATH: process.env.PATH, ...env }, encoding: 'utf8' });
}

test('scripts/migrate.mjs exits non-zero with neither variable set', () => {
  const r = runScript('src/scripts/migrate.mjs', {});
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /"event":"migration_failed"/);
  assert.match(r.stderr, /"reason":"config"/);
});

test('scripts/migrate.mjs connects with only DATABASE_URL set and migrates (pg stubbed)', () => {
  const r = spawnSync(process.execPath, ['--import', './tests/helpers/stubs.mjs', 'src/scripts/migrate.mjs'], {
    cwd: root,
    env: { PATH: process.env.PATH, DATABASE_URL: 'postgres://check/db' },
    encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /"event":"migration_done"/);
});

test('the check reset empties the database and is refused on Vercel', async () => {
  const db = fakeDatabase();
  await resetForCheck(db.client, {});
  assert.equal(db.log.at(-1).text, 'TRUNCATE tasks, sessions');
  await assert.rejects(resetForCheck(fakeDatabase().client, { VERCEL_ENV: 'preview' }), { code: 'RESET_REFUSED' });
  assert.notEqual(runScript('src/scripts/reset-db.mjs', { DATABASE_URL: 'postgres://x', VERCEL_ENV: 'production' }).status, 0);
});

test('package.json scripts and ci.json match the architecture', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  // The migration script lives under src/ (see the implementation report, Layout).
  assert.equal(pkg.scripts.build, 'node src/scripts/migrate.mjs && next build');
  assert.equal(pkg.scripts.start, 'next start');
  for (const dep of ['next', 'pg', '@vercel/edge-config', 'react', 'react-dom']) assert.ok(pkg.dependencies[dep], dep);
  const ci = JSON.parse(await readFile(new URL('../ci.json', import.meta.url), 'utf8'));
  assert.equal(ci.runtime, 'node');
  assert.equal(ci.version, '24');
  assert.equal(ci.install, 'npm ci');
  assert.equal(ci.build, 'npm run build');
  assert.equal(ci.start, 'npm run start');
  assert.equal(ci.test, 'node --test');
  assert.deepEqual(ci.services, ['postgres']);
  assert.deepEqual(ci.browsers, ['chromium', 'firefox', 'webkit']);
  assert.equal(ci.env.DATABASE_URL, undefined, 'the check provides only DATABASE_URL from its Postgres service');
  assert.equal(ci.env.DATABASE_URL_UNPOOLED, undefined);
});
