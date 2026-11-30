// ISS-008: sign-in page and sign-out action (FR-003, FR-004, FR-005, FR-007, FR-020, FR-024,
// NFR-001, NFR-002).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDataAccess } from '../src/lib/db/data.js';
import { runProvisioning } from '../src/lib/provision.js';
import { createApp } from '../src/lib/app.js';
import { SESSION_COOKIE } from '../src/lib/auth/auth-service.js';
import { FakeDb } from './helpers/fake-db.js';
import { CookieJar } from './helpers/cookie-jar.js';
import { appFiles, appSource, routes } from './helpers/source.js';

const EMAIL = 'anak@example.com';
const PASSWORD = 'real-secret-1';

async function setup() {
  const db = new FakeDb();
  await runProvisioning(db, { ACCOUNT_EMAIL: EMAIL, ACCOUNT_PASSWORD: PASSWORD });
  return { db, app: createApp({ data: createDataAccess(db) }) };
}
function form(fields) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

test('the sign-in page has an email field, a password field and a submit button', () => {
  const page = appSource('sign-in/page.js');
  const formSrc = appSource('sign-in/sign-in-form.js');
  assert.match(page, /<SignInForm \/>/);
  assert.match(formSrc, /<input type="email" name="email"/);
  assert.match(formSrc, /<input type="password" name="password"/);
  assert.match(formSrc, /<button type="submit"[^>]*>\s*Sign in\s*<\/button>/);
  assert.match(formSrc, /noValidate/, 'blank input reaches the server and gets the generic message');
  assert.match(formSrc, /signInAction/);
});

test('a correct sign-in shows the task list (AC-003)', async () => {
  const { app, db } = await setup();
  const jar = new CookieJar();
  assert.deepEqual(await app.handlers.signIn(jar, form({ email: EMAIL, password: PASSWORD })), { redirect: '/' });
  assert.ok(jar.get(SESSION_COOKIE));
  assert.equal(db.sessions.size, 1);
  assert.ok((await app.handlers.listTasks(jar)).tasks, 'the list loads with the new session');
  assert.deepEqual(await app.handlers.signInPage(jar), { redirect: '/' });
});

test('a failed or blank sign-in shows only "Email or password is incorrect" (AC-004, AC-034)', async () => {
  const { app, db } = await setup();
  for (const input of [
    { email: EMAIL, password: 'wrong' }, { email: 'x@example.com', password: PASSWORD },
    { email: '', password: '' }, { email: '  ', password: PASSWORD }, { email: EMAIL, password: '   ' },
  ]) {
    const jar = new CookieJar();
    const r = await app.handlers.signIn(jar, form(input));
    assert.deepEqual(r, { error: 'Email or password is incorrect', values: { email: input.email } });
    assert.equal(jar.get(SESSION_COOKIE), undefined);
  }
  assert.equal(db.sessions.size, 0);
  const formSrc = appSource('sign-in/sign-in-form.js');
  assert.match(formSrc, /\{state\.error\}/, 'the form shows only the message it is given');
  assert.doesNotMatch(formSrc, /defaultValue=\{state\?\.values\?\.password/, 'the password is never echoed back');
});

test('"Sign out" ends the session and shows the sign-in page (AC-005)', async () => {
  const { app, db } = await setup();
  const jar = new CookieJar();
  await app.handlers.signIn(jar, form({ email: EMAIL, password: PASSWORD }));
  assert.deepEqual(await app.handlers.signOut(jar), { redirect: '/sign-in' });
  assert.equal(db.sessions.size, 0);
  assert.equal(jar.get(SESSION_COOKIE), undefined);
  assert.deepEqual(await app.handlers.listTasks(jar), { redirect: '/sign-in' }, 'the list address now shows sign-in');
  assert.deepEqual(await app.handlers.signInPage(jar), {});
});

test('every signed-in page has the "Sign out" action', () => {
  const layout = appSource('(app)/layout.js');
  assert.match(layout, /<form action=\{signOutAction\}>/);
  assert.match(layout, /Sign out/);
  for (const f of appFiles().filter((x) => /page\.js$/.test(x.path) && x.path !== 'sign-in/page.js')) {
    assert.ok(f.path.startsWith('(app)/'), `${f.path} is inside the signed-in layout`);
  }
});

test('no page offers registration, password change or reset, email change or account removal (AC-007, AC-035)', () => {
  for (const r of routes()) assert.doesNotMatch(r, /regist|sign-?up|password|reset|account|email|profile|settings/i, r);
  for (const f of appFiles()) {
    assert.doesNotMatch(f.text, /register|sign up|create account|forgot|reset password|change password|change email|remove account|delete account/i, f.path);
  }
});

test('works in current desktop browsers and at phone width (AC-023, AC-024)', () => {
  const layout = appSource('layout.js');
  assert.match(layout, /width: 'device-width'/);
  assert.match(layout, /<html lang="en">/);
  const css = appSource('globals.css');
  assert.match(css, /box-sizing: border-box/);
  assert.match(css, /overflow-x: hidden/);
  assert.match(css, /max-width: 40rem/);
  assert.match(css, /overflow-wrap: anywhere/);
  assert.match(css, /max-width: 100%/);
  assert.doesNotMatch(css, /width:\s*\d{3,}px/, 'no fixed pixel widths that overflow a phone');
  for (const f of appFiles()) assert.doesNotMatch(f.text, /-webkit-|-moz-|-ms-|document\.all/, `${f.path}: no browser-specific code`);
});
