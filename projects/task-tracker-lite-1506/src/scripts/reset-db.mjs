// Project check only (ci.json `reset`): sets up an empty database in the check's Postgres.
// Refused on Vercel deployments (VERCEL_ENV set).
import { resetForCheck, migrationConnectionString } from '../lib/migrate-core.mjs';
import { logEvent, errorFields } from '../lib/log.mjs';

async function main(env = process.env) {
  const connectionString = migrationConnectionString(env);
  if (!connectionString || env.VERCEL_ENV) {
    logEvent({ event: 'reset_failed', reason: 'config' }, console.error);
    return 1;
  }
  const { default: pg } = await import('pg');
  const client = new pg.Client({ connectionString });
  try {
    await client.connect();
    await resetForCheck(client, env);
    logEvent({ event: 'reset_done' });
    return 0;
  } catch (error) {
    logEvent({ event: 'reset_failed', reason: 'database', ...errorFields(error) }, console.error);
    return 1;
  } finally {
    await client.end().catch(() => {});
  }
}

process.exitCode = await main();
