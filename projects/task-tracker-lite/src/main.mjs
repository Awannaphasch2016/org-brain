// Process entry point for the single deployable server (D-003).
//
// Environment:
//   PORT              listen port (default 3000)
//   STORE_FILE        path of the C-005 store file, outside src/public
//                     (default ./data/task-tracker-lite.json)
//   BASE_URL          public origin used for the identity provider callback
//   IDP_ADAPTER       path to a module exporting
//                       createIdentityProvider(env) -> identity provider adapter
//                       isTeamIdentity(identity) -> boolean
//   INSECURE_COOKIE=1 local development over plain HTTP only
//
// The identity provider product and protocol are deferred (DF-003, G-103),
// so no adapter ships with the application yet. The server refuses to start
// without one rather than run without sign-in.

import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildApp } from './app.mjs';

export async function start(env = process.env) {
  if (!env.IDP_ADAPTER) {
    throw new Error('IDP_ADAPTER is not set. Sign-in through the organisation identity provider is required (AD-001, DF-003).');
  }
  const adapter = await import(pathToFileURL(path.resolve(env.IDP_ADAPTER)).href);
  if (typeof adapter.createIdentityProvider !== 'function' || typeof adapter.isTeamIdentity !== 'function') {
    throw new Error('IDP_ADAPTER must export createIdentityProvider and isTeamIdentity');
  }
  const { server } = buildApp({
    storeFile: path.resolve(env.STORE_FILE || './data/task-tracker-lite.json'),
    identityProvider: await adapter.createIdentityProvider(env),
    isTeamIdentity: adapter.isTeamIdentity,
    baseUrl: env.BASE_URL || '',
    secureCookie: env.INSECURE_COOKIE !== '1',
  });
  const port = Number(env.PORT || 3000);
  await new Promise((resolve) => server.listen(port, resolve));
  return server;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  start().then(
    (server) => console.log(`Task Tracker Lite listening on ${JSON.stringify(server.address())}`),
    (err) => {
      console.error(err.message);
      process.exit(1);
    },
  );
}
