// C-005: clears the session cookies (pages cannot change cookies while rendering), then 303 to
// /signin?error=denied ("You do not have access") for reason=denied, or plain /signin otherwise.
// D-002: the Location is a relative path. It is not built from the request's address, which can
// carry a scheme or host other than the one the browser used, so the browser stays on its own.
import { NextResponse } from 'next/server';
import { endSessionRedirect } from '../../../../lib/domain/session.js';

export const dynamic = 'force-dynamic';

export function GET(request) {
  const { status, location, clear } = endSessionRedirect(
    request.nextUrl.searchParams.get('reason'),
    request.cookies.getAll().map((c) => c.name),
  );
  const response = new NextResponse(null, { status, headers: { Location: location } });
  for (const name of clear) {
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
