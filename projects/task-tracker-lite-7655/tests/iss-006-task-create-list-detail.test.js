// ISS-006: task service create, list and detail (FR-008 to FR-011, FR-013, FR-019).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDataAccess } from '../src/lib/db/data.js';
import { createTaskService, MESSAGES } from '../src/lib/tasks/task-service.js';
import { STATUSES, STATUS_LABELS } from '../src/lib/tasks/status.js';
import { FakeDb } from './helpers/fake-db.js';

function setup(opts) {
  const db = new FakeDb(opts);
  return { db, tasks: createTaskService(createDataAccess(db)) };
}

test('a valid task is stored with status todo and its creation time (AC-008)', async () => {
  const { db, tasks } = setup();
  const r = await tasks.create({ title: 'Prepare report', description: 'Q4 figures' });
  assert.equal(r.ok, true);
  assert.equal(r.task.status, 'todo');
  assert.ok(r.task.createdAt instanceof Date);
  assert.equal(db.taskCount(), 1);
  const inserts = db.log.filter((e) => /^INSERT INTO task/.test(e.text));
  assert.equal(inserts.length, 1, 'one statement');
});

test('the title is trimmed and must be 1 to 200 characters (AC-009, AC-010)', async () => {
  const { db, tasks } = setup();
  for (const bad of ['', '   ', 'x'.repeat(201), ` ${'y'.repeat(201)} `]) {
    const r = await tasks.create({ title: bad, description: '' });
    assert.equal(r.ok, false);
    assert.equal(r.fieldErrors.title, MESSAGES.titleLength);
    assert.equal(r.values.title, bad, 'typed input kept');
  }
  assert.equal(db.taskCount(), 0, 'nothing stored');

  for (const good of ['a', 'x'.repeat(200), `  ${'z'.repeat(200)}  `]) {
    assert.equal((await tasks.create({ title: good })).ok, true);
  }
  const stored = (await tasks.list()).map((t) => t.title);
  assert.ok(stored.includes('z'.repeat(200)), 'stored trimmed');
});

test('characters are counted as characters, not UTF-16 units', async () => {
  const { tasks } = setup();
  assert.equal((await tasks.create({ title: '✅'.repeat(200) })).ok, true);
  assert.equal((await tasks.create({ title: '✅'.repeat(201) })).ok, false);
});

test('the description is optional and at most 2000 characters (AC-011)', async () => {
  const { db, tasks } = setup();
  const long = 'd'.repeat(2001);
  const r = await tasks.create({ title: 'Valid', description: long });
  assert.equal(r.ok, false);
  assert.equal(r.fieldErrors.description, MESSAGES.descriptionLength);
  assert.equal(r.fieldErrors.title, undefined);
  assert.equal(r.values.description, long);
  assert.equal(db.taskCount(), 0);

  assert.equal((await tasks.create({ title: 'Empty', description: '' })).ok, true);
  assert.equal((await tasks.create({ title: 'Max', description: 'd'.repeat(2000) })).ok, true);
  assert.equal((await tasks.create({ title: 'CRLF', description: 'a\r\n'.repeat(1000) })).ok, true);
  assert.equal(db.taskCount(), 3);
});

test('list returns every task newest first, ties broken by id (AC-012)', async () => {
  const { tasks } = setup();
  await tasks.create({ title: 'A' });
  await tasks.create({ title: 'B' });
  await tasks.create({ title: 'C' });
  assert.deepEqual((await tasks.list()).map((t) => t.title), ['C', 'B', 'A']);

  const sameTime = new Date('2026-11-30T09:00:00Z');
  const tied = setup({ now: () => sameTime });
  await tied.tasks.create({ title: 'X' });
  await tied.tasks.create({ title: 'Y' });
  const ids = (await tied.tasks.list()).map((t) => t.id);
  assert.deepEqual(ids, [...ids].sort().reverse());
});

test('detail returns title, description, status and creation date, or not found (AC-014)', async () => {
  const { tasks } = setup();
  const { task } = await tasks.create({ title: 'Prepare report', description: 'Q4 figures' });
  const d = await tasks.detail(task.id);
  assert.equal(d.title, 'Prepare report');
  assert.equal(d.description, 'Q4 figures');
  assert.equal(d.status, 'todo');
  assert.ok(d.createdAt instanceof Date);
  assert.equal(await tasks.detail('00000000-0000-4000-8000-000000000000'), null);
  assert.equal(await tasks.detail('not-a-uuid'), null);
  const { task: noDesc } = await tasks.create({ title: 'Book venue' });
  assert.equal((await tasks.detail(noDesc.id)).description, '');
});

test('a forced database failure returns the save error and stores nothing (AC-021, P-005)', async () => {
  const { db, tasks } = setup();
  db.fail();
  const r = await tasks.create({ title: 'Prepare report', description: 'Q4 figures' });
  assert.deepEqual(r, {
    ok: false,
    saveError: 'Could not save. Please try again.',
    values: { title: 'Prepare report', description: 'Q4 figures' },
  });
  db.restore();
  assert.equal(db.taskCount(), 0);
  assert.equal((await tasks.list()).length, 0);
});

test('the service has no edit or delete path', () => {
  const { tasks } = setup();
  assert.deepEqual(Object.keys(tasks).sort(), ['changeStatus', 'create', 'detail', 'list']);
  assert.deepEqual([...STATUSES], ['todo', 'in_progress', 'done']);
  assert.deepEqual({ ...STATUS_LABELS }, { todo: 'To do', in_progress: 'In progress', done: 'Done' });
});
