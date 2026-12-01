// ISS-013: task list and create form (FR-001, FR-004, FR-006, FR-007, FR-023, NFR-001 to NFR-004).
import { stubs, captureLog, renderText, findAll } from './helpers/stubs.mjs';
import { freshApp, signIn, form, addTask } from './helpers/app.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const { default: HomePage } = await import('../src/app/page.js');
const { createTaskAction } = await import('../src/app/actions.js');
const { default: TaskForm } = await import('../src/app/task-form.js');
const { default: RootLayout } = await import('../src/app/layout.js');
const { initialFormState, createCore } = await import('../src/lib/actions-core.mjs');
const { createMemoryTaskStore } = await import('../src/lib/memory-task-store.mjs');
const { redirectTarget } = await import('next/navigation');

const FIXED = 'Something went wrong. Your change was not saved. Please try again.';
const home = (q = {}) => HomePage({ searchParams: Promise.resolve(q) });

async function create(fields, prev = initialFormState()) {
  try {
    return { state: await createTaskAction(prev, form(fields)) };
  } catch (e) {
    const to = redirectTarget(e);
    if (to) return { redirect: to };
    throw e;
  }
}

function renderForm(state) {
  return TaskForm({ action: createTaskAction, initialState: state, idPrefix: 'new-task', submitLabel: 'Add task' });
}

test('an empty list shows "No tasks yet" (AC-006)', async () => {
  const db = freshApp();
  signIn(db);
  const text = renderText(await home());
  assert.ok(text.includes('No tasks yet'));
});

test('a created task appears at the top of the list with status "To do" (AC-001, AC-005)', async () => {
  const db = freshApp();
  signIn(db);
  addTask(db, { title: 'Older task', createdAt: new Date(Date.now() - 60000) });
  assert.deepEqual(await create({ title: 'Write SRS', description: 'Task Tracker Lite' }), { redirect: '/' });
  const tree = await home();
  const rows = findAll(tree, (n) => n.type === 'li');
  assert.equal(rows.length, 2);
  const first = renderText(rows[0]);
  assert.ok(first.includes('Write SRS'));
  assert.ok(first.includes('Task Tracker Lite'));
  assert.ok(first.includes('To do'));
  assert.ok(renderText(rows[1]).includes('Older task'));
  assert.ok(!renderText(tree).includes('No tasks yet'));
});

test('an invalid title or description is not saved; the field message is beside the field and the typed values stay (AC-002 to AC-004)', async () => {
  const db = freshApp();
  signIn(db);
  const cases = [
    [{ title: '   ', description: 'typed description' }, 'title', 'Title is required'],
    [{ title: 'x'.repeat(201), description: 'typed' }, 'title', 'Title is too long (200 characters at most)'],
    [{ title: 'ok', description: 'y'.repeat(5001) }, 'description', 'Description is too long (5,000 characters at most)'],
  ];
  for (const [fields, field, message] of cases) {
    const { state } = await create(fields);
    assert.equal(db.tasks.size, 0);
    assert.deepEqual(state.values, fields);
    assert.equal(state.errors[field], message);
    const tree = renderForm(state);
    const input = findAll(tree, (n) => n.props?.name === field)[0];
    assert.equal(input.props.defaultValue, fields[field]);
    assert.equal(input.props['aria-invalid'], 'true');
    const err = findAll(tree, (n) => n.props?.id === input.props['aria-describedby'])[0];
    assert.equal(renderText(err), message);
    const other = field === 'title' ? 'description' : 'title';
    assert.equal(findAll(tree, (n) => n.props?.name === other)[0].props.defaultValue, fields[other]);
  }
});

test('the form keeps working without JavaScript: native form, server action, values from the returned state (P-008 unit part)', async () => {
  const tree = renderForm({ values: { title: 'typed', description: 'kept' }, errors: { title: 'Title is required' }, message: null, n: 3 });
  assert.equal(tree.type, 'form');
  assert.equal(tree.props.action, createTaskAction);
  assert.equal(findAll(tree, (n) => n.type === 'button')[0].props.type, 'submit');
  assert.ok(!findAll(tree, (n) => n.props?.maxLength || n.props?.required).length, 'no browser-side limits that would block the server messages');
  const src = await readFile(new URL('../src/app/task-form.js', import.meta.url), 'utf8');
  assert.ok(src.startsWith("'use client'"));
  assert.match(src, /useActionState\(action, initialState\)/);
});

test('with the store failing the fixed message appears, nothing is saved and the typed values stay (AC-034 create part)', async () => {
  const db = freshApp();
  signIn(db);
  db.fail = '57P01';
  db.failOn = /^INSERT INTO tasks/;
  const { lines, result } = await captureLog(() => create({ title: 'Secret typed title', description: 'Secret typed description' }));
  db.fail = null;
  assert.equal(result.state.message, FIXED);
  assert.deepEqual(result.state.values, { title: 'Secret typed title', description: 'Secret typed description' });
  assert.equal(db.tasks.size, 0);
  assert.equal(db.statements.filter((s) => s.text.startsWith('INSERT INTO tasks')).length, 1, 'no retry');
  assert.ok(renderText(renderForm(result.state)).includes(FIXED));
  assert.equal(lines.length, 1);
  assert.ok(!lines[0].includes('Secret'));
});

test('with the guard failing a create stores nothing and keeps the values', async () => {
  const db = freshApp();
  signIn(db);
  db.fail = '08006';
  db.failOn = /^SELECT token_hash/;
  const { result } = await captureLog(() => create({ title: 'A', description: 'B' }));
  db.fail = null;
  assert.equal(result.state.message, FIXED);
  assert.deepEqual(result.state.values, { title: 'A', description: 'B' });
  assert.equal(db.tasks.size, 0);
});

test('submitting without a session shows the sign-in page and stores nothing (AC-019)', async () => {
  const db = freshApp();
  assert.deepEqual(await create({ title: 'A', description: '' }), { redirect: '/signin' });
  await assert.rejects(home(), (e) => redirectTarget(e) === '/signin');
  assert.equal(db.tasks.size, 0);
  const store = createMemoryTaskStore();
  assert.deepEqual(await createCore(initialFormState(), { title: 'A' }, { guard: async () => 'signin', store }), { redirect: '/signin' });
  assert.equal(store.calls.insert, 0);
});

test('/ shows the fixed message and no task data when the list or the session lookup fails (P-009)', async () => {
  for (const failOn of [/^SELECT id, title/, /^SELECT token_hash/]) {
    const db = freshApp();
    signIn(db);
    addTask(db, { title: 'Secret task title', description: 'Secret description' });
    db.fail = 'ECONNREFUSED';
    db.failOn = failOn;
    const { result, lines } = await captureLog(() => home());
    const text = renderText(result);
    assert.ok(text.includes(FIXED));
    assert.ok(!text.includes('Secret'));
    assert.ok(lines.length >= 1 && lines.every((l) => !l.includes('Secret')));
  }
});

test('/ shows the notice messages from I-1 above the re-read list', async () => {
  const db = freshApp();
  signIn(db);
  addTask(db, { title: 'A' });
  for (const [notice, message] of [['gone', 'This task no longer exists'], ['status_not_allowed', 'This status is not allowed'], ['error', FIXED]]) {
    const tree = await home({ notice });
    const status = findAll(tree, (n) => n.props?.role === 'status')[0];
    assert.equal(renderText(status), message);
    assert.ok(renderText(tree).includes('A'));
  }
  assert.equal(findAll(await home({ notice: '<script>' }), (n) => n.props?.role === 'status').length, 0);
});

test('every field has a visible label and every control is a native, keyboard-operable element (AC-028 unit part)', async () => {
  const db = freshApp();
  signIn(db);
  addTask(db, { title: 'A' });
  const tree = await home();
  const fields = findAll(tree, (n) => ['input', 'textarea', 'select'].includes(n.type) && n.props.type !== 'hidden');
  const labels = findAll(tree, (n) => n.type === 'label');
  assert.ok(fields.length >= 2);
  for (const f of fields) {
    assert.ok(f.props.id, 'field has an id');
    const label = labels.find((l) => l.props.htmlFor === f.props.id);
    assert.ok(label && renderText(label).trim(), `visible label for ${f.props.id}`);
  }
  const ids = fields.map((f) => f.props.id);
  assert.equal(new Set(ids).size, ids.length, 'ids are unique');
  for (const n of findAll(tree, (x) => typeof x.type === 'string')) {
    assert.ok(!Object.keys(n.props).some((k) => /^on[A-Z]/.test(k)), 'no script-only handlers');
    assert.ok(!('tabIndex' in n.props), 'natural tab order');
  }
});

test('single-column layout without fixed widths; standard HTML only (AC-026, AC-027 unit part)', async () => {
  const tree = RootLayout({ children: 'x' });
  const css = renderText(findAll(tree, (n) => n.type === 'style')[0]);
  assert.doesNotMatch(css, /(?<!max-)width:\s*\d+px/);
  assert.doesNotMatch(css, /min-width:\s*\d{3,}px/);
  assert.match(css, /overflow-wrap: anywhere/);
  const appFiles = await readdir(new URL('../src/app/', import.meta.url), { recursive: true });
  for (const f of appFiles.filter((x) => x.endsWith('.js'))) {
    const src = await readFile(new URL(`../src/app/${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /\bwindow\.|navigator\.|document\.|webkit|-moz-/, f);
  }
});
