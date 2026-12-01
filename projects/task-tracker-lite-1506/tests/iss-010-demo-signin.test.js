// ISS-010: sign-in mode and UAT demo sign-in (FR-021, FR-015, FR-016, P-007 unit part).
import { resetStubs, captureLog } from './helpers/stubs.mjs';
import { installFakeDb } from './helpers/fake-db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { authMode } = await import('../src/lib/auth-mode.mjs');
const { completeSignIn } = await import('../src/lib/signin-flow.mjs');
const { createMemorySessionStore } = await import('../src/lib/memory-session-store.mjs');
const { hashToken } = await import('../src/lib/access.mjs');
const { POST, GET } = await import('../src/app/auth/demo/route.js');
const { MESSAGES } = await import('../src/lib/messages.mjs');

test('authMode rule 1: production is always google, whatever AUTH_MODE says', () => {
  assert.equal(authMode({ VERCEL_ENV: 'production' }), 'google');
  assert.equal(authMode({ VERCEL_ENV: 'production', AUTH_MODE: 'demo' }), 'google');
  assert.equal(authMode({ VERCEL_ENV: 'production', AUTH_MODE: 'google' }), 'google');
});

test('authMode rule 2: AUTH_MODE google or demo is used', () => {
  assert.equal(authMode({ VERCEL_ENV: 'preview', AUTH_MODE: 'demo' }), 'demo');
  assert.equal(authMode({ VERCEL_ENV: 'preview', AUTH_MODE: 'google' }), 'google');
  assert.equal(authMode({ AUTH_MODE: 'google' }), 'google');
  assert.equal(authMode({ AUTH_MODE: 'demo' }), 'demo');
});

test('authMode rule 3: preview with AUTH_MODE unset is google', () => {
  assert.equal(authMode({ VERCEL_ENV: 'preview' }), 'google');
  assert.equal(authMode({ VERCEL_ENV: 'preview', AUTH_MODE: 'something' }), 'google');
});

test('authMode rule 4: AUTH_MODE and VERCEL_ENV unset is demo', () => {
  assert.equal(authMode({}), 'demo');
});

function withEnv(vars, fn) {
  const saved = {};
  for (const k of Object.keys(vars)) {
    saved[k] = process.env[k];
    if (vars[k] === undefined) delete process.env[k];
    else process.env[k] = vars[k];
  }
  return Promise.resolve(fn()).finally(() => {
    for (const k of Object.keys(saved)) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  });
}

const post = (identity) =>
  POST(new Request('http://localhost/auth/demo', { method: 'POST', body: new URLSearchParams({ identity }), headers: { 'content-type': 'application/x-www-form-urlencoded' } }));

function fresh() {
  resetStubs();
  delete globalThis[Symbol.for('task-tracker-lite.pool')];
  return installFakeDb();
}

const LOCAL = { VERCEL_ENV: undefined, AUTH_MODE: undefined, ALLOWED_GOOGLE_EMAIL: undefined };

test('POST /auth/demo identity=owner starts a session (AC-023)', async () => {
  const db = fresh();
  await withEnv(LOCAL, async () => {
    const { result: res } = await captureLog(() => post('owner'));
    assert.equal(res.status, 303);
    assert.equal(res.headers.get('location'), '/');
    const cookie = res.headers.get('set-cookie');
    const m = cookie.match(/^ttl_session=([A-Za-z0-9_-]+); Path=\/; Max-Age=2592000; HttpOnly; SameSite=Lax$/);
    assert.ok(m, cookie);
    assert.equal(db.sessions.size, 1);
    const row = db.sessions.get(hashToken(m[1]));
    assert.equal(row.account_email, 'demo-owner@uat.invalid');
  });
});

test('POST /auth/demo identity=other is refused: no session, signin_refused logged (AC-024)', async () => {
  const db = fresh();
  await withEnv(LOCAL, async () => {
    const { result: res, lines } = await captureLog(() => post('other'));
    assert.equal(res.status, 303);
    assert.equal(res.headers.get('location'), '/signin?refused=1');
    assert.equal(res.headers.get('set-cookie'), null);
    assert.equal(db.sessions.size, 0);
    assert.equal(lines.length, 1);
    assert.deepEqual(Object.keys(JSON.parse(lines[0])).sort(), ['event', 'reason', 'time']);
    assert.equal(JSON.parse(lines[0]).event, 'signin_refused');
  });
  assert.equal(MESSAGES.accountRefused, 'This Google account is not allowed to use Task Tracker Lite');
});

test('the demo owner goes through the same allowed-account read: refused when the allowed account differs', async () => {
  const db = fresh();
  await withEnv({ ...LOCAL, ALLOWED_GOOGLE_EMAIL: 'anak@example.com' }, async () => {
    const { result: res } = await captureLog(() => post('owner'));
    assert.equal(res.headers.get('location'), '/signin?refused=1');
    assert.equal(db.sessions.size, 0);
  });
});

test('in google mode /auth/demo answers 404 (production and preview without AUTH_MODE)', async () => {
  const db = fresh();
  for (const env of [{ VERCEL_ENV: 'production', AUTH_MODE: 'demo' }, { VERCEL_ENV: 'preview', AUTH_MODE: undefined }, { VERCEL_ENV: undefined, AUTH_MODE: 'google' }]) {
    await withEnv(env, async () => {
      const res = await post('owner');
      assert.equal(res.status, 404);
    });
  }
  assert.equal(db.sessions.size, 0);
  assert.equal(db.statements.length, 0);
  assert.equal((await GET()).status, 404);
});

test('a failing allowed-account read or session insert sends to /signin?error=1 with no session', async () => {
  const sessions = createMemorySessionStore();
  const out = [];
  const log = (f) => out.push(f);
  assert.deepEqual(await completeSignIn({ email: 'demo-owner@uat.invalid', emailVerified: true }, { readAllowed: async () => { throw Object.assign(new Error('x'), { code: 'EDGE' }); }, sessions, log }), { kind: 'error' });
  sessions.failWith('08006');
  assert.deepEqual(await completeSignIn({ email: 'demo-owner@uat.invalid', emailVerified: true }, { readAllowed: async () => 'demo-owner@uat.invalid', sessions, log }), { kind: 'error' });
  assert.equal(sessions.rows.size, 0);
  assert.deepEqual(out.map((f) => [f.event, f.operation, f.errorCode]), [['server_error', 'signin', 'EDGE'], ['server_error', 'signin', '08006']]);

  const db = fresh();
  db.fail = '08006';
  await withEnv(LOCAL, async () => {
    const { result: res } = await captureLog(() => post('owner'));
    assert.equal(res.headers.get('location'), '/signin?error=1');
    assert.equal(res.headers.get('set-cookie'), null);
  });
});

test('a successful sign-in removes sessions older than 30 days', async () => {
  const sessions = createMemorySessionStore();
  const now = new Date('2026-12-10T00:00:00Z');
  await sessions.create({ tokenHash: 'old', accountEmail: 'x', createdAt: new Date('2026-11-01T00:00:00Z') });
  const r = await completeSignIn({ email: 'demo-owner@uat.invalid', emailVerified: true }, { readAllowed: async () => 'demo-owner@uat.invalid', sessions, now, log: () => {} });
  assert.equal(r.kind, 'ok');
  assert.equal(sessions.rows.has('old'), false);
  assert.equal(sessions.rows.size, 1);
});

test('the session cookie is Secure on Vercel deployments', async () => {
  fresh();
  await withEnv({ VERCEL_ENV: 'preview', AUTH_MODE: 'demo', EDGE_CONFIG: 'x' }, async () => {
    const stubs = globalThis.__stubs;
    stubs.edge.items.allowedGoogleEmail = 'demo-owner@uat.invalid';
    const { result: res } = await captureLog(() => post('owner'));
    assert.match(res.headers.get('set-cookie'), /; Secure$/);
  });
});
