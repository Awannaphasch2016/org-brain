// TC-013 to TC-020: create, list, detail and change status as the signed-in user.
// FR-008 to FR-016 (ISS-006, ISS-007, ISS-009).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINUTE, signedInUat } from './support/harness.mjs';

const items = (page) => page.list.items.map((i) => [i.title, i.statusLabel]);

test('TC-013 create "Prepare report" / "Q4 figures": listed as To do; detail shows description and creation date (AC-008)', async () => {
  const { env, browser } = await signedInUat();
  const created = env.time;
  const page = await browser.createTask('Prepare report', 'Q4 figures');
  assert.equal(page.path, '/', 'saving returns to the list');
  assert.deepEqual(items(page), [['Prepare report', 'To do']]);

  const detail = await browser.open(page.list.items[0].href);
  assert.equal(detail.task.title, 'Prepare report');
  assert.equal(detail.task.description, 'Q4 figures');
  assert.equal(detail.task.statusLabel, 'To do');
  assert.equal(detail.task.createdAtIso, new Date(created).toISOString());
  assert.equal(detail.task.createdAtText, '1 Dec 2026, 09:00 UTC');
});

test('TC-014 an empty or space-only title is refused next to the title field, input kept, nothing saved (AC-009)', async () => {
  const { env, browser } = await signedInUat();
  for (const title of ['', '     ']) {
    const r = await browser.createTask(title, 'some description');
    assert.equal(r.path, '/tasks/new', 'stays on the form');
    assert.ok(r.actionResult.fieldErrors.title, 'message for the title field');
    assert.equal(r.actionResult.fieldErrors.description, undefined);
    assert.deepEqual(r.actionResult.values, { title, description: 'some description' });
  }
  assert.equal(env.storedTasks().length, 0);
  assert.equal((await browser.open('/')).list.empty, true);
});

test('TC-015 title length boundaries 1, 200 and 201 characters after trimming (AC-010)', async () => {
  const { env, browser } = await signedInUat();
  const t201 = 'a'.repeat(201);
  const r = await browser.createTask(t201);
  assert.ok(r.actionResult.fieldErrors.title);
  assert.equal(r.actionResult.values.title, t201);
  assert.equal(env.storedTasks().length, 0);

  assert.equal((await browser.createTask('b'.repeat(200))).path, '/');
  assert.equal((await browser.createTask('c')).path, '/');
  // Spaces around the title do not count.
  assert.equal((await browser.createTask(`   ${'d'.repeat(200)}   `)).path, '/');
  // Characters, not UTF-16 code units: 200 emoji is 200 characters.
  assert.equal((await browser.createTask('😀'.repeat(200))).path, '/');
  assert.ok((await browser.createTask('😀'.repeat(201))).actionResult.fieldErrors.title);

  const stored = env.storedTasks().map((t) => [...t.title].length);
  assert.deepEqual(stored, [200, 1, 200, 200]);
});

test('TC-016 description: empty and 2000 accepted, 2001 refused next to the description field (AC-011)', async () => {
  const { env, browser } = await signedInUat();
  const d2001 = 'x'.repeat(2001);
  const r = await browser.createTask('Valid title', d2001);
  assert.equal(r.path, '/tasks/new');
  assert.ok(r.actionResult.fieldErrors.description);
  assert.equal(r.actionResult.fieldErrors.title, undefined);
  assert.deepEqual(r.actionResult.values, { title: 'Valid title', description: d2001 });
  assert.equal(env.storedTasks().length, 0);

  assert.equal((await browser.createTask('Empty description', '')).path, '/');
  assert.equal((await browser.createTask('Max description', 'y'.repeat(2000))).path, '/');
  // A browser sends textarea line breaks as CRLF; 1000 line breaks are 1000 characters.
  assert.equal((await browser.createTask('Line breaks', '\r\n'.repeat(1000))).path, '/');
  const stored = env.storedTasks();
  assert.equal(stored.length, 3);
  assert.equal(stored.find((t) => t.title === 'Max description').description.length, 2000);

  const id = stored.find((t) => t.title === 'Empty description').id;
  assert.equal((await browser.open(`/tasks/${id}`)).task.description, '');
});

test('TC-017 the list shows every task newest first with its current status (AC-012)', async () => {
  const { env, browser } = await signedInUat();
  for (const t of ['A', 'B', 'C']) {
    await browser.createTask(t);
    env.advance(MINUTE);
  }
  const byTitle = Object.fromEntries(env.storedTasks().map((t) => [t.title, t.id]));
  await browser.setStatus(byTitle.A, 'done');
  await browser.setStatus(byTitle.B, 'in_progress');
  assert.deepEqual(items(await browser.open('/')), [['C', 'To do'], ['B', 'In progress'], ['A', 'Done']]);
});

test('TC-018 empty list shows "No tasks yet" and a link that opens the create form (AC-013)', async () => {
  const { browser } = await signedInUat();
  const page = await browser.open('/');
  assert.equal(page.list.empty, true);
  assert.equal(page.list.emptyText, 'No tasks yet');
  const form = await browser.open(page.list.createHref);
  assert.equal(form.path, '/tasks/new');
  assert.equal(form.createForm, true);
});

test('TC-019 selecting a task opens its detail; an unknown id is not found (AC-014)', async () => {
  const { browser } = await signedInUat();
  await browser.createTask('First', 'one');
  const list = await browser.createTask('Second', 'two');
  const second = list.list.items[0];
  const detail = await browser.open(second.href);
  assert.equal(detail.path, second.href);
  assert.deepEqual(
    [detail.task.title, detail.task.description, detail.task.statusLabel],
    ['Second', 'two', 'To do'],
  );
  assert.ok(detail.task.createdAtText);
  assert.equal((await browser.open('/tasks/00000000-0000-4000-8000-000000000000')).status, 404);
  assert.equal((await browser.open('/tasks/not-a-uuid')).status, 404);
});

test('TC-020 every transition between the three statuses, shown in list and detail (AC-016)', async () => {
  const { env, browser } = await signedInUat();
  await browser.createTask('Cycle');
  const id = env.storedTasks()[0].id;
  for (const [status, label] of [['in_progress', 'In progress'], ['done', 'Done'], ['todo', 'To do'], ['done', 'Done'], ['in_progress', 'In progress'], ['todo', 'To do'], ['in_progress', 'In progress'], ['done', 'Done']]) {
    const r = await browser.setStatus(id, status);
    assert.equal(r.actionResult.saved, true);
    assert.equal(r.actionResult.formError, null);
    assert.equal((await browser.open('/')).list.items[0].statusLabel, label);
    assert.equal((await browser.open(`/tasks/${id}`)).task.statusLabel, label);
    assert.equal(env.storedTasks()[0].status, status);
  }
});

test('TC-021 only "To do", "In progress" and "Done" are accepted; any other value is refused without a write (AC-015)', async () => {
  const { env, browser } = await signedInUat();
  await browser.createTask('Statuses');
  const id = env.storedTasks()[0].id;
  for (const bad of ['blocked', 'Done', 'TODO', '', 'cancelled', "done'; DROP TABLE task;--"]) {
    const writes = env.db.statements.length;
    const r = await browser.setStatus(id, bad);
    assert.equal(r.actionResult.saved, false, bad);
    assert.ok(r.actionResult.formError, bad);
    assert.ok(!env.db.statements.slice(writes).some((s) => /^UPDATE task/.test(s.text)), `${bad} wrote`);
  }
  assert.equal(env.storedTasks()[0].status, 'todo');
});

test('TC-022 selecting the current status changes nothing (AC-017)', async () => {
  const { env, browser } = await signedInUat();
  await browser.createTask('Same', 'unchanged');
  const id = env.storedTasks()[0].id;
  await browser.setStatus(id, 'in_progress');
  const before = env.storedTasks();
  const n = env.db.statements.length;
  const r = await browser.setStatus(id, 'in_progress');
  assert.equal(r.actionResult.saved, true);
  assert.equal(r.actionResult.changed, false);
  assert.ok(!env.db.statements.slice(n).some((s) => /^UPDATE task/.test(s.text)), 'no task write');
  assert.deepEqual(env.storedTasks(), before);
  assert.equal((await browser.open(`/tasks/${id}`)).task.statusLabel, 'In progress');
});
