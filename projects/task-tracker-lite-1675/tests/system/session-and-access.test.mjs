// TC-006 sign-in, session gate and sign-out (SRS 6, 9.3): FR-003, FR-004, FR-005, FR-007,
// FR-008, FR-009, NFR-001. Drives the product's gate decisions: the middleware rule for every
// route and method, the sign-in check, getActor's per-request decision and the session end.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { seededProduct, signIn, actorOf, request, accountByName, ok } from './support.mjs';
import {
  gateDecision, isPublicPath, endSessionTarget, isAccessDeniedError, cookiesToClear, SESSION_COOKIE_NAMES,
  googleProfileAllowed,
} from '../../src/lib/domain/session.js';

const src = (p) => readFileSync(new URL(`../../src/${p}`, import.meta.url), 'utf8');

describe('NFR-001 and AC-045: nothing without a session', () => {
  const protectedPaths = ['/', '/tasks', '/tasks?mine=1&status=done', '/tasks/1', '/tasks/new', '/tasks/1/edit', '/tasks/1/delete',
    '/accounts', '/accounts/new', '/accounts/1'];

  test('every page and every save (a server action posts to its page path) is redirected to sign-in without a cookie', () => {
    for (const path of protectedPaths) {
      const pathname = path.split('?')[0];
      assert.equal(gateDecision(pathname, []), 'redirect', path);
      assert.equal(gateDecision(pathname, ['some-other-cookie']), 'redirect', path);
    }
  });

  test('the redirect is 303 for every method, so a posted form is never re-posted', () => {
    const mw = src('middleware.js');
    assert.match(mw, /NextResponse\.redirect\(new URL\('\/signin', request\.url\), 303\)/);
    assert.doesNotMatch(mw, /request\.method/);
  });

  test('only sign-in, Auth.js, session end and static assets are public', () => {
    for (const p of ['/signin', '/api/auth/callback/google', '/api/auth/session', '/api/session/end', '/_next/static/x.js', '/favicon.ico']) {
      assert.equal(isPublicPath(p), true, p);
    }
    for (const p of ['/api/other', '/signin-x', '/tasksx', '/accounts']) assert.equal(isPublicPath(p), false, p);
  });

  test('both session cookie names and their chunks let the request reach getActor(), which verifies it', () => {
    for (const names of [['authjs.session-token'], ['__Secure-authjs.session-token'], ['authjs.session-token.0', 'authjs.session-token.1']]) {
      assert.equal(gateDecision('/tasks', names), 'pass');
    }
    assert.equal(gateDecision('/tasks', ['authjs.session-token-fake']), 'redirect');
  });

  test('every page and server action asks getActor() before doing anything', () => {
    const files = ['app/page.js', 'app/tasks/page.js', 'app/tasks/new/page.js', 'app/tasks/[id]/page.js', 'app/tasks/[id]/edit/page.js',
      'app/tasks/[id]/delete/page.js', 'app/accounts/page.js', 'app/accounts/new/page.js', 'app/accounts/[id]/page.js'];
    for (const f of files) assert.match(src(f), /await getActor\(\)/, f);
    for (const f of ['app/actions/tasks.js', 'app/actions/accounts.js']) {
      const body = src(f);
      const actions = body.match(/export async function \w+/g);
      const guarded = body.match(/export async function \w+\([^)]*\) \{\n\s+const actor = await getActor\(\);/g);
      assert.equal(guarded?.length, actions.length, `${f}: every action starts with getActor()`);
    }
  });
});

describe('FR-003 and AC-006, AC-007: who may sign in', () => {
  test('an Active account gets a session at its first sign-in; no account and a Disabled account get none', async () => {
    const p = await seededProduct();
    const admin = await actorOf(p, await signIn(p, 'admin.one@demo.test'));
    const created = ok(await p.accounts.createAccount(admin, { email: 'new@demo.test', displayName: 'New', role: 'member' }));
    assert.ok(await signIn(p, 'new@demo.test'), 'first sign-in works');
    assert.equal(await signIn(p, 'unknown@demo.test'), null);
    ok(await p.accounts.disableAccount(admin, created.id, created.version));
    assert.equal(await signIn(p, 'new@demo.test'), null);
    for (const e of ['denied', 'CredentialsSignin', 'AccessDenied']) assert.equal(isAccessDeniedError(e), true, e);
    assert.equal(isAccessDeniedError(undefined), false, 'a plain sign-in page shows no refusal');
  });

  test('Google sign-in accepts only a verified email', () => {
    assert.equal(googleProfileAllowed({ email: 'a@b.test', email_verified: true }), true);
    assert.equal(googleProfileAllowed({ email: 'a@b.test', email_verified: false }), false);
    assert.equal(googleProfileAllowed({ email: 'a@b.test' }), false);
    assert.equal(googleProfileAllowed(null), false);
  });

  test('the sign-in page offers only the three demo identities and never lists other accounts', () => {
    const page = src('app/signin/page.js');
    assert.match(page, /DEMO_ACCOUNTS\.map/);
    assert.doesNotMatch(page, /listAccounts|services\(/);
  });
});

describe('session end (FR-004, FR-005, FR-008, FR-009)', () => {
  test('AC-008 and AC-009: after sign-out or expiry there is no valid session; the next request goes to sign-in, nothing is carried out', async () => {
    const p = await seededProduct();
    assert.equal((await request(p, null)).kind, 'signin');
    assert.match(src('app/actions/session.js'), /signOut\(\{ redirectTo: '\/signin' \}\)/);
    assert.match(src('lib/server/actor.js'), /if \(!session\?\.user\?\.email \|\| !session\.signedInAt\) redirect\('\/signin'\)/);
    assert.match(src('auth.js'), /strategy: 'jwt'/);
  });

  test('AC-014: a disabled Member\'s next request is denied, the cookie is cleared, sign-in is refused, the task stays assigned', async () => {
    const p = await seededProduct();
    const admin = await actorOf(p, await signIn(p, 'admin.one@demo.test'));
    const sessionB = await signIn(p, 'member.b@demo.test');
    const b = await actorOf(p, sessionB);
    const t = ok(await p.tasks.createTask(admin, { title: 'Write notes', assigneeId: b.id }));
    const acc = await accountByName(p, 'Member B');
    ok(await p.accounts.disableAccount(admin, acc.id, acc.version));
    assert.equal((await request(p, sessionB)).kind, 'denied');
    assert.equal(endSessionTarget('denied'), '/signin?error=denied');
    assert.deepEqual(cookiesToClear(['authjs.session-token', 'authjs.session-token.0', 'other']).sort(),
      [...SESSION_COOKIE_NAMES, 'authjs.session-token.0'].sort());
    assert.equal(await signIn(p, 'member.b@demo.test'), null);
    assert.equal(ok(await p.tasks.getTask(admin, t.id)).assignee.id, b.id);
  });

  test('FR-009: after re-enabling, an old session must sign in again (no refusal shown); a new sign-in works', async () => {
    const p = await seededProduct();
    const admin = await actorOf(p, await signIn(p, 'admin.one@demo.test'));
    const old = await signIn(p, 'member.a@demo.test');
    const a = await accountByName(p, 'Member A');
    const d = ok(await p.accounts.disableAccount(admin, a.id, a.version));
    ok(await p.accounts.enableAccount(admin, d.id, d.version));
    assert.equal((await request(p, old)).kind, 'signin');
    assert.equal(endSessionTarget('signin'), '/signin');
    assert.equal(endSessionTarget(undefined), '/signin');
    await actorOf(p, await signIn(p, 'member.a@demo.test'));
  });

  test('FR-007: a role change on an Active account applies at the next request of an open session', async () => {
    const p = await seededProduct();
    const admin = await actorOf(p, await signIn(p, 'admin.one@demo.test'));
    const s = await signIn(p, 'member.b@demo.test');
    const b = await accountByName(p, 'Member B');
    ok(await p.accounts.changeRole(admin, b.id, b.version, 'administrator'));
    assert.equal((await actorOf(p, s)).role, 'administrator');
  });
});
