// C-005: clears the session cookies (pages cannot change cookies while rendering), then 303 to
// /signin?error=denied ("You do not have access") for reason=denied, or plain /signin otherwise.
import { NextResponse } from 'next/server';
import { cookiesToClear, endSessionTarget } from '../../../../lib/domain/session.js';

export const dynamic = 'force-dynamic';

export function GET(request) {
  const target = new URL(endSessionTarget(request.nextUrl.searchParams.get('reason')), request.url);
  const response = NextResponse.redirect(target, 303);
  for (const name of cookiesToClear(request.cookies.getAll().map((c) => c.name))) {
    response.cookies.set(name, '', {
      path: '/',
      maxAge: 0,
      httpOnly: true,
      sameSite: 'lax',
      secure: name.startsWith('__Secure-'),
    });
  }
  return response;
}
