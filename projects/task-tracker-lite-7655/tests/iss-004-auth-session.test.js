// ISS-004: sign-in, sliding 8-hour session, sign-out (FR-003 to FR-006, FR-024, FR-025, NFR-004).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDataAccess } from '../src/lib/db/data.js';
import { runProvisioning } from '../src/lib/provision.js';
import {
  createAuthService, hashToken, SESSION_COOKIE, SIGN_IN_ERROR,
} from '../src/lib/auth/auth-service.js';
import { FakeDb } from './helpers/fake-db.js';
import { CookieJar } from './helpers/cookie-jar.js';

const EMAIL = 'anak@example.com';
const PASSWORD = 'real-secret-1';
const T0 = new Date('2026-11-30T09:00:00Z');
const minutes = (m) => new Date(T0.getTime() + m * 60_000);

async function setup() {
  const db = new FakeDb();
  await runProvisioning(db, { ACCOUNT_EMAIL: EMAIL, ACCOUNT_PASSWORD: PASSWORD });
  let now = T0;
  const clock = { set: (d) => { now = d; } };
  const auth = createAuthService({ data: createDataAccess(db), clock: () => now });
  return { db, auth, clock };
}

test('correct credentials start a session with a secure cookie; only the token hash is stored (AC-003)', async () => {
  const { db, auth } = await setup();
  const jar = new CookieJar();
  const r = await auth.signIn(jar, { email: `  ${EMAIL} `, password: ` ${PASSWORD}  ` });
  assert.deepEqual(r, { ok: true });
  const token = jar.get(SESSION_COOKIE).value;
  assert.equal(Buffer.from(token, 'base64url').length, 32, '256-bit token');
  assert.match(jar.headers[0], /^ttl_session=[^;]+; Path=\/; HttpOnly; Secure; SameSite=Lax$/);
  assert.deepEqual([...db.sessions.keys()], [hashToken(token)]);
  assert.match([...db.sessions.keys()][0], /^[0-9a-f]{64}$/);
  assert.ok(!JSON.stringify([...db.sessions.values()]).includes(token), 'raw token never stored');
});

test('email letter case does not matter', async () => {
  const { auth } = await setup();
  assert.equal((await auth.signIn(new CookieJar(), { email: 'ANAK@Example.com', password: PASSWORD })).ok, true);
});

test('blank email or password fails without a database lookup (AC-034)', async () => {
  const { db, auth } = await setup();
  const before = db.log.length;
  for (const input of [
    { email: '', password: PASSWORD }, { email: EMAIL, password: '' },
    { email: '   ', password: PASSWORD }, { email: EMAIL, password: '   ' }, {},
  ]) {
    const jar = new CookieJar();
    assert.deepEqual(await auth.signIn(jar, input), { ok: false, error: SIGN_IN_ERROR });
    assert.equal(jar.get(SESSION_COOKIE), undefined);
  }
  assert.equal(db.log.length, before, 'no query sent');
});

test('wrong email or password: same message, no session, no change, no lockout (AC-004)', async () => {
  const { db, auth } = await setup();
  const account = { ...db.account };
  const writes = db.writes;
  for (let i = 0; i < 10; i += 1) {
    for (const input of [{ email: EMAIL, password: 'wrong' }, { email: 'other@example.com', password: PASSWORD }]) {
      const jar = new CookieJar();
      assert.deepEqual(await auth.signIn(jar, input), { ok: false, error: SIGN_IN_ERROR });
      assert.equal(jar.headers.length, 0);
    }
  }
  assert.equal(db.sessions.size, 0);
  assert.equal(db.writes, writes, 'no data changed, no attempt counter');
  assert.deepEqual(db.account, account);
  assert.equal((await auth.signIn(new CookieJar(), { email: EMAIL, password: PASSWORD })).ok, true, 'no lockout');
});

test('a removed account cannot sign in and its sessions end (AC-032)', async () => {
  const { db, auth } = await setup();
  const jar = new CookieJar();
  await auth.signIn(jar, { email: EMAIL, password: PASSWORD });
  await runProvisioning(db, { ACCOUNT_REMOVE: 'true' });
  assert.equal(await auth.currentSession(jar), null);
  assert.deepEqual(await auth.signIn(new CookieJar(), { email: EMAIL, password: PASSWORD }), { ok: false, error: SIGN_IN_ERROR });
  assert.equal(db.sessions.size, 0);
});

test('after a password change the old password fails and old sessions end (AC-031)', async () => {
  const { db, auth } = await setup();
  const jar = new CookieJar();
  await auth.signIn(jar, { email: EMAIL, password: PASSWORD });
  await runProvisioning(db, { ACCOUNT_EMAIL: EMAIL, ACCOUNT_PASSWORD: 'new-secret-2' });
  assert.equal(await auth.currentSession(jar), null);
  assert.equal((await auth.signIn(new CookieJar(), { email: EMAIL, password: PASSWORD })).ok, false);
  assert.equal((await auth.signIn(new CookieJar(), { email: EMAIL, password: 'new-secret-2' })).ok, true);
});

test('session at 7h59m of inactivity is valid and refreshed (AC-006, P-004)', async () => {
  const { db, auth, clock } = await setup();
  const jar = new CookieJar();
  await auth.signIn(jar, { email: EMAIL, password: PASSWORD });
  clock.set(minutes(7 * 60 + 59));
  const s = await auth.currentSession(jar);
  assert.ok(s);
  assert.deepEqual(db.sessions.get(s.tokenHash).last_seen_at, minutes(7 * 60 + 59), 'last_seen_at refreshed');
  // Sliding: another 7h59m after the refresh is still valid.
  clock.set(minutes(2 * (7 * 60 + 59)));
  assert.ok(await auth.currentSession(jar));
});

test('exactly 8 hours is still valid', async () => {
  const { auth, clock } = await setup();
  const jar = new CookieJar();
  await auth.signIn(jar, { email: EMAIL, password: PASSWORD });
  clock.set(minutes(8 * 60));
  assert.ok(await auth.currentSession(jar));
});

test('session at 8h01m of inactivity is expired and its row deleted (AC-006, P-004)', async () => {
  const { db, auth, clock } = await setup();
  const jar = new CookieJar();
  await auth.signIn(jar, { email: EMAIL, password: PASSWORD });
  clock.set(minutes(8 * 60 + 1));
  assert.equal(await auth.currentSession(jar), null);
  assert.equal(db.sessions.size, 0);
});

test('no cookie or an unknown token is not a session', async () => {
  const { auth } = await setup();
  assert.equal(await auth.currentSession(new CookieJar()), null);
  assert.equal(await auth.currentSession(new CookieJar({ [SESSION_COOKIE]: 'forged' })), null);
});

test('sign-out deletes the session row and clears the cookie (AC-005)', async () => {
  const { db, auth } = await setup();
  const jar = new CookieJar();
  await auth.signIn(jar, { email: EMAIL, password: PASSWORD });
  const token = jar.get(SESSION_COOKIE).value;
  await auth.signOut(jar);
  assert.equal(db.sessions.size, 0);
  assert.equal(jar.get(SESSION_COOKIE), undefined);
  assert.match(jar.headers.at(-1), /^ttl_session=; Path=\/; Max-Age=0; HttpOnly; Secure; SameSite=Lax$/);
  assert.equal(await auth.currentSession(new CookieJar({ [SESSION_COOKIE]: token })), null, 'old token is dead');
});
