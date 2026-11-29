// System tests: sign-in and access control. FR-001, NFR-002, AC-001.
// TC-001, TC-002, TC-003, TC-004.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { startServer, stopServer, tempStoreFile, createBrowser, signedIn, ID } from './harness.mjs';

let server, base, storeFile, seededTaskId;

before(async () => {
  storeFile = tempStoreFile('access');
  server = await startServer(storeFile);
  base = server.base;
  const ada = await signedIn(base, 'ada');
  await signedIn(base, 'bob');
  const res = await ada.createTask({ title: 'Seeded secret task', description: 'must never leak', assignee_id: ID.bob });
  assert.equal(res.status, 201);
  seededTaskId = res.data.task.id;
});

after(() => stopServer(server));

function assertNoTaskData(r) {
  assert.ok(!r.text.includes('Seeded secret task'), 'response contains task title');
  assert.ok(!r.text.includes('must never leak'), 'response contains task description');
  assert.equal(r.data?.tasks, undefined);
  assert.equal(r.data?.task, undefined);
}

test('TC-001 a person who is not signed in is refused every task action and sees no task data (AC-001)', async () => {
  const anon = createBrowser(base);
  const before = fs.readFileSync(storeFile, 'utf8');

  // Opening the task page sends the person to the organisation identity provider.
  const page = await anon.request('/');
  assert.equal(page.status, 302);
  assert.match(page.headers.get('location'), /^https:\/\/idp\.example\.test\/authorize\?/);
  assert.equal(await page.text(), '');

  const attempts = [
    ['list tasks', () => anon.json('/api/tasks')],
    ['list members', () => anon.json('/api/members')],
    ['create', () => anon.createTask({ title: 'anon task', description: 'x' })],
    ['assign', () => anon.assign(seededTaskId, ID.ada)],
    ['status', () => anon.setStatus(seededTaskId, 'Done')],
  ];
  for (const [name, attempt] of attempts) {
    const r = await attempt();
    assert.equal(r.status, 401, name);
    assert.equal(r.data.error.code, 'not_signed_in', name);
    assertNoTaskData(r);
  }
  // Nothing changed in the store.
  assert.equal(fs.readFileSync(storeFile, 'utf8'), before);
});

test('TC-001 a forged or unknown session cookie is treated as not signed in (AC-001, NFR-002)', async () => {
  const forged = createBrowser(base);
  for (const cookie of ['ttl_session=forged-token', `ttl_session=${'A'.repeat(43)}`, 'other=1']) {
    const r = await forged.json('/api/tasks', { headers: { cookie } });
    assert.equal(r.status, 401, cookie);
    assertNoTaskData(r);
    const w = await forged.json(`/api/tasks/${seededTaskId}/status`, { method: 'POST', body: { status: 'Done' }, headers: { cookie } });
    assert.equal(w.status, 401, cookie);
  }
  const ada = await signedIn(base, 'ada');
  const task = (await ada.listTasks()).find((t) => t.id === seededTaskId);
  assert.equal(task.status, 'To Do');
});

test('TC-002 a team identity signs in through the identity provider and is identified individually (FR-001)', async () => {
  const b = createBrowser(base);
  const start = await b.request('/auth/login');
  assert.equal(start.status, 302);
  const idp = new URL(start.headers.get('location'));
  assert.equal(idp.origin, 'https://idp.example.test');
  assert.ok(idp.searchParams.get('state'));

  const cb = await b.request(`/auth/callback?state=${encodeURIComponent(idp.searchParams.get('state'))}&code=cat`);
  assert.equal(cb.status, 302);
  assert.equal(cb.headers.get('location'), '/');
  const cookie = b.setCookies.find((c) => c.startsWith('ttl_session='));
  assert.ok(cookie, 'session cookie set');
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);

  const session = await b.json('/auth/session');
  assert.deepEqual(session.data, { signedIn: true, member: { id: ID.cat, displayName: 'Cat' } });
  const page = await b.request('/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
});

test('TC-002 a sign-in callback with a missing, replayed or forged state is refused', async () => {
  const b = createBrowser(base);
  const start = await b.request('/auth/login');
  const state = new URL(start.headers.get('location')).searchParams.get('state');
  const ok = await b.request(`/auth/callback?state=${encodeURIComponent(state)}&code=ada`);
  assert.equal(ok.status, 302);

  const replay = createBrowser(base);
  for (const p of [`/auth/callback?state=${encodeURIComponent(state)}&code=ada`, '/auth/callback?state=made-up&code=ada', '/auth/callback?code=ada']) {
    const r = await replay.json(p);
    assert.equal(r.status, 400, p);
    assert.equal(replay.jar.size, 0, p);
  }
  assert.equal((await replay.json('/api/tasks')).status, 401);
});

test('TC-003 an identity outside the internal team, or an unknown identity, is refused and gets no session (NFR-002)', async () => {
  for (const [code, status] of [['outsider', 403], ['nobody', 401]]) {
    const b = createBrowser(base);
    const res = await b.signIn(code);
    assert.equal(res.status, status, code);
    assert.equal(b.jar.size, 0, code);
    const list = await b.json('/api/tasks');
    assert.equal(list.status, 401, code);
    assertNoTaskData(list);
  }
  // The outsider was never recorded as an assignable team member.
  const ada = await signedIn(base, 'ada');
  const members = (await ada.json('/api/members')).data.members;
  assert.ok(!members.some((m) => m.id === 'ext|olive'));
});

test('TC-004 signing out ends the session on the server, so the old cookie no longer works (FR-001)', async () => {
  const bob = await signedIn(base, 'bob');
  const oldCookie = [...bob.jar].map(([k, v]) => `${k}=${v}`).join('; ');
  assert.equal((await bob.json('/api/tasks')).status, 200);

  const out = await bob.signOut();
  assert.equal(out.status, 302);
  assert.equal(out.headers.get('location'), '/signed-out');
  assert.equal(bob.jar.size, 0);
  const signedOutPage = await bob.request('/signed-out');
  assert.equal(signedOutPage.status, 200);

  // Re-using the old cookie value after sign-out is refused.
  const replay = await bob.json('/api/tasks', { headers: { cookie: oldCookie } });
  assert.equal(replay.status, 401);
  assertNoTaskData(replay);
  const page = await bob.request('/', { headers: { cookie: oldCookie } });
  assert.equal(page.status, 302);
});

test('TC-004 the session cookie is marked Secure by default (outside local development)', async () => {
  const secure = await startServer(tempStoreFile('secure'), { INSECURE_COOKIE: '' });
  try {
    const b = createBrowser(secure.base);
    await b.signIn('ada');
    const cookie = b.setCookies.find((c) => c.startsWith('ttl_session='));
    assert.match(cookie, /;\s*Secure/);
    assert.match(cookie, /HttpOnly/i);
  } finally {
    await stopServer(secure);
  }
});

test('TC-001 a malformed session cookie or task id is refused as a client error, not an internal error', { todo: 'D-002 open: malformed percent-encoding gives 500 internal error' }, async () => {
  const anon = createBrowser(base);
  const list = await anon.json('/api/tasks', { headers: { cookie: 'ttl_session=%E0' } });
  assertNoTaskData(list);
  assert.equal(list.status, 401);
  const page = await anon.request('/', { headers: { cookie: 'ttl_session=%E0' } });
  assert.equal(page.status, 302);
  const ada = await signedIn(base, 'ada');
  const bad = await ada.json('/api/tasks/%E0/status', { method: 'POST', body: { status: 'Done' } });
  assert.ok(bad.status >= 400 && bad.status < 500, String(bad.status));
});

test('TC-004 closing the browser ends the session (architecture C-002): session cookie must not be persistent', { todo: 'D-001 open: the session cookie carries Max-Age, so it outlives a browser close' }, async () => {
  const b = createBrowser(base);
  await b.signIn('ada');
  const cookie = b.setCookies.find((c) => c.startsWith('ttl_session='));
  assert.doesNotMatch(cookie, /Max-Age|Expires/i);
});
