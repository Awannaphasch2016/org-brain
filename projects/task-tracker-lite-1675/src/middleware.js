// C-005: Edge middleware. Imports only next/server and the plain gate rules; never auth.js,
// src/lib/server/* or the pg repository. It does not verify the cookie; getActor() does.
// A request without a session cookie is redirected to /signin with 303 for every method, so a
// form POST after sign-out or expiry becomes a GET of /signin and nothing is carried out.
import { NextResponse } from 'next/server';
import { gateDecision } from './lib/domain/session.js';

export function middleware(request) {
  const names = request.cookies.getAll().map((c) => c.name);
  if (gateDecision(request.nextUrl.pathname, names) === 'pass') return NextResponse.next();
  return NextResponse.redirect(new URL('/signin', request.url), 303);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
