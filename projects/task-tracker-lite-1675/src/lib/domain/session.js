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

export const DENIED_PATH = '/signin?error=denied';

export function endSessionTarget(reason) {
  return reason === 'denied' ? DENIED_PATH : '/signin';
}

// D-002: the session-end handler's answer. The Location is a relative path, never built from
// request.url, so the browser stays on the scheme, host and port it used.
export function endSessionRedirect(reason, requestCookieNames = []) {
  return { status: 303, location: endSessionTarget(reason), clear: cookiesToClear(requestCookieNames) };
}

// D-003: where a demo sign-in ends, from the address Auth.js returns with redirect: false.
// Only the decision is taken from it; the browser is always sent a relative path: the denied
// sign-in page for an error or an Auth.js sign-in/error page, otherwise the task list.
export function signInDestination(authUrl) {
  let u;
  try {
    u = new URL(String(authUrl ?? ''), 'http://relative.invalid');
  } catch {
    return DENIED_PATH;
  }
  if (!authUrl || u.searchParams.has('error') || u.pathname === '/signin' || u.pathname.startsWith('/api/auth')) {
    return DENIED_PATH;
  }
  return '/tasks';
}

// Demo sign-in POST guard: a plain form POST has no built-in origin check (server actions do),
// so a POST from another site is refused. headers: anything with get(name).
export function sameOriginPost(headers) {
  const site = headers.get('sec-fetch-site');
  if (site === 'cross-site' || site === 'same-site') return false;
  const origin = headers.get('origin');
  if (origin == null) return true;
  let originHost;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false; // includes Origin: null
  }
  const host = headers.get('x-forwarded-host') ?? headers.get('host');
  return !!host && originHost === host.split(',')[0].trim();
}

// Missing task or account pages (ISS-010, ISS-011, FR-024). Next.js renders a segment's
// not-found.js only in the browser after notFound() is thrown, so without client JavaScript a
// missing task or account showed an empty 404 page. The middleware therefore asks the server
// (MISSING_CHECK_PATH, with the person's cookies) whether the record exists, and for a missing
// one rewrites the request to an unrouted path. Next.js answers that with 404 and the root
// not-found.js, which reads MISSING_HEADER and shows the task or account not-found page.
export const MISSING_HEADER = 'x-tt-missing';
export const MISSING_CHECK_PATH = '/api/session/exists';
export const MISSING_REWRITE_PATH = '/_missing';

// Which record a page request shows: { kind: 'task' | 'account', id } or null. Only GET and HEAD
// are checked: a form POST (server action) to the same path must reach its action, which answers
// a deleted task with the task list and "This task no longer exists" (AC-042). The unsigned-request
// redirect in the middleware does not depend on this: it is 303 for every method.
export function missingCheckTarget({ method, nextUrl }) {
  const pathname = nextUrl.pathname;
  if (method !== 'GET' && method !== 'HEAD') return null;
  const task = /^\/tasks\/([^/]+)(?:\/(?:edit|delete))?\/?$/.exec(pathname);
  if (task && task[1] !== 'new') return { kind: 'task', id: decodeURIComponent(task[1]) };
  const account = /^\/accounts\/([^/]+)\/?$/.exec(pathname);
  if (account && account[1] !== 'new') return { kind: 'account', id: decodeURIComponent(account[1]) };
  return null;
}

// The not-found page the root not-found.js shows for a MISSING_HEADER value.
export function missingKind(value) {
  return value === 'task' || value === 'account' ? value : null;
}

// True for a redirect target the product may send: a same-app path, never an absolute address.
export function isRelativeTarget(location) {
  return typeof location === 'string' && location.startsWith('/') && !location.startsWith('//');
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
