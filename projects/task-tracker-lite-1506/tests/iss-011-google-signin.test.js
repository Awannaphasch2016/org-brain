// ISS-011: Google sign-in, OpenID Connect code flow with state and PKCE (FR-015, FR-016, NFR-008).
import { resetStubs } from './helpers/stubs.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const oidc = await import('../src/lib/oidc.mjs');
const { redirectUri, authorizationUrl, checkIdTokenClaims, handleGoogleStart, handleGoogleCallback, STATE_COOKIE, PKCE_COOKIE } = oidc;
const { createMemorySessionStore } = await import('../src/lib/memory-session-store.mjs');
const { hashToken } = await import('../src/lib/access.mjs');
const startRoute = await import('../src/app/auth/google/route.js');
const callbackRoute = await import('../src/app/auth/google/callback/route.js');

const BASE = 'https://ttl.example.com';
const ENV = { VERCEL_ENV: 'production', APP_BASE_URL: BASE, GOOGLE_CLIENT_ID: 'client-123', GOOGLE_CLIENT_SECRET: 'secret-xyz' };
const CONFIG = oidc.googleConfig(ENV);
const NOW = new Date('2026-12-10T00:00:00Z');
const OWNER = 'anak@example.com';

test('redirectUri is always APP_BASE_URL + /auth/google/callback', () => {
  assert.equal(redirectUri(BASE), `${BASE}/auth/google/callback`);
  assert.equal(redirectUri(`${BASE}/`), `${BASE}/auth/google/callback`);
  assert.equal(CONFIG.redirectUri, `${BASE}/auth/google/callback`);
});

test('authorizationUrl carries state and the S256 code challenge', () => {
  const { verifier, challenge } = oidc.newPkce();
  assert.equal(challenge, createHash('sha256').update(verifier).digest('base64url'));
  const u = new URL(authorizationUrl(CONFIG, 'state-abc', challenge));
  assert.equal(u.origin + u.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  assert.equal(u.searchParams.get('state'), 'state-abc');
  assert.equal(u.searchParams.get('code_challenge'), challenge);
  assert.equal(u.searchParams.get('code_challenge_method'), 'S256');
  assert.equal(u.searchParams.get('redirect_uri'), `${BASE}/auth/google/callback`);
  assert.equal(u.searchParams.get('client_id'), 'client-123');
  assert.equal(u.searchParams.get('response_type'), 'code');
  assert.match(u.searchParams.get('scope'), /openid/);
});

const goodClaims = (over = {}) => ({ iss: 'https://accounts.google.com', aud: 'client-123', exp: NOW.getTime() / 1000 + 300, email: OWNER, email_verified: true, ...over });

test('checkIdTokenClaims refuses a wrong iss, wrong aud, expired exp or email_verified false', () => {
  assert.equal(checkIdTokenClaims(goodClaims(), CONFIG, NOW).ok, true);
  assert.equal(checkIdTokenClaims(goodClaims({ iss: 'accounts.google.com' }), CONFIG, NOW).ok, true);
  assert.equal(checkIdTokenClaims(goodClaims({ iss: 'https://evil.example.com' }), CONFIG, NOW).reason, 'iss');
  assert.equal(checkIdTokenClaims(goodClaims({ aud: 'other-client' }), CONFIG, NOW).reason, 'aud');
  assert.equal(checkIdTokenClaims(goodClaims({ exp: NOW.getTime() / 1000 }), CONFIG, NOW).reason, 'exp');
  assert.equal(checkIdTokenClaims(goodClaims({ exp: NOW.getTime() / 1000 - 1 }), CONFIG, NOW).reason, 'exp');
  assert.equal(checkIdTokenClaims(goodClaims({ email_verified: false }), CONFIG, NOW).reason, 'email_verified');
  assert.equal(checkIdTokenClaims(goodClaims({ email_verified: undefined }), CONFIG, NOW).ok, false);
  assert.equal(checkIdTokenClaims(null, CONFIG, NOW).ok, false);
});

function cookieMap(res) {
  const out = {};
  for (const c of res.headers.getSetCookie()) {
    const [pair, ...attrs] = c.split('; ');
    const [name, value] = pair.split('=');
    out[name] = { value: decodeURIComponent(value), attrs };
  }
  return out;
}

test('/auth/google sets 10-minute state and PKCE cookies and redirects to Google', () => {
  const res = handleGoogleStart({ env: ENV, log: () => {} });
  assert.equal(res.status, 302);
  const loc = new URL(res.headers.get('location'));
  const c = cookieMap(res);
  assert.equal(loc.searchParams.get('state'), c[STATE_COOKIE].value);
  assert.equal(loc.searchParams.get('code_challenge'), oidc.codeChallenge(c[PKCE_COOKIE].value));
  for (const name of [STATE_COOKIE, PKCE_COOKIE]) {
    assert.ok(c[name].attrs.includes('Max-Age=600'));
    assert.ok(c[name].attrs.includes('HttpOnly'));
    assert.ok(c[name].attrs.includes('Secure'));
    assert.ok(c[name].attrs.includes('SameSite=Lax'));
  }
});

test('/auth/google with missing configuration logs signin_failed config', () => {
  const out = [];
  const res = handleGoogleStart({ env: { VERCEL_ENV: 'production' }, log: (f) => out.push(f) });
  assert.equal(res.headers.get('location'), '/signin');
  assert.deepEqual(out, [{ event: 'signin_failed', reason: 'config' }]);
});

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const idToken = (claims) => `${b64({ alg: 'RS256' })}.${b64(claims)}.sig`;

function callback({ claims = goodClaims(), state = 'S1', cookieState = 'S1', verifier = 'V1', allowed = OWNER, sessions = createMemorySessionStore(), tokenStatus = 200, fetchThrows = false, env = ENV, code = 'C1' } = {}) {
  const out = [];
  const fetched = [];
  const fetchFn = async (url, init) => {
    fetched.push({ url, init });
    if (fetchThrows) throw new TypeError('network');
    return new Response(JSON.stringify({ id_token: claims === 'garbage' ? 'not-a-jwt' : idToken(claims) }), { status: tokenStatus, headers: { 'content-type': 'application/json' } });
  };
  const q = new URLSearchParams();
  if (code) q.set('code', code);
  if (state) q.set('state', state);
  const cookieHeader = [cookieState ? `${STATE_COOKIE}=${cookieState}` : '', verifier ? `${PKCE_COOKIE}=${verifier}` : ''].filter(Boolean).join('; ');
  return handleGoogleCallback({
    env,
    url: `${BASE}/auth/google/callback?${q}`,
    cookieHeader,
    fetchFn,
    readAllowed: typeof allowed === 'function' ? allowed : async () => allowed,
    sessions,
    now: NOW,
    log: (f) => out.push(f),
  }).then((res) => ({ res, out, fetched, sessions }));
}

test('callback creates a session only for the allowed account, exchanging the code with the PKCE verifier', async () => {
  const { res, sessions, fetched, out } = await callback();
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/');
  const c = cookieMap(res);
  assert.equal(sessions.rows.size, 1);
  assert.ok(sessions.rows.has(hashToken(c.ttl_session.value)));
  assert.equal(c[STATE_COOKIE].attrs.includes('Max-Age=0'), true, 'flow cookies cleared');
  const body = new URLSearchParams(fetched[0].init.body);
  assert.equal(fetched[0].url, 'https://oauth2.googleapis.com/token');
  assert.equal(body.get('code_verifier'), 'V1');
  assert.equal(body.get('redirect_uri'), `${BASE}/auth/google/callback`);
  assert.equal(body.get('grant_type'), 'authorization_code');
  assert.deepEqual(out, []);
});

test('callback refuses another account: /signin?refused=1, no session, signin_refused (AC-018)', async () => {
  const { res, sessions, out } = await callback({ claims: goodClaims({ email: 'other@example.com' }) });
  assert.equal(res.headers.get('location'), '/signin?refused=1');
  assert.equal(sessions.rows.size, 0);
  assert.equal(cookieMap(res).ttl_session, undefined);
  assert.deepEqual(out, [{ event: 'signin_refused', reason: 'not_allowed' }]);
  const none = await callback({ allowed: null });
  assert.equal(none.res.headers.get('location'), '/signin?refused=1');
});

test('callback failures log signin_failed with the reason and create no session', async () => {
  const cases = [
    [{ state: 'S1', cookieState: 'S2' }, 'state_mismatch'],
    [{ cookieState: null }, 'state_mismatch'],
    [{ verifier: null }, 'state_mismatch'],
    [{ state: null }, 'state_mismatch'],
    [{ tokenStatus: 400 }, 'token_exchange'],
    [{ fetchThrows: true }, 'token_exchange'],
    [{ code: null }, 'token_exchange'],
    [{ claims: 'garbage' }, 'invalid_token'],
    [{ claims: goodClaims({ aud: 'x' }) }, 'invalid_token'],
    [{ claims: goodClaims({ email_verified: false }) }, 'invalid_token'],
    [{ env: { VERCEL_ENV: 'production', APP_BASE_URL: BASE } }, 'config'],
  ];
  for (const [opts, reason] of cases) {
    const { res, sessions, out, fetched } = await callback(opts);
    assert.equal(res.headers.get('location'), '/signin', reason);
    assert.equal(sessions.rows.size, 0);
    assert.deepEqual(out, [{ event: 'signin_failed', reason }]);
    if (reason === 'state_mismatch' || reason === 'config') assert.equal(fetched.length, 0);
  }
});

test('allowed-account read or session-insert failures go to /signin?error=1', async () => {
  const r1 = await callback({ allowed: async () => { throw Object.assign(new Error('edge'), { code: 'EDGE_CONFIG_READ' }); } });
  assert.equal(r1.res.headers.get('location'), '/signin?error=1');
  assert.equal(r1.out[0].event, 'server_error');
  const failing = createMemorySessionStore();
  failing.failWith('08006');
  const r2 = await callback({ sessions: failing });
  assert.equal(r2.res.headers.get('location'), '/signin?error=1');
  assert.equal(failing.rows.size, 0);
  assert.equal(cookieMap(r2.res).ttl_session, undefined);
});

test('the Google routes are inactive in demo mode', async () => {
  const demoEnv = { AUTH_MODE: 'demo' };
  assert.equal(handleGoogleStart({ env: demoEnv }).status, 404);
  assert.equal((await callback({ env: demoEnv })).res.status, 404);
  resetStubs();
  const saved = { ...process.env };
  try {
    delete process.env.VERCEL_ENV;
    process.env.AUTH_MODE = 'demo';
    assert.equal((await startRoute.GET()).status, 404);
    assert.equal((await callbackRoute.GET(new Request('http://localhost/auth/google/callback?code=x&state=y'))).status, 404);
  } finally {
    for (const k of ['VERCEL_ENV', 'AUTH_MODE']) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
});
