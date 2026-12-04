// C-005: Edge middleware. Imports only next/server and the plain gate rules; never auth.js,
// src/lib/server/* or the pg repository. It does not verify the cookie; getActor() does.
// A request without a session cookie is redirected to /signin with 303 for every method, so a
// form POST after sign-out or expiry becomes a GET of /signin and nothing is carried out.
// Missing task or account (FR-024, ISS-010, ISS-011): a GET of a task or account page first asks
// MISSING_CHECK_PATH, with the person's own cookies, whether the record exists. A missing one is
// rewritten to an unrouted path, which Next.js answers with 404 and the root not-found.js; the
// MISSING_HEADER request header tells it to show the task or account not-found page. This is
// server-rendered, so it works without client JavaScript. If the check cannot answer, the
// request goes on to the page unchanged.
import { NextResponse } from 'next/server';
import {
  gateDecision, missingCheckTarget, MISSING_HEADER, MISSING_CHECK_PATH, MISSING_REWRITE_PATH,
} from './lib/domain/session.js';

async function isMissing(request, target) {
  const url = new URL(MISSING_CHECK_PATH, request.url);
  url.searchParams.set('kind', target.kind);
  url.searchParams.set('id', target.id);
  try {
    const r = await fetch(url, {
      headers: { cookie: request.headers.get('cookie') ?? '' },
      redirect: 'manual',
      cache: 'no-store',
    });
    return r.status === 404;
  } catch {
    return false;
  }
}

export async function middleware(request) {
  const names = request.cookies.getAll().map((c) => c.name);
  if (gateDecision(request.nextUrl.pathname, names) !== 'pass') {
    return NextResponse.redirect(new URL('/signin', request.url), 303);
  }
  const headers = new Headers(request.headers);
  headers.delete(MISSING_HEADER); // only the middleware sets it
  const target = missingCheckTarget(request);
  if (target && (await isMissing(request, target))) {
    headers.set(MISSING_HEADER, target.kind);
    return NextResponse.rewrite(new URL(MISSING_REWRITE_PATH, request.url), { request: { headers } });
  }
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
