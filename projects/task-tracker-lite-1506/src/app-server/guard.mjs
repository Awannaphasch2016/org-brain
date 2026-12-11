// C-006 thin request guard, called first by every page and every server action.
// Not Next.js middleware, because the check needs the database.
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { runGuard } from '../lib/guard-rules.mjs';
import { SESSION_COOKIE } from '../lib/access.mjs';
import { sessionStore } from './pg-session-store.mjs';
import { readAllowedAccount } from './allowed-account.mjs';

export async function guardRequest() {
  const jar = await cookies();
  const cookie = jar.get(SESSION_COOKIE)?.value;
  const result = await runGuard({ cookie, sessions: sessionStore(), readAllowed: () => readAllowedAccount() });
  return { ...result, jar };
}

// Pages: `owner` or `error` is returned; on `signin` the row is already deleted and the
// browser is redirected to /signin (through /auth/end, which clears the cookie, because a
// page render cannot change cookies).
export async function guardPage() {
  const { decision, hadCookie } = await guardRequest();
  if (decision === 'signin') redirect(hadCookie ? '/auth/end' : '/signin');
  return decision;
}

// Server actions: on `signin` the row and the cookie are deleted and the browser is
// redirected to /signin; nothing is stored and the typed input is not kept.
export async function guardAction() {
  const { decision, hadCookie, jar } = await guardRequest();
  if (decision === 'signin') {
    if (hadCookie) jar.delete(SESSION_COOKIE);
    redirect('/signin');
  }
  return decision;
}
