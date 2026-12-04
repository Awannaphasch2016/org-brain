'use server';
// C-005: Google sign-in server action. Demo sign-in is a plain form POST to
// /api/auth/demo-signin (D-003), so it is not here.
import { redirect } from 'next/navigation';
import { signIn } from '../../auth.js';
import { googleSignInEnabled } from '../../lib/domain/environment.js';

export async function googleSignInAction() {
  if (!googleSignInEnabled(process.env)) redirect('/signin');
  await signIn('google', { redirectTo: '/tasks' });
}
