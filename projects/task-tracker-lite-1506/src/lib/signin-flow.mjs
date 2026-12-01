// Sign-in completion shared by Google sign-in (C-007) and the UAT demo sign-in (C-008):
// the same allowed-account read (C-013), allow check (C-004), session creation (C-005)
// and refusal path. Plain module; stores and config are injected.
import { isAllowed, newSessionToken, SESSION_MS } from './access.mjs';
import { logEvent, errorFields } from './log.mjs';
import { authMode } from './auth-mode.mjs';
import { sessionCookie, redirectResponse, notFoundResponse } from './cookies.mjs';

export const DEMO_IDENTITIES = Object.freeze({
  owner: Object.freeze({ email: 'demo-owner@uat.invalid', emailVerified: true, label: 'Demo owner' }),
  other: Object.freeze({ email: 'demo-other@uat.invalid', emailVerified: true, label: 'Demo not allowed' }),
});

// Returns { kind: 'ok', token } | { kind: 'refused' } | { kind: 'error' }.
export async function completeSignIn(identity, { readAllowed, sessions, now = new Date(), log = logEvent }) {
  let allowedEmail;
  try {
    allowedEmail = await readAllowed();
  } catch (error) {
    log({ event: 'server_error', operation: 'signin', ...errorFields(error) });
    return { kind: 'error' };
  }
  if (!isAllowed(identity, allowedEmail)) {
    log({ event: 'signin_refused', reason: 'not_allowed' });
    return { kind: 'refused' };
  }
  const { token, tokenHash } = newSessionToken();
  try {
    await sessions.create({ tokenHash, accountEmail: identity.email, createdAt: now });
  } catch (error) {
    log({ event: 'server_error', operation: 'signin', ...errorFields(error) });
    return { kind: 'error' };
  }
  try {
    await sessions.removeOlderThan(new Date(now.getTime() - SESSION_MS));
  } catch (error) {
    // Housekeeping only: the new session stands; the failure is logged.
    log({ event: 'server_error', operation: 'session_cleanup', ...errorFields(error) });
  }
  return { kind: 'ok', token };
}

export function signInResponse(result, env, extraCookies = []) {
  if (result.kind === 'ok') return redirectResponse('/', [...extraCookies, sessionCookie(result.token, env)]);
  if (result.kind === 'refused') return redirectResponse('/signin?refused=1', extraCookies);
  return redirectResponse('/signin?error=1', extraCookies);
}

// POST /auth/demo with identity=owner or identity=other. 404 unless in demo mode.
export async function handleDemoSignIn({ env, identity, readAllowed, sessions, now = new Date(), log = logEvent }) {
  if (authMode(env) !== 'demo') return notFoundResponse();
  const who = Object.prototype.hasOwnProperty.call(DEMO_IDENTITIES, identity) ? DEMO_IDENTITIES[identity] : null;
  if (!who) return redirectResponse('/signin');
  const result = await completeSignIn({ email: who.email, emailVerified: who.emailVerified }, { readAllowed, sessions, now, log });
  return signInResponse(result, env);
}
