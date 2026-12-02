// ISS-007: first Administrator and demo account seed (FR-002, FR-028).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { planSeed } from '../../src/lib/domain/seedPlan.js';
import { demoSignInEnabled, googleSignInEnabled, DEMO_ACCOUNTS } from '../../src/lib/domain/environment.js';
import { seed } from '../../src/lib/migrate/seed.js';
import { createFakeClient } from './fake-pg-client.js';

const prod = { VERCEL_ENV: 'production', FIRST_ADMIN_EMAIL: ' Owner@Example.COM ', FIRST_ADMIN_NAME: '  Project Owner ' };

describe('planSeed: first Administrator (FR-002)', () => {
  test('production with no accounts plans one Active Administrator, validated like any account', () => {
    const p = planSeed({ env: prod, accountCount: 0 });
    assert.deepEqual(p, { ok: true, firstAdmin: { email: 'owner@example.com', displayName: 'Project Owner', role: 'administrator' }, demoAccounts: [] });
  });

  test('a missing or invalid variable fails with a message naming the variable and the rule', () => {
    const cases = [
      [{ FIRST_ADMIN_EMAIL: undefined }, /FIRST_ADMIN_EMAIL must be set/],
      [{ FIRST_ADMIN_EMAIL: '  ' }, /FIRST_ADMIN_EMAIL must be set/],
      [{ FIRST_ADMIN_EMAIL: 'not-an-email' }, /FIRST_ADMIN_EMAIL must be a valid email address/],
      [{ FIRST_ADMIN_NAME: undefined }, /FIRST_ADMIN_NAME must be set and 1 to 100 characters/],
      [{ FIRST_ADMIN_NAME: '   ' }, /FIRST_ADMIN_NAME must be set and 1 to 100 characters/],
      [{ FIRST_ADMIN_NAME: 'n'.repeat(101) }, /FIRST_ADMIN_NAME must be 1 to 100 characters/],
    ];
    for (const [change, message] of cases) {
      const p = planSeed({ env: { ...prod, ...change }, accountCount: 0 });
      assert.equal(p.ok, false);
      assert.match(p.error, message);
    }
  });

  test('once any account exists the variables are ignored, even when invalid or missing', () => {
    assert.deepEqual(planSeed({ env: prod, accountCount: 1 }), { ok: true, firstAdmin: null, demoAccounts: [] });
    assert.deepEqual(planSeed({ env: { VERCEL_ENV: 'production' }, accountCount: 3 }), { ok: true, firstAdmin: null, demoAccounts: [] });
  });

  test('outside production no first Administrator is planned', () => {
    assert.equal(planSeed({ env: { ...prod, VERCEL_ENV: 'preview' }, accountCount: 0 }).firstAdmin, null);
    assert.equal(planSeed({ env: { FIRST_ADMIN_EMAIL: 'a@b.co', FIRST_ADMIN_NAME: 'A' }, accountCount: 0 }).firstAdmin, null);
  });
});

describe('planSeed: demo accounts (FR-028)', () => {
  test('planned on preview, or with DEMO_SIGN_IN=1 outside production', () => {
    for (const env of [{ VERCEL_ENV: 'preview' }, { DEMO_SIGN_IN: '1' }, { DEMO_SIGN_IN: '1', VERCEL_ENV: 'development' }]) {
      const p = planSeed({ env, accountCount: 0 });
      assert.deepEqual(p.demoAccounts.map((a) => [a.displayName, a.role]),
        [['Admin One', 'administrator'], ['Member A', 'member'], ['Member B', 'member']]);
    }
  });

  test('never in production, whatever else is set', () => {
    for (const accountCount of [0, 5]) {
      const p = planSeed({ env: { ...prod, DEMO_SIGN_IN: '1' }, accountCount });
      assert.deepEqual(p.demoAccounts, []);
    }
    assert.equal(demoSignInEnabled({ VERCEL_ENV: 'production', DEMO_SIGN_IN: '1' }), false);
  });

  test('not planned without preview or DEMO_SIGN_IN=1', () => {
    for (const env of [{}, { DEMO_SIGN_IN: '0' }, { DEMO_SIGN_IN: 'true' }, { VERCEL_ENV: 'development' }]) {
      assert.deepEqual(planSeed({ env, accountCount: 0 }).demoAccounts, []);
    }
  });

  test('demo emails pass account validation and Google sign-in needs both variables', () => {
    for (const a of DEMO_ACCOUNTS) assert.match(a.email, /^[a-z.]+@demo\.test$/);
    assert.equal(googleSignInEnabled({ AUTH_GOOGLE_ID: 'x' }), false);
    assert.equal(googleSignInEnabled({ AUTH_GOOGLE_ID: 'x', AUTH_GOOGLE_SECRET: 'y' }), true);
  });
});

describe('seed against the database client', () => {
  test('with DEMO_SIGN_IN=1 inserts the three demo accounts with one "created" record each; a second build inserts nothing', async () => {
    const client = createFakeClient();
    const first = await seed(client, { DEMO_SIGN_IN: '1' });
    assert.deepEqual(first, ['Admin One', 'Member A', 'Member B']);
    assert.equal(client.state.accounts.length, 3);
    assert.equal(client.state.changes.length, 3);
    for (const c of client.state.changes) assert.deepEqual(JSON.parse(c.detail), { source: 'demo-seed' });
    // A person changes a demo account in UAT; the next build leaves it alone.
    client.state.accounts[1].display_name = 'Member A Changed';
    const second = await seed(client, { DEMO_SIGN_IN: '1' });
    assert.deepEqual(second, []);
    assert.equal(client.state.accounts.length, 3);
    assert.equal(client.state.changes.length, 3);
    assert.equal(client.state.accounts[1].display_name, 'Member A Changed');
    assert.ok(client.log.filter((q) => /^INSERT INTO accounts/.test(q.sql)).every((q) => /ON CONFLICT \(email\) DO NOTHING/.test(q.sql)));
  });

  test('production with no accounts inserts the first Administrator with a record marked first-admin', async () => {
    const client = createFakeClient();
    assert.deepEqual(await seed(client, prod), ['Project Owner']);
    assert.deepEqual(client.state.accounts.map((a) => [a.email, a.role]), [['owner@example.com', 'administrator']]);
    assert.deepEqual(JSON.parse(client.state.changes[0].detail), { source: 'first-admin' });
    assert.deepEqual(await seed(client, prod), []);
  });

  test('a failing plan inserts nothing and fails the build with the message', async () => {
    const client = createFakeClient();
    await assert.rejects(seed(client, { VERCEL_ENV: 'production' }), /FIRST_ADMIN_EMAIL must be set/);
    assert.equal(client.state.accounts.length, 0);
    assert.ok(client.log.some((q) => q.sql === 'ROLLBACK'));
  });
});
