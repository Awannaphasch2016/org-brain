// ISS-007 acceptance: web interface for sign-in, sign-out and the task list.
// NFR-001, FR-001, FR-009.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { buildApp } from '../src/app.mjs';
import { renderTaskList, escapeHtml } from '../src/public/view.mjs';
import { createFakeIdp, teamOnly, listen, close, createBrowser, IDP_ORIGIN } from './helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(here, '..', 'src', 'public');

const identities = {
  ada: { id: 'idp|ada', displayName: 'Ada', team: true },
  bob: { id: 'idp|bob', displayName: 'Bob', team: true },
};

let app, base, storeFile;

before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttl-web-'));
  storeFile = path.join(dir, 'store.json');
  app = buildApp({ storeFile, identityProvider: createFakeIdp(identities), isTeamIdentity: teamOnly });
  base = await listen(app.server);
});

after(() => close(app.server));

test('a person who is not signed in is sent to sign-in and sees no task data', async () => {
  const owner = createBrowser(base);
  await owner.signIn('ada');
  await owner.request('/api/tasks', { method: 'POST', body: { title: 'Hidden title', description: 'Hidden description' } });

  const anon = createBrowser(base);
  for (const p of ['/', '/index.html']) {
    const res = await anon.request(p);
    assert.equal(res.status, 302, p);
    assert.equal(new URL(res.headers.get('location')).origin, IDP_ORIGIN);
    assert.ok(!(await res.text()).includes('Hidden'));
  }
  const list = await anon.request('/api/tasks');
  assert.equal(list.status, 401);
  assert.ok(!(await list.text()).includes('Hidden'));
});

test('in a standard browser a team member signs in and gets the task page (no separate client)', async () => {
  const b = createBrowser(base);
  const cb = await b.signIn('ada');
  assert.equal(cb.status, 302);
  assert.equal(cb.headers.get('location'), '/');
  const page = await b.request('/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  assert.match(page.headers.get('content-security-policy'), /default-src 'self'/);
  const html = await page.text();
  assert.match(html, /<script type="module" src="\/app.js"><\/script>/);
  assert.match(html, /<form id="signout" method="post" action="\/auth\/logout">/);
  assert.ok(!html.includes('Hidden title'), 'task data is loaded from C-004 by the page, not embedded');

  for (const [p, type] of [['/app.js', /javascript/], ['/view.mjs', /javascript/], ['/styles.css', /text\/css/]]) {
    const res = await b.request(p);
    assert.equal(res.status, 200, p);
    assert.match(res.headers.get('content-type'), type);
  }
});

test('the task list shows title, description, assignee and status for what C-004 returns', async () => {
  const ada = createBrowser(base);
  const bob = createBrowser(base);
  await bob.signIn('bob');
  await ada.signIn('ada');
  await ada.request('/api/tasks', { method: 'POST', body: { title: 'Shared <b>task</b>', description: 'Do & check', assignee_id: 'idp|bob' } });
  const { tasks } = await (await ada.request('/api/tasks')).json();
  const html = renderTaskList(tasks);
  assert.equal((html.match(/<li class="task"/g) || []).length, tasks.length, 'renders exactly what C-004 returned');
  assert.ok(html.includes('Shared &lt;b&gt;task&lt;/b&gt;'), 'title shown and escaped');
  assert.ok(html.includes('Do &amp; check'), 'description shown');
  assert.ok(html.includes('<dd class="task-assignee">Bob</dd>'), 'assignee shown');
  assert.ok(html.includes('<dd class="task-status">To Do</dd>'), 'status shown');
  assert.ok(html.includes('<dd class="task-assignee">Unassigned</dd>'), 'unassigned task labelled');
  assert.ok(!html.includes('<b>task</b>'));
  assert.equal(renderTaskList([]), '<p class="empty">You have no tasks yet.</p>');
  assert.equal(escapeHtml(`<"'&>`), '&lt;&quot;&#39;&amp;&gt;');
});

test('the interface applies no permission rules of its own', () => {
  // The view renders every task it is given, whoever created or holds it.
  const foreign = [{ id: 'x', title: 'Someone else', description: '', creator: { id: 'z', displayName: 'Zed' }, assignee: null, status: 'Done' }];
  assert.ok(renderTaskList(foreign).includes('Someone else'));
  // The client code does not compare identities or filter tasks.
  for (const f of ['app.js', 'view.mjs']) {
    const src = fs.readFileSync(path.join(publicDir, f), 'utf8');
    assert.ok(!/creator(_id)?\.?\w*\s*[!=]==/.test(src), `${f} has no creator checks`);
    assert.ok(!/assignee(_id)?\.?\w*\s*[!=]==/.test(src), `${f} has no assignee checks`);
    assert.ok(!/\.filter\(/.test(src), `${f} does not filter tasks`);
  }
});

test('signing out ends the session and shows the signed-out page with a sign-in link', async () => {
  const b = createBrowser(base);
  await b.signIn('ada');
  const out = await b.signOut();
  assert.equal(out.status, 302);
  assert.equal(out.headers.get('location'), '/signed-out');
  const page = await b.request('/signed-out');
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /You are signed out/);
  assert.match(html, /href="\/auth\/login"/);
  assert.equal((await b.request('/')).status, 302);
  assert.equal((await b.request('/api/tasks')).status, 401);
});

test('the browser has no route to the store or to server source files', async () => {
  const b = createBrowser(base);
  await b.signIn('ada');
  const storeName = path.basename(storeFile);
  for (const p of [`/${storeName}`, '/store.json', '/data/store.json', '/src/store.mjs', '/store.mjs', '/public/app.js', '/..%2fstore.mjs', '/%2e%2e/src/store.mjs', '/api/store']) {
    const res = await b.request(p);
    assert.ok([302, 404].includes(res.status), `${p} -> ${res.status}`);
    const text = await res.text();
    assert.ok(!text.includes('"tasks":{') && !text.includes('createStore'), p);
  }
});

test('the server entry point refuses to start without an identity provider adapter', () => {
  const main = path.join(here, '..', 'src', 'main.mjs');
  const run = spawnSync(process.execPath, [main], { encoding: 'utf8', env: { PATH: process.env.PATH, PORT: '0' }, timeout: 10000 });
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /IDP_ADAPTER/);
});
