// ISS-015: edit page (FR-010, FR-004, FR-012, FR-023).
import { captureLog, renderText, findAll } from './helpers/stubs.mjs';
import { freshApp, signIn, form, addTask } from './helpers/app.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { default: EditPage } = await import('../src/app/tasks/[id]/edit/page.js');
const { default: HomePage } = await import('../src/app/page.js');
const { default: TaskForm } = await import('../src/app/task-form.js');
const { editTaskAction } = await import('../src/app/actions.js');
const { initialFormState } = await import('../src/lib/actions-core.mjs');
const { redirectTarget } = await import('next/navigation');

const FIXED = 'Something went wrong. Your change was not saved. Please try again.';
const edit = (id) => EditPage({ params: Promise.resolve({ id }) });

async function save(fields, prev = initialFormState()) {
  try {
    return { state: await editTaskAction(prev, form(fields)) };
  } catch (e) {
    const to = redirectTarget(e);
    if (to) return { redirect: to };
    throw e;
  }
}

const formOf = (state) => TaskForm({ action: editTaskAction, initialState: state, idPrefix: 'edit-task', submitLabel: 'Save', taskId: 'x', cancelHref: '/' });

test('the edit page shows the stored title and description with "Save" and a "Cancel" link to /', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Book UAT slot', description: 'Room 4' });
  const tree = await edit(id);
  const taskForm = findAll(tree, (n) => n.type === TaskForm)[0];
  assert.equal(taskForm.props.action, editTaskAction);
  assert.deepEqual(taskForm.props.initialState.values, { title: 'Book UAT slot', description: 'Room 4' });
  const rendered = formOf(taskForm.props.initialState);
  assert.equal(findAll(rendered, (n) => n.props?.name === 'title')[0].props.defaultValue, 'Book UAT slot');
  assert.equal(findAll(rendered, (n) => n.props?.name === 'description')[0].props.defaultValue, 'Room 4');
  assert.equal(renderText(findAll(tree, (n) => n.type === TaskForm)[0].type(taskForm.props)).includes('Save'), true);
  const cancel = findAll(taskForm.type(taskForm.props), (n) => n.type === 'a')[0];
  assert.equal(renderText(cancel), 'Cancel');
  assert.equal(cancel.props.href, '/');
  const editLink = findAll(await HomePage({ searchParams: Promise.resolve({}) }), (n) => n.type === 'a' && renderText(n) === 'Edit')[0];
  assert.equal(editLink.props.href, `/tasks/${id}/edit`);
});

test('saving valid input stores it (AC-010)', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Book UAT slot' });
  assert.deepEqual(await save({ id, title: 'Book UAT slot for Monday', description: 'd' }), { redirect: '/' });
  assert.equal(db.tasks.get(id).title, 'Book UAT slot for Monday');
  assert.equal(db.tasks.get(id).description, 'd');
});

test('invalid input is not saved and keeps the typed values beside a field message (AC-011, AC-036)', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Book UAT slot', description: 'Stored' });
  for (const [fields, field, message] of [
    [{ id, title: '', description: 'typed' }, 'title', 'Title is required'],
    [{ id, title: 'x'.repeat(201), description: 'typed' }, 'title', 'Title is too long (200 characters at most)'],
    [{ id, title: 'ok', description: 'y'.repeat(5001) }, 'description', 'Description is too long (5,000 characters at most)'],
  ]) {
    const { state } = await save(fields);
    assert.equal(db.tasks.get(id).title, 'Book UAT slot');
    assert.equal(db.tasks.get(id).description, 'Stored');
    assert.equal(state.errors[field], message);
    const tree = formOf(state);
    assert.equal(findAll(tree, (n) => n.props?.name === 'title')[0].props.defaultValue, fields.title);
    assert.equal(findAll(tree, (n) => n.props?.name === 'description')[0].props.defaultValue, fields.description);
    assert.ok(renderText(tree).includes(message));
  }
});

test('Cancel stores nothing: it is a plain link, not a submit (AC-036 cancel)', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Keep me' });
  const before = db.statements.length;
  const tree = formOf(initialFormState({ title: 'changed', description: '' }));
  const cancel = findAll(tree, (n) => n.type === 'a')[0];
  assert.equal(cancel.props.href, '/');
  assert.equal(cancel.props.type, undefined);
  assert.equal(db.statements.length, before);
  assert.equal(db.tasks.get(id).title, 'Keep me');
});

test('a missing task redirects to /?notice=gone (AC-014)', async () => {
  const db = freshApp();
  signIn(db);
  await assert.rejects(edit('00000000-0000-4000-8000-000000000000'), (e) => redirectTarget(e) === '/?notice=gone');
  await assert.rejects(edit('nonsense'), (e) => redirectTarget(e) === '/?notice=gone');
  const id = addTask(db, { title: 'A' });
  db.tasks.delete(id);
  assert.deepEqual(await save({ id, title: 'B', description: '' }), { redirect: '/?notice=gone' });
});

test('two tabs saving in turn keep the change saved last (AC-015, AC-035)', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Buy paper' });
  const tab1 = await edit(id);
  const tab2 = await edit(id);
  assert.ok(tab1 && tab2);
  await save({ id, title: 'Buy A4 paper', description: '' });
  await save({ id, title: 'Buy A3 paper', description: 'Large' });
  const tree = await edit(id);
  const values = findAll(tree, (n) => n.type === TaskForm)[0].props.initialState.values;
  assert.deepEqual(values, { title: 'Buy A3 paper', description: 'Large' });
});

test('a store failure shows the fixed message, saves nothing and keeps the typed values (AC-034 edit part)', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Stored title' });
  db.fail = '57P01';
  db.failOn = /^UPDATE tasks SET title/;
  const { result, lines } = await captureLog(() => save({ id, title: 'Secret typed', description: 'Secret desc' }));
  db.fail = null;
  assert.equal(result.state.message, FIXED);
  assert.deepEqual(result.state.values, { title: 'Secret typed', description: 'Secret desc' });
  assert.equal(db.tasks.get(id).title, 'Stored title');
  assert.equal(db.statements.filter((s) => s.text.startsWith('UPDATE tasks SET title')).length, 1);
  assert.ok(lines.every((l) => !l.includes('Secret')));

  db.fail = 'ECONNREFUSED';
  db.failOn = /^SELECT id, title, description, status, created_at FROM tasks WHERE id/;
  const page = await captureLog(() => edit(id));
  db.fail = null;
  assert.ok(renderText(page.result).includes(FIXED));
  assert.ok(!renderText(page.result).includes('Stored title'));
});

test('without a session the edit page and the action go to /signin and store nothing', async () => {
  const db = freshApp();
  const id = addTask(db, { title: 'A' });
  await assert.rejects(edit(id), (e) => redirectTarget(e) === '/signin');
  assert.deepEqual(await save({ id, title: 'B', description: '' }), { redirect: '/signin' });
  assert.equal(db.tasks.get(id).title, 'A');
});
