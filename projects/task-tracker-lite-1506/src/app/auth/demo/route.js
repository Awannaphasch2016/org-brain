// C-008 UAT demo sign-in: POST /auth/demo with identity=owner or identity=other.
// Demo mode only; in google mode (always on production) it answers 404.
import { handleDemoSignIn } from '../../../lib/signin-flow.mjs';
import { authMode } from '../../../lib/auth-mode.mjs';
import { createSafe } from '../../../lib/safe-core.mjs';
import { redirectResponse, notFoundResponse } from '../../../lib/cookies.mjs';
import { sessionStore } from '../../../app-server/pg-session-store.mjs';
import { readAllowedAccount } from '../../../app-server/allowed-account.mjs';

export const dynamic = 'force-dynamic';

const safe = createSafe();

export async function POST(request) {
  const env = process.env;
  if (authMode(env) !== 'demo') return notFoundResponse();
  return safe(
    'auth_demo',
    async () => {
      const form = await request.formData();
      return handleDemoSignIn({ env, identity: form.get('identity'), readAllowed: () => readAllowedAccount(env), sessions: sessionStore() });
    },
    () => redirectResponse('/signin?error=1')
  );
}

export async function GET() {
  return notFoundResponse();
}
