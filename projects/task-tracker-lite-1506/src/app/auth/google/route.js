// C-007 GET /auth/google: sets 10-minute state and PKCE cookies and redirects to Google.
// Active only in google mode (C-008); otherwise 404.
import { handleGoogleStart } from '../../../lib/oidc.mjs';
import { createSafe } from '../../../lib/safe-core.mjs';
import { redirectResponse } from '../../../lib/cookies.mjs';

export const dynamic = 'force-dynamic';

const safe = createSafe();

export async function GET() {
  return safe('auth_google', async () => handleGoogleStart({ env: process.env }), () => redirectResponse('/signin?error=1'));
}
