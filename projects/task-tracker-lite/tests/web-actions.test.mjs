// ISS-008 acceptance: web interface for creating tasks, assigning and
// changing status. NFR-001, FR-003, FR-005, FR-007, AC-009.
//
// The browser modules (client.mjs, controller.mjs, view.mjs) are the same
// files the page loads. Here they run against the real server through a
// cookie-holding fetch, one per team member's browser.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApp } from '../src/app.mjs';
import { createClient } from '../src/public/client.mjs';
import { createController } from '../src/public/controller.mjs';
import { renderTaskList, renderTaskControls, renderMemberOptions, STATUS_OPTIONS } from '../src/public/view.mjs';
import { createFakeIdp, teamOnly, listen, close, createBrowser } from './helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(here, '..', 'src', 'public');

const identities = {
  ada: { id: 'idp|ada', displayName: 'Ada', team: true },
  bob: { id: 'idp|bob', displayName: 'Bob', team: true },
  cat: { id: 'idp|cat', displayName: 'Cat', team: true },
};

let app, base;

// A signed-in "browser tab" running the web interface modules.
async function openUi(code) {
  const browser = createBrowser(base);
  await browser.signIn(code);
  const messages = [];
  const renders = [];
  let unauthenticated = 0;
  const client = createClient({
    fetch: (p, init) => browser.request(p, { method: init.method, body: init.body, headers: init.headers }),
    onUnauthenticated: () => unauthenticated++,
  });
  const ui = createController({
    client,
    render: (state) => renders.push({ html: renderTaskList(state.tasks, (t) => renderTaskControls(t, state.members)), state: structuredClone(state) }),
    showMessage: (m) => messages.push(m),
  });
  await ui.refresh();
  return { browser, client, ui, messages, renders, lastHtml: () => renders.at(-1).html, unauth: () => unauthenticated };
}

const byTitle = (ui, title) => ui.getState().tasks.find((t) => t.title === title);

before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttl-webact-'));
  app = buildApp({ storeFile: path.join(dir, 'store.json'), identityProvider: createFakeIdp(identities), isTeamIdentity: teamOnly });
  base = await listen(app.server);
  // Every member signs in once so they appear in the I-005 list.
  for (const c of ['bob', 'cat', 'ada']) await createBrowser(base).signIn(c);
});

after(() => close(app.server));

test('the task page has a create form with title, description and optional assignee', async () => {
  const b = createBrowser(base);
  await b.signIn('ada');
  const html = await (await b.request('/')).text();
  assert.match(html, /<form id="create-task">/);
  assert.match(html, /<input type="text" name="title" required/);
  assert.match(html, /<textarea name="description"/);
  assert.match(html, /<select id="create-assignee" name="assignee_id"><option value="">Unassigned<\/option>/);
  for (const p of ['/client.mjs', '/controller.mjs']) {
    const res = await b.request(p);
    assert.equal(res.status, 200, p);
    assert.match(res.headers.get('content-type'), /javascript/);
  }
});

test('AC-002/AC-003: through the UI, a member creates a task with an optional assignee and the creator reassigns it using the I-005 list', async () => {
  const ada = await openUi('ada');
  assert.deepEqual(ada.ui.getState().members.map((m) => m.displayName), ['Ada', 'Bob', 'Cat']);
  const assignOptions = renderMemberOptions(ada.ui.getState().members, '', { includeUnassigned: true });
  assert.ok(assignOptions.includes('<option value="idp|bob">Bob</option>'));

  assert.equal(await ada.ui.createTask({ title: 'UI task', description: 'Made in the browser', assignee_id: 'idp|bob' }), true);
  assert.equal(ada.messages.at(-1), 'Task created.');
  let t = byTitle(ada.ui, 'UI task');
  assert.equal(t.status, 'To Do');
  assert.deepEqual(t.creator, { id: 'idp|ada', displayName: 'Ada' });
  assert.deepEqual(t.assignee, { id: 'idp|bob', displayName: 'Bob' });

  assert.equal(await ada.ui.createTask({ title: 'UI unassigned', description: '', assignee_id: '' }), true);
  assert.equal(byTitle(ada.ui, 'UI unassigned').assignee, null);

  assert.equal(await ada.ui.assignTask(t.id, 'idp|cat'), true);
  assert.equal(ada.messages.at(-1), 'Assignee updated.');
  t = byTitle(ada.ui, 'UI task');
  assert.deepEqual(t.assignee, { id: 'idp|cat', displayName: 'Cat' });
  assert.equal(app.store.getTask(t.id).assignee_id, 'idp|cat');
  assert.ok(ada.lastHtml().includes('<dd class="task-assignee">Cat</dd>'));
});

test('AC-004: the assignee tries to reassign through the UI; the refusal is shown and the displayed task stays unchanged', async () => {
  const ada = await openUi('ada');
  await ada.ui.createTask({ title: 'Ada to Bob', description: 'x', assignee_id: 'idp|bob' });
  const bob = await openUi('bob');
  const before = structuredClone(byTitle(bob.ui, 'Ada to Bob'));
  const htmlBefore = bob.lastHtml();
  assert.ok(htmlBefore.includes('class="inline assign-form"'), 'controls shown; the server decides');

  assert.equal(await bob.ui.assignTask(before.id, 'idp|cat'), false);
  assert.match(bob.messages.at(-1), /only the task creator/);
  assert.deepEqual(byTitle(bob.ui, 'Ada to Bob'), before);
  assert.equal(bob.lastHtml(), htmlBefore, 're-rendered with the unchanged task');
  assert.equal(app.store.getTask(before.id).assignee_id, 'idp|bob');
});

test('AC-005: the creator and the assignee change status through the UI to each allowed value', async () => {
  const ada = await openUi('ada');
  await ada.ui.createTask({ title: 'Status flow', description: 'x', assignee_id: 'idp|bob' });
  const bob = await openUi('bob');
  const id = byTitle(bob.ui, 'Status flow').id;
  assert.equal(await bob.ui.changeStatus(id, 'In Progress'), true);
  assert.equal(bob.messages.at(-1), 'Status updated.');
  assert.equal(byTitle(bob.ui, 'Status flow').status, 'In Progress');
  assert.ok(bob.lastHtml().includes('<dd class="task-status">In Progress</dd>'));
  assert.equal(await ada.ui.changeStatus(id, 'Done'), true);
  assert.equal(byTitle(ada.ui, 'Status flow').status, 'Done');
  assert.equal(await ada.ui.changeStatus(id, 'To Do'), true);
  assert.equal(app.store.getTask(id).status, 'To Do');
  assert.deepEqual([...STATUS_OPTIONS], ['To Do', 'In Progress', 'Done']);
});

test('AC-006: a member who is neither creator nor assignee is refused through the UI and nothing changes', async () => {
  const ada = await openUi('ada');
  await ada.ui.createTask({ title: 'Not for Cat', description: 'x', assignee_id: 'idp|bob' });
  const id = byTitle(ada.ui, 'Not for Cat').id;
  const cat = await openUi('cat');
  const stateBefore = structuredClone(cat.ui.getState());
  // Even if Cat's page were modified to send the request, the server refuses.
  assert.equal(await cat.ui.changeStatus(id, 'Done'), false);
  assert.ok(cat.messages.at(-1).length > 0);
  assert.equal(await cat.ui.assignTask(id, 'idp|cat'), false);
  assert.deepEqual(cat.ui.getState(), stateBefore);
  assert.equal(app.store.getTask(id).status, 'To Do');
  assert.equal(app.store.getTask(id).assignee_id, 'idp|bob');
});

test('AC-007: the UI list never shows a task the member neither created nor is assigned to', async () => {
  const ada = await openUi('ada');
  await ada.ui.createTask({ title: 'Ada private', description: 'secret', assignee_id: '' });
  const cat = await openUi('cat');
  assert.equal(byTitle(cat.ui, 'Ada private'), undefined);
  assert.ok(!cat.lastHtml().includes('Ada private'));
});

test('an invalid create is refused by the server and shown; nothing is added', async () => {
  const ada = await openUi('ada');
  const count = ada.ui.getState().tasks.length;
  assert.equal(await ada.ui.createTask({ title: '   ', description: 'x', assignee_id: '' }), false);
  assert.match(ada.messages.at(-1), /title is required/);
  assert.equal(ada.ui.getState().tasks.length, count);
});

test('when the session has ended, the UI is sent to sign-in and changes nothing', async () => {
  const ada = await openUi('ada');
  await ada.browser.signOut();
  assert.equal(await ada.ui.createTask({ title: 'After sign-out', description: '', assignee_id: '' }), false);
  assert.equal(ada.unauth(), 1);
  assert.ok(!app.store.findTasksVisibleTo('idp|ada').some((t) => t.title === 'After sign-out'));
});

test('controls render for every task, with current assignee and status selected, and the client modules apply no permission rules', () => {
  const members = [{ id: 'a', displayName: 'A' }, { id: 'b', displayName: 'B' }];
  const html = renderTaskControls({ id: 't1', assignee: { id: 'b', displayName: 'B' }, status: 'In Progress' }, members);
  assert.ok(html.includes('<option value="b" selected>B</option>'));
  assert.ok(html.includes('<option value="In Progress" selected>In Progress</option>'));
  assert.ok(html.includes('data-task-id="t1"'));
  for (const f of ['client.mjs', 'controller.mjs', 'app.js']) {
    const src = fs.readFileSync(path.join(publicDir, f), 'utf8');
    assert.ok(!/creator/.test(src), `${f} does not inspect the creator`);
    assert.ok(!/\.filter\(/.test(src), `${f} does not filter tasks`);
  }
});
