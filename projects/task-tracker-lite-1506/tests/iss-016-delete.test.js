// ISS-016: delete confirmation and delete (FR-011, FR-012, FR-022, FR-023).
import { captureLog, renderText, findAll } from './helpers/stubs.mjs';
import { freshApp, signIn, form, addTask } from './helpers/app.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { default: DeletePage } = await import('../src/app/tasks/[id]/delete/page.js');
const { default: HomePage } = await import('../src/app/page.js');
const { deleteTaskAction } = await import('../src/app/actions.js');
const { redirectTarget } = await import('next/navigation');

const FIXED = 'Something went wrong. Your change was not saved. Please try again.';
const page = (id) => DeletePage({ params: Promise.resolve({ id }) });
const home = (q = {}) => HomePage({ searchParams: Promise.resolve(q) });

async function confirm(id) {
  try {
    await deleteTaskAction(form({ id }));
    assert.fail('the action always redirects');
  } catch (e) {
    const to = redirectTarget(e);
    if (to) return to;
    throw e;
  }
}

test('the confirmation shows the fixed text with "Confirm" and a "Cancel" link', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Book UAT slot' });
  const tree = await page(id);
  const text = renderText(tree);
  assert.ok(text.includes('Delete this task? This cannot be undone.'));
  const f = findAll(tree, (n) => n.type === 'form' && n.props.action === deleteTaskAction)[0];
  assert.equal(findAll(f, (n) => n.props?.name === 'id')[0].props.value, id);
  const button = findAll(f, (n) => n.type === 'button')[0];
  assert.equal(renderText(button), 'Confirm');
  assert.equal(button.props.type, 'submit');
  const cancel = findAll(tree, (n) => n.type === 'a' && renderText(n) === 'Cancel')[0];
  assert.equal(cancel.props.href, '/');
  const link = findAll(await home(), (n) => n.type === 'a' && renderText(n) === 'Delete')[0];
  assert.equal(link.props.href, `/tasks/${id}/delete`);
});

test('Confirm removes the task permanently; Cancel changes nothing (AC-012, AC-013)', async () => {
  const db = freshApp();
  signIn(db);
  const keep = addTask(db, { title: 'Keep', createdAt: new Date(Date.now() - 1000) });
  const id = addTask(db, { title: 'Book UAT slot' });
  await page(id); // Cancel is a plain link back to /: no request changes anything
  assert.equal(db.tasks.size, 2);
  assert.equal(await confirm(id), '/');
  assert.equal(db.tasks.has(id), false);
  const text = renderText(await home());
  assert.ok(!text.includes('Book UAT slot'));
  assert.ok(text.includes('Keep'));
  assert.ok(db.tasks.has(keep));
});

test('confirming a task already deleted in another tab gives "This task no longer exists" and changes nothing else (AC-033)', async () => {
  const db = freshApp();
  signIn(db);
  const other = addTask(db, { title: 'Other', status: 'in_progress' });
  const id = addTask(db, { title: 'Gone' });
  await page(id);
  assert.equal(await confirm(id), '/');
  const before = JSON.stringify([...db.tasks.values()]);
  assert.equal(await confirm(id), '/?notice=gone');
  assert.equal(JSON.stringify([...db.tasks.values()]), before);
  assert.ok(renderText(await home({ notice: 'gone' })).includes('This task no longer exists'));
  assert.equal(db.tasks.get(other).status, 'in_progress');
  await assert.rejects(page(id), (e) => redirectTarget(e) === '/?notice=gone');
});

test('a store failure gives /?notice=error with nothing deleted (AC-034 delete part)', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: 'Secret title' });
  db.fail = '57P01';
  db.failOn = /^DELETE FROM tasks/;
  const { result, lines } = await captureLog(() => confirm(id));
  db.fail = null;
  assert.equal(result, '/?notice=error');
  assert.equal(db.tasks.has(id), true);
  assert.equal(db.statements.filter((s) => s.text.startsWith('DELETE FROM tasks')).length, 1);
  assert.ok(lines.every((l) => !l.includes('Secret')));
  assert.ok(renderText(await home({ notice: 'error' })).includes(FIXED));

  db.fail = '08006';
  db.failOn = /^SELECT token_hash/;
  const g = await captureLog(() => confirm(id));
  db.fail = null;
  assert.equal(g.result, '/?notice=error');
  assert.equal(db.tasks.has(id), true);
});

test('without a session the confirmation page and the action go to /signin and delete nothing', async () => {
  const db = freshApp();
  const id = addTask(db, { title: 'A' });
  await assert.rejects(page(id), (e) => redirectTarget(e) === '/signin');
  assert.equal(await confirm(id), '/signin');
  assert.equal(db.tasks.has(id), true);
});
