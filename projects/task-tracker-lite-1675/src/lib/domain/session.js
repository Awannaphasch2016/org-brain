// C-005: the decisions of the sign-in and session gate. Pure, no I/O, no packages, so the Edge
// middleware, the Node.js server layer and the unit tests can all load it.

export const SESSION_COOKIE_NAMES = Object.freeze(['__Secure-authjs.session-token', 'authjs.session-token']);

// Paths reachable without a session (NFR-001): the sign-in page, Auth.js endpoints, the
// session-end handler and static assets.
export function isPublicPath(pathname) {
  return (
    pathname === '/signin' ||
    pathname === '/api/session/end' ||
    pathname.startsWith('/api/auth/') ||
    pathname.startsWith('/_next/') ||
    pathname === '/favicon.ico'
  );
}

// True when one of the session cookies is present, whole or chunked (".0", ".1", ...).
export function hasSessionCookie(cookieNames) {
  return cookieNames.some((name) =>
    SESSION_COOKIE_NAMES.some((base) => name === base || new RegExp(`^${base.replace(/[.]/g, '\\.')}\\.\\d+$`).test(name)));
}

// Middleware decision. 'redirect' means: 303 to /signin, for every method.
export function gateDecision(pathname, cookieNames) {
  if (isPublicPath(pathname)) return 'pass';
  return hasSessionCookie(cookieNames) ? 'pass' : 'redirect';
}

// Sign-in: only an existing Active account may start a session (FR-003).
export function signInAllowed(account) {
  return !!account && account.status === 'active';
}

// Google: only a verified email is matched to an account (OI-007).
export function googleProfileAllowed(profile) {
  return !!profile && profile.email_verified === true && typeof profile.email === 'string' && profile.email.length > 0;
}

// getActor(): row from findActorForSession (or null). Returns
// { kind: 'actor', actor } | { kind: 'denied' } (missing or Disabled) | { kind: 'signin' } (signed in before a disable).
export function decideActor(row) {
  if (!row || row.status !== 'active') return { kind: 'denied' };
  if (row.sessionRevoked) return { kind: 'signin' };
  return {
    kind: 'actor',
    actor: { id: row.id, email: row.email, displayName: row.displayName, role: row.role, status: 'active' },
  };
}

export function endSessionTarget(reason) {
  return reason === 'denied' ? '/signin?error=denied' : '/signin';
}

// Cookies the session-end handler removes: both base names and every chunk the request carries.
export function cookiesToClear(requestCookieNames = []) {
  const chunks = requestCookieNames.filter((n) => hasSessionCookie([n]) && !SESSION_COOKIE_NAMES.includes(n));
  return [...SESSION_COOKIE_NAMES, ...chunks];
}

// The sign-in page shows "You do not have access" for these error values.
export function isAccessDeniedError(error) {
  return ['denied', 'AccessDenied', 'CredentialsSignin'].includes(error);
}
