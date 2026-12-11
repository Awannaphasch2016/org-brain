// C-006 Request guard decision logic (FR-017, FR-019, FR-020, FR-023). Plain module.
// Fail closed: while the session lookup or the allowed-account read fails, no task data is
// read or changed and the session is kept.
import { hashToken, sessionState, SESSION_COOKIE } from './access.mjs';
import { logEvent, errorFields } from './log.mjs';
import { clearedCookie, parseCookies, redirectResponse } from './cookies.mjs';

// lookup and allowed are { ok: true, value } or { ok: false }.
export function decideGuard({ cookie, lookup, allowed, now }) {
  if (!cookie) return 'signin';
  if (!lookup || lookup.ok !== true) return 'error';
  if (!lookup.value) return 'signin';
  if (!allowed || allowed.ok !== true) return 'error';
  return sessionState(lookup.value, now, allowed.value) === 'valid' ? 'owner' : 'signin';
}

// Runs the guard's reads, decides, and on `signin` deletes the stored row (if any).
// On `error` it deletes nothing and logs server_error with operation `guard` and the code.
export async function runGuard({ cookie, sessions, readAllowed, now = new Date(), log = logEvent }) {
  if (!cookie) return { decision: 'signin', hadCookie: false };
  const tokenHash = hashToken(cookie);
  let lookup;
  let failure = null;
  try {
    lookup = { ok: true, value: await sessions.find(tokenHash) };
  } catch (error) {
    lookup = { ok: false };
    failure = error;
  }
  let allowed = { ok: true, value: null };
  if (lookup.ok && lookup.value) {
    try {
      allowed = { ok: true, value: await readAllowed() };
    } catch (error) {
      allowed = { ok: false };
      failure = error;
    }
  }
  const decision = decideGuard({ cookie, lookup, allowed, now });
  if (decision === 'error') {
    log({ event: 'server_error', operation: 'guard', ...errorFields(failure) });
  } else if (decision === 'signin' && lookup.value) {
    try {
      await sessions.remove(tokenHash);
    } catch (error) {
      log({ event: 'server_error', operation: 'guard', ...errorFields(error) });
    }
  }
  return { decision, hadCookie: true };
}

// GET /auth/end: pages cannot change cookies, so a page whose guard says `signin` sends the
// browser here; the cookie is cleared (the row was already deleted) and /signin is shown.
// A valid session is left untouched and sent back to the list.
export async function handleEndSession({ cookieHeader, env, sessions, readAllowed, now = new Date(), log = logEvent }) {
  const cookie = parseCookies(cookieHeader)[SESSION_COOKIE];
  const { decision } = await runGuard({ cookie, sessions, readAllowed, now, log });
  if (decision === 'owner') return redirectResponse('/');
  if (decision === 'error') return redirectResponse('/');
  return redirectResponse('/signin', cookie ? [clearedCookie(SESSION_COOKIE, env)] : []);
}
