// Next.js middleware (runs on the Node.js runtime).
// ISS-001: HTTPS redirect and HSTS header (NFR-003).
import { NextResponse } from 'next/server';
import { httpsRedirectTarget, SECURITY_HEADERS } from './lib/http/https.js';

function withSecurityHeaders(response) {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.headers.set(name, value);
  return response;
}

export async function middleware(request) {
  const target = httpsRedirectTarget(request.url, request.headers.get('x-forwarded-proto'));
  if (target) return withSecurityHeaders(NextResponse.redirect(target, 308));
  return withSecurityHeaders(NextResponse.next());
}

export const config = {
  runtime: 'nodejs',
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
