// P-002 (FR-010): two Administrators disabling each other at the same time, 20 times.
// Each time exactly one succeeds, the other gets LAST_ADMIN, and one Active Administrator remains.
// npm run check:pg; needs DATABASE_URL. Not loaded by `node --test`.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createPgRepository } from '../../../src/lib/repo/pg.js';
import { createAccountService } from '../../../src/lib/services/accounts.js';
import { isolatedSchema } from './lib/schema.js';

const RUNS = 20;
const db = await isolatedSchema('last_admin');
const pool = db.newPool(10);
const repo = createPgRepository(pool);
const svc = createAccountService(repo);
after(async () => { await pool.end(); await db.close(); });

const actorOf = (a) => ({ id: a.id, role: a.role, status: a.status });
const activeAdmins = async () =>
  (await db.client.query("SELECT id FROM accounts WHERE role = 'administrator' AND status = 'active' ORDER BY id")).rows.map((r) => Number(r.id));

test(`${RUNS} runs of two Administrators disabling each other at once`, async () => {
  let survivor = await repo.withTransaction((t) => t.insertAccount({ email: 'admin.0@p002.test', displayName: 'Admin 0', role: 'administrator' }));
  for (let run = 1; run <= RUNS; run += 1) {
    const other = await repo.withTransaction((t) => t.insertAccount({ email: `admin.${run}@p002.test`, displayName: `Admin ${run}`, role: 'administrator' }));
    const a = await repo.withTransaction((t) => t.findAccountById(survivor.id));
    const b = await repo.withTransaction((t) => t.findAccountById(other.id));
    assert.equal((await activeAdmins()).length, 2, `run ${run} starts with exactly two Active Administrators`);

    const [ab, ba] = await Promise.all([
      svc.disableAccount(actorOf(a), b.id, b.version),
      svc.disableAccount(actorOf(b), a.id, a.version),
    ]);
    const outcomes = [ab, ba].map((r) => (r.ok ? 'ok' : r.code)).sort();
    assert.deepEqual(outcomes, ['LAST_ADMIN', 'ok'], `run ${run}: ${JSON.stringify([ab, ba])}`);
    const remaining = await activeAdmins();
    assert.equal(remaining.length, 1, `run ${run} ends with one Active Administrator`);
    survivor = await repo.withTransaction((t) => t.findAccountById(remaining[0]));
    const records = (await db.client.query("SELECT count(*)::int AS n FROM account_changes WHERE change = 'disabled'")).rows[0].n;
    assert.equal(records, run, 'exactly one disable record per run');
  }
});
