// ISS-007: change status, last save wins (FR-014 to FR-017, FR-019).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDataAccess } from '../src/lib/db/data.js';
import { SQL } from '../src/lib/db/statements.js';
import { createTaskService, MESSAGES } from '../src/lib/tasks/task-service.js';
import { FakeDb } from './helpers/fake-db.js';

async function setup() {
  const db = new FakeDb();
  const tasks = createTaskService(createDataAccess(db));
  const { task } = await tasks.create({ title: 'Prepare report', description: 'Q4 figures' });
  return { db, tasks, id: task.id };
}

test('only todo, in_progress and done are accepted (AC-015)', async () => {
  const { db, tasks, id } = await setup();
  const writes = db.writes;
  for (const bad of ['archived', 'DONE', 'To do', '', undefined, null, 'todo ']) {
    const r = await tasks.changeStatus(id, bad);
    assert.deepEqual(r, { ok: false, fieldError: MESSAGES.statusInvalid });
  }
  assert.equal(db.writes, writes);
  assert.equal((await tasks.detail(id)).status, 'todo');
});

test('any status can change to either other one, including back from done (AC-016)', async () => {
  const { tasks, id } = await setup();
  for (const next of ['in_progress', 'done', 'todo', 'done', 'in_progress', 'todo']) {
    assert.deepEqual(await tasks.changeStatus(id, next), { ok: true, status: next, changed: true });
    assert.equal((await tasks.detail(id)).status, next);
    assert.equal((await tasks.list())[0].status, next);
  }
});

test('selecting the current status writes nothing (AC-017)', async () => {
  const { db, tasks, id } = await setup();
  await tasks.changeStatus(id, 'in_progress');
  const before = { ...db.tasks[0] };
  const writes = db.writes;
  assert.deepEqual(await tasks.changeStatus(id, 'in_progress'), { ok: true, status: 'in_progress', changed: false });
  assert.equal(db.writes, writes);
  assert.deepEqual(db.tasks[0], before);
});

test('the change is one unconditional UPDATE; two tabs end with the last save (AC-018)', async () => {
  const { db, tasks, id } = await setup();
  assert.equal(SQL.UPDATE_TASK_STATUS, 'UPDATE task SET status = $1 WHERE id = $2');
  // Tab 1 and tab 2 both loaded the task while it was "To do".
  const tab1 = await tasks.changeStatus(id, 'in_progress');
  const tab2 = await tasks.changeStatus(id, 'done');
  assert.equal(tab1.ok && tab2.ok, true, 'no conflict warning');
  assert.equal((await tasks.detail(id)).status, 'done');
  const updates = db.log.filter((e) => e.text === SQL.UPDATE_TASK_STATUS);
  assert.deepEqual(updates.map((u) => u.params), [['in_progress', id], ['done', id]]);
});

test('a forced database failure returns the save error and keeps the stored status (AC-022, P-005)', async () => {
  const { db, tasks, id } = await setup();
  db.fail((text) => text === SQL.UPDATE_TASK_STATUS);
  assert.deepEqual(await tasks.changeStatus(id, 'done'), {
    ok: false, saveError: 'Could not save. Please try again.', status: 'done',
  });
  db.fail();
  assert.equal((await tasks.changeStatus(id, 'done')).saveError, MESSAGES.saveFailed);
  db.restore();
  assert.equal((await tasks.detail(id)).status, 'todo');
});

test('an unknown task is not found and nothing is written', async () => {
  const { db, tasks } = await setup();
  const writes = db.writes;
  assert.deepEqual(await tasks.changeStatus('00000000-0000-4000-8000-000000000000', 'done'), { ok: false, notFound: true });
  assert.deepEqual(await tasks.changeStatus('nope', 'done'), { ok: false, notFound: true });
  assert.equal(db.writes, writes);
});
