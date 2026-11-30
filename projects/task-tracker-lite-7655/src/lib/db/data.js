// Data-access module (C-005, I-09). Takes any client with `query(text, params)` that
// returns `{ rows, rowCount }` (a pg Pool or Client). Each function sends exactly one
// parameterised statement from statements.js.
import { SQL } from './statements.js';

function toTask(row) {
  if (!row) return null;
  const task = {
    id: row.id,
    title: row.title,
    status: row.status,
    createdAt: new Date(row.created_at),
  };
  if ('description' in row) task.description = row.description ?? '';
  return task;
}

export function createDataAccess(client) {
  const query = (text, params = []) => client.query(text, params);

  return {
    // Account
    async getAccount() {
      const { rows } = await query(SQL.SELECT_ACCOUNT);
      if (!rows[0]) return null;
      return { id: rows[0].id, email: rows[0].email, passwordHash: rows[0].password_hash };
    },
    async insertAccount(email, passwordHash) {
      await query(SQL.INSERT_ACCOUNT, [email, passwordHash]);
    },
    async changePassword(passwordHash) {
      await query(SQL.CHANGE_PASSWORD, [passwordHash]);
    },
    async deleteAccount() {
      const { rowCount } = await query(SQL.DELETE_ACCOUNT);
      return rowCount;
    },

    // Sessions
    async insertSession(tokenHash, now) {
      await query(SQL.INSERT_SESSION, [tokenHash, now]);
    },
    async findSession(tokenHash) {
      const { rows } = await query(SQL.SELECT_SESSION, [tokenHash]);
      if (!rows[0]) return null;
      return { tokenHash: rows[0].token_hash, lastSeenAt: new Date(rows[0].last_seen_at) };
    },
    async touchSession(tokenHash, now) {
      await query(SQL.TOUCH_SESSION, [tokenHash, now]);
    },
    async deleteSession(tokenHash) {
      await query(SQL.DELETE_SESSION, [tokenHash]);
    },

    // Tasks
    async insertTask(title, description) {
      const { rows } = await query(SQL.INSERT_TASK, [title, description]);
      return toTask(rows[0]);
    },
    async listTasks() {
      const { rows } = await query(SQL.LIST_TASKS);
      return rows.map(toTask);
    },
    async getTask(id) {
      const { rows } = await query(SQL.SELECT_TASK, [id]);
      return toTask(rows[0]);
    },
    async updateTaskStatus(id, status) {
      const { rowCount } = await query(SQL.UPDATE_TASK_STATUS, [status, id]);
      return rowCount;
    },
  };
}
