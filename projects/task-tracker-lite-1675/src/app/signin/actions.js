'use server';
// C-005: sign-in server actions. A refused sign-in ends at /signin?error=denied with no session.
import { AuthError } from 'next-auth';
import { redirect } from 'next/navigation';
import { signIn } from '../../auth.js';
import { demoSignInEnabled, googleSignInEnabled } from '../../lib/domain/environment.js';

export async function demoSignInAction(formData) {
  if (!demoSignInEnabled(process.env)) redirect('/signin?error=denied');
  const email = String(formData.get('email') ?? '');
  try {
    await signIn('demo', { email, redirectTo: '/tasks' });
  } catch (err) {
    if (err instanceof AuthError) redirect('/signin?error=denied');
    throw err; // the success redirect
  }
}

export async function googleSignInAction() {
  if (!googleSignInEnabled(process.env)) redirect('/signin');
  await signIn('google', { redirectTo: '/tasks' });
}
