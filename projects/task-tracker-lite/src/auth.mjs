// C-002 Authentication and session gateway (ISS-002). FR-001, NFR-002, AD-001.
//
// Sign-in is delegated to the organisation identity provider (I-002). The
// provider product and protocol are deferred (DF-003), so the gateway talks
// to a provider adapter with this interface:
//
//   identityProvider.authorizationUrl({ state, redirectUri }) -> string
//     URL of the provider's sign-in page for this request.
//   identityProvider.authenticate({ query, state, redirectUri }) -> Promise<identity|null>
//     Validates the provider's callback and returns
//     { id: <stable identifier>, displayName, ...claims } or null.
//
// isTeamIdentity(identity) decides whether an authenticated identity belongs
// to the internal team. Non-team identities are refused. No passwords are
// handled or stored by the application.

import crypto from 'node:crypto';
import { parseCookies, redirect, sendJson, sendError } from './http.mjs';

export const SESSION_COOKIE = 'ttl_session';
const STATE_TTL_MS = 10 * 60 * 1000;

function token() {
  return crypto.randomBytes(32).toString('base64url');
}

export function createAuthGateway({
  identityProvider,
  isTeamIdentity,
  onSignIn = () => {},
  callbackPath = '/auth/callback',
  signedOutPath = '/signed-out',
  baseUrl = '',
  secureCookie = true,
  sessionTtlMs = 8 * 60 * 60 * 1000,
  now = () => Date.now(),
} = {}) {
  if (!identityProvider) throw new Error('identityProvider adapter is required (DF-003)');
  if (typeof isTeamIdentity !== 'function') throw new Error('isTeamIdentity is required');

  const sessions = new Map(); // token -> { member: { id, displayName }, expiresAt }
  const pendingStates = new Map(); // state -> expiresAt

  function cookie(value, maxAgeSeconds) {
    const parts = [`${SESSION_COOKIE}=${value}`, 'Path=/', 'HttpOnly', 'SameSite=Lax'];
    if (secureCookie) parts.push('Secure');
    if (maxAgeSeconds !== undefined) parts.push(`Max-Age=${maxAgeSeconds}`);
    return parts.join('; ');
  }

  function getSession(req) {
    const t = parseCookies(req)[SESSION_COOKIE];
    if (!t) return null;
    const s = sessions.get(t);
    if (!s) return null;
    if (s.expiresAt <= now()) {
      sessions.delete(t);
      return null;
    }
    return { ...s.member };
  }

  function startSignIn(res) {
    const state = token();
    pendingStates.set(state, now() + STATE_TTL_MS);
    const url = identityProvider.authorizationUrl({ state, redirectUri: baseUrl + callbackPath });
    redirect(res, url);
  }

  async function finishSignIn(req, res, url) {
    const query = Object.fromEntries(url.searchParams);
    const state = query.state;
    const expires = state ? pendingStates.get(state) : undefined;
    pendingStates.delete(state);
    if (!expires || expires <= now()) {
      sendError(res, 400, 'invalid_state', 'sign-in request is not recognised; start again');
      return;
    }
    let identity = null;
    try {
      identity = await identityProvider.authenticate({ query, state, redirectUri: baseUrl + callbackPath });
    } catch {
      identity = null;
    }
    if (!identity || typeof identity.id !== 'string' || identity.id.length === 0) {
      sendError(res, 401, 'not_authenticated', 'identity provider did not authenticate the user');
      return;
    }
    if (!isTeamIdentity(identity)) {
      sendError(res, 403, 'not_team_member', 'only internal team members can use this application');
      return;
    }
    const member = { id: identity.id, displayName: identity.displayName || identity.id };
    await onSignIn(member);
    const t = token();
    sessions.set(t, { member, expiresAt: now() + sessionTtlMs });
    redirect(res, '/', { 'Set-Cookie': cookie(t, Math.floor(sessionTtlMs / 1000)) });
  }

  function signOut(req, res) {
    const t = parseCookies(req)[SESSION_COOKIE];
    if (t) sessions.delete(t);
    const clear = { 'Set-Cookie': cookie('', 0) };
    if (req.method === 'POST' && (req.headers.accept || '').includes('application/json')) {
      sendJson(res, 200, { signedIn: false }, clear);
    } else {
      redirect(res, signedOutPath, clear);
    }
  }

  // I-001: sign in, sign out, session check. Returns true when handled.
  async function handle(req, res, url) {
    if (url.pathname === '/auth/login' && req.method === 'GET') {
      startSignIn(res);
      return true;
    }
    if (url.pathname === callbackPath && req.method === 'GET') {
      await finishSignIn(req, res, url);
      return true;
    }
    if (url.pathname === '/auth/logout' && req.method === 'POST') {
      signOut(req, res);
      return true;
    }
    if (url.pathname === '/auth/session' && req.method === 'GET') {
      const member = getSession(req);
      sendJson(res, 200, member ? { signedIn: true, member } : { signedIn: false });
      return true;
    }
    return false;
  }

  return { handle, getSession, startSignIn };
}
