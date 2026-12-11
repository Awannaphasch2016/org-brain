// C-011 Database migration rules (FR-014, FR-021). Additive and idempotent only:
// every statement is CREATE ... IF NOT EXISTS, nothing is dropped or rewritten.

// Fixed advisory-lock key for the migration ("ttl-migrate").
export const MIGRATION_LOCK_KEY = 726117;

export const MIGRATION_STATEMENTS = Object.freeze([
  `CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 5000),
  status text NOT NULL CHECK (status IN ('todo', 'in_progress', 'done')),
  created_at timestamptz NOT NULL DEFAULT now()
)`,
  `CREATE INDEX IF NOT EXISTS tasks_created_at_idx ON tasks (created_at DESC, id DESC)`,
  `CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  account_email text NOT NULL,
  created_at timestamptz NOT NULL
)`,
]);

// The direct (unpooled) connection when set, else the pooled one (project check).
export function migrationConnectionString(env) {
  const direct = typeof env.DATABASE_URL_UNPOOLED === 'string' ? env.DATABASE_URL_UNPOOLED.trim() : '';
  if (direct) return direct;
  const pooled = typeof env.DATABASE_URL === 'string' ? env.DATABASE_URL.trim() : '';
  return pooled || null;
}

// Runs the migration on a connected client under pg_advisory_lock.
export async function migrate(client) {
  await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_LOCK_KEY]);
  try {
    for (const statement of MIGRATION_STATEMENTS) {
      await client.query(statement);
    }
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_LOCK_KEY]);
  }
}

// Empties the check's database (project check reset only; refused on Vercel deployments).
export async function resetForCheck(client, env) {
  if (env.VERCEL_ENV) throw Object.assign(new Error('reset refused on a Vercel deployment'), { code: 'RESET_REFUSED' });
  await migrate(client);
  await client.query('TRUNCATE tasks, sessions');
}
