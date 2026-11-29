// System tests: create, assign and status change through the HTTP API of the
// running server. FR-002 to FR-008. AC-002 to AC-006.
// TC-005 to TC-011.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { startServer, stopServer, tempStoreFile, signedIn, ID } from './harness.mjs';

let server, base, storeFile, ada, bob, cat, dan;

before(async () => {
  storeFile = tempStoreFile('lifecycle');
  server = await startServer(storeFile);
  base = server.base;
  ada = await signedIn(base, 'ada');
  bob = await signedIn(base, 'bob');
  cat = await signedIn(base, 'cat');
  dan = await signedIn(base, 'dan');
});

after(() => stopServer(server));

async function find(browser, id) {
  return (await browser.listTasks()).find((t) => t.id === id);
}

async function newTask(owner, fields = {}) {
  const r = await owner.createTask({ title: `Task ${Math.random().toString(36).slice(2)}`, description: 'desc', ...fields });
  assert.equal(r.status, 201);
  return r.data.task;
}

test('TC-005 a signed-in member creates a task; it is listed with title, description, status To Do and that member as creator (AC-002)', async () => {
  const r = await ada.createTask({ title: 'Write release notes', description: 'Cover the sprint changes.' });
  assert.equal(r.status, 201);
  const t = r.data.task;
  assert.equal(t.title, 'Write release notes');
  assert.equal(t.description, 'Cover the sprint changes.');
  assert.equal(t.status, 'To Do');
  assert.deepEqual(t.creator, { id: ID.ada, displayName: 'Ada' });
  assert.equal(t.assignee, null);

  const listed = await find(ada, t.id);
  assert.deepEqual(
    { title: listed.title, description: listed.description, status: listed.status, creator: listed.creator, assignee: listed.assignee },
    { title: 'Write release notes', description: 'Cover the sprint changes.', status: 'To Do', creator: { id: ID.ada, displayName: 'Ada' }, assignee: null },
  );
});

test('TC-006 the creator is taken from the session and a new task always starts To Do, whatever the client sends (FR-002, FR-004)', async () => {
  const r = await ada.createTask({ title: 'Spoof attempt', description: 'd', creator_id: ID.bob, creator: { id: ID.bob }, status: 'Done', id: 'fixed-id' });
  assert.equal(r.status, 201);
  assert.equal(r.data.task.creator.id, ID.ada);
  assert.equal(r.data.task.status, 'To Do');
  assert.notEqual(r.data.task.id, 'fixed-id');
  // Bob, named as creator by the client, does not see the task.
  assert.equal(await find(bob, r.data.task.id), undefined);
});

test('TC-007 invalid create requests are refused and store nothing (FR-003)', async () => {
  const before = await ada.listTasks();
  const bad = [
    { title: '', description: 'x' },
    { title: '   ', description: 'x' },
    { description: 'no title' },
    { title: 'x', description: 42 },
    { title: 'x', description: 'y', assignee_id: 'org|nobody' },
  ];
  for (const body of bad) {
    const r = await ada.createTask(body);
    assert.equal(r.status, 400, JSON.stringify(body));
  }
  const notJson = await ada.json('/api/tasks', { method: 'POST', body: 'title=x', headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  assert.equal(notJson.status, 415);
  const broken = await ada.json('/api/tasks', { method: 'POST', body: '{"title":', headers: { 'content-type': 'application/json' } });
  assert.equal(broken.status, 400);
  assert.deepEqual(await ada.listTasks(), before);
});

test('TC-008 the creator assigns at creation and later, and reassigns; the task has exactly one assignee (AC-003, FR-005)', async () => {
  // Assign at creation.
  const atCreate = await newTask(ada, { assignee_id: ID.bob });
  assert.deepEqual(atCreate.assignee, { id: ID.bob, displayName: 'Bob' });
  assert.ok(await find(bob, atCreate.id), 'assignee sees the task');

  // AC-003: A assigns to B, later reassigns to C; exactly one assignee, C.
  const t = await newTask(ada);
  let r = await ada.assign(t.id, ID.bob);
  assert.equal(r.status, 200);
  assert.equal(r.data.task.assignee.id, ID.bob);
  r = await ada.assign(t.id, ID.cat);
  assert.equal(r.status, 200);
  const listed = await find(ada, t.id);
  assert.deepEqual(listed.assignee, { id: ID.cat, displayName: 'Cat' });
  assert.equal(await find(bob, t.id), undefined, 'former assignee no longer sees it');
  assert.ok(await find(cat, t.id), 'new assignee sees it');

  // Only one assignee can be expressed; an array or unknown member is refused.
  for (const value of [[ID.bob, ID.cat], 'org|nobody', null]) {
    const bad = await ada.assign(t.id, value);
    assert.equal(bad.status, 400, JSON.stringify(value));
  }
  assert.equal((await find(ada, t.id)).assignee.id, ID.cat);

  // The assignable list (I-005) gives only id and display name.
  const members = (await ada.json('/api/members')).data.members;
  for (const m of members) assert.deepEqual(Object.keys(m).sort(), ['displayName', 'id']);
  assert.deepEqual(members.map((m) => m.id).sort(), [ID.ada, ID.bob, ID.cat, ID.dan]);
});

test('TC-009 the assignee or any other member cannot change the assignee; it stays the same (AC-004, FR-006)', async () => {
  const t = await newTask(ada, { assignee_id: ID.bob });
  const before = fs.readFileSync(storeFile, 'utf8');

  const byAssignee = await bob.assign(t.id, ID.cat);
  assert.equal(byAssignee.status, 403);
  const byAssigneeSpoof = await bob.assign(t.id, ID.bob, { creator_id: ID.bob, requester: ID.ada });
  assert.equal(byAssigneeSpoof.status, 403);
  const byAssigneeHeader = await bob.json(`/api/tasks/${t.id}/assignee`, { method: 'PUT', body: { assignee_id: ID.dan }, headers: { 'x-user-id': ID.ada } });
  assert.equal(byAssigneeHeader.status, 403);

  // D has no relation to the task. The refusal does not disclose the task.
  const byOther = await dan.assign(t.id, ID.dan);
  assert.ok([403, 404].includes(byOther.status));
  assert.ok(!byOther.text.includes(t.title));

  assert.equal(fs.readFileSync(storeFile, 'utf8'), before, 'store unchanged');
  assert.deepEqual((await find(ada, t.id)).assignee, { id: ID.bob, displayName: 'Bob' });
  assert.deepEqual((await find(bob, t.id)).assignee, { id: ID.bob, displayName: 'Bob' });
});

test('TC-010 the creator and the assignee change status through every allowed value; each change is stored (AC-005, FR-007)', async () => {
  const t = await newTask(ada, { assignee_id: ID.bob });
  let r = await ada.setStatus(t.id, 'In Progress');
  assert.equal(r.status, 200);
  assert.equal((await find(bob, t.id)).status, 'In Progress');
  r = await bob.setStatus(t.id, 'Done');
  assert.equal(r.status, 200);
  assert.equal((await find(ada, t.id)).status, 'Done');
  r = await bob.setStatus(t.id, 'To Do');
  assert.equal(r.status, 200);
  assert.equal((await find(ada, t.id)).status, 'To Do');
  assert.equal((await find(bob, t.id)).status, 'To Do');

  // The creator alone (no assignee) can also set every status.
  const solo = await newTask(cat);
  for (const s of ['Done', 'In Progress', 'To Do']) {
    assert.equal((await cat.setStatus(solo.id, s)).status, 200, s);
    assert.equal((await find(cat, solo.id)).status, s);
  }
  const stored = JSON.parse(fs.readFileSync(storeFile, 'utf8'));
  assert.equal(stored.tasks[t.id].status, 'To Do');
});

test('TC-010 any status other than To Do, In Progress or Done is rejected and nothing changes (FR-007)', async () => {
  const t = await newTask(ada, { assignee_id: ID.bob });
  await ada.setStatus(t.id, 'In Progress');
  for (const s of ['Blocked', 'done', 'IN PROGRESS', '', null, 3, ['Done']]) {
    const r = await bob.setStatus(t.id, s);
    assert.equal(r.status, 400, JSON.stringify(s));
  }
  assert.equal((await find(ada, t.id)).status, 'In Progress');
});

test('TC-011 a member who is neither creator nor assignee cannot change status; it stays the same (AC-006, FR-008)', async () => {
  const t = await newTask(ada, { assignee_id: ID.bob });
  await ada.setStatus(t.id, 'In Progress');
  const before = fs.readFileSync(storeFile, 'utf8');

  for (const attempt of [
    () => dan.setStatus(t.id, 'Done'),
    () => dan.setStatus(t.id, 'Done', { creator_id: ID.dan, assignee_id: ID.dan }),
    () => dan.json(`/api/tasks/${t.id}/status`, { method: 'PUT', body: { status: 'Done' }, headers: { 'x-user-id': ID.ada } }),
  ]) {
    const r = await attempt();
    assert.ok([403, 404].includes(r.status), String(r.status));
    assert.ok(!r.text.includes(t.title));
  }
  assert.equal(fs.readFileSync(storeFile, 'utf8'), before, 'store unchanged');
  assert.equal((await find(ada, t.id)).status, 'In Progress');

  // A former assignee loses the right after reassignment.
  await ada.assign(t.id, ID.cat);
  const former = await bob.setStatus(t.id, 'Done');
  assert.ok([403, 404].includes(former.status));
  assert.equal((await find(ada, t.id)).status, 'In Progress');
  assert.equal((await cat.setStatus(t.id, 'Done')).status, 200);
});

test('TC-007 an action on a task id that does not exist is refused', async () => {
  for (const r of [await ada.assign('no-such-task', ID.bob), await ada.setStatus('no-such-task', 'Done')]) {
    assert.equal(r.status, 404);
  }
});
