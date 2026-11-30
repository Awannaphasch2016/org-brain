// Thin wiring to the `pg` driver. Not loaded by the tests (no network, no install in the
// sandbox); everything it passes through is built and tested in connection.js and data.js.
import { connectionOptions } from './connection.js';

async function loadPg() {
  const mod = await import('pg');
  return mod.default ?? mod;
}

/** A pool for the application. Every app write is a single statement, so pool.query is safe. */
export async function createPool(env = process.env) {
  const pg = await loadPg();
  return new pg.Pool({ ...connectionOptions(env), max: 3 });
}

/** One dedicated connection for the provisioning step (migrations use a transaction). */
export async function createClient(env = process.env) {
  const pg = await loadPg();
  const client = new pg.Client(connectionOptions(env));
  await client.connect();
  return client;
}
