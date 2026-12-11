// ISS-012: sign-in page and sign-out (FR-018).
import { stubs, resetStubs, captureLog, renderText, findAll } from './helpers/stubs.mjs';
import { installFakeDb } from './helpers/fake-db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { default: SignInPage } = await import('../src/app/signin/page.js');
const { signOutAction } = await import('../src/app/actions.js');
const { default: SignOutForm } = await import('../src/app/sign-out-form.js');
const { signOutCore } = await import('../src/lib/actions-core.mjs');
const { createMemorySessionStore } = await import('../src/lib/memory-session-store.mjs');
const { newSessionToken } = await import('../src/lib/access.mjs');
const { redirectTarget } = await import('next/navigation');
const { guardPage } = await import('../src/app-server/guard.mjs');

async function withEnv(vars, fn) {
  const saved = {};
  for (const k of Object.keys(vars)) {
    saved[k] = process.env[k];
    if (vars[k] === undefined) delete process.env[k];
    else process.env[k] = vars[k];
  }
  try {
    return await fn();
  } finally {
    for (const k of Object.keys(saved)) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
}

const page = (q = {}) => SignInPage({ searchParams: Promise.resolve(q) });

test('/signin shows "Sign in with Google" in google mode and no demo buttons', async () => {
  await withEnv({ VERCEL_ENV: 'production', AUTH_MODE: 'demo' }, async () => {
    const tree = await page();
    const text = renderText(tree);
    assert.ok(text.includes('Sign in with Google'));
    assert.ok(!text.includes('Demo owner'));
    const links = findAll(tree, (n) => n.type === 'a');
    assert.equal(links[0].props.href, '/auth/google');
  });
});

test('/signin shows the "Demo owner" and "Demo not allowed" buttons in demo mode', async () => {
  await withEnv({ VERCEL_ENV: undefined, AUTH_MODE: undefined }, async () => {
    const tree = await page();
    const buttons = findAll(tree, (n) => n.type === 'button').map((b) => renderText(b));
    assert.deepEqual(buttons, ['Demo owner', 'Demo not allowed']);
    const forms = findAll(tree, (n) => n.type === 'form');
    assert.deepEqual(forms.map((f) => [f.props.method, f.props.action]), [['post', '/auth/demo'], ['post', '/auth/demo']]);
    const ids = findAll(tree, (n) => n.type === 'input').map((i) => i.props.value);
    assert.deepEqual(ids, ['owner', 'other']);
    assert.ok(!renderText(tree).includes('Sign in with Google'));
  });
});

test('/signin?refused=1 shows the refusal message, ?error=1 the fixed message', async () => {
  await withEnv({ VERCEL_ENV: undefined, AUTH_MODE: undefined }, async () => {
    assert.ok(renderText(await page({ refused: '1' })).includes('This Google account is not allowed to use Task Tracker Lite'));
    assert.ok(renderText(await page({ error: '1' })).includes('Something went wrong. Your change was not saved. Please try again.'));
    const plain = renderText(await page());
    assert.ok(!plain.includes('not allowed to use') && !plain.includes('Something went wrong'));
  });
});

test('the sign-in page never reads or shows task data', async () => {
  resetStubs();
  delete globalThis[Symbol.for('task-tracker-lite.pool')];
  const db = installFakeDb();
  db.tasks.set('x', { id: 'x', title: 'Secret task', description: 'd', status: 'todo', createdAt: new Date() });
  const text = renderText(await page({ refused: '1' }));
  assert.ok(!text.includes('Secret task'));
  assert.equal(db.statements.length, 0);
});

test('"Sign out" is a button in a form posting to the signOut action', () => {
  const tree = SignOutForm();
  assert.equal(tree.type, 'form');
  assert.equal(tree.props.action, signOutAction);
  assert.equal(renderText(tree), 'Sign out');
});

test('signOut deletes the session row and the cookie and shows /signin; the old cookie no longer opens the list (AC-020)', async () => {
  resetStubs();
  delete globalThis[Symbol.for('task-tracker-lite.pool')];
  const db = installFakeDb();
  const { token, tokenHash } = newSessionToken();
  db.sessions.set(tokenHash, { token_hash: tokenHash, account_email: 'demo-owner@uat.invalid', created_at: new Date() });
  stubs.cookies.set('ttl_session', { value: token });
  assert.equal(await guardPage(), 'owner');
  await assert.rejects(signOutAction(), (e) => redirectTarget(e) === '/signin');
  assert.equal(db.sessions.has(tokenHash), false);
  assert.equal(stubs.cookies.has('ttl_session'), false);
  stubs.cookies.set('ttl_session', { value: token });
  await assert.rejects(guardPage(), (e) => redirectTarget(e) === '/auth/end');
});

test('if the delete fails the cookie is still cleared, server_error is logged and /signin is shown', async () => {
  resetStubs();
  delete globalThis[Symbol.for('task-tracker-lite.pool')];
  const db = installFakeDb();
  const { token } = newSessionToken();
  stubs.cookies.set('ttl_session', { value: token });
  db.fail = '08006';
  const { lines } = await captureLog(() => assert.rejects(signOutAction(), (e) => redirectTarget(e) === '/signin'));
  assert.equal(stubs.cookies.has('ttl_session'), false);
  assert.equal(lines.length, 1);
  const e = JSON.parse(lines[0]);
  assert.equal(e.event, 'server_error');
  assert.equal(e.operation, 'signOut');
  assert.equal(e.errorCode, '08006');
  assert.ok(!lines[0].includes(token));

  const sessions = createMemorySessionStore();
  assert.deepEqual(await signOutCore({ cookie: undefined, sessions }), { redirect: '/signin', clearCookie: true });
  assert.equal(sessions.calls.remove, 0);
});
