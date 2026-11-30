// Authentication and session service (C-003, D-003).
// - Sign-in trims input; a blank email or password fails without a database lookup.
// - The password is checked against the scrypt hash in constant time. A wrong email, a wrong
//   password and a removed account all give the same message. No failed-attempt counter.
// - A session is a random 256-bit token in an HttpOnly, Secure, SameSite=Lax cookie. Only its
//   SHA-256 hash is stored. It is valid while the account exists and now - last_seen_at <= 8 h;
//   each valid request refreshes last_seen_at, and an expired row is deleted.
// - Sign-out deletes the session row and clears the cookie.
import { createHash, randomBytes } from 'node:crypto';
import { verifyPassword, DUMMY_HASH } from './password.js';
import { normalize, sameEmail } from './credentials.js';

export const SIGN_IN_ERROR = 'Email or password is incorrect';
export const SESSION_COOKIE = 'ttl_session';
export const SESSION_IDLE_MS = 8 * 60 * 60 * 1000;
export const COOKIE_OPTIONS = Object.freeze({ httpOnly: true, secure: true, sameSite: 'lax', path: '/' });

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function newToken() {
  return randomBytes(32).toString('base64url'); // 256 bits
}

/**
 * `cookies` is any store with `get(name) -> { value } | undefined` and
 * `set(name, value, options)`, such as Next.js `cookies()`.
 */
export function createAuthService({ data, clock = () => new Date() }) {
  const readToken = (cookies) => {
    const value = cookies?.get(SESSION_COOKIE)?.value;
    return typeof value === 'string' && value.length > 0 ? value : null;
  };
  const clearCookie = (cookies) => cookies.set(SESSION_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 });

  return {
    async signIn(cookies, input = {}) {
      const email = normalize(input.email);
      const password = normalize(input.password);
      if (!email || !password) return { ok: false, error: SIGN_IN_ERROR };

      const account = await data.getAccount();
      // Always spend one scrypt verification, so timing does not tell whether the account exists.
      const passwordOk = await verifyPassword(password, account?.passwordHash ?? DUMMY_HASH);
      if (!account || !sameEmail(account.email, email) || !passwordOk) {
        return { ok: false, error: SIGN_IN_ERROR };
      }

      const token = newToken();
      await data.insertSession(hashToken(token), clock());
      cookies.set(SESSION_COOKIE, token, { ...COOKIE_OPTIONS });
      return { ok: true };
    },

    /** Returns the current session or null. Refreshes a valid one, deletes an expired one. */
    async currentSession(cookies) {
      const token = readToken(cookies);
      if (!token) return null;
      const tokenHash = hashToken(token);
      const session = await data.findSession(tokenHash);
      if (!session) return null;
      const now = clock();
      if (now.getTime() - session.lastSeenAt.getTime() > SESSION_IDLE_MS) {
        await data.deleteSession(tokenHash);
        return null;
      }
      await data.touchSession(tokenHash, now);
      return { tokenHash, lastSeenAt: now };
    },

    async signOut(cookies) {
      const token = readToken(cookies);
      if (token) await data.deleteSession(hashToken(token));
      clearCookie(cookies);
    },

    clearCookie,
  };
}
