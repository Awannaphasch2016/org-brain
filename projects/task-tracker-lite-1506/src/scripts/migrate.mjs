// C-011 Database migration, run by the build command (`npm run build`).
// Uses DATABASE_URL_UNPOOLED (Neon direct connection) or, when unset, DATABASE_URL.
// With neither set it exits non-zero, so the build fails.
import { migrate, migrationConnectionString } from '../lib/migrate-core.mjs';
import { logEvent, errorFields } from '../lib/log.mjs';

export async function main(env = process.env) {
  const connectionString = migrationConnectionString(env);
  if (!connectionString) {
    logEvent({ event: 'migration_failed', reason: 'config' }, console.error);
    return 1;
  }
  const { default: pg } = await import('pg');
  const client = new pg.Client({ connectionString });
  try {
    await client.connect();
    await migrate(client);
    logEvent({ event: 'migration_done' });
    return 0;
  } catch (error) {
    logEvent({ event: 'migration_failed', reason: 'database', ...errorFields(error) }, console.error);
    return 1;
  } finally {
    await client.end().catch(() => {});
  }
}

process.exitCode = await main();
