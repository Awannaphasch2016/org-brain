// C-007 Google OpenID Connect code flow with state and PKCE (FR-015, FR-016, NFR-008).
// Plain module: URL building, PKCE, claim checks and the route logic with injected fetch.
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { authMode } from './auth-mode.mjs';
import { logEvent } from './log.mjs';
import { parseCookies, redirectResponse, notFoundResponse, serializeCookie, clearedCookie, isDeployment } from './cookies.mjs';
import { completeSignIn, signInResponse } from './signin-flow.mjs';

export const GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
export const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
export const GOOGLE_ISSUERS = Object.freeze(['https://accounts.google.com', 'accounts.google.com']);
export const STATE_COOKIE = 'ttl_oauth_state';
export const PKCE_COOKIE = 'ttl_oauth_pkce';
export const FLOW_COOKIE_SECONDS = 600;
const FLOW_COOKIE_PATH = '/auth/google';

// Always APP_BASE_URL + "/auth/google/callback", never the request host.
export function redirectUri(appBaseUrl) {
  return `${String(appBaseUrl).replace(/\/+$/, '')}/auth/google/callback`;
}

export function googleConfig(env) {
  const appBaseUrl = (env.APP_BASE_URL ?? '').trim();
  const clientId = (env.GOOGLE_CLIENT_ID ?? '').trim();
  const clientSecret = (env.GOOGLE_CLIENT_SECRET ?? '').trim();
  if (!appBaseUrl || !clientId || !clientSecret) return null;
  return { appBaseUrl, clientId, clientSecret, redirectUri: redirectUri(appBaseUrl) };
}

export function newState() {
  return randomBytes(32).toString('base64url');
}

export function newPkce() {
  const verifier = randomBytes(32).toString('base64url');
  return { verifier, challenge: codeChallenge(verifier) };
}

export function codeChallenge(verifier) {
  return createHash('sha256').update(verifier, 'ascii').digest('base64url');
}

export function authorizationUrl(config, state, challenge) {
  const u = new URL(GOOGLE_AUTH_ENDPOINT);
  u.searchParams.set('client_id', config.clientId);
  u.searchParams.set('redirect_uri', redirectUri(config.appBaseUrl));
  u.searchParams.set('response_type', 'code');
  u.searchParams.set('scope', 'openid email');
  u.searchParams.set('state', state);
  u.searchParams.set('code_challenge', challenge);
  u.searchParams.set('code_challenge_method', 'S256');
  u.searchParams.set('prompt', 'select_account');
  return u.toString();
}

// Checks iss, aud, exp and email_verified. now is a Date.
export function checkIdTokenClaims(claims, config, now) {
  if (!claims || typeof claims !== 'object') return { ok: false, reason: 'claims' };
  if (!GOOGLE_ISSUERS.includes(claims.iss)) return { ok: false, reason: 'iss' };
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!aud.includes(config.clientId)) return { ok: false, reason: 'aud' };
  if (typeof claims.exp !== 'number' || claims.exp * 1000 <= now.getTime()) return { ok: false, reason: 'exp' };
  if (claims.email_verified !== true && claims.email_verified !== 'true') return { ok: false, reason: 'email_verified' };
  if (typeof claims.email !== 'string' || claims.email === '') return { ok: false, reason: 'email' };
  return { ok: true, identity: { email: claims.email, emailVerified: true } };
}

// The ID token comes straight from Google's token endpoint over TLS, so its payload is read
// directly (OpenID Connect Core 3.1.3.7); the claims are then checked.
export function decodeIdToken(idToken) {
  const parts = typeof idToken === 'string' ? idToken.split('.') : [];
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function sameText(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

function flowCookie(name, value, env) {
  return serializeCookie(name, value, { httpOnly: true, sameSite: 'lax', path: FLOW_COOKIE_PATH, maxAge: FLOW_COOKIE_SECONDS, secure: isDeployment(env) });
}

function clearFlowCookies(env) {
  return [clearedCookie(STATE_COOKIE, env, FLOW_COOKIE_PATH), clearedCookie(PKCE_COOKIE, env, FLOW_COOKIE_PATH)];
}

// GET /auth/google
export function handleGoogleStart({ env, log = logEvent }) {
  if (authMode(env) !== 'google') return notFoundResponse();
  const config = googleConfig(env);
  if (!config) {
    log({ event: 'signin_failed', reason: 'config' });
    return redirectResponse('/signin');
  }
  const state = newState();
  const { verifier, challenge } = newPkce();
  return redirectResponse(authorizationUrl(config, state, challenge), [flowCookie(STATE_COOKIE, state, env), flowCookie(PKCE_COOKIE, verifier, env)], 302);
}

// GET /auth/google/callback
export async function handleGoogleCallback({ env, url, cookieHeader, fetchFn = fetch, readAllowed, sessions, now = new Date(), log = logEvent }) {
  if (authMode(env) !== 'google') return notFoundResponse();
  const clear = clearFlowCookies(env);
  const failed = (reason) => {
    log({ event: 'signin_failed', reason });
    return redirectResponse('/signin', clear);
  };
  const config = googleConfig(env);
  if (!config) return failed('config');

  const params = new URL(url).searchParams;
  const cookies = parseCookies(cookieHeader);
  const state = params.get('state');
  if (!state || !cookies[STATE_COOKIE] || !sameText(state, cookies[STATE_COOKIE]) || !cookies[PKCE_COOKIE]) return failed('state_mismatch');
  const code = params.get('code');
  if (!code) return failed('token_exchange');

  let tokens;
  try {
    const res = await fetchFn(GOOGLE_TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams({
        code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: config.redirectUri,
        grant_type: 'authorization_code',
        code_verifier: cookies[PKCE_COOKIE],
      }).toString(),
    });
    if (!res.ok) return failed('token_exchange');
    tokens = await res.json();
  } catch {
    return failed('token_exchange');
  }

  const claims = decodeIdToken(tokens?.id_token);
  const checked = checkIdTokenClaims(claims, config, now);
  if (!checked.ok) return failed('invalid_token');

  const result = await completeSignIn(checked.identity, { readAllowed, sessions, now, log });
  return signInResponse(result, env, clear);
}
