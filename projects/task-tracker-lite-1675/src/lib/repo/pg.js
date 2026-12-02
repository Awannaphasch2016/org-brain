// C-004: Postgres implementation of the repository port.
// createPgRepository(pool) needs only an object with connect() and query(), so its SQL, error
// mapping and transaction handling are unit-tested with a fake pool. createPgRepositoryFromEnv()
// loads the `pg` package and opens a Pool on DATABASE_URL (pooled); only the server layer calls it.
// Imported only by the server layer (src/lib/server/*), never by the domain rules or services.
import { DuplicateEmailError, runWithRetry } from './errors.js';

export const ACCOUNT_COLUMNS = 'id, email, display_name, role, status, version, sessions_valid_after, created_at, updated_at';

export const TASK_SELECT = `SELECT t.id, t.title, t.description, t.status, t.creator_id, t.assignee_id, t.version,
       t.created_at, t.updated_at,
       c.display_name AS creator_name, c.status AS creator_status,
       a.display_name AS assignee_name, a.status AS assignee_status
  FROM tasks t
  JOIN accounts c ON c.id = t.creator_id
  LEFT JOIN accounts a ON a.id = t.assignee_id`;

export const SQL = Object.freeze({
  findTask: `${TASK_SELECT} WHERE t.id = $1`,
  listTasks: `${TASK_SELECT}
 WHERE ($1::bigint IS NULL OR t.assignee_id = $1::bigint) AND ($2::text IS NULL OR t.status = $2::text)
 ORDER BY t.created_at DESC, t.id DESC`,
  insertTask: 'INSERT INTO tasks (title, description, creator_id, assignee_id) VALUES ($1, $2, $3, $4) RETURNING id',
  deleteTask: 'DELETE FROM tasks WHERE id = $1',
  findAccountById: `SELECT ${ACCOUNT_COLUMNS} FROM accounts WHERE id = $1`,
  findAccountByEmail: `SELECT ${ACCOUNT_COLUMNS} FROM accounts WHERE email = lower($1)`,
  listAccounts: `SELECT ${ACCOUNT_COLUMNS} FROM accounts ORDER BY lower(display_name), id`,
  listActiveAccounts: `SELECT ${ACCOUNT_COLUMNS} FROM accounts WHERE status = 'active' ORDER BY lower(display_name), id`,
  // One statement, in id order, so two account changes cannot wait on each other in a cycle (D-006).
  lockTargetAndActiveAdministrators: `SELECT ${ACCOUNT_COLUMNS} FROM accounts
 WHERE id = $1 OR (role = 'administrator' AND status = 'active')
 ORDER BY id FOR UPDATE`,
  insertAccount: `INSERT INTO accounts (email, display_name, role) VALUES (lower($1), $2, $3) RETURNING ${ACCOUNT_COLUMNS}`,
  insertAccountChange: `INSERT INTO account_changes (actor_account_id, target_account_id, change, detail)
 VALUES ($1, $2, $3, $4::jsonb) RETURNING id, actor_account_id, target_account_id, change, detail, changed_at`,
  listAccountChanges: `SELECT id, actor_account_id, target_account_id, change, detail, changed_at
  FROM account_changes WHERE target_account_id = $1 ORDER BY id`,
  // Sign-in and session gate (C-005); outside the transaction port.
  findAccountForSignIn: 'SELECT id, status, now()::text AS signed_in_at FROM accounts WHERE email = lower($1)',
  findActorForSession: `SELECT id, email, display_name, role, status,
       (sessions_valid_after IS NOT NULL AND sessions_valid_after >= $2::timestamptz) AS session_revoked
  FROM accounts WHERE email = lower($1)`,
});

const num = (v) => (v == null ? null : Number(v));

export function mapAccount(r) {
  if (!r) return null;
  return {
    id: num(r.id),
    email: r.email,
    displayName: r.display_name,
    role: r.role,
    status: r.status,
    version: Number(r.version),
    sessionsValidAfter: r.sessions_valid_after ?? null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function mapTask(r) {
  if (!r) return null;
  return {
    id: num(r.id),
    title: r.title,
    description: r.description,
    status: r.status,
    creatorId: num(r.creator_id),
    assigneeId: num(r.assignee_id),
    version: Number(r.version),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    creator: { id: num(r.creator_id), displayName: r.creator_name, status: r.creator_status },
    assignee: r.assignee_id == null ? null : { id: num(r.assignee_id), displayName: r.assignee_name, status: r.assignee_status },
  };
}

function mapChange(r) {
  return {
    id: num(r.id),
    actorAccountId: num(r.actor_account_id),
    targetAccountId: num(r.target_account_id),
    change: r.change,
    detail: r.detail ?? {},
    changedAt: r.changed_at,
  };
}

// Builds "col = $n" pairs from allowed keys only; values are always parameters.
function setClause(changes, columns, startAt) {
  const parts = [];
  const values = [];
  for (const [key, column] of Object.entries(columns)) {
    if (key in changes) {
      values.push(changes[key]);
      parts.push(`${column} = $${startAt + values.length - 1}`);
    }
  }
  return { parts, values };
}

const TASK_COLUMNS = { title: 'title', description: 'description', status: 'status', assigneeId: 'assignee_id' };
const ACCOUNT_CHANGE_COLUMNS = { displayName: 'display_name', role: 'role', status: 'status' };

export function isDuplicateEmail(err) {
  return err?.code === '23505' && (err.constraint === 'accounts_email_key' || /accounts_email_key/.test(err.message ?? ''));
}

function makeTransaction(client) {
  const q = (text, params) => client.query(text, params);
  const tx = {
    async findTask(id) {
      return mapTask((await q(SQL.findTask, [id])).rows[0]);
    },
    async listTasks({ assigneeId = null, status = null } = {}) {
      return (await q(SQL.listTasks, [assigneeId ?? null, status || null])).rows.map(mapTask);
    },
    async insertTask({ title, description = '', creatorId, assigneeId = null }) {
      const { rows } = await q(SQL.insertTask, [title, description, creatorId, assigneeId]);
      return tx.findTask(rows[0].id);
    },
    async updateTaskIfVersion(id, version, changes) {
      const { parts, values } = setClause(changes, TASK_COLUMNS, 3);
      const sql = `UPDATE tasks SET ${[...parts, 'version = version + 1', 'updated_at = now()'].join(', ')}
 WHERE id = $1 AND version = $2 RETURNING id`;
      const { rows } = await q(sql, [id, version, ...values]);
      return rows.length ? tx.findTask(rows[0].id) : null;
    },
    async deleteTask(id) {
      return (await q(SQL.deleteTask, [id])).rowCount > 0;
    },
    async findAccountById(id, { share = false } = {}) {
      return mapAccount((await q(share ? `${SQL.findAccountById} FOR SHARE` : SQL.findAccountById, [id])).rows[0]);
    },
    async findAccountByEmail(email) {
      return mapAccount((await q(SQL.findAccountByEmail, [email])).rows[0]);
    },
    async listAccounts() {
      return (await q(SQL.listAccounts)).rows.map(mapAccount);
    },
    async listActiveAccounts() {
      return (await q(SQL.listActiveAccounts)).rows.map(mapAccount);
    },
    async lockTargetAndActiveAdministrators(id) {
      const rows = (await q(SQL.lockTargetAndActiveAdministrators, [id])).rows.map(mapAccount);
      return {
        target: rows.find((r) => r.id === Number(id)) ?? null,
        activeAdministrators: rows.filter((r) => r.role === 'administrator' && r.status === 'active'),
      };
    },
    async insertAccount({ email, displayName, role }) {
      try {
        return mapAccount((await q(SQL.insertAccount, [email, displayName, role])).rows[0]);
      } catch (err) {
        if (isDuplicateEmail(err)) throw new DuplicateEmailError(String(email).toLowerCase());
        throw err;
      }
    },
    async updateAccountIfVersion(id, version, changes) {
      const { parts, values } = setClause(changes, ACCOUNT_CHANGE_COLUMNS, 3);
      if (changes.invalidateSessions) parts.push('sessions_valid_after = now()');
      const sql = `UPDATE accounts SET ${[...parts, 'version = version + 1', 'updated_at = now()'].join(', ')}
 WHERE id = $1 AND version = $2 RETURNING ${ACCOUNT_COLUMNS}`;
      return mapAccount((await q(sql, [id, version, ...values])).rows[0]);
    },
    async insertAccountChange({ actorAccountId = null, targetAccountId, change, detail = {} }) {
      const { rows } = await q(SQL.insertAccountChange, [actorAccountId, targetAccountId, change, JSON.stringify(detail)]);
      return mapChange(rows[0]);
    },
    async listAccountChanges(targetAccountId) {
      return (await q(SQL.listAccountChanges, [targetAccountId])).rows.map(mapChange);
    },
  };
  return Object.freeze(tx);
}

export function createPgRepository(pool) {
  async function attempt(fn) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await fn(makeTransaction(client));
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  return {
    // Runs fn(tx) in one READ COMMITTED transaction; retried on 40P01 and 40001, up to 3 attempts.
    withTransaction: (fn) => runWithRetry(() => attempt(fn)),

    // C-005 lookups, each one statement on the database clock.
    async findAccountForSignIn(email) {
      const r = (await pool.query(SQL.findAccountForSignIn, [email])).rows[0];
      return r ? { id: num(r.id), status: r.status, signedInAt: r.signed_in_at } : null;
    },
    async findActorForSession(email, signedInAt) {
      const r = (await pool.query(SQL.findActorForSession, [email, signedInAt])).rows[0];
      return r
        ? { id: num(r.id), email: r.email, displayName: r.display_name, role: r.role, status: r.status, sessionRevoked: r.session_revoked === true }
        : null;
    },
    pool,
  };
}

export async function createPgRepositoryFromEnv(env = process.env) {
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL must be set');
  const { default: pg } = await import('pg');
  return createPgRepository(new pg.Pool({ connectionString: env.DATABASE_URL, max: 5 }));
}
