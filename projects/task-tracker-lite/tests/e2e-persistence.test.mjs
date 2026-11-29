// ISS-009: end-to-end acceptance and persistence run (AC-008, AC-010, P-003).
// FR-003, FR-005, FR-007, FR-009, FR-011, NFR-001.
//
// This runs the real server entry point (src/main.mjs) as a separate process,
// drives it through the web interface modules, hard-kills the process,
// starts a new one on the same store, and checks the task in a new browser
// session. It is the sandbox run. The run in the target environment, with
// the organisation identity provider, waits for G-103, DF-001 and DF-003.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { createClient } from '../src/public/client.mjs';
import { createController } from '../src/public/controller.mjs';
import { renderTaskList } from '../src/public/view.mjs';
import { createBrowser } from './helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const mainPath = path.join(here, '..', 'src', 'main.mjs');
const adapterPath = path.join(here, 'stub-idp-adapter.mjs');

async function startServer(storeFile) {
  const child = spawn(process.execPath, [mainPath], {
    env: { PATH: process.env.PATH, PORT: '0', STORE_FILE: storeFile, IDP_ADAPTER: adapterPath, INSECURE_COOKIE: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  let err = '';
  child.stderr.on('data', (d) => (err += d));
  const port = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`server did not start: ${err}`)), 10000);
    child.stdout.on('data', (d) => {
      out += d;
      const m = out.match(/"port":(\d+)/);
      if (m) {
        clearTimeout(timer);
        resolve(Number(m[1]));
      }
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`server exited ${code}: ${err}`));
    });
  });
  return { child, base: `http://127.0.0.1:${port}` };
}

async function kill(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = once(child, 'exit');
  child.kill('SIGKILL');
  await exited;
}

async function openUi(base, code) {
  const browser = createBrowser(base);
  const res = await browser.signIn(code);
  assert.equal(res.status, 302, `sign-in ${code}`);
  const messages = [];
  let html = '';
  const client = createClient({ fetch: (p, init) => browser.request(p, { method: init.method, body: init.body, headers: init.headers }) });
  const ui = createController({ client, render: (s) => (html = renderTaskList(s.tasks)), showMessage: (m) => messages.push(m) });
  await ui.refresh();
  return { browser, ui, messages, html: () => html };
}

test('create, assign, view, update status, sign out, restart server, sign in again in a new browser session: same task (AC-008, AC-010, P-003)', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttl-e2e-'));
  const storeFile = path.join(dir, 'data', 'store.json');
  const record = [];

  let server = await startServer(storeFile);
  t.after(() => kill(server.child));
  record.push(`server 1 started (pid ${server.child.pid})`);

  // Bob signs in once so he can be chosen as assignee.
  const bobFirst = await openUi(server.base, 'bob');
  await bobFirst.browser.signOut();

  // Session 1: Ada works through the web interface.
  const ada1 = await openUi(server.base, 'ada');
  assert.equal(await ada1.ui.createTask({ title: 'Prepare demo', description: 'Persistence check', assignee_id: '' }), true);
  let task = ada1.ui.getState().tasks.find((x) => x.title === 'Prepare demo');
  assert.equal(task.status, 'To Do');
  record.push(`created task ${task.id} (status ${task.status})`);

  assert.equal(await ada1.ui.assignTask(task.id, 'idp|bob'), true);
  record.push('assigned to Bob');

  task = ada1.ui.getState().tasks.find((x) => x.id === task.id);
  assert.deepEqual(task.assignee, { id: 'idp|bob', displayName: 'Bob' });
  assert.ok(ada1.html().includes('<dd class="task-status">To Do</dd>'));
  record.push('viewed with status To Do');

  assert.equal(await ada1.ui.changeStatus(task.id, 'In Progress'), true);
  const before = ada1.ui.getState().tasks.find((x) => x.id === task.id);
  assert.equal(before.status, 'In Progress');
  record.push('status updated to In Progress');

  const out = await ada1.browser.signOut();
  assert.equal(out.status, 302);
  assert.equal((await ada1.browser.request('/api/tasks')).status, 401);
  record.push('signed out');

  // Hard restart of the server process.
  await kill(server.child);
  record.push('server 1 killed (SIGKILL)');
  server = await startServer(storeFile);
  record.push(`server 2 started (pid ${server.child.pid})`);

  // Session 2: a new browser session (fresh cookie jar) after the restart.
  const ada2 = await openUi(server.base, 'ada');
  assert.notEqual(ada2.browser.jar.get('ttl_session'), ada1.browser.jar.get('ttl_session'));
  const after = ada2.ui.getState().tasks.find((x) => x.id === task.id);
  assert.ok(after, 'task is in the list after restart');
  for (const field of ['title', 'description', 'creator', 'assignee', 'status']) {
    assert.deepEqual(after[field], before[field], field);
  }
  assert.deepEqual(after.creator, { id: 'idp|ada', displayName: 'Ada' });
  assert.ok(ada2.html().includes('Prepare demo'));
  record.push('signed in again in a new browser session: title, description, creator, assignee and status unchanged');

  // The assignee sees the same task after the restart.
  const bob2 = await openUi(server.base, 'bob');
  assert.deepEqual(bob2.ui.getState().tasks.find((x) => x.id === task.id), after);
  record.push('assignee Bob sees the same task');

  t.diagnostic(`sandbox demonstration record: ${record.join(' -> ')}`);
});

test('a non-team identity is refused by the running server process', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttl-e2e-'));
  const server = await startServer(path.join(dir, 'store.json'));
  t.after(() => kill(server.child));
  const b = createBrowser(server.base);
  assert.equal((await b.signIn('eve')).status, 403);
  assert.equal((await b.request('/api/tasks')).status, 401);
});
