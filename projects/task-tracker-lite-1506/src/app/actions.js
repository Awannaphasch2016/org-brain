'use server';
// C-009 server actions. Each runs in safe() and calls the guard first (C-006).
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { safe } from '../app-server/safe.mjs';
import { sessionStore } from '../app-server/pg-session-store.mjs';
import { signOutCore } from '../lib/actions-core.mjs';
import { SESSION_COOKIE } from '../lib/access.mjs';

export async function signOutAction() {
  const jar = await cookies();
  const cookie = jar.get(SESSION_COOKIE)?.value;
  await safe(
    'signOut',
    () => signOutCore({ cookie, sessions: sessionStore() }),
    () => ({ redirect: '/signin', clearCookie: true })
  );
  jar.delete(SESSION_COOKIE);
  redirect('/signin');
}
