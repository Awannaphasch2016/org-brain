// ISS-014: per-task status change (FR-008, FR-009, FR-012, FR-023).
import { captureLog, renderText, findAll } from './helpers/stubs.mjs';
import { freshApp, signIn, form, addTask } from './helpers/app.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { default: HomePage } = await import('../src/app/page.js');
const { setStatusAction } = await import('../src/app/actions.js');
const { redirectTarget } = await import('next/navigation');

const home = (q = {}) => HomePage({ searchParams: Promise.resolve(q) });

async function submit(fields) {
  try {
    await setStatusAction(form(fields));
    assert.fail('the action always redirects');
  } catch (e) {
    const to = redirectTarget(e);
    if (to) return to;
    throw e;
  }
}

function rowOf(tree, id) {
  return findAll(tree, (n) => n.type === 'li' && n.props['data-task-id'] === id)[0];
}

test('each row has a "Status" select and an "Update status" button; selection alone changes nothing', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Write SRS' });
  const row = rowOf(await home(), id);
  const statusForm = findAll(row, (n) => n.type === 'form')[0];
  assert.equal(statusForm.props.action, setStatusAction);
  const select = findAll(statusForm, (n) => n.type === 'select')[0];
  assert.equal(select.props.name, 'status');
  assert.equal(select.props.defaultValue, 'todo');
  assert.ok(!Object.keys(select.props).some((k) => /^on/.test(k)), 'no change handler: nothing happens on selection alone');
  const label = findAll(statusForm, (n) => n.type === 'label')[0];
  assert.equal(renderText(label), 'Status');
  assert.equal(label.props.htmlFor, select.props.id);
  assert.deepEqual(findAll(select, (n) => n.type === 'option').map((o) => [o.props.value, renderText(o)]), [['todo', 'To do'], ['in_progress', 'In progress'], ['done', 'Done']]);
  const button = findAll(statusForm, (n) => n.type === 'button')[0];
  assert.equal(renderText(button), 'Update status');
  assert.equal(button.props.type, 'submit');
  assert.equal(findAll(statusForm, (n) => n.props?.name === 'id')[0].props.value, id);
});

test('submitting a new status stores and shows it (AC-007, AC-008)', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Write SRS' });
  assert.equal(await submit({ id, status: 'in_progress' }), '/');
  assert.ok(renderText(rowOf(await home(), id)).includes('In progress'));
  assert.equal(await submit({ id, status: 'done' }), '/');
  assert.equal(db.tasks.get(id).status, 'done');
  assert.ok(renderText(rowOf(await home(), id)).includes('Status: Done'));
});

test('a value outside the three statuses goes to /?notice=status_not_allowed and the stored status is shown (AC-009)', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Write SRS', status: 'in_progress' });
  assert.equal(await submit({ id, status: 'archived' }), '/?notice=status_not_allowed');
  assert.equal(db.tasks.get(id).status, 'in_progress');
  const tree = await home({ notice: 'status_not_allowed' });
  assert.ok(renderText(tree).includes('This status is not allowed'));
  assert.ok(renderText(rowOf(tree, id)).includes('Status: In progress'));
});

test('a task deleted meanwhile gives "This task no longer exists" (AC-014)', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Write SRS' });
  db.tasks.delete(id);
  assert.equal(await submit({ id, status: 'done' }), '/?notice=gone');
  assert.ok(renderText(await home({ notice: 'gone' })).includes('This task no longer exists'));
  assert.equal(await submit({ id: 'not-a-uuid', status: 'done' }), '/?notice=gone');
});

test('a store failure gives /?notice=error with nothing changed and no retry (AC-034 status part)', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Secret title' });
  db.fail = '57P01';
  db.failOn = /^UPDATE tasks SET status/;
  const { result, lines } = await captureLog(() => submit({ id, status: 'done' }));
  db.fail = null;
  assert.equal(result, '/?notice=error');
  assert.equal(db.tasks.get(id).status, 'todo');
  assert.equal(db.statements.filter((s) => s.text.startsWith('UPDATE tasks SET status')).length, 1);
  assert.ok(lines.every((l) => !l.includes('Secret')));
  assert.ok(renderText(await home({ notice: 'error' })).includes('Something went wrong. Your change was not saved. Please try again.'));
});

test('a guard failure gives /?notice=error; no session gives /signin; nothing changes', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'A' });
  db.fail = '08006';
  db.failOn = /^SELECT token_hash/;
  const { result } = await captureLog(() => submit({ id, status: 'done' }));
  db.fail = null;
  assert.equal(result, '/?notice=error');
  const db2 = freshApp();
  const id2 = addTask(db2, { title: 'A' });
  assert.equal(await submit({ id: id2, status: 'done' }), '/signin');
  assert.equal(db2.tasks.get(id2).status, 'todo');
  assert.equal(db.tasks.get(id).status, 'todo');
});
