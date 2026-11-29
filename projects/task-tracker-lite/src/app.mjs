// Composition root: wires C-002 to C-005 into one server application (D-003).

import { createStore } from './store.mjs';
import { createAuthGateway } from './auth.mjs';
import { createTaskCommands } from './commands.mjs';
import { createApi } from './api.mjs';
import { createHttpServer } from './server.mjs';

export function buildApp({
  storeFile,
  identityProvider,
  isTeamIdentity,
  baseUrl = '',
  secureCookie = true,
  sessionTtlMs,
} = {}) {
  const store = createStore({ file: storeFile });
  const commands = createTaskCommands(store);
  const auth = createAuthGateway({
    identityProvider,
    isTeamIdentity,
    baseUrl,
    secureCookie,
    sessionTtlMs,
    onSignIn: (member) => commands.registerMember(member),
  });
  const api = createApi({ commands });
  const server = createHttpServer({ auth, api });
  return { server, store, commands, auth };
}
