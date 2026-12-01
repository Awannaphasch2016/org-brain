// C-009 sign-in page (I-1 /signin): "Sign in with Google" in google mode, the two demo
// identities in demo mode; ?refused=1 shows the refusal message, ?error=1 the fixed message.
import { authMode } from '../../lib/auth-mode.mjs';
import { signInView } from './view.js';

export const dynamic = 'force-dynamic';

export default async function SignInPage({ searchParams }) {
  const sp = (await searchParams) ?? {};
  return signInView({ mode: authMode(process.env), refused: sp.refused === '1', error: sp.error === '1' });
}
