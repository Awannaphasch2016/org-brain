// ISS-004 acceptance: assign and reassign (creator only) and the I-005 member list.
// FR-005, FR-006, AC-003, AC-004, P-002.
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

before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttl-assign-'));
  app = buildApp({ storeFile: path.join(dir, 'store.json'), identityProvider: createFakeIdp(identities), isTeamIdentity: teamOnly });
  base = await listen(app.server);
  ada = createBrowser(base);
  bob = createBrowser(base);
  cat = createBrowser(base);
  await ada.signIn('ada');
  await bob.signIn('bob');
  await cat.signIn('cat');
});

after(() => close(app.server));

async function newTask(browser, extra = {}) {
  const res = await browser.request('/api/tasks', { method: 'POST', body: { title: 'T', description: 'D', ...extra } });
  return (await res.json()).task;
}

const assign = (browser, id, assignee_id) => browser.request(`/api/tasks/${id}/assignee`, { method: 'POST', body: { assignee_id } });

test('the creator assigns a task to one team member and later reassigns it; at most one assignee (AC-003)', async () => {
  const task = await newTask(ada);
  const r1 = await assign(ada, task.id, 'idp|bob');
  assert.equal(r1.status, 200);
  assert.deepEqual((await r1.json()).task.assignee, { id: 'idp|bob', displayName: 'Bob' });
  assert.equal(app.store.getTask(task.id).assignee_id, 'idp|bob');

  const r2 = await assign(ada, task.id, 'idp|cat');
  assert.equal(r2.status, 200);
  const stored = app.store.getTask(task.id);
  assert.equal(stored.assignee_id, 'idp|cat');
  assert.equal(typeof stored.assignee_id, 'string', 'one assignee, not a list');

  // A list of assignees is not accepted.
  const many = await assign(ada, task.id, ['idp|bob', 'idp|cat']);
  assert.equal(many.status, 400);
  assert.equal(app.store.getTask(task.id).assignee_id, 'idp|cat');
});

test('the assignee (not the creator) is refused and the assignee is unchanged (AC-004)', async () => {
  const task = await newTask(ada, { assignee_id: 'idp|bob' });
  const res = await assign(bob, task.id, 'idp|bob');
  assert.equal(res.status, 403);
  const res2 = await assign(bob, task.id, 'idp|cat');
  assert.equal(res2.status, 403);
  assert.equal(app.store.getTask(task.id).assignee_id, 'idp|bob');
});

test('any other team member is refused and the assignee is unchanged (AC-004)', async () => {
  const task = await newTask(ada, { assignee_id: 'idp|bob' });
  const res = await assign(cat, task.id, 'idp|cat');
  assert.ok([403, 404].includes(res.status));
  assert.ok(!(await res.text()).includes('"title"'));
  assert.equal(app.store.getTask(task.id).assignee_id, 'idp|bob');
});

test('the check uses the session identity and stored task, not client-supplied values (P-002)', async () => {
  const task = await newTask(ada, { assignee_id: 'idp|bob' });
  // Direct API request from Cat claiming to be the creator.
  const res = await cat.request(`/api/tasks/${task.id}/assignee`, {
    method: 'POST',
    body: { assignee_id: 'idp|cat', creator_id: 'idp|ada', requester: 'idp|ada' },
    headers: { 'x-user-id': 'idp|ada' },
  });
  assert.ok([403, 404].includes(res.status));
  assert.equal(app.store.getTask(task.id).assignee_id, 'idp|bob');
  // Without a session, refused with no change.
  const anon = await assign(createBrowser(base), task.id, 'idp|cat');
  assert.equal(anon.status, 401);
  assert.equal(app.store.getTask(task.id).assignee_id, 'idp|bob');
});

test('assignment to a non-member or unknown task is rejected', async () => {
  const task = await newTask(ada);
  assert.equal((await assign(ada, task.id, 'idp|stranger')).status, 400);
  assert.equal(app.store.getTask(task.id).assignee_id, null);
  assert.equal((await assign(ada, 'no-such-task', 'idp|bob')).status, 404);
});

test('I-005 returns assignable team members with only id and display name, to signed-in members only', async () => {
  const res = await bob.request('/api/members');
  assert.equal(res.status, 200);
  const { members } = await res.json();
  assert.deepEqual(members, [
    { id: 'idp|ada', displayName: 'Ada' },
    { id: 'idp|bob', displayName: 'Bob' },
    { id: 'idp|cat', displayName: 'Cat' },
  ]);
  for (const m of members) assert.deepEqual(Object.keys(m).sort(), ['displayName', 'id']);
  const anon = await createBrowser(base).request('/api/members');
  assert.equal(anon.status, 401);
  assert.ok(!(await anon.text()).includes('Ada'));
});
