// Entry point for the provisioning step: `node src/scripts/provision.js` in the build command.
// Exit code 0 on success; non-zero fails the Vercel deploy. Never prints a password.
import { pathToFileURL } from 'node:url';
import { runProvisioning } from '../lib/provision.js';

export async function main(env = process.env, io = {}) {
  const connect = io.connect ?? (async (e) => (await import('../lib/db/pg.js')).createClient(e));
  const log = io.log ?? console.log;
  const error = io.error ?? console.error;
  let client;
  try {
    client = await connect(env);
    const result = await runProvisioning(client, env);
    log(
      `Provisioning done: migrations applied [${result.migrated.join(', ') || 'none'}], account ${result.account}`,
    );
    return 0;
  } catch (e) {
    error(`Provisioning failed: ${e.message}`);
    return 1;
  } finally {
    await client?.end?.();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main();
}
