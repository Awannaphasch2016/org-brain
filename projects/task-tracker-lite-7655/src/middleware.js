// Next.js middleware (runs on the Node.js runtime).
// ISS-001: HTTPS redirect and HSTS header (NFR-003).
// ISS-005: access guard for every request (FR-002, FR-006). Server actions and page loaders
// check the session again (src/lib/handlers.js), so this is not the only line of defence.
import { NextResponse } from 'next/server';
import { httpsRedirectTarget, SECURITY_HEADERS } from './lib/http/https.js';
import { decideAccess, SIGN_IN_PATH, HOME_PATH } from './lib/guard.js';
import { SESSION_COOKIE, COOKIE_OPTIONS } from './lib/auth/auth-service.js';
import { getApp } from './lib/server/runtime.js';

function withSecurityHeaders(response) {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.headers.set(name, value);
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export async function middleware(request) {
  const target = httpsRedirectTarget(request.url, request.headers.get('x-forwarded-proto'));
  if (target) return withSecurityHeaders(NextResponse.redirect(target, 308));

  const app = await getApp();
  const session = await app.auth.currentSession(request.cookies);
  const decision = decideAccess({
    method: request.method,
    pathname: request.nextUrl.pathname,
    signedIn: Boolean(session),
  });

  if (decision === 'sign-in') {
    const response = NextResponse.redirect(new URL(SIGN_IN_PATH, request.url), 303);
    if (request.cookies.get(SESSION_COOKIE)) {
      response.cookies.set(SESSION_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 });
    }
    return withSecurityHeaders(response);
  }
  if (decision === 'home') {
    return withSecurityHeaders(NextResponse.redirect(new URL(HOME_PATH, request.url), 303));
  }
  return withSecurityHeaders(NextResponse.next());
}

export const config = {
  runtime: 'nodejs',
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
