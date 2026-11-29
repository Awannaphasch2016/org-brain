// System tests: every function through the web interface in a standard
// browser, with no separate client. NFR-001, AC-009 (with AC-002 to AC-008).
// TC-016, TC-017.
//
// The sandbox has no real browser, so the browser is simulated: pages and
// scripts are fetched from the running server as a browser would, and the
// same client.mjs, controller.mjs and view.mjs files the page loads are run
// against that server with a cookie-holding fetch.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, stopServer, tempStoreFile, createBrowser, signedIn, ID } from './harness.mjs';
import { createClient } from '../../src/public/client.mjs';
import { createController } from '../../src/public/controller.mjs';
import { renderTaskList, renderTaskControls } from '../../src/public/view.mjs';

let server, base;

before(async () => {
  server = await startServer(tempStoreFile('web'));
  base = server.base;
  for (const c of ['bob', 'cat', 'dan']) await signedIn(base, c);
});

after(() => stopServer(server));

async function openUi(code) {
  const browser = await signedIn(base, code);
  const messages = [];
  let html = '';
  let toSignIn = 0;
  const client = createClient({
    fetch: (p, init) => browser.request(p, { method: init.method, body: init.body, headers: init.headers }),
    onUnauthenticated: () => toSignIn++,
  });
  const ui = createController({
    client,
    render: (s) => (html = renderTaskList(s.tasks, (t) => renderTaskControls(t, s.members))),
    showMessage: (m) => messages.push(m),
  });
  await ui.refresh();
  const task = (title) => ui.getState().tasks.find((t) => t.title === title);
  return { browser, ui, messages, html: () => html, task, toSignIn: () => toSignIn };
}

test('TC-016 a standard browser gets the whole interface from the server: page, scripts and styles, no install (NFR-001)', async () => {
  const b = await signedIn(base, 'ada');
  const page = await b.request('/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /^text\/html/);
  const html = await page.text();
  assert.match(html, /<script type="module" src="\/app\.js"><\/script>/);
  assert.match(html, /<form id="create-task">/);
  assert.match(html, /action="\/auth\/logout"/);

  const app = await (await b.request('/app.js')).text();
  const imports = [...app.matchAll(/from '\.\/([\w.-]+)'/g)].map((m) => `/${m[1]}`);
  assert.deepEqual(imports.sort(), ['/client.mjs', '/controller.mjs', '/view.mjs']);
  for (const p of ['/app.js', ...imports, '/styles.css']) {
    const r = await b.request(p);
    assert.equal(r.status, 200, p);
    assert.match(r.headers.get('content-type'), /javascript|css/, p);
  }
});

test('TC-017 AC-002 to AC-008 carried out through the web interface modules against the running server (AC-009)', async () => {
  const ada = await openUi('ada');
  const bob = await openUi('bob');
  const cat = await openUi('cat');
  const dan = await openUi('dan');

  // AC-002 create through the UI.
  assert.equal(await ada.ui.createTask({ title: 'UI task', description: 'Made in the browser', assignee_id: '' }), true);
  let t = ada.task('UI task');
  assert.equal(t.status, 'To Do');
  assert.equal(t.creator.id, ID.ada);
  assert.match(ada.html(), /<h3 class="task-title">UI task<\/h3>/);
  assert.match(ada.html(), /<dd class="task-status">To Do<\/dd>/);

  // AC-003 assign and reassign using the I-005 list shown in the UI.
  const memberIds = ada.ui.getState().members.map((m) => m.id);
  assert.ok(memberIds.includes(ID.bob) && memberIds.includes(ID.cat));
  assert.equal(await ada.ui.assignTask(t.id, ID.bob), true);
  assert.equal(await ada.ui.assignTask(t.id, ID.cat), true);
  assert.equal(ada.task('UI task').assignee.id, ID.cat);
  assert.match(ada.html(), /<dd class="task-assignee">Cat<\/dd>/);

  // AC-004 the assignee tries to reassign: refused and shown; display unchanged.
  await cat.ui.refresh();
  assert.equal(await cat.ui.assignTask(t.id, ID.dan), false);
  assert.match(cat.messages.at(-1), /only the task creator/i);
  assert.equal(cat.task('UI task').assignee.id, ID.cat);

  // AC-005 creator and assignee change status.
  assert.equal(await ada.ui.changeStatus(t.id, 'In Progress'), true);
  await cat.ui.refresh();
  assert.equal(cat.task('UI task').status, 'In Progress');
  assert.equal(await cat.ui.changeStatus(t.id, 'Done'), true);
  assert.equal(await cat.ui.changeStatus(t.id, 'To Do'), true);
  await ada.ui.refresh();
  assert.equal(ada.task('UI task').status, 'To Do');

  // AC-006 a member who is neither creator nor assignee is refused.
  assert.equal(await dan.ui.changeStatus(t.id, 'Done'), false);
  assert.ok(dan.messages.at(-1).length > 0);
  await ada.ui.refresh();
  assert.equal(ada.task('UI task').status, 'To Do');

  // AC-007 the UI list shows only own tasks.
  assert.equal(await bob.ui.createTask({ title: 'Bob private', description: 'not for Ada', assignee_id: ID.cat }), true);
  await ada.ui.refresh();
  assert.equal(ada.task('Bob private'), undefined);
  assert.ok(!ada.html().includes('Bob private'));
  assert.equal(dan.task('UI task'), undefined);

  // AC-008 sign out through the page form, sign in again in a new browser.
  const before = ada.task('UI task');
  const out = await ada.browser.request('/auth/logout', { method: 'POST', body: '', headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  assert.equal(out.status, 302);
  await assert.rejects(ada.ui.refresh());
  assert.equal(ada.toSignIn() > 0, true, 'UI sent back to sign-in');
  const again = await openUi('ada');
  t = again.task('UI task');
  assert.deepEqual(
    { title: t.title, description: t.description, creator: t.creator, assignee: t.assignee, status: t.status },
    { title: before.title, description: before.description, creator: before.creator, assignee: before.assignee, status: before.status },
  );
});

test('TC-016 task text is shown as text, not run as markup, in the interface (NFR-001)', async () => {
  const ada = await openUi('ada');
  const evil = '<img src=x onerror=alert(1)>';
  assert.equal(await ada.ui.createTask({ title: evil, description: `<script>alert(2)</script>`, assignee_id: '' }), true);
  const html = ada.html();
  assert.ok(!html.includes(evil));
  assert.ok(!html.includes('<script>alert(2)</script>'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  const page = await ada.browser.request('/');
  assert.match(page.headers.get('content-security-policy'), /script-src 'self'/);
});

test('TC-016 a person who is not signed in gets no task page and no task data from the interface (NFR-001, NFR-002)', async () => {
  const anon = createBrowser(base);
  const page = await anon.request('/');
  assert.equal(page.status, 302);
  const session = await anon.json('/auth/session');
  assert.deepEqual(session.data, { signedIn: false });
});
