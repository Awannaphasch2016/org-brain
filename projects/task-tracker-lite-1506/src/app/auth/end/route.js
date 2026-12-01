// Helper route of the request guard (C-006): clears the session cookie after a page's guard
// decided `signin`, then shows /signin. A valid session is left untouched.
import { handleEndSession } from '../../../lib/guard-rules.mjs';
import { createSafe } from '../../../lib/safe-core.mjs';
import { redirectResponse } from '../../../lib/cookies.mjs';
import { sessionStore } from '../../../app-server/pg-session-store.mjs';
import { readAllowedAccount } from '../../../app-server/allowed-account.mjs';

export const dynamic = 'force-dynamic';

const safe = createSafe();

export async function GET(request) {
  return safe(
    'auth_end',
    () => handleEndSession({ cookieHeader: request.headers.get('cookie'), env: process.env, sessions: sessionStore(), readAllowed: () => readAllowedAccount() }),
    () => redirectResponse('/signin?error=1')
  );
}
