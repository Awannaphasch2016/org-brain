// System tests: the task list and its visibility filter. FR-009, FR-010.
// AC-007. TC-012, TC-013.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, stopServer, tempStoreFile, signedIn, ID } from './harness.mjs';

let server, base, ada, bob, cat, t1, t2, t3, t4;

before(async () => {
  server = await startServer(tempStoreFile('visibility'));
  base = server.base;
  ada = await signedIn(base, 'ada');
  bob = await signedIn(base, 'bob');
  cat = await signedIn(base, 'cat');
  // AC-007: T1 created by A; T2 assigned to A by B; T3 created by B, assigned to C.
  t1 = (await ada.createTask({ title: 'T1 by Ada', description: 'one' })).data.task;
  t2 = (await bob.createTask({ title: 'T2 for Ada', description: 'two', assignee_id: ID.ada })).data.task;
  t3 = (await bob.createTask({ title: 'T3 Bob to Cat', description: 'three', assignee_id: ID.cat })).data.task;
  // T4 created by A and assigned to C: A still sees it as creator.
  t4 = (await ada.createTask({ title: 'T4 Ada to Cat', description: 'four', assignee_id: ID.cat })).data.task;
  await bob.setStatus(t2.id, 'In Progress');
});

after(() => stopServer(server));

test('TC-012 the list shows exactly the tasks the member created or is assigned to, with title, description, assignee and status (AC-007, FR-009)', async () => {
  const list = await ada.listTasks();
  assert.deepEqual(list.map((t) => t.id).sort(), [t1.id, t2.id, t4.id].sort());
  const byId = Object.fromEntries(list.map((t) => [t.id, t]));
  assert.deepEqual(
    { title: byId[t1.id].title, description: byId[t1.id].description, assignee: byId[t1.id].assignee, status: byId[t1.id].status },
    { title: 'T1 by Ada', description: 'one', assignee: null, status: 'To Do' },
  );
  assert.deepEqual(
    { title: byId[t2.id].title, description: byId[t2.id].description, assignee: byId[t2.id].assignee, status: byId[t2.id].status },
    { title: 'T2 for Ada', description: 'two', assignee: { id: ID.ada, displayName: 'Ada' }, status: 'In Progress' },
  );
  assert.deepEqual(byId[t4.id].assignee, { id: ID.cat, displayName: 'Cat' });

  assert.deepEqual((await bob.listTasks()).map((t) => t.id).sort(), [t2.id, t3.id].sort());
  assert.deepEqual((await cat.listTasks()).map((t) => t.id).sort(), [t3.id, t4.id].sort());
});

test('TC-013 a task the member neither created nor is assigned to never appears, even through direct API requests (AC-007, FR-010)', async () => {
  const probes = [
    '/api/tasks',
    `/api/tasks?member=${encodeURIComponent(ID.bob)}`,
    `/api/tasks?creator_id=${encodeURIComponent(ID.bob)}&assignee_id=${encodeURIComponent(ID.cat)}`,
    '/api/tasks?all=true',
    `/api/tasks/${t3.id}`,
  ];
  for (const p of probes) {
    const r = await ada.json(p);
    assert.ok(!r.text.includes(t3.id), p);
    assert.ok(!r.text.includes('T3 Bob to Cat'), p);
  }
  const spoofHeader = await ada.json('/api/tasks', { headers: { 'x-user-id': ID.bob, cookie: [...ada.jar].map(([k, v]) => `${k}=${v}`).join('; ') } });
  assert.ok(!spoofHeader.text.includes(t3.id));

  // Acting on T3 does not reveal it either.
  for (const r of [await ada.setStatus(t3.id, 'Done'), await ada.assign(t3.id, ID.ada)]) {
    assert.ok([403, 404].includes(r.status));
    assert.ok(!r.text.includes('T3 Bob to Cat'));
  }
  assert.equal((await bob.listTasks()).find((t) => t.id === t3.id).status, 'To Do');

  // A member with no tasks gets an empty list.
  const dan = await signedIn(base, 'dan');
  assert.deepEqual(await dan.listTasks(), []);
});
