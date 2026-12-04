// ISS-009: sign-in and session gate decisions (FR-003, FR-004, FR-005, FR-007, FR-008, FR-009, FR-028, NFR-001).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  gateDecision, isPublicPath, hasSessionCookie, signInAllowed, googleProfileAllowed,
  decideActor, endSessionTarget, cookiesToClear, isAccessDeniedError,
  endSessionRedirect, signInDestination, isRelativeTarget, DENIED_PATH, sameOriginPost,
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
    assert.match(end, /endSessionRedirect\(/);
    assert.match(end, /headers: \{ Location: location \}/);
    assert.match(end, /maxAge: 0/);
  });
});

// D-002 and D-003: the refusal redirects are relative paths, so the browser stays on the scheme,
// host and port it used (the project check serves plain HTTP; nothing may send it to https).
describe('refusal redirects are relative (D-002, D-003; AC-007, AC-014)', () => {
  test('the session-end answer is a 303 to a relative path and clears every session cookie', () => {
    const denied = endSessionRedirect('denied', ['authjs.session-token', 'authjs.session-token.1', 'other']);
    assert.equal(denied.status, 303);
    assert.equal(denied.location, '/signin?error=denied');
    assert.equal(isRelativeTarget(denied.location), true);
    assert.deepEqual(denied.clear, ['__Secure-authjs.session-token', 'authjs.session-token', 'authjs.session-token.1']);
    const signin = endSessionRedirect('signin', []);
    assert.equal(signin.location, '/signin');
    assert.equal(isRelativeTarget(signin.location), true);
    for (const reason of ['denied', 'signin', null, 'https://evil.example/']) {
      assert.doesNotMatch(endSessionRedirect(reason).location, /^[a-z]+:|^\/\//i, String(reason));
    }
  });

  test('the session-end handler never builds its Location from request.url', () => {
    const end = src('app/api/session/end/route.js');
    assert.doesNotMatch(end, /request\.url/);
    assert.doesNotMatch(end, /new URL\(/);
    assert.doesNotMatch(end, /NextResponse\.redirect\(/);
  });

  test('a demo sign-in ends at a relative path whatever address Auth.js returns', () => {
    for (const u of [
      'https://localhost:4000/signin?error=CredentialsSignin&code=credentials',
      'http://localhost:4000/signin?error=AccessDenied',
      '/signin?error=denied',
      'https://localhost:4000/api/auth/error?error=Configuration',
      'https://localhost:4000/signin',
      '',
      null,
      undefined,
    ]) {
      assert.equal(signInDestination(u), DENIED_PATH, String(u));
    }
    for (const u of ['https://localhost:4000/tasks', 'http://localhost:3000/tasks', '/tasks']) {
      assert.equal(signInDestination(u), '/tasks', u);
    }
    assert.equal(isRelativeTarget('/tasks'), true);
    assert.equal(isRelativeTarget('//evil.example/'), false);
    assert.equal(isRelativeTarget('https://localhost:4000/tasks'), false);
  });

  test('the demo forms are plain HTML form POSTs, so a refusal is a full page load, not a client-router redirect', () => {
    const p = src('app/signin/page.js');
    assert.equal((p.match(/<form method="post" action=\{DEMO_SIGNIN_PATH\}/g) || []).length, 2);
    assert.match(p, /const DEMO_SIGNIN_PATH = '\/api\/auth\/demo-signin';/);
    assert.doesNotMatch(p, /demoSignInAction/);
    assert.doesNotMatch(src('app/signin/actions.js'), /demoSignInAction|signIn\('demo'/);
    assert.equal(isPublicPath('/api/auth/demo-signin'), true, 'reachable without a session, like the other /api/auth/* paths');
  });

  test('the demo sign-in route refuses an email without an Active account before Auth.js and answers only relative 303s', () => {
    const r = src('app/api/auth/demo-signin/route.js');
    assert.match(r, /export async function POST\(request\)/);
    assert.doesNotMatch(r, /export (async )?function GET/);
    const enabled = r.indexOf('if (!demoSignInEnabled(process.env)) return seeOther(DENIED_PATH)');
    const origin = r.indexOf('if (!sameOriginPost(request.headers)) return seeOther(DENIED_PATH)');
    const precheck = r.indexOf('if (!(await activeAccountForSignIn(email))) return seeOther(DENIED_PATH)');
    const auth = r.indexOf("signIn('demo'");
    assert.ok(enabled > 0 && origin > enabled && precheck > origin && auth > precheck, 'checks run in order, all before Auth.js');
    assert.match(r, /signIn\('demo', \{ email, redirect: false, redirectTo: '\/tasks' \}\)/);
    assert.match(r, /return seeOther\(signInDestination\(authUrl\)\)/);
    assert.match(r, /new NextResponse\(null, \{ status: 303, headers: \{ Location: location \} \}\)/);
    for (const m of r.matchAll(/seeOther\(([^)]*)\)/g)) {
      assert.ok(['location', 'DENIED_PATH', 'signInDestination(authUrl'].includes(m[1]), m[0]);
    }
    assert.doesNotMatch(r, /request\.url|new URL\(|NextResponse\.redirect\(/);
    assert.match(src('auth.js'), /export async function activeAccountForSignIn\(email\)/);
  });

  test('the demo sign-in route accepts only same-origin POSTs', () => {
    const h = (o) => ({ get: (n) => o[n.toLowerCase()] ?? null });
    assert.equal(sameOriginPost(h({ host: 'localhost:4000', origin: 'http://localhost:4000', 'sec-fetch-site': 'same-origin' })), true);
    assert.equal(sameOriginPost(h({ host: 'localhost:4000', 'x-forwarded-host': 'app.example', origin: 'https://app.example' })), true);
    assert.equal(sameOriginPost(h({ host: 'localhost:4000' })), true, 'no Origin header (not a browser form)');
    assert.equal(sameOriginPost(h({ host: 'localhost:4000', origin: 'https://evil.example' })), false);
    assert.equal(sameOriginPost(h({ host: 'localhost:4000', origin: 'null' })), false);
    assert.equal(sameOriginPost(h({ host: 'localhost:4000', 'sec-fetch-site': 'cross-site' })), false);
    assert.equal(sameOriginPost(h({ host: 'localhost:4000', 'sec-fetch-site': 'same-site', origin: 'http://localhost:4000' })), false);
  });
});
