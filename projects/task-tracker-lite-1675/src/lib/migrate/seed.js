// C-007: carries out the seed plan on the migration connection, in one transaction, while the
// migration advisory lock is held. Plain module: the client is passed in.
import { planSeed } from '../domain/seedPlan.js';

const INSERT_ACCOUNT = 'INSERT INTO accounts (email, display_name, role) VALUES ($1, $2, $3) RETURNING id';
const INSERT_DEMO = `${INSERT_ACCOUNT.replace(' RETURNING id', '')} ON CONFLICT (email) DO NOTHING RETURNING id`;
const INSERT_CREATED = "INSERT INTO account_changes (target_account_id, change, detail) VALUES ($1, 'created', $2)";

export async function seed(client, env, log = () => {}) {
  await client.query('BEGIN');
  try {
    const { rows } = await client.query('SELECT count(*) AS count FROM accounts');
    const plan = planSeed({ env, accountCount: Number(rows[0].count) });
    if (!plan.ok) throw new Error(plan.error);
    const inserted = [];
    if (plan.firstAdmin) {
      const a = plan.firstAdmin;
      const r = await client.query(INSERT_ACCOUNT, [a.email, a.displayName, a.role]);
      await client.query(INSERT_CREATED, [r.rows[0].id, JSON.stringify({ source: 'first-admin' })]);
      inserted.push(a.displayName);
    }
    for (const a of plan.demoAccounts) {
      const r = await client.query(INSERT_DEMO, [a.email, a.displayName, a.role]);
      if (r.rows.length) {
        await client.query(INSERT_CREATED, [r.rows[0].id, JSON.stringify({ source: 'demo-seed' })]);
        inserted.push(a.displayName);
      }
    }
    await client.query('COMMIT');
    log(inserted.length ? `seeded ${inserted.join(', ')}` : 'nothing to seed');
    return inserted;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  }
}
