// C-005: demo sign-in (FR-003, FR-028). The demo forms on /signin are plain HTML forms that POST
// here, so every outcome is an ordinary 303 and a full page load in the browser, with or without
// client JavaScript; the same path the session-end handler uses (D-002, which passes).
// D-003: a server-action redirect from /signin to /signin?error=denied went through the client
// router, which showed the new address before the "You do not have access" message. A plain
// form POST has no such in-between state.
// A refusal is decided before Auth.js runs: no account, or not Active, gives 303 to
// /signin?error=denied and sets no cookie. Every Location is a relative path.
// Under /api/auth/* (public, C-005); this static route takes precedence over Auth.js's catch-all.
import { NextResponse } from 'next/server';
import { AuthError } from 'next-auth';
import { signIn, activeAccountForSignIn } from '../../../../auth.js';
import { demoSignInEnabled } from '../../../../lib/domain/environment.js';
import { DENIED_PATH, signInDestination, sameOriginPost } from '../../../../lib/domain/session.js';
import { normaliseEmail } from '../../../../lib/domain/validation.js';

export const dynamic = 'force-dynamic';

const seeOther = (location) => new NextResponse(null, { status: 303, headers: { Location: location } });

export async function POST(request) {
  if (!demoSignInEnabled(process.env)) return seeOther(DENIED_PATH);
  if (!sameOriginPost(request.headers)) return seeOther(DENIED_PATH);
  const form = await request.formData().catch(() => null);
  const email = normaliseEmail(form?.get('email'));
  if (!(await activeAccountForSignIn(email))) return seeOther(DENIED_PATH); // FR-003: no session
  let authUrl;
  try {
    authUrl = await signIn('demo', { email, redirect: false, redirectTo: '/tasks' });
  } catch (err) {
    if (err instanceof AuthError) return seeOther(DENIED_PATH);
    throw err;
  }
  // The session cookie Auth.js set through cookies() is added to this response by Next.js.
  return seeOther(signInDestination(authUrl));
}
