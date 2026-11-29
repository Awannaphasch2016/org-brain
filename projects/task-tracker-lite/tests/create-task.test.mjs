// ISS-003 acceptance: create task command (FR-002, FR-003, FR-004).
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
};

let app, base, storeFile;

before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttl-create-'));
  storeFile = path.join(dir, 'store.json');
  app = buildApp({ storeFile, identityProvider: createFakeIdp(identities), isTeamIdentity: teamOnly });
  base = await listen(app.server);
  // Bob has signed in once, so he is a known team member who can be assigned.
  await createBrowser(base).signIn('bob');
});

after(() => close(app.server));

test('a signed-in team member creates a task with title and description; creator from session; status To Do', async () => {
  const ada = createBrowser(base);
  await ada.signIn('ada');
  const res = await ada.request('/api/tasks', { method: 'POST', body: { title: 'Write report', description: 'Quarterly summary' } });
  assert.equal(res.status, 201);
  const { task } = await res.json();
  assert.equal(task.title, 'Write report');
  assert.equal(task.description, 'Quarterly summary');
  assert.deepEqual(task.creator, { id: 'idp|ada', displayName: 'Ada' });
  assert.equal(task.assignee, null);
  assert.equal(task.status, 'To Do');

  const stored = app.store.getTask(task.id);
  assert.equal(stored.creator_id, 'idp|ada');
  assert.equal(stored.status, 'To Do');
});

test('creator is never taken from the client, and a client-supplied status is ignored', async () => {
  const ada = createBrowser(base);
  await ada.signIn('ada');
  const res = await ada.request('/api/tasks', {
    method: 'POST',
    body: { title: 'Spoof', description: 'x', creator_id: 'idp|bob', creator: { id: 'idp|bob' }, status: 'Done' },
  });
  assert.equal(res.status, 201);
  const { task } = await res.json();
  const stored = app.store.getTask(task.id);
  assert.equal(stored.creator_id, 'idp|ada');
  assert.equal(stored.status, 'To Do');
});

test('an optional assignee can be set at creation', async () => {
  const ada = createBrowser(base);
  await ada.signIn('ada');
  const res = await ada.request('/api/tasks', { method: 'POST', body: { title: 'Review', description: 'PR', assignee_id: 'idp|bob' } });
  assert.equal(res.status, 201);
  const { task } = await res.json();
  assert.deepEqual(task.assignee, { id: 'idp|bob', displayName: 'Bob' });
  assert.equal(app.store.getTask(task.id).assignee_id, 'idp|bob');
});

test('invalid input is rejected with no state change', async () => {
  const ada = createBrowser(base);
  await ada.signIn('ada');
  const before = fs.readFileSync(storeFile, 'utf8');
  for (const body of [{ description: 'no title' }, { title: '   ' }, { title: 'x', assignee_id: 'idp|stranger' }]) {
    const res = await ada.request('/api/tasks', { method: 'POST', body });
    assert.equal(res.status, 400, JSON.stringify(body));
  }
  const notJson = await ada.request('/api/tasks', { method: 'POST', body: 'title=x', headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  assert.equal(notJson.status, 415);
  assert.equal(fs.readFileSync(storeFile, 'utf8'), before);
});

test('a request without a session is refused with no state change', async () => {
  const before = fs.readFileSync(storeFile, 'utf8');
  const anon = createBrowser(base);
  const res = await anon.request('/api/tasks', { method: 'POST', body: { title: 'Anon', description: 'x' } });
  assert.equal(res.status, 401);
  assert.equal(fs.readFileSync(storeFile, 'utf8'), before);
});
