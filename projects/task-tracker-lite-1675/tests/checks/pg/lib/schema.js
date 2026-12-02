// Helper for the Postgres checks (run by `npm run check:pg`, never by `node --test`).
// Each check file gets its own freshly migrated schema, so it neither depends on nor disturbs the
// public schema that the build migrated and seeded for the browser walkthrough.
import pg from 'pg';
import { fileURLToPath } from 'node:url';
import { loadMigrations, runMigrations } from '../../../../src/lib/migrate/runner.js';

const migrationsDir = fileURLToPath(new URL('../../../../src/migrations/', import.meta.url));

export function databaseUrl() {
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL (or DATABASE_URL_UNPOOLED) must point at a Postgres for npm run check:pg');
  return url;
}

export async function isolatedSchema(label) {
  const url = databaseUrl();
  const schema = `check_${label}_${process.pid}_${Date.now()}`.toLowerCase().replace(/[^a-z0-9_]/g, '_');
  const setup = new pg.Client({ connectionString: url });
  await setup.connect();
  await setup.query(`CREATE SCHEMA "${schema}"`);
  await setup.end();
  const options = `-c search_path=${schema}`;
  const client = new pg.Client({ connectionString: url, options });
  await client.connect();
  await runMigrations(client, loadMigrations(migrationsDir));
  return {
    schema,
    client,
    newPool: (max = 10) => new pg.Pool({ connectionString: url, options, max }),
    async close() {
      await client.end().catch(() => {});
    },
  };
}
