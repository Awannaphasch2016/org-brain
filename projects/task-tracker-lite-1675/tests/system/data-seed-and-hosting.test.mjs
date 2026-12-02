// TC-007 data kept and never purged, the build-step seed, and the hosting and screen settings
// that can be inspected in the repository (FR-002, FR-025, FR-028, NFR-003 to NFR-008).
// What only a running product or the live deployment can show is in tests/e2e and in UAT/release.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { seededProduct, signIn, actorOf, ok } from './support.mjs';
import { planSeed } from '../../src/lib/domain/seedPlan.js';
import { demoSignInEnabled, googleSignInEnabled } from '../../src/lib/domain/environment.js';
import { TRANSACTION_FUNCTIONS } from '../../src/lib/repo/port.js';

const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

function walk(dir) {
  const out = [];
  for (const e of readdirSync(new URL(dir, root), { withFileTypes: true })) {
    const p = `${dir}${e.name}`;
    if (e.isDirectory()) out.push(...walk(`${p}/`));
    else out.push(p);
  }
  return out;
}

describe('FR-025 and AC-043: data is kept between sessions and across a restart', () => {
  test('a task created, assigned and set, then sign-out, restart and sign-in: same title, description, assignee and status', async () => {
    let p = await seededProduct();
    const a = await actorOf(p, await signIn(p, 'member.a@demo.test'));
    const b = await actorOf(p, await signIn(p, 'member.b@demo.test'));
    let t = ok(await p.tasks.createTask(a, { title: 'Keep me', description: 'Persisted', assigneeId: b.id }));
    t = ok(await p.tasks.changeStatus(a, t.id, t.version, 'in_progress'));
    p = p.restart();
    const again = await actorOf(p, await signIn(p, 'member.a@demo.test'));
    const d = ok(await p.tasks.getTask(again, t.id));
    assert.deepEqual([d.title, d.description, d.assignee.displayName, d.statusLabel], ['Keep me', 'Persisted', 'Member B', 'In progress']);
  });

  test('the server uses the Postgres repository, so data outlives the process', () => {
    assert.match(read('src/lib/server/repository.js'), /pg\.js/);
  });
});

describe('NFR-007: nothing purges data; accounts are never deleted', () => {
  test('no source or migration deletes an account, truncates or purges; the only delete is a task deletion', () => {
    const files = walk('src/').filter((f) => /\.(js|sql)$/.test(f));
    for (const f of files) {
      const body = read(f);
      assert.doesNotMatch(body, /DELETE\s+FROM\s+accounts/i, f);
      assert.doesNotMatch(body, /TRUNCATE/i, f);
      assert.doesNotMatch(body, /DROP\s+TABLE/i, f);
      assert.doesNotMatch(body, /ON\s+DELETE\s+CASCADE/i, f);
      assert.doesNotMatch(body, /setInterval|cron/i, f);
    }
    assert.deepEqual(TRANSACTION_FUNCTIONS.filter((n) => /delete|purge|remove/i.test(n)), ['deleteTask']);
  });
});

describe('FR-002 and FR-028: what the build seeds', () => {
  test('production with no accounts creates one Administrator from FIRST_ADMIN_EMAIL and FIRST_ADMIN_NAME; never the demo accounts', () => {
    const plan = planSeed({ env: { VERCEL_ENV: 'production', FIRST_ADMIN_EMAIL: 'Owner@Example.test', FIRST_ADMIN_NAME: ' Owner ', DEMO_SIGN_IN: '1' }, accountCount: 0 });
    assert.deepEqual(plan, { ok: true, firstAdmin: { email: 'owner@example.test', displayName: 'Owner', role: 'administrator' }, demoAccounts: [] });
  });

  test('a production build without valid variables fails and names the variable; once an account exists they are ignored', () => {
    const missing = planSeed({ env: { VERCEL_ENV: 'production' }, accountCount: 0 });
    assert.equal(missing.ok, false);
    assert.match(missing.error, /FIRST_ADMIN_EMAIL/);
    assert.match(missing.error, /FIRST_ADMIN_NAME/);
    assert.match(planSeed({ env: { VERCEL_ENV: 'production', FIRST_ADMIN_EMAIL: 'bad', FIRST_ADMIN_NAME: 'x' }, accountCount: 0 }).error, /FIRST_ADMIN_EMAIL must be a valid email/);
    assert.match(planSeed({ env: { VERCEL_ENV: 'production', FIRST_ADMIN_EMAIL: 'a@b.test', FIRST_ADMIN_NAME: 'n'.repeat(101) }, accountCount: 0 }).error, /FIRST_ADMIN_NAME must be 1 to 100 characters/);
    assert.deepEqual(planSeed({ env: { VERCEL_ENV: 'production' }, accountCount: 1 }), { ok: true, firstAdmin: null, demoAccounts: [] });
  });

  test('AC-004: the UAT preview and the project check seed at least one Administrator and two Members', async () => {
    for (const env of [{ VERCEL_ENV: 'preview' }, { DEMO_SIGN_IN: '1' }]) {
      const plan = planSeed({ env, accountCount: 0 });
      assert.equal(plan.demoAccounts.filter((a) => a.role === 'administrator').length, 1);
      assert.equal(plan.demoAccounts.filter((a) => a.role === 'member').length, 2);
    }
    const p = await seededProduct({ VERCEL_ENV: 'preview' });
    const admin = await actorOf(p, await signIn(p, 'admin.one@demo.test'));
    assert.deepEqual(ok(await p.accounts.listAccounts(admin)).map((a) => [a.displayName, a.roleLabel, a.statusLabel]),
      [['Admin One', 'Administrator', 'Active'], ['Member A', 'Member', 'Active'], ['Member B', 'Member', 'Active']]);
  });

  test('demo sign-in is never on in production; Google only when both variables are set', () => {
    assert.equal(demoSignInEnabled({ VERCEL_ENV: 'production', DEMO_SIGN_IN: '1' }), false);
    assert.equal(demoSignInEnabled({ VERCEL_ENV: 'preview' }), true);
    assert.equal(demoSignInEnabled({ DEMO_SIGN_IN: '1' }), true);
    assert.equal(demoSignInEnabled({}), false);
    assert.equal(googleSignInEnabled({ AUTH_GOOGLE_ID: 'x' }), false);
    assert.equal(googleSignInEnabled({ AUTH_GOOGLE_ID: 'x', AUTH_GOOGLE_SECRET: 'y' }), true);
  });
});

describe('hosting and screens, by inspection (NFR-003, NFR-004, NFR-005, NFR-006, NFR-008)', () => {
  test('NFR-003 and NFR-008: Next.js preset on Vercel (HTTPS only); recovery relies on Neon backups', () => {
    assert.equal(JSON.parse(read('vercel.json')).framework, 'nextjs');
    const notes = read('src/README.md');
    assert.match(notes, /only over HTTPS/);
    assert.match(notes, /Neon's standard backups and point-in-time restore/);
  });

  test('NFR-004: the screens use plain HTML forms and no browser-specific APIs', () => {
    const ui = [...walk('src/app/'), ...walk('src/components/')].filter((f) => f.endsWith('.js'));
    for (const f of ui) {
      const body = read(f);
      assert.doesNotMatch(body, /navigator\.|window\.|document\.|localStorage|fetch\(/, f);
      assert.doesNotMatch(body, /onClick=|onSubmit=/, f);
    }
  });

  test('NFR-005 and NFR-006: single column under 640 px, visible focus, a label for every control', () => {
    const css = read('src/app/globals.css');
    assert.match(css, /@media \(max-width: 640px\)/);
    assert.match(css, /:focus-visible \{ outline: 3px solid/);
    const ui = [...walk('src/app/'), ...walk('src/components/')].filter((f) => f.endsWith('.js'));
    for (const f of ui) {
      const body = read(f);
      for (const m of body.matchAll(/<(input|select|textarea)\s+id="([^"]+)"/g)) {
        assert.match(body, new RegExp(`htmlFor="${m[2]}"`), `${f}: #${m[2]} has a label`);
      }
    }
  });
});
