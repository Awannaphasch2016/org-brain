// TC-006 to TC-010: sign-in, generic failure, sign-out and the 8-hour idle session.
// FR-003, FR-004, FR-005, FR-006, FR-024 (ISS-004, ISS-005, ISS-008).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Environment, DEMO, HOUR, MINUTE, signedInUat } from './support/harness.mjs';

const ERROR = 'Email or password is incorrect';

test('TC-006 correct credentials start a session with a secure cookie and show the task list (AC-003)', async () => {
  const env = new Environment();
  await env.deploy(DEMO);
  const b = env.browser();
  assert.equal((await b.open('/sign-in')).signInForm, true);
  const page = await b.signIn(`  ${DEMO.ACCOUNT_EMAIL.toUpperCase()} `, DEMO.ACCOUNT_PASSWORD);
  assert.equal(page.path, '/');
  assert.ok(page.list, 'the task list is shown');
  const cookie = b.cookies.setCookies.at(-1);
  assert.equal(cookie.options.httpOnly, true);
  assert.equal(cookie.options.secure, true);
  assert.equal(cookie.options.sameSite, 'lax');
  assert.equal(cookie.options.path, '/');
  const sessions = env.db.dump().session;
  assert.equal(sessions.length, 1);
  assert.notEqual(sessions[0].token_hash, cookie.value, 'only a hash of the token is stored');
  assert.ok(Buffer.from(cookie.value, 'base64url').length >= 32, 'token has at least 256 bits');
  // A signed-in user opening the sign-in page goes to the list.
  assert.equal((await b.open('/sign-in')).path, '/');
});

test('TC-007 wrong password or wrong email: same message, no session, no data change, no lockout (AC-004)', async () => {
  const env = new Environment();
  await env.deploy(DEMO);
  const b = env.browser();
  const before = env.db.dump();
  const attempts = [
    [DEMO.ACCOUNT_EMAIL, 'wrong-password'],
    ['someone@else.test', DEMO.ACCOUNT_PASSWORD],
    ['someone@else.test', 'anything'],
  ];
  for (let i = 0; i < 4; i += 1) {
    for (const [email, password] of attempts) {
      const r = await b.signIn(email, password);
      assert.equal(r.path, '/sign-in');
      assert.equal(r.actionResult.error, ERROR);
      assert.equal(b.hasSessionCookie(), false);
    }
  }
  assert.deepEqual(env.db.dump(), before, 'no data changed, no failed-attempt counter');
  assert.equal((await b.signIn(DEMO.ACCOUNT_EMAIL, DEMO.ACCOUNT_PASSWORD)).path, '/', 'no lockout');
});

test('TC-008 blank or space-only email or password shows the generic message without a lookup (AC-034)', async () => {
  const env = new Environment();
  await env.deploy(DEMO);
  const b = env.browser();
  for (const [email, password] of [
    ['', DEMO.ACCOUNT_PASSWORD],
    [DEMO.ACCOUNT_EMAIL, ''],
    ['    ', DEMO.ACCOUNT_PASSWORD],
    [DEMO.ACCOUNT_EMAIL, '   '],
    ['', ''],
  ]) {
    const n = env.db.statements.length;
    const r = await b.signIn(email, password);
    assert.equal(r.actionResult.error, ERROR);
    assert.equal(b.hasSessionCookie(), false);
    const lookups = env.db.statements.slice(n).filter((s) => /FROM account/.test(s.text));
    assert.equal(lookups.length, 0, 'no account lookup for blank input');
  }
  assert.equal(env.db.dump().session.length, 0);
});

test('TC-009 "Sign out" ends the session; the task list then shows the sign-in page (AC-005)', async () => {
  const { env, browser } = await signedInUat();
  await browser.createTask('Stays after sign-out');
  const page = await browser.signOut('/');
  assert.equal(page.path, '/sign-in');
  assert.equal(browser.hasSessionCookie(), false);
  assert.equal(env.db.dump().session.length, 0, 'session row deleted');
  const again = await browser.open('/');
  assert.equal(again.path, '/sign-in');
  assert.ok(!JSON.stringify(again).includes('Stays after sign-out'));
});

test('TC-010 a session ends after 8 hours with no request; unsaved input is not kept (AC-006)', async () => {
  const { env, browser } = await signedInUat();
  // Activity just under 8 hours apart keeps the session alive (sliding window).
  env.advance(7 * HOUR + 59 * MINUTE);
  assert.equal((await browser.open('/tasks/new')).path, '/tasks/new');
  env.advance(7 * HOUR + 59 * MINUTE);
  assert.equal((await browser.open('/')).path, '/');

  // The user types a title, then nothing for more than 8 hours, then submits.
  env.advance(8 * HOUR + MINUTE);
  const submit = await browser.createTask('Typed before the break');
  assert.equal(submit.path, '/sign-in');
  assert.equal(env.storedTasks().length, 0, 'the typed title is not saved');
  assert.equal(env.db.dump().session.length, 0, 'the expired session row is gone');

  const list = await browser.signIn(DEMO.ACCOUNT_EMAIL, DEMO.ACCOUNT_PASSWORD);
  assert.equal(list.path, '/');
  assert.equal(list.list.empty, true, 'the unsaved title does not appear');
});

test('TC-010 the same expiry holds when the expired action is posted directly, bypassing middleware', async () => {
  const { env, browser } = await signedInUat();
  env.advance(8 * HOUR + MINUTE);
  const r = await browser.direct('createTask', { title: 'Late', description: '' });
  assert.deepEqual(r, { redirect: '/sign-in' });
  assert.equal(env.storedTasks().length, 0);
});
