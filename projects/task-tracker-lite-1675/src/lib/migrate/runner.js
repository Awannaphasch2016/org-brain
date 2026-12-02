// C-007: migration runner. Plain module: it receives a connected client with query(text, params)
// (a pg Client on DATABASE_URL_UNPOOLED in src/scripts/migrate.js, a fake one in unit tests).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Session-level advisory lock key: two builds cannot migrate at once.
export const MIGRATION_LOCK_KEY = 7253001675;

const MIGRATION_FILE = /^\d{3}-[a-z0-9-]+\.sql$/;

export function loadMigrations(dir) {
  return readdirSync(dir)
    .filter((name) => MIGRATION_FILE.test(name))
    .sort()
    .map((name) => ({ name, sql: readFileSync(join(dir, name), 'utf8') }));
}

export const CREATE_SCHEMA_MIGRATIONS =
  'CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())';

// Applies every migration not yet in schema_migrations, each in its own transaction, while
// holding the advisory lock; then runs afterMigrate(client) (the seed, ISS-007) under the same lock.
// Returns the names applied.
export async function runMigrations(client, migrations, { afterMigrate, log = () => {} } = {}) {
  await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_LOCK_KEY]);
  try {
    await client.query(CREATE_SCHEMA_MIGRATIONS);
    const { rows } = await client.query('SELECT name FROM schema_migrations');
    const done = new Set(rows.map((r) => r.name));
    const applied = [];
    for (const m of migrations) {
      if (done.has(m.name)) continue;
      await client.query('BEGIN');
      try {
        await client.query(m.sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [m.name]);
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(`Migration ${m.name} failed: ${err.message}`, { cause: err });
      }
      applied.push(m.name);
      log(`applied ${m.name}`);
    }
    if (applied.length === 0) log('no migration to apply');
    if (afterMigrate) await afterMigrate(client);
    return applied;
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_LOCK_KEY]);
  }
}
