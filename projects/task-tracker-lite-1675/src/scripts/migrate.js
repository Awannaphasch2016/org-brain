// C-007: run by the build command (`npm run build`) before `next build`.
// Migrates on DATABASE_URL_UNPOOLED (direct connection, needed for the session advisory lock).
import pg from 'pg';
import { fileURLToPath } from 'node:url';
import { loadMigrations, runMigrations } from '../lib/migrate/runner.js';

const url = process.env.DATABASE_URL_UNPOOLED;
if (!url) {
  console.error('DATABASE_URL_UNPOOLED must be set: the build migrates the database before building.');
  process.exit(1);
}

const dir = fileURLToPath(new URL('../migrations/', import.meta.url));
const client = new pg.Client({ connectionString: url });
const log = (line) => console.log(`[migrate] ${line}`);

try {
  await client.connect();
  await runMigrations(client, loadMigrations(dir), { log });
} catch (err) {
  console.error(`[migrate] ${err.message}`);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
