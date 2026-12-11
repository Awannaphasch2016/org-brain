// C-007 GET /auth/google/callback: completes the Google sign-in.
import { handleGoogleCallback } from '../../../../lib/oidc.mjs';
import { createSafe } from '../../../../lib/safe-core.mjs';
import { redirectResponse } from '../../../../lib/cookies.mjs';
import { sessionStore } from '../../../../app-server/pg-session-store.mjs';
import { readAllowedAccount } from '../../../../app-server/allowed-account.mjs';

export const dynamic = 'force-dynamic';

const safe = createSafe();

export async function GET(request) {
  const env = process.env;
  return safe(
    'auth_google_callback',
    () =>
      handleGoogleCallback({
        env,
        url: request.url,
        cookieHeader: request.headers.get('cookie'),
        readAllowed: () => readAllowedAccount(env),
        sessions: sessionStore(),
      }),
    () => redirectResponse('/signin?error=1')
  );
}
