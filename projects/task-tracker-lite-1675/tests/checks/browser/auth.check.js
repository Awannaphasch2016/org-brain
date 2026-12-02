// P-007 (ISS-009): Auth.js under `npm run start` outside Vercel, with DEMO_SIGN_IN=1,
// AUTH_TRUST_HOST=true and a test-only AUTH_SECRET. Runs before walkthrough.check.js (file order) and leaves the demo
// accounts as it found them: Admin One the only Active Administrator, Member A and B Active.
// npm run check:browser; never loaded by `node --test`.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  launch, newPage, apiContext, DEMO, signIn, signOut, sessionCookies, pathOf,
  createAccount, setAccountStatus, changeRole, unique,
} from './lib/browser.js';

let browser;
let admin;
before(async () => {
  browser = await launch('chromium');
  admin = await newPage(browser);
  await signIn(admin.page, DEMO.admin.name);
});
after(async () => { await browser?.close(); });

test('AC-045, AC-009: every unsigned request, including a form POST, is answered 303 to /signin and carries nothing out', async () => {
  const api = await apiContext();
  try {
    for (const path of ['/', '/tasks', '/tasks/new', '/tasks/1', '/tasks/1/edit', '/tasks/1/delete', '/accounts', '/accounts/new', '/accounts/1']) {
      const r = await api.get(path, { maxRedirects: 0 });
      assert.equal(r.status(), 303, path);
      assert.equal(new URL(r.headers().location, 'http://x').pathname, '/signin', path);
    }
    const post = await api.post('/tasks/new', { form: { title: 'Should never exist', description: '' }, maxRedirects: 0 });
    assert.equal(post.status(), 303);
    assert.equal(new URL(post.headers().location, 'http://x').pathname, '/signin');
  } finally {
    await api.dispose();
  }
  await admin.page.goto('/tasks');
  assert.equal(await admin.page.getByText('Should never exist').count(), 0);
});

test('Admin One and Member A sign in with demo identities (AC-006)', async () => {
  assert.equal(pathOf(admin.page), '/tasks');
  assert.equal((await sessionCookies(admin.context))[0]?.name.startsWith('authjs.session-token'), true);
  const a = await newPage(browser);
  await signIn(a.page, DEMO.memberA.name);
  assert.equal(pathOf(a.page), '/tasks');
  await a.page.getByRole('heading', { level: 1, name: 'Tasks' }).waitFor();
  await a.context.close();
});

test('AC-007: an unknown email and a Disabled account see "You do not have access" and get no session', async () => {
  const name = unique('Auth Disabled ');
  const email = `${name.replace(/\s+/g, '.').toLowerCase()}@demo.test`;
  await createAccount(admin.page, { email, displayName: name });
  await setAccountStatus(admin.page, name, 'disable');
  for (const who of ['nobody@demo.test', email]) {
    const p = await newPage(browser);
    await signIn(p.page, who);
    assert.equal(pathOf(p.page), '/signin?error=denied', who);
    await p.page.getByRole('alert').filter({ hasText: 'You do not have access' }).waitFor();
    assert.deepEqual(await sessionCookies(p.context), [], who);
    await p.context.close();
  }
});

test('AC-014 and FR-009: a disabled Member is ended at the next request; a replayed old cookie is refused after re-enabling', async () => {
  const b = await newPage(browser);
  await signIn(b.page, DEMO.memberB.name);
  assert.equal(pathOf(b.page), '/tasks');
  const oldCookies = await sessionCookies(b.context);
  assert.ok(oldCookies.length > 0);

  await setAccountStatus(admin.page, DEMO.memberB.name, 'disable');
  await b.page.goto('/tasks/new');
  assert.equal(pathOf(b.page), '/signin?error=denied');
  await b.page.getByRole('alert').filter({ hasText: 'You do not have access' }).waitFor();
  assert.deepEqual(await sessionCookies(b.context), [], 'the cookie is removed');

  await setAccountStatus(admin.page, DEMO.memberB.name, 'enable');
  const replay = await newPage(browser);
  await replay.context.addCookies(oldCookies);
  await replay.page.goto('/tasks');
  assert.equal(pathOf(replay.page), '/signin');
  assert.equal(await replay.page.getByText('You do not have access').count(), 0);
  await replay.context.close();

  await signIn(b.page, DEMO.memberB.name);
  assert.equal(pathOf(b.page), '/tasks', 'Member B signs in again after re-enabling (AC-016)');
  await b.context.close();
});

test('AC-013: a role change applies at the next request of an open session', async () => {
  const name = unique('Auth Second Admin ');
  const email = `${name.replace(/\s+/g, '.').toLowerCase()}@demo.test`;
  await createAccount(admin.page, { email, displayName: name, role: 'Administrator' });
  const second = await newPage(browser);
  await signIn(second.page, email);
  await second.page.goto('/accounts');
  await second.page.getByRole('heading', { level: 1, name: 'Accounts' }).waitFor();

  await changeRole(admin.page, name, 'Member');
  await second.page.goto('/accounts');
  await second.page.getByText('You are not allowed to do this').waitFor();
  assert.equal(await second.page.getByRole('table').count(), 0, 'no account data is shown');
  await second.context.close();
});

test('AC-008: after sign-out the task list is not shown', async () => {
  const a = await newPage(browser);
  await signIn(a.page, DEMO.memberA.name);
  await signOut(a.page);
  await a.page.goto('/tasks');
  assert.equal(pathOf(a.page), '/signin');
  await a.context.close();
});
