'use server';
// C-005: sign-in server actions. A refused sign-in ends at /signin?error=denied with no session.
// D-003: a demo sign-in is refused here, before Auth.js runs, when the email has no Active
// account. Auth.js is then called with redirect: false, and the browser is only ever sent a
// relative path, never an absolute address Auth.js built.
import { AuthError } from 'next-auth';
import { redirect } from 'next/navigation';
import { signIn, activeAccountForSignIn } from '../../auth.js';
import { demoSignInEnabled, googleSignInEnabled } from '../../lib/domain/environment.js';
import { DENIED_PATH, signInDestination } from '../../lib/domain/session.js';
import { normaliseEmail } from '../../lib/domain/validation.js';

export async function demoSignInAction(formData) {
  if (!demoSignInEnabled(process.env)) redirect(DENIED_PATH);
  const email = normaliseEmail(formData.get('email'));
  if (!(await activeAccountForSignIn(email))) redirect(DENIED_PATH); // FR-003: no session
  let authUrl;
  try {
    authUrl = await signIn('demo', { email, redirect: false, redirectTo: '/tasks' });
  } catch (err) {
    if (err instanceof AuthError) redirect(DENIED_PATH);
    throw err;
  }
  redirect(signInDestination(authUrl));
}

export async function googleSignInAction() {
  if (!googleSignInEnabled(process.env)) redirect('/signin');
  await signIn('google', { redirectTo: '/tasks' });
}
