// ISS-009: task list, create form, task detail and status control (FR-008 to FR-016, FR-019,
// NFR-001, NFR-002).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDataAccess } from '../src/lib/db/data.js';
import { SQL } from '../src/lib/db/statements.js';
import { runProvisioning } from '../src/lib/provision.js';
import { createApp } from '../src/lib/app.js';
import { listView, detailView, STATUS_OPTIONS, formatCreatedAt, taskPath } from '../src/lib/ui/view.js';
import { FakeDb } from './helpers/fake-db.js';
import { CookieJar } from './helpers/cookie-jar.js';
import { appFiles, appSource, routes } from './helpers/source.js';

const SAVE_ERROR = 'Could not save. Please try again.';

async function setup() {
  const db = new FakeDb();
  await runProvisioning(db, { ACCOUNT_EMAIL: 'demo@example.com', ACCOUNT_PASSWORD: 'demo-secret' });
  const app = createApp({ data: createDataAccess(db) });
  const jar = new CookieJar();
  await app.auth.signIn(jar, { email: 'demo@example.com', password: 'demo-secret' });
  return { db, app, jar, h: app.handlers };
}
function form(fields) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

test('the app serves exactly the sign-in, list, create and detail routes', () => {
  assert.deepEqual(routes().sort(), ['/', '/sign-in', '/tasks/[id]', '/tasks/new']);
});

test('empty list shows "No tasks yet" with a link to create a task (AC-013)', async () => {
  const { h, jar } = await setup();
  const view = listView((await h.listTasks(jar)).tasks);
  assert.deepEqual(view, { empty: true, emptyText: 'No tasks yet', createHref: '/tasks/new', items: [] });
  const page = appSource('(app)/page.js');
  assert.match(page, /\{view\.emptyText\}\. <Link href=\{view\.createHref\}>Create a task<\/Link>/);
});

test('create saves a task and returns to the list, which shows it newest first with its status (AC-008, AC-012)', async () => {
  const { h, jar } = await setup();
  assert.deepEqual(await h.createTask(jar, form({ title: 'Prepare report', description: 'Q4 figures' })), { redirect: '/' });
  assert.deepEqual(await h.createTask(jar, form({ title: 'Book venue', description: '' })), { redirect: '/' });
  const view = listView((await h.listTasks(jar)).tasks);
  assert.deepEqual(view.items.map((i) => [i.title, i.statusLabel]), [['Book venue', 'To do'], ['Prepare report', 'To do']]);
  assert.equal(view.items[0].href, taskPath(view.items[0].id));
  const page = appSource('(app)/page.js');
  assert.match(page, /<Link href=\{item\.href\}>\{item\.title\}<\/Link>/);
  assert.match(page, /\{item\.statusLabel\}/);
});

test('a failing field shows its message next to the field and keeps the typed input (AC-009, AC-010, AC-011)', async () => {
  const { h, jar, db } = await setup();
  const r1 = await h.createTask(jar, form({ title: '   ', description: 'kept text' }));
  assert.equal(r1.fieldErrors.title, 'Enter a title of 1 to 200 characters.');
  assert.deepEqual(r1.values, { title: '   ', description: 'kept text' });
  const r2 = await h.createTask(jar, form({ title: 'x'.repeat(201), description: '' }));
  assert.ok(r2.fieldErrors.title);
  const r3 = await h.createTask(jar, form({ title: 'Valid', description: 'd'.repeat(2001) }));
  assert.equal(r3.fieldErrors.description, 'The description can have at most 2000 characters.');
  assert.equal(r3.values.description.length, 2001);
  assert.equal(db.taskCount(), 0);

  const f = appSource('(app)/tasks/new/create-task-form.js');
  assert.match(f, /name="title"\n\s+value=\{title\}/, 'controlled title keeps the input');
  assert.match(f, /name="description"\n\s+rows=\{6\}\n\s+value=\{description\}/, 'controlled description keeps the input');
  assert.match(f, /<span id="title-error" className="field-error">\s*\{errors\.title\}/);
  assert.match(f, /<span id="description-error" className="field-error">\s*\{errors\.description\}/);
});

test('a failed save shows "Could not save. Please try again." and keeps the input (AC-021)', async () => {
  const { h, jar, db } = await setup();
  db.fail((text) => text === SQL.INSERT_TASK);
  const r = await h.createTask(jar, form({ title: 'Prepare report', description: 'Q4 figures' }));
  assert.deepEqual(r, { fieldErrors: {}, formError: SAVE_ERROR, values: { title: 'Prepare report', description: 'Q4 figures' } });
  db.restore();
  assert.equal((await h.listTasks(jar)).tasks.length, 0, 'not shown as saved');
  assert.match(appSource('(app)/tasks/new/create-task-form.js'), /role="alert">\s*\{state\.formError\}/);
});

test('the detail page shows title, description, status and creation date (AC-014)', async () => {
  const { h, jar, app } = await setup();
  const { task } = await app.tasks.create({ title: 'Prepare report', description: 'Q4 figures' });
  const r = await h.taskDetail(jar, task.id);
  const view = detailView(r.task);
  assert.equal(view.title, 'Prepare report');
  assert.equal(view.description, 'Q4 figures');
  assert.equal(view.statusLabel, 'To do');
  assert.equal(view.createdAtText, formatCreatedAt(task.createdAt));
  assert.match(view.createdAtText, /^\d{1,2} [A-Z][a-z]{2} \d{4}, \d{2}:\d{2} UTC$/);
  assert.deepEqual(await h.taskDetail(jar, '00000000-0000-4000-8000-000000000000'), { notFound: true });

  const page = appSource('(app)/tasks/[id]/page.js');
  for (const shown of ['{task.title}', '{task.statusLabel}', '{task.createdAtText}', "{task.description || 'No description'}"]) {
    assert.ok(page.includes(shown), shown);
  }
  assert.match(page, /notFound\(\)/);
});

test('the status control offers exactly the three statuses (AC-015)', () => {
  assert.deepEqual(STATUS_OPTIONS.map((o) => o.label), ['To do', 'In progress', 'Done']);
  assert.deepEqual(STATUS_OPTIONS.map((o) => o.value), ['todo', 'in_progress', 'done']);
  const f = appSource('(app)/tasks/[id]/status-form.js');
  assert.match(f, /\{STATUS_OPTIONS\.map\(\(option\) => \(\n\s+<option key=\{option\.value\} value=\{option\.value\}>/);
  assert.equal((f.match(/<option/g) ?? []).length, 1, 'no extra hard-coded options');
});

test('the new status is shown after saving, in the list and the detail (AC-016, AC-017)', async () => {
  const { h, jar, app } = await setup();
  const { task } = await app.tasks.create({ title: 'Prepare report' });
  for (const next of ['in_progress', 'done', 'todo', 'done']) {
    const r = await h.changeStatus(jar, form({ id: task.id, status: next }));
    assert.equal(r.saved, true);
    assert.equal(r.status, next);
    assert.equal(detailView((await h.taskDetail(jar, task.id)).task).status, next);
    assert.equal(listView((await h.listTasks(jar)).tasks).items[0].statusLabel, STATUS_OPTIONS.find((o) => o.value === next).label);
  }
  const same = await h.changeStatus(jar, form({ id: task.id, status: 'done' }));
  assert.deepEqual(same, { saved: true, changed: false, status: 'done', formError: null });
  const actions = appSource('actions.js');
  assert.match(actions, /revalidatePath\('\/'\)/);
  assert.match(actions, /revalidatePath\(`\/tasks\/\$\{formData\.get\('id'\)\}`\)/);
});

test('a failed status save shows the error, keeps the selection and is not shown as saved (AC-022)', async () => {
  const { h, jar, app, db } = await setup();
  const { task } = await app.tasks.create({ title: 'Prepare report' });
  db.fail((text) => text === SQL.UPDATE_TASK_STATUS);
  const r = await h.changeStatus(jar, form({ id: task.id, status: 'done' }));
  assert.deepEqual(r, { saved: false, status: 'done', formError: SAVE_ERROR });
  db.restore();
  assert.equal((await h.taskDetail(jar, task.id)).task.status, 'todo');
  const f = appSource('(app)/tasks/[id]/status-form.js');
  assert.match(f, /value=\{selected\}/, 'controlled selection stays');
  assert.match(f, /state\?\.formError \? \(/, 'the error replaces any saved message');
});

test('an invalid status sent directly is refused without a write', async () => {
  const { h, jar, app, db } = await setup();
  const { task } = await app.tasks.create({ title: 'Prepare report' });
  const before = db.log.length;
  const r = await h.changeStatus(jar, form({ id: task.id, status: 'archived' }));
  assert.equal(r.saved, false);
  assert.equal(r.formError, 'Choose To do, In progress or Done.');
  assert.equal(db.log.slice(before).filter((e) => /^UPDATE task/.test(e.text)).length, 0);
  assert.equal(db.tasks[0].status, 'todo');
});

test('no page offers task edit or delete, and every task page has "Sign out"', () => {
  for (const f of appFiles()) {
    assert.doesNotMatch(f.text, /\b(edit|delete|remove)\b/i, f.path);
  }
  for (const f of appFiles().filter((x) => /page\.js$/.test(x.path) && x.path !== 'sign-in/page.js')) {
    assert.ok(f.path.startsWith('(app)/'), `${f.path} uses the layout with "Sign out"`);
  }
});

test('single column at phone width with no sideways scrolling, plain HTML controls (AC-023, AC-024)', () => {
  const css = appSource('globals.css');
  assert.match(css, /ul\.tasks li \{[^}]*flex-wrap: wrap/);
  assert.match(css, /\.description \{[^}]*white-space: pre-wrap/);
  assert.match(css, /input,\ntextarea,\nselect,\nbutton \{[^}]*max-width: 100%/);
  for (const f of appFiles().filter((x) => x.path.endsWith('.js'))) {
    assert.doesNotMatch(f.text, /<table|style=\{\{[^}]*width/, `${f.path}: no wide tables or inline widths`);
  }
});
