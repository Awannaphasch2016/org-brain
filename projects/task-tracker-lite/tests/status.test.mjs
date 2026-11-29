// ISS-005 acceptance: change task status (creator or assignee only).
// FR-007, FR-008, AC-005, AC-006, P-002.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildApp } from '../src/app.mjs';
import { createStore } from '../src/store.mjs';
import { createFakeIdp, teamOnly, listen, close, createBrowser } from './helpers.mjs';

const identities = {
  ada: { id: 'idp|ada', displayName: 'Ada', team: true },
  bob: { id: 'idp|bob', displayName: 'Bob', team: true },
  cat: { id: 'idp|cat', displayName: 'Cat', team: true },
};

let app, base, ada, bob, cat, storeFile;

before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttl-status-'));
  storeFile = path.join(dir, 'store.json');
  app = buildApp({ storeFile, identityProvider: createFakeIdp(identities), isTeamIdentity: teamOnly });
  base = await listen(app.server);
  ada = createBrowser(base);
  bob = createBrowser(base);
  cat = createBrowser(base);
  await ada.signIn('ada');
  await bob.signIn('bob');
  await cat.signIn('cat');
});

after(() => close(app.server));

async function newTask() {
  const res = await ada.request('/api/tasks', { method: 'POST', body: { title: 'T', description: 'D', assignee_id: 'idp|bob' } });
  return (await res.json()).task;
}

const setStatus = (browser, id, status) => browser.request(`/api/tasks/${id}/status`, { method: 'POST', body: { status } });

test('the creator and the assignee can set each allowed status, and each change is stored (AC-005)', async () => {
  const task = await newTask();
  for (const [who, status] of [[ada, 'In Progress'], [bob, 'Done'], [bob, 'To Do'], [ada, 'Done']]) {
    const res = await setStatus(who, task.id, status);
    assert.equal(res.status, 200);
    assert.equal((await res.json()).task.status, status);
    // Stored durably: a fresh store instance on the same file sees it.
    assert.equal(createStore({ file: storeFile }).getTask(task.id).status, status);
  }
});

test('any other status value is rejected and the status is unchanged', async () => {
  const task = await newTask();
  for (const bad of ['Blocked', 'done', '', null, 3, ['Done']]) {
    const res = await setStatus(ada, task.id, bad);
    assert.equal(res.status, 400, JSON.stringify(bad));
  }
  assert.equal(app.store.getTask(task.id).status, 'To Do');
});

test('a team member who is neither creator nor assignee is refused and the status is unchanged (AC-006)', async () => {
  const task = await newTask();
  const res = await setStatus(cat, task.id, 'Done');
  assert.ok([403, 404].includes(res.status));
  assert.ok(!(await res.text()).includes('"title"'));
  assert.equal(app.store.getTask(task.id).status, 'To Do');
});

test('the check uses the session identity and stored task and holds for direct API requests (P-002)', async () => {
  const task = await newTask();
  const res = await cat.request(`/api/tasks/${task.id}/status`, {
    method: 'POST',
    body: { status: 'Done', assignee_id: 'idp|cat', requester: 'idp|bob' },
    headers: { 'x-user-id': 'idp|bob' },
  });
  assert.ok([403, 404].includes(res.status));
  assert.equal(app.store.getTask(task.id).status, 'To Do');
  assert.equal(app.store.getTask(task.id).assignee_id, 'idp|bob');

  const anon = await setStatus(createBrowser(base), task.id, 'Done');
  assert.equal(anon.status, 401);
  assert.equal(app.store.getTask(task.id).status, 'To Do');
});

test('after reassignment the former assignee loses the right to change status', async () => {
  const task = await newTask();
  await ada.request(`/api/tasks/${task.id}/assignee`, { method: 'POST', body: { assignee_id: 'idp|cat' } });
  const res = await setStatus(bob, task.id, 'Done');
  assert.ok([403, 404].includes(res.status));
  assert.equal(app.store.getTask(task.id).status, 'To Do');
  assert.equal((await setStatus(cat, task.id, 'In Progress')).status, 200);
});
