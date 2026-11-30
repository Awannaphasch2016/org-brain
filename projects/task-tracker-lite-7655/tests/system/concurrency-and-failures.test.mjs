// TC-023 to TC-025: last save wins across tabs, and failed saves store nothing.
// FR-017, FR-019 (ISS-002, ISS-006, ISS-007, ISS-009). Proof P-005.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signedInUat } from './support/harness.mjs';

const SAVE_ERROR = 'Could not save. Please try again.';

test('TC-023 two tabs: "In progress" then "Done" ends as "Done" with no conflict warning (AC-018)', async () => {
  const { env, browser } = await signedInUat();
  await browser.createTask('Shared');
  const id = env.storedTasks()[0].id;
  // Both tabs of the same browser open the detail while it is "To do".
  const tab1 = await browser.open(`/tasks/${id}`);
  const tab2 = await browser.open(`/tasks/${id}`);
  assert.equal(tab1.task.status, 'todo');
  assert.equal(tab2.task.status, 'todo');

  const first = await browser.setStatus(id, 'in_progress');
  const second = await browser.setStatus(id, 'done');
  for (const r of [first, second]) {
    assert.equal(r.actionResult.saved, true);
    assert.equal(r.actionResult.formError, null, 'no warning');
  }
  assert.equal((await browser.open(`/tasks/${id}`)).task.statusLabel, 'Done');
  assert.equal((await browser.open('/')).list.items[0].statusLabel, 'Done');
});

test('TC-023 two tabs in the reverse order: the later save wins again', async () => {
  const { env, browser } = await signedInUat();
  await browser.createTask('Shared');
  const id = env.storedTasks()[0].id;
  await browser.setStatus(id, 'done');
  await browser.setStatus(id, 'in_progress');
  assert.equal(env.storedTasks()[0].status, 'in_progress');
});

test('TC-024 a failed task save shows the save error, keeps the input, and stores nothing (AC-021)', async () => {
  const { env, browser } = await signedInUat();
  await browser.createTask('Existing');
  env.db.goDown((sql) => /^INSERT INTO task/.test(sql));
  const r = await browser.createTask('Prepare report', 'Q4 figures');
  assert.equal(r.path, '/tasks/new', 'not shown as saved: stays on the form');
  assert.equal(r.actionResult.formError, SAVE_ERROR);
  assert.deepEqual(r.actionResult.values, { title: 'Prepare report', description: 'Q4 figures' });
  env.db.comeBack();
  const list = await browser.open('/');
  assert.deepEqual(list.list.items.map((i) => i.title), ['Existing']);
  assert.equal(env.storedTasks().length, 1);
});

test('TC-024 a fully unreachable store during save gives the same message after the session check', async () => {
  const { env, browser } = await signedInUat();
  // The session check passes, then every task statement fails.
  env.db.goDown((sql) => /task/.test(sql));
  const r = await browser.createTask('Prepare report', 'Q4 figures');
  assert.equal(r.actionResult.formError, SAVE_ERROR);
  env.db.comeBack();
  assert.equal(env.storedTasks().length, 0);
});

test('TC-025 a failed status save shows the save error, keeps the selection, and keeps the stored status (AC-022)', async () => {
  const { env, browser } = await signedInUat();
  await browser.createTask('Fragile');
  const id = env.storedTasks()[0].id;
  env.db.goDown((sql) => /^UPDATE task/.test(sql));
  const r = await browser.setStatus(id, 'done');
  assert.equal(r.actionResult.saved, false, 'not shown as saved');
  assert.equal(r.actionResult.formError, SAVE_ERROR);
  assert.equal(r.actionResult.status, 'done', 'the selection stays');
  env.db.comeBack();
  assert.equal((await browser.open(`/tasks/${id}`)).task.statusLabel, 'To do');
  assert.equal(env.storedTasks()[0].status, 'todo');

  // Failure while reading the current status is handled the same way.
  env.db.goDown((sql) => /FROM task WHERE id/.test(sql));
  const r2 = await browser.setStatus(id, 'in_progress');
  assert.equal(r2.actionResult.formError, SAVE_ERROR);
  env.db.comeBack();
  assert.equal(env.storedTasks()[0].status, 'todo');
});
