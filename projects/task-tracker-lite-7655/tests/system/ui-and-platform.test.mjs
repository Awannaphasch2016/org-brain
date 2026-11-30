// TC-031 to TC-035: what the pages offer, HTTPS, environment separation and layout.
// FR-007, FR-014, FR-020, FR-022, NFR-001, NFR-002, NFR-003 (ISS-001, ISS-008, ISS-009).
// The Next.js pages cannot be rendered in the offline sandbox (OI-006), so the page sources
// are inspected; real-browser and Vercel checks are listed in docs/test-cases.md as pending.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Environment, DEMO, UAT, signedInUat } from './support/harness.mjs';
import { STATUS_OPTIONS } from '../../src/lib/ui/view.js';
import { environmentFor, databaseUrl } from '../../src/lib/config.js';
import { connectionOptions } from '../../src/lib/db/connection.js';

const APP = fileURLToPath(new URL('../../src/app', import.meta.url));
const ROOT = fileURLToPath(new URL('../..', import.meta.url));

function files(dir = APP) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : [{ path: relative(APP, p).split('\\').join('/'), text: readFileSync(p, 'utf8') }];
  });
}
const pages = () => files().filter((f) => f.path.endsWith('page.js'));
// Visible JSX text and link targets, without comments.
const visible = (text) => text.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

test('TC-031 no page offers registration, password change or reset, email change, or account disable/remove (AC-007, AC-035)', async () => {
  const routes = pages().map((f) => '/' + f.path.replace(/(^|\/)page\.js$/, '').split('/').filter((s) => s && !/^\(.*\)$/.test(s)).join('/'));
  assert.deepEqual(routes.sort(), ['/', '/sign-in', '/tasks/[id]', '/tasks/new']);
  for (const f of files()) {
    const t = visible(f.text);
    assert.ok(!/register|sign[ -]?up|create (an )?account|forgot|reset|change (your )?(password|email)|remove (the )?account|delete (the )?account|disable (the )?account/i.test(t), f.path);
  }
  const actions = visible(readFileSync(join(APP, 'actions.js'), 'utf8'));
  const exported = [...actions.matchAll(/export async function (\w+)/g)].map((m) => m[1]).sort();
  assert.deepEqual(exported, ['changeStatusAction', 'createTaskAction', 'signInAction', 'signOutAction']);

  // The only public routes are the sign-in page and its submission.
  const { env } = await signedInUat();
  for (const path of ['/register', '/sign-up', '/account', '/reset-password']) {
    assert.equal((await env.browser().open(path)).path, '/sign-in', path);
  }
});

test('TC-032 "Sign out" is on every signed-in page; there is no task edit or delete (FR-005, FR-007)', () => {
  const layout = readFileSync(join(APP, '(app)', 'layout.js'), 'utf8');
  assert.match(layout, /signOutAction/);
  assert.match(layout, />\s*Sign out\s*</);
  // Every page except the sign-in page sits under the (app) group, which uses this layout.
  for (const f of pages()) assert.ok(f.path.startsWith('(app)/') || f.path === 'sign-in/page.js', f.path);
  for (const f of files()) assert.ok(!/delete task|edit task|deleteTask|editTask|updateTitle/i.test(visible(f.text)), f.path);
});

test('TC-033 the status control offers exactly "To do", "In progress" and "Done" (AC-015, FR-014)', async () => {
  assert.deepEqual(STATUS_OPTIONS.map((o) => [o.value, o.label]), [['todo', 'To do'], ['in_progress', 'In progress'], ['done', 'Done']]);
  const form = readFileSync(join(APP, '(app)', 'tasks', '[id]', 'status-form.js'), 'utf8');
  assert.match(form, /STATUS_OPTIONS\.map/);
  assert.equal((form.match(/<option/g) ?? []).length, 1, 'options come only from STATUS_OPTIONS');
  // A newly created task is always one of the three.
  const { env, browser } = await signedInUat();
  await browser.createTask('Check');
  assert.ok(['todo', 'in_progress', 'done'].includes(env.storedTasks()[0].status));
});

test('TC-034 plain HTTP is redirected to HTTPS before any application response; HTTPS DB connections only (AC-025, NFR-003)', async () => {
  const env = new Environment();
  await env.deploy(DEMO);
  const b = env.browser();
  const http = await b.open(UAT.replace('https:', 'http:') + '/', { proto: 'http' });
  assert.equal(http.status, 308);
  assert.equal(http.location, `${UAT}/`);
  const signIn = await b.open('/sign-in', { proto: 'http' });
  assert.equal(signIn.status, 308);
  assert.ok(signIn.location.startsWith('https://'));
  assert.equal((await b.open('/sign-in', { proto: 'https' })).status, 200);
  // The session cookie is never sent over plain HTTP.
  await b.signIn(DEMO.ACCOUNT_EMAIL, DEMO.ACCOUNT_PASSWORD);
  assert.equal(b.cookies.setCookies.at(-1).options.secure, true);
  // The database link refuses non-TLS modes.
  assert.throws(() => connectionOptions({ DATABASE_URL: 'postgres://u:p@h/db?sslmode=disable' }));
  assert.deepEqual(connectionOptions({ DATABASE_URL: 'postgres://u:p@h/db?sslmode=require' }).ssl, { rejectUnauthorized: true });
  const mw = readFileSync(join(ROOT, 'src', 'middleware.js'), 'utf8');
  assert.match(mw, /httpsRedirectTarget/);
  assert.match(mw, /matcher: \['\/\(\(\?!_next\/static\|_next\/image\|favicon\.ico\)\.\*\)'\]/);
});

test('TC-035 Preview scope is UAT and Production is production, with no fallback between them (FR-021, FR-022)', () => {
  assert.equal(environmentFor({ VERCEL_ENV: 'preview' }).environment, 'uat');
  assert.equal(environmentFor({ VERCEL_ENV: 'production' }).environment, 'production');
  assert.throws(() => databaseUrl({}), 'no default database');
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.engines.node, '24.x');
  assert.match(pkg.scripts.build, /^node src\/scripts\/provision\.js && next build$/);
});

test('TC-036 phone width and desktop browsers: single column, device-width viewport, standard controls (NFR-001, NFR-002)', () => {
  const layout = readFileSync(join(APP, 'layout.js'), 'utf8');
  assert.match(layout, /width: 'device-width'/);
  const css = readFileSync(join(APP, 'globals.css'), 'utf8');
  assert.match(css, /overflow-wrap:\s*anywhere/);
  assert.match(css, /max-width:\s*100%/);
  assert.ok(!/\bwidth:\s*\d{3,}px/.test(css), 'no fixed pixel width wider than a phone');
  assert.ok(!/display:\s*grid[^}]*grid-template-columns:\s*repeat\(\s*[2-9]/.test(css), 'no multi-column grid');
  for (const f of files()) {
    const t = f.text;
    assert.ok(!/navigator\.userAgent|-webkit-only|document\.all/.test(t), `${f.path} is browser specific`);
  }
});
