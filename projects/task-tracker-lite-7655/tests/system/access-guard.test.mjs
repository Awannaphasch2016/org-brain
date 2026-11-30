// TC-011, TC-012: nothing but the sign-in page is reachable without a valid session.
// FR-002, FR-006 (ISS-005). Proof P-003.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEMO, HOUR, MINUTE, signedInUat, pageText } from './support/harness.mjs';
import { SESSION_COOKIE } from '../../src/lib/auth/auth-service.js';

async function withTask() {
  const { env, browser } = await signedInUat();
  await browser.createTask('Secret plan', 'Do not leak this description');
  const id = env.storedTasks()[0].id;
  await browser.signOut('/');
  return { env, id };
}

const visitors = {
  'no cookie': (env) => env.browser(),
  'a forged cookie': (env) => {
    const b = env.browser();
    b.cookies.set(SESSION_COOKIE, 'forged-token-value');
    return b;
  },
};

for (const [label, makeVisitor] of Object.entries(visitors)) {
  test(`TC-011 with ${label}, every page shows the sign-in page and no task data (AC-002)`, async () => {
    const { env, id } = await withTask();
    const before = env.db.dump();
    const v = makeVisitor(env);
    for (const path of ['/', '/tasks/new', `/tasks/${id}`, '/tasks/not-a-task', '/anything/else']) {
      const page = await v.open(path);
      assert.equal(page.path, '/sign-in', path);
      assert.ok(!/Secret plan|Do not leak|todo|To do/.test(pageText(page)), `${path} leaks task data`);
    }
    const after = env.db.dump();
    assert.deepEqual(after.task, before.task);
    assert.deepEqual(after.account, before.account);
  });

  test(`TC-012 with ${label}, create and status-change requests change nothing, via middleware and sent directly (AC-029, AC-030)`, async () => {
    const { env, id } = await withTask();
    const v = makeVisitor(env);
    const n = env.storedTasks().length;

    const viaApp = await v.createTask('Injected', 'x');
    assert.equal(viaApp.path, '/sign-in');
    const viaStatus = await v.setStatus(id, 'done');
    assert.equal(viaStatus.path, '/sign-in');

    assert.deepEqual(await v.direct('createTask', { title: 'Injected', description: '' }), { redirect: '/sign-in' });
    assert.deepEqual(await v.direct('changeStatus', { id, status: 'done' }), { redirect: '/sign-in' });
    assert.deepEqual(await v.direct('listTasks'), { redirect: '/sign-in' });

    const owner = env.browser();
    const list = await owner.signIn(DEMO.ACCOUNT_EMAIL, DEMO.ACCOUNT_PASSWORD);
    assert.equal(list.list.items.length, n, 'still exactly N tasks');
    assert.equal(list.list.items[0].statusLabel, 'To do', 'status unchanged');
  });
}

test('TC-012 an expired session cookie is refused for direct create and status-change requests (AC-029, AC-030, FR-006)', async () => {
  const { env, browser } = await signedInUat();
  await browser.createTask('Before expiry');
  const id = env.storedTasks()[0].id;
  env.advance(8 * HOUR + MINUTE);
  assert.deepEqual(await browser.direct('changeStatus', { id, status: 'done' }), { redirect: '/sign-in' });
  assert.deepEqual(await browser.direct('createTask', { title: 'After expiry', description: '' }), { redirect: '/sign-in' });
  assert.equal(env.storedTasks().length, 1);
  assert.equal(env.storedTasks()[0].status, 'todo');
});

test('TC-011 the sign-in page itself stays reachable without a session', async () => {
  const { env } = await withTask();
  const page = await env.browser().open('/sign-in');
  assert.equal(page.path, '/sign-in');
  assert.equal(page.signInForm, true);
});
