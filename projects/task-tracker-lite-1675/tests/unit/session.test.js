// ISS-009: sign-in and session gate decisions (FR-003, FR-004, FR-005, FR-007, FR-008, FR-009, FR-028, NFR-001).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  gateDecision, isPublicPath, hasSessionCookie, signInAllowed, googleProfileAllowed,
  decideActor, endSessionTarget, cookiesToClear, isAccessDeniedError,
} from '../../src/lib/domain/session.js';
import { demoSignInEnabled, googleSignInEnabled } from '../../src/lib/domain/environment.js';

const src = (p) => readFileSync(fileURLToPath(new URL(`../../src/${p}`, import.meta.url)), 'utf8');

describe('middleware gate (NFR-001, AC-045)', () => {
  test('every path except sign-in, Auth.js, session end and static assets needs a session cookie', () => {
    for (const p of ['/', '/tasks', '/tasks/new', '/tasks/5', '/tasks/5/edit', '/accounts', '/accounts/3', '/anything']) {
      assert.equal(gateDecision(p, []), 'redirect', p);
      assert.equal(gateDecision(p, ['other-cookie']), 'redirect', p);
    }
    for (const p of ['/signin', '/api/auth/callback/google', '/api/auth/session', '/api/session/end', '/_next/static/x.js', '/favicon.ico']) {
      assert.equal(isPublicPath(p), true, p);
      assert.equal(gateDecision(p, []), 'pass', p);
    }
    assert.equal(isPublicPath('/signin/other'), false);
    assert.equal(isPublicPath('/api/authx'), false);
  });

  test('recognises both cookie names and their chunks', () => {
    for (const names of [['authjs.session-token'], ['__Secure-authjs.session-token'], ['authjs.session-token.0', 'authjs.session-token.1'], ['__Secure-authjs.session-token.0']]) {
      assert.equal(hasSessionCookie(names), true, names.join());
      assert.equal(gateDecision('/tasks', names), 'pass');
    }
    for (const names of [['authjs.csrf-token'], ['authjs.session-tokenx'], ['next-auth.session-token'], ['authjs.session-token.x']]) {
      assert.equal(hasSessionCookie(names), false, names.join());
    }
  });

  test('middleware answers 303 for every method and imports nothing but next/server and the gate rules', () => {
    const m = src('middleware.js');
    assert.match(m, /NextResponse\.redirect\(new URL\('\/signin', request\.url\), 303\)/);
    const imports = [...m.matchAll(/from\s+'([^']+)'/g)].map((x) => x[1]);
    assert.deepEqual(imports, ['next/server', './lib/domain/session.js']);
    assert.doesNotMatch(m, /request\.method/);
  });
});

describe('sign-in decisions (FR-003)', () => {
  test('only an existing Active account may sign in', () => {
    assert.equal(signInAllowed({ id: 1, status: 'active' }), true);
    assert.equal(signInAllowed({ id: 1, status: 'disabled' }), false);
    assert.equal(signInAllowed(null), false);
  });
  test('Google profiles need a verified email', () => {
    assert.equal(googleProfileAllowed({ email: 'a@b.co', email_verified: true }), true);
    assert.equal(googleProfileAllowed({ email: 'a@b.co', email_verified: false }), false);
    assert.equal(googleProfileAllowed({ email: 'a@b.co' }), false);
    assert.equal(googleProfileAllowed({ email_verified: true }), false);
  });
  test('the sign-in page shows "You do not have access" for refusals', () => {
    for (const e of ['denied', 'AccessDenied', 'CredentialsSignin']) assert.equal(isAccessDeniedError(e), true);
    for (const e of [undefined, '', 'Configuration']) assert.equal(isAccessDeniedError(e), false);
  });
});

describe('getActor decisions (FR-007, FR-008, FR-009)', () => {
  const row = { id: 3, email: 'a@x.test', displayName: 'A', role: 'member', status: 'active', sessionRevoked: false };
  test('an Active account with a valid session is the actor, with its role read fresh', () => {
    assert.deepEqual(decideActor(row), { kind: 'actor', actor: { id: 3, email: 'a@x.test', displayName: 'A', role: 'member', status: 'active' } });
    assert.equal(decideActor({ ...row, role: 'administrator' }).actor.role, 'administrator');
  });
  test('a missing or Disabled account is denied (AC-014)', () => {
    assert.deepEqual(decideActor(null), { kind: 'denied' });
    assert.deepEqual(decideActor({ ...row, status: 'disabled' }), { kind: 'denied' });
    assert.deepEqual(decideActor({ ...row, status: 'disabled', sessionRevoked: true }), { kind: 'denied' });
  });
  test('a session from before a disable, after re-enabling, must sign in again without a refusal', () => {
    assert.deepEqual(decideActor({ ...row, sessionRevoked: true }), { kind: 'signin' });
    assert.equal(endSessionTarget('signin'), '/signin');
    assert.equal(endSessionTarget(null), '/signin');
    assert.equal(endSessionTarget('denied'), '/signin?error=denied');
  });
  test('session end clears both cookie names and any chunks', () => {
    assert.deepEqual(cookiesToClear(['authjs.session-token.0', 'authjs.session-token.1', 'authjs.csrf-token']),
      ['__Secure-authjs.session-token', 'authjs.session-token', 'authjs.session-token.0', 'authjs.session-token.1']);
  });
});

describe('provider registration (FR-028, OI-007)', () => {
  test('demo sign-in only on preview or DEMO_SIGN_IN=1, never in production', () => {
    assert.equal(demoSignInEnabled({ VERCEL_ENV: 'preview' }), true);
    assert.equal(demoSignInEnabled({ DEMO_SIGN_IN: '1' }), true);
    assert.equal(demoSignInEnabled({ VERCEL_ENV: 'production', DEMO_SIGN_IN: '1' }), false);
    assert.equal(demoSignInEnabled({}), false);
    assert.equal(googleSignInEnabled({ AUTH_GOOGLE_ID: 'id', AUTH_GOOGLE_SECRET: 's' }), true);
    assert.equal(googleSignInEnabled({ AUTH_GOOGLE_SECRET: 's' }), false);
  });

  test('auth.js registers each provider only behind its rule and keeps signedInAt from the database', () => {
    const a = src('auth.js');
    assert.match(a, /if \(googleSignInEnabled\(env\)\) \{\s+list\.push\(Google\(/);
    assert.match(a, /if \(demoSignInEnabled\(env\)\) \{\s+list\.push\(Credentials\(\{\s+id: 'demo'/);
    assert.equal((a.match(/list\.push\(/g) || []).length, 2);
    assert.match(a, /providers: providers\(process\.env\)/);
    assert.match(a, /token\.signedInAt = user\.signedInAt/);
    assert.match(a, /email_verified|googleProfileAllowed/);
    assert.doesNotMatch(a, /maxAge/, 'Auth.js default expiry is the product expiry');
  });

  test('the sign-in page never lists accounts other than the three demo identities', () => {
    const p = src('app/signin/page.js');
    assert.doesNotMatch(p, /listAccounts|getRepository|services\(/);
    assert.match(p, /DEMO_ACCOUNTS\.map/);
  });

  test('getActor reads the account on every request and ends refused sessions through /api/session/end', () => {
    const g = src('lib/server/actor.js');
    assert.match(g, /await auth\(\)/);
    assert.match(g, /findActorForSession\(session\.user\.email, session\.signedInAt\)/);
    assert.match(g, /redirect\('\/api\/session\/end\?reason=denied'\)/);
    assert.match(g, /redirect\('\/api\/session\/end\?reason=signin'\)/);
    const end = src('app/api/session/end/route.js');
    assert.match(end, /NextResponse\.redirect\(target, 303\)/);
    assert.match(end, /maxAge: 0/);
  });
});

