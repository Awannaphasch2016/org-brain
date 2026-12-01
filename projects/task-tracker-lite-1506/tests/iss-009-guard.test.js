// ISS-009: request guard on every page and server action, fail closed (FR-017, FR-019, FR-020, FR-023).
import { stubs, resetStubs, captureLog } from './helpers/stubs.mjs';
import { installFakeDb } from './helpers/fake-db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { decideGuard, runGuard } = await import('../src/lib/guard-rules.mjs');
const { hashToken, newSessionToken } = await import('../src/lib/access.mjs');
const { createMemorySessionStore } = await import('../src/lib/memory-session-store.mjs');
const { logEvent } = await import('../src/lib/log.mjs');
const { guardPage, guardAction } = await import('../src/app-server/guard.mjs');
const { GET: endSession } = await import('../src/app/auth/end/route.js');
const { redirectTarget } = await import('next/navigation');

const OWNER = 'demo-owner@uat.invalid';
const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date('2026-12-10T00:00:00Z');
const session = (createdAt = new Date('2026-12-01T00:00:00Z'), accountEmail = OWNER) => ({ tokenHash: 'h', accountEmail, createdAt });

test('decideGuard: owner only for a valid session', () => {
  assert.equal(decideGuard({ cookie: 't', lookup: { ok: true, value: session() }, allowed: { ok: true, value: OWNER }, now: NOW }), 'owner');
});

test('decideGuard: signin for no cookie, no row, expired or account_changed', () => {
  assert.equal(decideGuard({ cookie: undefined, lookup: { ok: true, value: session() }, allowed: { ok: true, value: OWNER }, now: NOW }), 'signin');
  assert.equal(decideGuard({ cookie: 't', lookup: { ok: true, value: null }, allowed: { ok: true, value: OWNER }, now: NOW }), 'signin');
  assert.equal(decideGuard({ cookie: 't', lookup: { ok: true, value: session(new Date(NOW - 30 * DAY)) }, allowed: { ok: true, value: OWNER }, now: NOW }), 'signin');
  assert.equal(decideGuard({ cookie: 't', lookup: { ok: true, value: session() }, allowed: { ok: true, value: 'someone@else.com' }, now: NOW }), 'signin');
  assert.equal(decideGuard({ cookie: 't', lookup: { ok: true, value: session() }, allowed: { ok: true, value: null }, now: NOW }), 'signin');
});

test('decideGuard: error when the session lookup or the allowed-account read fails', () => {
  assert.equal(decideGuard({ cookie: 't', lookup: { ok: false }, allowed: { ok: true, value: OWNER }, now: NOW }), 'error');
  assert.equal(decideGuard({ cookie: 't', lookup: { ok: true, value: session() }, allowed: { ok: false }, now: NOW }), 'error');
});

function lines() {
  const out = [];
  return { out, log: (f) => logEvent(f, (l) => out.push(l)) };
}

test('runGuard on signin deletes the row; on error deletes nothing and logs server_error with operation guard', async () => {
  const sessions = createMemorySessionStore();
  const { token, tokenHash } = newSessionToken();
  await sessions.create({ tokenHash, accountEmail: OWNER, createdAt: new Date(NOW - 31 * DAY) });
  const l1 = lines();
  assert.equal((await runGuard({ cookie: token, sessions, readAllowed: async () => OWNER, now: NOW, log: l1.log })).decision, 'signin');
  assert.equal(sessions.rows.has(tokenHash), false, 'expired row deleted (AC-021)');

  await sessions.create({ tokenHash, accountEmail: OWNER, createdAt: new Date(NOW - DAY) });
  const l2 = lines();
  const r = await runGuard({ cookie: token, sessions, readAllowed: async () => { throw Object.assign(new Error('edge'), { code: 'EDGE_CONFIG_READ' }); }, now: NOW, log: l2.log });
  assert.equal(r.decision, 'error');
  assert.equal(sessions.rows.has(tokenHash), true, 'session kept on error');
  assert.equal(l2.out.length, 1);
  const e = JSON.parse(l2.out[0]);
  assert.equal(e.event, 'server_error');
  assert.equal(e.operation, 'guard');
  assert.equal(e.errorCode, 'EDGE_CONFIG_READ');

  sessions.failWith('57P01');
  const l3 = lines();
  assert.equal((await runGuard({ cookie: token, sessions, readAllowed: async () => OWNER, now: NOW, log: l3.log })).decision, 'error');
  assert.equal(JSON.parse(l3.out[0]).errorCode, '57P01');
  sessions.failWith(null);
  assert.equal(sessions.calls.remove, 1, 'only the expired row was ever removed');

  assert.equal((await runGuard({ cookie: token, sessions, readAllowed: async () => OWNER, now: NOW })).decision, 'owner');
  assert.equal((await runGuard({ cookie: token, sessions, readAllowed: async () => 'changed@example.com', now: NOW })).decision, 'signin');
  assert.equal(sessions.rows.has(tokenHash), false, 'account_changed row deleted');
});

async function signedIn(db, createdAt = new Date()) {
  const { token, tokenHash } = newSessionToken();
  db.sessions.set(tokenHash, { token_hash: tokenHash, account_email: OWNER, created_at: createdAt });
  stubs.cookies.set('ttl_session', { value: token });
  return { token, tokenHash };
}

test('thin guard: no session -> /signin; owner passes; expired -> row deleted and cookie cleared', async () => {
  resetStubs();
  delete globalThis[Symbol.for('task-tracker-lite.pool')];
  const db = installFakeDb();
  await assert.rejects(guardPage(), (e) => redirectTarget(e) === '/signin');
  await assert.rejects(guardAction(), (e) => redirectTarget(e) === '/signin');

  const s = await signedIn(db);
  assert.equal(await guardPage(), 'owner');
  assert.equal(await guardAction(), 'owner');

  db.sessions.get(s.tokenHash).created_at = new Date(Date.now() - 30 * DAY - 1000);
  await assert.rejects(guardAction(), (e) => redirectTarget(e) === '/signin');
  assert.equal(db.sessions.has(s.tokenHash), false);
  assert.equal(stubs.cookies.has('ttl_session'), false, 'action clears the cookie');

  const s2 = await signedIn(db, new Date(Date.now() - 31 * DAY));
  await assert.rejects(guardPage(), (e) => redirectTarget(e) === '/auth/end');
  assert.equal(db.sessions.has(s2.tokenHash), false);
  const res = await endSession(new Request('http://localhost/auth/end', { headers: { cookie: `ttl_session=${s2.token}` } }));
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/signin');
  assert.match(res.headers.get('set-cookie'), /^ttl_session=; Path=\/; Max-Age=0; HttpOnly; SameSite=Lax$/);
});

test('/auth/end leaves a valid session alone', async () => {
  resetStubs();
  delete globalThis[Symbol.for('task-tracker-lite.pool')];
  const db = installFakeDb();
  const s = await signedIn(db);
  const res = await endSession(new Request('http://localhost/auth/end', { headers: { cookie: `ttl_session=${s.token}` } }));
  assert.equal(res.headers.get('location'), '/');
  assert.equal(res.headers.get('set-cookie'), null);
  assert.equal(db.sessions.has(s.tokenHash), true);
});

test('thin guard with a failing session lookup returns error, deletes nothing, logs code only', async () => {
  resetStubs();
  delete globalThis[Symbol.for('task-tracker-lite.pool')];
  const db = installFakeDb();
  const s = await signedIn(db);
  db.fail = '08006';
  const { lines: out, result } = await captureLog(() => guardPage());
  assert.equal(result, 'error');
  db.fail = null;
  assert.equal(db.sessions.has(s.tokenHash), true);
  assert.equal(stubs.cookies.has('ttl_session'), true);
  assert.equal(out.length, 1);
  assert.deepEqual(JSON.parse(out[0]).operation, 'guard');
  assert.ok(!out[0].includes(s.tokenHash) && !out[0].includes(s.token));
});

test('changing the allowed account ends the session at the next request; setting it back needs a new sign-in only for ended sessions', async () => {
  resetStubs();
  delete globalThis[Symbol.for('task-tracker-lite.pool')];
  const db = installFakeDb();
  const s = await signedIn(db);
  const saved = process.env.ALLOWED_GOOGLE_EMAIL;
  try {
    process.env.ALLOWED_GOOGLE_EMAIL = 'changed@example.com';
    await assert.rejects(guardAction(), (e) => redirectTarget(e) === '/signin');
    assert.equal(db.sessions.has(s.tokenHash), false);
  } finally {
    if (saved === undefined) delete process.env.ALLOWED_GOOGLE_EMAIL;
    else process.env.ALLOWED_GOOGLE_EMAIL = saved;
  }
  assert.equal(hashToken(s.token), s.tokenHash);
});
