// Access guard (C-002, FR-002, FR-006). Applied twice:
//  1. in Next.js middleware for every request (decideAccess), and
//  2. at the start of every server action and page loader that reads or writes tasks
//     (guarded, used by src/lib/handlers.js), because server actions are reachable by a
//     direct POST and middleware alone is not relied on.

export const SIGN_IN_PATH = '/sign-in';
export const HOME_PATH = '/';

/** Only the sign-in page and the sign-in submission are reachable without a session. */
export function isPublicRequest(method, pathname) {
  return pathname === SIGN_IN_PATH && ['GET', 'HEAD', 'POST'].includes(String(method).toUpperCase());
}

/**
 * Middleware decision: 'allow', 'sign-in' (redirect to the sign-in page) or 'home'
 * (a signed-in user opening the sign-in page goes to the task list).
 */
export function decideAccess({ method, pathname, signedIn }) {
  if (isPublicRequest(method, pathname)) {
    return signedIn && String(method).toUpperCase() === 'GET' ? 'home' : 'allow';
  }
  return signedIn ? 'allow' : 'sign-in';
}

export const SIGNED_OUT = Object.freeze({ redirect: SIGN_IN_PATH });

/** Runs `work` only when the request carries a valid session; otherwise reads and writes nothing. */
export async function guarded(auth, cookies, work) {
  const session = await auth.currentSession(cookies);
  if (!session) return SIGNED_OUT;
  return work(session);
}
