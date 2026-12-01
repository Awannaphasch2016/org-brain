// C-005 Postgres session store: interface I-3 over the `sessions` table, on the same
// shared Pool as the task store. Stores only the token hash. Storage errors are not
// caught: they reject with the driver error carrying `code`.
import { getPool } from './db.mjs';

function toSession(row) {
  return { tokenHash: row.token_hash, accountEmail: row.account_email, createdAt: row.created_at };
}

export function createPgSessionStore(pool) {
  return {
    async create({ tokenHash, accountEmail, createdAt }) {
      await pool.query('INSERT INTO sessions (token_hash, account_email, created_at) VALUES ($1, $2, $3)', [tokenHash, accountEmail, createdAt]);
    },
    async find(tokenHash) {
      const r = await pool.query('SELECT token_hash, account_email, created_at FROM sessions WHERE token_hash = $1', [tokenHash]);
      return r.rows[0] ? toSession(r.rows[0]) : null;
    },
    async remove(tokenHash) {
      await pool.query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
    },
    async removeOlderThan(cutoff) {
      const r = await pool.query('DELETE FROM sessions WHERE created_at < $1', [cutoff]);
      return r.rowCount ?? 0;
    },
  };
}

export function sessionStore() {
  return createPgSessionStore(getPool());
}
