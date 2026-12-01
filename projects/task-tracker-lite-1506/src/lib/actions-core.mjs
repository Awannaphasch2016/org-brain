// Server-action logic (C-009 with C-006 and C-002), plain and injectable. The thin
// `app/actions.js` calls these and turns `redirect` into a Next.js redirect.
// Every action calls the guard first: `signin` -> /signin, nothing stored.
import { hashToken } from './access.mjs';
import { logEvent, errorFields } from './log.mjs';

// signOut: deletes the session row and the cookie, then /signin. If the delete fails the
// cookie is still cleared and server_error is logged.
export async function signOutCore({ cookie, sessions, log = logEvent }) {
  if (cookie) {
    try {
      await sessions.remove(hashToken(cookie));
    } catch (error) {
      log({ event: 'server_error', operation: 'signOut', ...errorFields(error) });
    }
  }
  return { redirect: '/signin', clearCookie: true };
}
