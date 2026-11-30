import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApp } from '../../lib/server/runtime.js';
import SignInForm from './sign-in-form.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sign in · Task Tracker Lite' };

// GET /sign-in (I-01). No registration, password reset or other account links (FR-007, FR-020).
export default async function SignInPage() {
  const app = await getApp();
  const result = await app.handlers.signInPage(await cookies());
  if (result.redirect) redirect(result.redirect);
  return (
    <section>
      <h1>Task Tracker Lite</h1>
      <h2>Sign in</h2>
      <SignInForm />
    </section>
  );
}
