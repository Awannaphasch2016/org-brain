// Retest of D-002 and D-003 at system level (FR-003, FR-008; AC-007, AC-014). The two refusal
// paths are driven through the decisions the product's route handlers use: the demo sign-in route
// (/api/auth/demo-signin) and the session-end handler (/api/session/end). The browser result of
// the same paths is shown by the project check (session.scenario.mjs, sc-002-*.scenario.mjs).
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  DENIED_PATH,
  endSessionRedirect,
  signInDestination,
  sameOriginPost,
  signInAllowed,
  isPublicPath,
} from '../../src/lib/domain/session.js';
import { demoSignInEnabled } from '../../src/lib/domain/environment.js';
import { seededProduct, signIn, request, accountByName, actorOf } from './support.mjs';

const src = (p) => readFileSync(fileURLToPath(new URL(`../../src/${p}`, import.meta.url)), 'utf8');
const headers = (h) => ({ get: (n) => h[n.toLowerCase()] ?? null });

// The demo sign-in route's order of decisions, as route.js takes them before Auth.js runs.
async function demoSignInRoute(p, env, hdrs, email) {
  if (!demoSignInEnabled(env)) return DENIED_PATH;
  if (!sameOriginPost(headers(hdrs))) return DENIED_PATH;
  const account = await p.repo.withTransaction((tx) => tx.findAccountByEmail(String(email ?? '').trim().toLowerCase()));
  if (!signInAllowed(account)) return DENIED_PATH;
  return signInDestination('/tasks');
}

describe('D-003 retest: a refused demo sign-in ends at sign-in with "You do not have access" (AC-007)', () => {
  const env = { DEMO_SIGN_IN: '1' };
  const same = { host: 'localhost:4000', origin: 'http://localhost:4000', 'sec-fetch-site': 'same-origin' };

  test('an email with no account, and a Disabled account, end at the relative /signin?error=denied', async () => {
    const p = await seededProduct();
    assert.equal(await demoSignInRoute(p, env, same, 'nobody@example.test'), '/signin?error=denied');
    const admin = await actorOf(p, await signIn(p, 'admin.one@demo.test'));
    const b = await accountByName(p, 'Member B');
    const r = await p.accounts.disableAccount(admin, b.id, b.version);
    assert.equal(r.ok, true);
    assert.equal(await demoSignInRoute(p, env, same, 'member.b@demo.test'), '/signin?error=denied');
    assert.equal(await demoSignInRoute(p, env, same, 'member.a@demo.test'), '/tasks');
  });

  test('every address Auth.js can return becomes a relative path, never an https address', () => {
    for (const a of ['https://localhost:4000/signin?error=CredentialsSignin', 'http://localhost:4000/api/auth/error?error=AccessDenied', '', null]) {
      assert.equal(signInDestination(a), DENIED_PATH, String(a));
    }
    assert.equal(signInDestination('https://localhost:4000/tasks'), '/tasks');
  });

  test('a POST from another site and a production deployment are refused before any account is read', async () => {
    const p = await seededProduct();
    assert.equal(await demoSignInRoute(p, env, { host: 'localhost:4000', origin: 'https://evil.example' }, 'member.a@demo.test'), DENIED_PATH);
    assert.equal(await demoSignInRoute(p, env, { host: 'localhost:4000', 'sec-fetch-site': 'cross-site' }, 'member.a@demo.test'), DENIED_PATH);
    assert.equal(await demoSignInRoute(p, { DEMO_SIGN_IN: '1', VERCEL_ENV: 'production' }, same, 'member.a@demo.test'), DENIED_PATH);
  });

  test('the sign-in page posts the demo forms to the public route as plain HTML forms', () => {
    const page = src('app/signin/page.js');
    assert.match(page, /method="post"/);
    assert.match(page, /\/api\/auth\/demo-signin/);
    assert.equal(isPublicPath('/api/auth/demo-signin'), true);
    const route = src('app/api/auth/demo-signin/route.js');
    assert.match(route, /status: 303/);
    assert.doesNotMatch(route, /new URL\(/);
  });
});

describe('D-002 retest: a disabled Member\'s next request ends at sign-in on the same address (AC-014)', () => {
  test('the gate denies the old session and the session end answers 303 to a relative path, clearing every session cookie', async () => {
    const p = await seededProduct();
    const sessionB = await signIn(p, 'member.b@demo.test');
    const admin = await actorOf(p, await signIn(p, 'admin.one@demo.test'));
    const b = await accountByName(p, 'Member B');
    assert.equal((await p.accounts.disableAccount(admin, b.id, b.version)).ok, true);
    assert.equal((await request(p, sessionB)).kind, 'denied');
    const end = endSessionRedirect('denied', ['authjs.session-token', '__Secure-authjs.session-token.0', 'other']);
    assert.equal(end.status, 303);
    assert.equal(end.location, '/signin?error=denied');
    assert.ok(end.location.startsWith('/') && !end.location.startsWith('//'), 'relative path');
    assert.ok(end.clear.includes('authjs.session-token'));
    assert.ok(end.clear.includes('__Secure-authjs.session-token.0'));
    assert.ok(!end.clear.includes('other'));
    assert.equal(endSessionRedirect('signin').location, '/signin');
  });

  test('the session-end handler does not build its address from the request', () => {
    const route = src('app/api/session/end/route.js');
    assert.doesNotMatch(route, /request\.url/);
    assert.doesNotMatch(route, /NextResponse\.redirect/);
  });
});
