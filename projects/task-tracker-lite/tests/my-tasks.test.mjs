// ISS-006 acceptance: my task list with server-side visibility filter (FR-009, FR-010, AC-007, P-002).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildApp } from '../src/app.mjs';
import { createFakeIdp, teamOnly, listen, close, createBrowser } from './helpers.mjs';

const identities = {
  ada: { id: 'idp|ada', displayName: 'Ada', team: true },
  bob: { id: 'idp|bob', displayName: 'Bob', team: true },
  cat: { id: 'idp|cat', displayName: 'Cat', team: true },
};

let app, base, ada, bob, cat;
const ids = {};

async function create(browser, body) {
  const res = await browser.request('/api/tasks', { method: 'POST', body });
  assert.equal(res.status, 201);
  return (await res.json()).task;
}

before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttl-list-'));
  app = buildApp({ storeFile: path.join(dir, 'store.json'), identityProvider: createFakeIdp(identities), isTeamIdentity: teamOnly });
  base = await listen(app.server);
  ada = createBrowser(base);
  bob = createBrowser(base);
  cat = createBrowser(base);
  await ada.signIn('ada');
  await bob.signIn('bob');
  await cat.signIn('cat');
  ids.adaOwn = (await create(ada, { title: 'Ada own', description: 'only Ada' })).id;
  ids.adaToBob = (await create(ada, { title: 'Ada to Bob', description: 'shared', assignee_id: 'idp|bob' })).id;
  ids.catOwn = (await create(cat, { title: 'Cat private', description: 'secret of Cat' })).id;
  ids.catToAda = (await create(cat, { title: 'Cat to Ada', description: 'for Ada', assignee_id: 'idp|ada' })).id;
});

after(() => close(app.server));

test('returns exactly the tasks the member created or is assigned to, with title, description, assignee and status', async () => {
  const res = await ada.request('/api/tasks');
  assert.equal(res.status, 200);
  const { tasks } = await res.json();
  assert.deepEqual(tasks.map((t) => t.id).sort(), [ids.adaOwn, ids.adaToBob, ids.catToAda].sort());
  const shared = tasks.find((t) => t.id === ids.adaToBob);
  assert.equal(shared.title, 'Ada to Bob');
  assert.equal(shared.description, 'shared');
  assert.deepEqual(shared.assignee, { id: 'idp|bob', displayName: 'Bob' });
  assert.equal(shared.status, 'To Do');
  const own = tasks.find((t) => t.id === ids.adaOwn);
  assert.equal(own.assignee, null);
});

test('a task the requester neither created nor is assigned to is never in the response (AC-007)', async () => {
  const res = await bob.request('/api/tasks');
  const text = await res.text();
  const { tasks } = JSON.parse(text);
  assert.deepEqual(tasks.map((t) => t.id), [ids.adaToBob]);
  assert.ok(!text.includes('Ada own'));
  assert.ok(!text.includes('Cat private'));
  assert.ok(!text.includes('secret of Cat'));
});

test('direct API requests cannot widen the filter with client-supplied parameters (P-002)', async () => {
  for (const q of ['?member=idp|cat', '?creator_id=idp|cat', '?assignee_id=idp|cat', '?all=true']) {
    const res = await bob.request('/api/tasks' + q);
    const { tasks } = await res.json();
    assert.deepEqual(tasks.map((t) => t.id), [ids.adaToBob], q);
  }
  const forged = await bob.request('/api/tasks', { headers: { 'x-user-id': 'idp|cat' } });
  assert.deepEqual((await forged.json()).tasks.map((t) => t.id), [ids.adaToBob]);
});

test('the filter is applied in the store query', () => {
  const visible = app.store.findTasksVisibleTo('idp|bob');
  assert.deepEqual(visible.map((t) => t.id), [ids.adaToBob]);
  assert.deepEqual(app.store.findTasksVisibleTo(''), []);
});

test('without a session the list is refused and returns no task data', async () => {
  const res = await createBrowser(base).request('/api/tasks');
  assert.equal(res.status, 401);
  assert.ok(!(await res.text()).includes('Ada'));
});
