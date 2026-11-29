// System tests: tasks persist between sessions and across server restarts.
// FR-011, AC-008, AC-010 (sandbox run). TC-014, TC-015.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { startServer, stopServer, tempStoreFile, createBrowser, signedIn, ID } from './harness.mjs';

const shape = (t) => ({ id: t.id, title: t.title, description: t.description, creator: t.creator, assignee: t.assignee, status: t.status });

test('TC-014 after sign-out and a new browser session, every task is unchanged (AC-008, FR-011)', async () => {
  const server = await startServer(tempStoreFile('persist-session'));
  try {
    const ada = await signedIn(server.base, 'ada');
    await signedIn(server.base, 'bob');
    const a = (await ada.createTask({ title: 'Persist me', description: 'Line one\nLine two — ünïcødé ✓', assignee_id: ID.bob })).data.task;
    const b = (await ada.createTask({ title: 'Unassigned one', description: '' })).data.task;
    await ada.setStatus(a.id, 'Done');
    await ada.setStatus(b.id, 'In Progress');
    const beforeList = (await ada.listTasks()).map(shape);
    await ada.signOut();
    assert.equal((await ada.json('/api/tasks')).status, 401);

    const again = await signedIn(server.base, 'ada');
    assert.deepEqual((await again.listTasks()).map(shape), beforeList);
  } finally {
    await stopServer(server);
  }
});

test('TC-015 tasks survive a hard server restart and read back unchanged in a new browser session (AC-008, AC-010, FR-011)', async () => {
  const storeFile = tempStoreFile('persist-restart');
  let server = await startServer(storeFile);
  let expected;
  try {
    const ada = await signedIn(server.base, 'ada');
    await signedIn(server.base, 'bob');
    // AC-010 in one run: create, assign, view with status, update status, sign out.
    const t = (await ada.createTask({ title: 'Quarterly report', description: 'Draft and circulate.' })).data.task;
    assert.equal((await ada.assign(t.id, ID.bob)).status, 200);
    const viewed = (await ada.listTasks()).find((x) => x.id === t.id);
    assert.equal(viewed.status, 'To Do');
    assert.equal((await ada.setStatus(t.id, 'In Progress')).status, 200);
    expected = shape((await ada.listTasks()).find((x) => x.id === t.id));
    assert.deepEqual(expected.assignee, { id: ID.bob, displayName: 'Bob' });
    await ada.signOut();
  } finally {
    await stopServer(server, 'SIGKILL');
  }

  assert.ok(fs.existsSync(storeFile), 'store file written');
  server = await startServer(storeFile);
  try {
    // Old sessions do not survive the restart; a new browser session signs in.
    const fresh = createBrowser(server.base);
    assert.equal((await fresh.json('/api/tasks')).status, 401);
    const ada = await signedIn(server.base, 'ada');
    const list = (await ada.listTasks()).map(shape);
    assert.deepEqual(list, [expected]);
    const bob = await signedIn(server.base, 'bob');
    assert.deepEqual((await bob.listTasks()).map(shape), [expected]);
    // Permissions still hold on the reloaded data.
    assert.equal((await bob.setStatus(expected.id, 'Done')).status, 200);
    assert.ok([403, 404].includes((await bob.assign(expected.id, ID.ada)).status));
  } finally {
    await stopServer(server);
  }
});

test('TC-015 the store has no route from the browser (NFR-002)', async () => {
  const storeFile = tempStoreFile('persist-route');
  const server = await startServer(storeFile);
  try {
    const ada = await signedIn(server.base, 'ada');
    await ada.createTask({ title: 'Hidden store content', description: 'x' });
    for (const p of ['/data/store.json', '/store.json', '/../data/store.json', '/%2e%2e/data/store.json', '/src/store.mjs', '/api/store', '/main.mjs']) {
      const r = await ada.json(p);
      assert.notEqual(r.status, 200, p);
      assert.ok(!r.text.includes('Hidden store content'), p);
    }
  } finally {
    await stopServer(server);
  }
});
