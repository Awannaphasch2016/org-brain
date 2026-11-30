// ISS-005: access guard in middleware and in every task action and loader (FR-002, FR-006).
// Proof P-003: direct POSTs to the create-task and change-status actions without a session.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDataAccess } from '../src/lib/db/data.js';
import { runProvisioning } from '../src/lib/provision.js';
import { createApp } from '../src/lib/app.js';
import { decideAccess, isPublicRequest, SIGN_IN_PATH } from '../src/lib/guard.js';
import { SESSION_COOKIE } from '../src/lib/auth/auth-service.js';
import { FakeDb } from './helpers/fake-db.js';
import { CookieJar } from './helpers/cookie-jar.js';

const EMAIL = 'anak@example.com';
const PASSWORD = 'real-secret-1';
const T0 = new Date('2026-11-30T09:00:00Z');
const later = (ms) => new Date(T0.getTime() + ms);
const HOUR = 3_600_000;

async function setup() {
  const db = new FakeDb();
  await runProvisioning(db, { ACCOUNT_EMAIL: EMAIL, ACCOUNT_PASSWORD: PASSWORD });
  let now = T0;
  const app = createApp({ data: createDataAccess(db), clock: () => now });
  const signedIn = new CookieJar();
  await app.auth.signIn(signedIn, { email: EMAIL, password: PASSWORD });
  const { task } = await app.tasks.create({ title: 'Prepare report', description: 'Q4 figures' });
  return { db, app, signedIn, taskId: task.id, setNow: (d) => { now = d; } };
}

function form(fields) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

async function expiredJar(app, setNow) {
  const jar = new CookieJar();
  setNow(T0);
  await app.auth.signIn(jar, { email: EMAIL, password: PASSWORD });
  setNow(later(8 * HOUR + 60_000));
  return jar;
}

test('only GET /sign-in and the sign-in submission are public', () => {
  assert.ok(isPublicRequest('GET', '/sign-in'));
  assert.ok(isPublicRequest('POST', '/sign-in'));
  for (const [m, p] of [['GET', '/'], ['GET', '/tasks/new'], ['POST', '/tasks/new'], ['GET', '/tasks/abc'],
    ['POST', '/tasks/abc'], ['POST', '/'], ['GET', '/sign-in/x'], ['DELETE', '/sign-in'], ['GET', '/api/tasks']]) {
    assert.ok(!isPublicRequest(m, p), `${m} ${p}`);
    assert.equal(decideAccess({ method: m, pathname: p, signedIn: false }), 'sign-in', `${m} ${p}`);
    assert.equal(decideAccess({ method: m, pathname: p, signedIn: true }), 'allow');
  }
  assert.equal(decideAccess({ method: 'GET', pathname: '/sign-in', signedIn: false }), 'allow');
  assert.equal(decideAccess({ method: 'GET', pathname: '/sign-in', signedIn: true }), 'home');
});

for (const [label, makeJar] of [
  ['no cookie', async () => new CookieJar()],
  ['a forged cookie', async () => new CookieJar({ [SESSION_COOKIE]: 'forged' })],
  ['an expired cookie', async (app, setNow) => expiredJar(app, setNow)],
]) {
  test(`direct POST to create-task with ${label}: redirect, task count unchanged (AC-029, P-003)`, async () => {
    const { db, app, setNow } = await setup();
    const jar = await makeJar(app, setNow);
    const count = db.taskCount();
    const r = await app.handlers.createTask(jar, form({ title: 'Injected', description: 'x' }));
    assert.deepEqual(r, { redirect: SIGN_IN_PATH });
    assert.equal(db.taskCount(), count);
  });

  test(`direct POST to change-status with ${label}: redirect, status unchanged (AC-030, P-003)`, async () => {
    const { db, app, taskId, setNow } = await setup();
    const jar = await makeJar(app, setNow);
    const r = await app.handlers.changeStatus(jar, form({ id: taskId, status: 'done' }));
    assert.deepEqual(r, { redirect: SIGN_IN_PATH });
    assert.equal(db.tasks.find((t) => t.id === taskId).status, 'todo');
    assert.equal(db.log.filter((e) => /^UPDATE task/.test(e.text)).length, 0, 'no task write sent');
  });

  test(`page loaders with ${label} return no task data (AC-002)`, async () => {
    const { db, app, taskId, setNow } = await setup();
    const jar = await makeJar(app, setNow);
    const before = db.log.length;
    assert.deepEqual(await app.handlers.listTasks(jar), { redirect: SIGN_IN_PATH });
    assert.deepEqual(await app.handlers.taskDetail(jar, taskId), { redirect: SIGN_IN_PATH });
    assert.deepEqual(await app.handlers.newTaskPage(jar), { redirect: SIGN_IN_PATH });
    const taskQueries = db.log.slice(before).filter((e) => /\btask\b/.test(e.text));
    assert.equal(taskQueries.length, 0, 'no task read');
  });
}

test('with a valid session the same requests work', async () => {
  const { db, app, signedIn, taskId } = await setup();
  assert.deepEqual(await app.handlers.createTask(signedIn, form({ title: 'Book venue', description: '' })), { redirect: '/' });
  assert.equal(db.taskCount(), 2);
  const r = await app.handlers.changeStatus(signedIn, form({ id: taskId, status: 'done' }));
  assert.equal(r.saved, true);
  assert.equal((await app.handlers.listTasks(signedIn)).tasks.length, 2);
  assert.equal((await app.handlers.taskDetail(signedIn, taskId)).task.status, 'done');
});

test('after 8 hours of inactivity the next request shows the sign-in page (AC-006)', async () => {
  const { app, signedIn, setNow } = await setup();
  setNow(later(8 * HOUR + 60_000));
  const session = await app.auth.currentSession(signedIn);
  assert.equal(session, null);
  assert.equal(decideAccess({ method: 'GET', pathname: '/', signedIn: Boolean(session) }), 'sign-in');
  assert.deepEqual(await app.handlers.listTasks(signedIn), { redirect: SIGN_IN_PATH });
});

test('middleware runs the guard on every route and every server action delegates to a guarded handler', () => {
  const mw = readFileSync(new URL('../src/middleware.js', import.meta.url), 'utf8');
  assert.match(mw, /decideAccess\(/);
  assert.match(mw, /currentSession\(/);
  assert.match(mw, /matcher: \['\/\(\(\?!_next\/static\|_next\/image\|favicon\.ico\)\.\*\)'\]/);

  const actions = readFileSync(new URL('../src/app/actions.js', import.meta.url), 'utf8');
  assert.match(actions, /^'use server';/);
  const exported = [...actions.matchAll(/export async function (\w+)\([^)]*\) \{([\s\S]*?)\n\}/g)];
  assert.ok(exported.length >= 2);
  for (const [, name, body] of exported) assert.match(body, /await run\('/, `${name} goes through a handler`);

  const handlers = readFileSync(new URL('../src/lib/handlers.js', import.meta.url), 'utf8');
  const methods = [...handlers.matchAll(/^ {4}(\w+)\(cookies[^)]*\) \{\n {6}return (\w+)\(/gm)];
  assert.deepEqual(methods.map((m) => m[1]).sort(), ['changeStatus', 'createTask', 'listTasks', 'newTaskPage', 'taskDetail']);
  for (const [, name, first] of methods) assert.equal(first, 'guarded', `${name} starts with the guard`);
});
