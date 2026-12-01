// ISS-018: production configuration, HTTPS and logging checks (NFR-005, NFR-009, FR-020),
// with the automated part of AC-031 / P-006 (no task text in logs on every error path).
import { stubs, captureLog } from './helpers/stubs.mjs';
import { freshApp, signIn, form, addTask } from './helpers/app.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { middleware, config } = await import('../src/middleware.js');
const { HSTS_VALUE } = await import('../src/lib/security-headers.mjs');
const { POST: demoPost } = await import('../src/app/auth/demo/route.js');
const { default: HomePage } = await import('../src/app/page.js');
const { default: EditPage } = await import('../src/app/tasks/[id]/edit/page.js');
const actions = await import('../src/app/actions.js');
const { ENVIRONMENTS, missingSettings } = await import('../src/lib/deployment-config.mjs');
const { redirectTarget } = await import('next/navigation');
const { handleGoogleCallback } = await import('../src/lib/oidc.mjs');

async function withEnv(vars, fn) {
  const saved = {};
  for (const k of Object.keys(vars)) {
    saved[k] = process.env[k];
    if (vars[k] === undefined) delete process.env[k];
    else process.env[k] = vars[k];
  }
  try {
    return await fn();
  } finally {
    for (const k of Object.keys(saved)) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
}

test('every response carries Strict-Transport-Security (NFR-005)', () => {
  const res = middleware();
  assert.equal(res.headers.get('strict-transport-security'), HSTS_VALUE);
  assert.match(HSTS_VALUE, /^max-age=\d{8,}/);
  assert.equal(config.matcher, '/:path*');
});

test('POST /auth/demo answers 404 on production, whatever AUTH_MODE says (P-007)', async () => {
  const db = freshApp();
  await withEnv({ VERCEL_ENV: 'production', AUTH_MODE: 'demo', EDGE_CONFIG: 'x' }, async () => {
    const res = await demoPost(new Request('https://ttl.example.com/auth/demo', { method: 'POST', body: new URLSearchParams({ identity: 'owner' }) }));
    assert.equal(res.status, 404);
  });
  assert.equal(db.sessions.size, 0);
});

test('the production settings are as the architecture states (C-012)', () => {
  const p = ENVIRONMENTS.production;
  assert.equal(p.authMode, 'google');
  assert.equal(p.edgeConfigStore, 'ttl-production');
  assert.match(p.database, /backup and point-in-time restore/);
  for (const v of ['APP_BASE_URL', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'EDGE_CONFIG', 'DATABASE_URL']) assert.ok(p.variables.includes(v));
  assert.deepEqual(
    missingSettings({ VERCEL_ENV: 'production', DATABASE_URL: 'a', DATABASE_URL_UNPOOLED: 'b', EDGE_CONFIG: 'c', AUTH_MODE: 'google', APP_BASE_URL: 'https://x', GOOGLE_CLIENT_ID: 'i', GOOGLE_CLIENT_SECRET: 's' }),
    []
  );
  assert.ok(missingSettings({ VERCEL_ENV: 'production', AUTH_MODE: 'demo' }).includes('AUTH_MODE=google'));
});

const SECRET_TITLE = 'Confidential title 7731';
const SECRET_DESC = 'Confidential description 7731';

async function attempt(fn) {
  try {
    return await fn();
  } catch (e) {
    if (redirectTarget(e)) return redirectTarget(e);
    throw e;
  }
}

test('no task title or description reaches the logs on any error path; server errors and refusals are logged (AC-031, P-006)', async () => {
  const db = freshApp();
  signIn(db);
  const id = addTask(db, { title: SECRET_TITLE, description: SECRET_DESC });
  const all = [];
  const errors = [];
  const originalError = console.error;
  const originalWarn = console.warn;
  console.error = (...a) => errors.push(a.join(' '));
  console.warn = (...a) => errors.push(a.join(' '));
  try {
    for (const failOn of [/^(INSERT|UPDATE|DELETE|SELECT id)/, /^SELECT token_hash/]) {
      db.fail = '57P01';
      db.failOn = failOn;
      const { lines } = await captureLog(async () => {
        await attempt(() => actions.createTaskAction({ n: 0 }, form({ title: SECRET_TITLE, description: SECRET_DESC })));
        await attempt(() => actions.editTaskAction({ n: 0 }, form({ id, title: SECRET_TITLE, description: SECRET_DESC })));
        await attempt(() => actions.setStatusAction(form({ id, status: 'done' })));
        await attempt(() => actions.deleteTaskAction(form({ id })));
        await attempt(() => HomePage({ searchParams: Promise.resolve({}) }));
        await attempt(() => EditPage({ params: Promise.resolve({ id }) }));
        stubs.pg.pools[0].emit('error', Object.assign(new Error(`idle client error ${SECRET_TITLE}`), { code: '57P01' }));
      });
      db.fail = null;
      all.push(...lines);
    }
    const refused = await captureLog(() =>
      handleGoogleCallback({
        env: { VERCEL_ENV: 'production', APP_BASE_URL: 'https://x', GOOGLE_CLIENT_ID: 'c', GOOGLE_CLIENT_SECRET: 's' },
        url: 'https://x/auth/google/callback?code=a&state=s',
        cookieHeader: 'ttl_oauth_state=s; ttl_oauth_pkce=v',
        fetchFn: async () =>
          new Response(JSON.stringify({ id_token: `e30.${Buffer.from(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'c', exp: Date.now() / 1000 + 60, email: 'other@example.com', email_verified: true })).toString('base64url')}.s` })),
        readAllowed: async () => 'owner@example.com',
        sessions: { create: async () => assert.fail('no session for a refused account') },
      })
    );
    all.push(...refused.lines);
  } finally {
    console.error = originalError;
    console.warn = originalWarn;
  }
  assert.equal(errors.length, 0, 'nothing else is written to the error output');
  assert.ok(all.length >= 10);
  for (const line of all) {
    assert.ok(!line.includes('Confidential'), line);
    const e = JSON.parse(line);
    for (const k of Object.keys(e)) assert.ok(['event', 'operation', 'taskId', 'reason', 'errorCode', 'errorName', 'time'].includes(k));
  }
  const events = all.map((l) => JSON.parse(l));
  assert.ok(events.some((e) => e.event === 'server_error' && e.operation === 'createTask'));
  assert.ok(events.some((e) => e.event === 'server_error' && e.operation === 'guard'));
  assert.ok(events.some((e) => e.event === 'server_error' && e.operation === 'pool'));
  assert.ok(events.some((e) => e.event === 'signin_refused'));
  assert.equal(db.tasks.get(id).title, SECRET_TITLE, 'nothing changed');
});
