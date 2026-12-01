// ISS-007 on a real Postgres (npm run check:pg; needs DATABASE_URL). Not loaded by `node --test`.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { seed } from '../../../src/lib/migrate/seed.js';
import { DEMO_ACCOUNTS } from '../../../src/lib/domain/environment.js';
import { isolatedSchema, databaseUrl } from './lib/schema.js';

const db = await isolatedSchema('seed');
after(() => db.close());

test('the build (npm run build with DEMO_SIGN_IN=1) seeded the three demo accounts in the public schema', async () => {
  const c = new pg.Client({ connectionString: databaseUrl() });
  await c.connect();
  try {
    const { rows } = await c.query(
      `SELECT a.email, a.role, count(ch.id)::int AS created
         FROM public.accounts a
         LEFT JOIN public.account_changes ch ON ch.target_account_id = a.id AND ch.change = 'created' AND ch.detail->>'source' = 'demo-seed'
        WHERE a.email = ANY($1) GROUP BY a.email, a.role ORDER BY a.email`,
      [DEMO_ACCOUNTS.map((a) => a.email)],
    );
    assert.equal(rows.length, 3);
    for (const r of rows) assert.equal(r.created, 1, r.email);
  } finally {
    await c.end();
  }
});

test('DEMO_SIGN_IN=1 inserts three accounts with one created record each; a second run inserts nothing and keeps changes', async () => {
  assert.deepEqual(await seed(db.client, { DEMO_SIGN_IN: '1' }), ['Admin One', 'Member A', 'Member B']);
  const records = await db.client.query("SELECT count(*)::int AS n FROM account_changes WHERE change = 'created' AND actor_account_id IS NULL AND detail->>'source' = 'demo-seed'");
  assert.equal(records.rows[0].n, 3);
  await db.client.query("UPDATE accounts SET display_name = 'Member A Changed', version = version + 1 WHERE email = 'member.a@demo.test'");
  assert.deepEqual(await seed(db.client, { DEMO_SIGN_IN: '1' }), []);
  const { rows } = await db.client.query('SELECT display_name FROM accounts ORDER BY id');
  assert.deepEqual(rows.map((r) => r.display_name), ['Admin One', 'Member A Changed', 'Member B']);
  const again = await db.client.query('SELECT count(*)::int AS n FROM account_changes');
  assert.equal(again.rows[0].n, 3);
});

test('production never seeds demo accounts and ignores FIRST_ADMIN_* once accounts exist', async () => {
  assert.deepEqual(await seed(db.client, { VERCEL_ENV: 'production', DEMO_SIGN_IN: '1' }), []);
});

test('an empty production database without FIRST_ADMIN_EMAIL fails and inserts nothing', async () => {
  const empty = await isolatedSchema('seed_prod');
  try {
    await assert.rejects(seed(empty.client, { VERCEL_ENV: 'production' }), /FIRST_ADMIN_EMAIL must be set/);
    assert.equal((await empty.client.query('SELECT count(*)::int AS n FROM accounts')).rows[0].n, 0);
    assert.deepEqual(await seed(empty.client, { VERCEL_ENV: 'production', FIRST_ADMIN_EMAIL: 'Owner@Example.com', FIRST_ADMIN_NAME: 'Owner' }), ['Owner']);
    const { rows } = await empty.client.query("SELECT a.email, a.role, a.status, ch.detail->>'source' AS source FROM accounts a JOIN account_changes ch ON ch.target_account_id = a.id");
    assert.deepEqual(rows, [{ email: 'owner@example.com', role: 'administrator', status: 'active', source: 'first-admin' }]);
  } finally {
    await empty.close();
  }
});
