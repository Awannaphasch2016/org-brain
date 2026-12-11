// ISS-017: UAT (Vercel preview) configuration and end-to-end scenarios SC-001 to SC-003
// (FR-021, NFR-006, FR-020). Walks the scenarios through the routes, pages and server actions
// over the stubbed thin layer, as the project check does in real browsers.
import { stubs, captureLog, renderText, findAll } from './helpers/stubs.mjs';
import { freshApp, form } from './helpers/app.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { default: HomePage } = await import('../src/app/page.js');
const { default: SignInPage } = await import('../src/app/signin/page.js');
const { default: EditPage } = await import('../src/app/tasks/[id]/edit/page.js');
const { default: DeletePage } = await import('../src/app/tasks/[id]/delete/page.js');
const { POST: demoPost } = await import('../src/app/auth/demo/route.js');
const actions = await import('../src/app/actions.js');
const { ENVIRONMENTS, missingSettings } = await import('../src/lib/deployment-config.mjs');
const { migrationConnectionString } = await import('../src/lib/migrate-core.mjs');
const { redirectTarget } = await import('next/navigation');

async function follow(fn) {
  try {
    return { value: await fn() };
  } catch (e) {
    const to = redirectTarget(e);
    if (to) return { redirect: to };
    throw e;
  }
}

async function demoSignIn(identity) {
  const res = await demoPost(new Request('http://localhost/auth/demo', { method: 'POST', body: new URLSearchParams({ identity }), headers: { 'content-type': 'application/x-www-form-urlencoded' } }));
  const cookie = res.headers.get('set-cookie');
  if (cookie) stubs.cookies.set('ttl_session', { value: decodeURIComponent(cookie.split(';')[0].split('=')[1]) });
  return res.headers.get('location');
}

const home = (q = {}) => follow(() => HomePage({ searchParams: Promise.resolve(q) }));
const rows = (tree) => findAll(tree, (n) => n.type === 'li').map((li) => ({ id: li.props['data-task-id'], text: renderText(li) }));

async function withLocalEnv(fn) {
  const saved = { VERCEL_ENV: process.env.VERCEL_ENV, AUTH_MODE: process.env.AUTH_MODE, ALLOWED_GOOGLE_EMAIL: process.env.ALLOWED_GOOGLE_EMAIL };
  delete process.env.VERCEL_ENV;
  process.env.AUTH_MODE = 'demo';
  process.env.ALLOWED_GOOGLE_EMAIL = 'demo-owner@uat.invalid';
  try {
    return await fn();
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

test('SC-001 to SC-003 walked through in demo mode', async () => {
  const db = freshApp();
  await withLocalEnv(async () => {
    await captureLog(async () => {
      // SC-001 step 1: open the application; the sign-in page is shown. Sign in.
      assert.deepEqual(await home(), { redirect: '/signin' });
      assert.ok(renderText(await SignInPage({ searchParams: Promise.resolve({}) })).includes('Demo owner'));
      assert.equal(await demoSignIn('owner'), '/');
      // step 2: "No tasks yet"
      assert.ok(renderText((await home()).value).includes('No tasks yet'));
      // step 3: create A then B
      assert.deepEqual(await follow(() => actions.createTaskAction({ n: 0 }, form({ title: 'Write SRS', description: 'Task Tracker Lite' }))), { redirect: '/' });
      assert.deepEqual(await follow(() => actions.createTaskAction({ n: 0 }, form({ title: 'Book UAT slot', description: '' }))), { redirect: '/' });
      let list = rows((await home()).value);
      const [b, a] = list;
      // step 4: A to In progress, then Done
      assert.deepEqual(await follow(() => actions.setStatusAction(form({ id: a.id, status: 'in_progress' }))), { redirect: '/' });
      assert.deepEqual(await follow(() => actions.setStatusAction(form({ id: a.id, status: 'done' }))), { redirect: '/' });
      // step 5: sign out, then sign in again
      assert.deepEqual(await follow(() => actions.signOutAction()), { redirect: '/signin' });
      assert.equal(db.sessions.size, 0);
      assert.equal(await demoSignIn('owner'), '/');
      list = rows((await home()).value);
      assert.equal(list.length, 2);
      assert.ok(list[0].text.includes('Book UAT slot') && list[0].text.includes('Status: To do'));
      assert.ok(list[1].text.includes('Write SRS') && list[1].text.includes('Task Tracker Lite') && list[1].text.includes('Status: Done'));

      // SC-002: refused access
      await follow(() => actions.signOutAction());
      const opened = await home();
      assert.deepEqual(opened, { redirect: '/signin' });
      assert.equal(await demoSignIn('other'), '/signin?refused=1');
      assert.equal(db.sessions.size, 0);
      assert.ok(renderText(await SignInPage({ searchParams: Promise.resolve({ refused: '1' }) })).includes('This Google account is not allowed to use Task Tracker Lite'));
      assert.equal(db.tasks.size, 2);

      // SC-003: edit, invalid input and delete
      await demoSignIn('owner');
      const bad = await follow(() => actions.editTaskAction({ n: 0 }, form({ id: b.id, title: '', description: '' })));
      assert.equal(bad.value.errors.title, 'Title is required');
      assert.equal(db.tasks.get(b.id).title, 'Book UAT slot');
      assert.deepEqual(await follow(() => actions.editTaskAction({ n: 0 }, form({ id: b.id, title: 'Book UAT slot for Monday', description: '' }))), { redirect: '/' });
      assert.ok(rows((await home()).value)[0].text.includes('Book UAT slot for Monday'));
      assert.ok((await follow(() => EditPage({ params: Promise.resolve({ id: b.id }) }))).value);
      await follow(() => DeletePage({ params: Promise.resolve({ id: b.id }) })); // then Cancel (a link to /)
      assert.equal(db.tasks.has(b.id), true);
      assert.deepEqual(await follow(() => actions.deleteTaskAction(form({ id: b.id }))), { redirect: '/' });
      assert.equal(db.tasks.has(b.id), false);
      assert.ok(!renderText((await home()).value).includes('Book UAT slot for Monday'));
    });
  });
});

test('changing the allowed account ends the signed-in session at the next request; setting it back restores access with all tasks (AC-022, P-010 logic)', async () => {
  const db = freshApp();
  await withLocalEnv(async () => {
    await captureLog(async () => {
      await demoSignIn('owner');
      await follow(() => actions.createTaskAction({ n: 0 }, form({ title: 'Keep me', description: '' })));
      process.env.ALLOWED_GOOGLE_EMAIL = 'someone-else@example.com';
      assert.deepEqual(await home(), { redirect: '/auth/end' });
      assert.equal(db.sessions.size, 0);
      assert.equal(await demoSignIn('owner'), '/signin?refused=1');
      process.env.ALLOWED_GOOGLE_EMAIL = 'demo-owner@uat.invalid';
      assert.equal(await demoSignIn('owner'), '/');
      assert.ok(renderText((await home()).value).includes('Keep me'));
    });
  });
});

test('the UAT and production settings are as the architecture states (C-012)', () => {
  assert.equal(ENVIRONMENTS.preview.authMode, 'demo');
  assert.equal(ENVIRONMENTS.preview.edgeConfigStore, 'ttl-uat');
  assert.equal(ENVIRONMENTS.preview.allowedGoogleEmail, 'demo-owner@uat.invalid');
  assert.equal(ENVIRONMENTS.preview.deploymentProtection, true);
  assert.deepEqual(missingSettings({ VERCEL_ENV: 'preview', DATABASE_URL: 'a', DATABASE_URL_UNPOOLED: 'b', EDGE_CONFIG: 'c', AUTH_MODE: 'demo' }), []);
  assert.ok(missingSettings({ VERCEL_ENV: 'preview', DATABASE_URL: 'a', DATABASE_URL_UNPOOLED: 'b', EDGE_CONFIG: 'c' }).includes('AUTH_MODE'));
  assert.deepEqual(missingSettings({}), []);
});

test('each deployment migrates and uses only its own database (FR-021, AC-025 logic)', () => {
  assert.equal(migrationConnectionString({ DATABASE_URL: 'postgres://pooled-uat', DATABASE_URL_UNPOOLED: 'postgres://direct-uat' }), 'postgres://direct-uat');
  assert.equal(migrationConnectionString({ DATABASE_URL: 'postgres://pooled-prod', DATABASE_URL_UNPOOLED: 'postgres://direct-prod' }), 'postgres://direct-prod');
});
