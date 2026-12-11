// C-003 Postgres task store: interface I-2 over the `tasks` table with parameterised
// single-statement SQL on the shared pg Pool (DATABASE_URL). Storage errors reject with
// the driver's error (carrying `code`); they are not caught here.
import { getPool } from './db.mjs';

const COLUMNS = 'id, title, description, status, created_at';

function toTask(row) {
  return { id: row.id, title: row.title, description: row.description, status: row.status, createdAt: row.created_at };
}

export function createPgTaskStore(pool) {
  return {
    async insert({ title, description, status }) {
      const r = await pool.query(`INSERT INTO tasks (title, description, status) VALUES ($1, $2, $3) RETURNING ${COLUMNS}`, [title, description, status]);
      return toTask(r.rows[0]);
    },
    async list() {
      const r = await pool.query(`SELECT ${COLUMNS} FROM tasks ORDER BY created_at DESC, id DESC`);
      return r.rows.map(toTask);
    },
    async get(id) {
      const r = await pool.query(`SELECT ${COLUMNS} FROM tasks WHERE id = $1`, [id]);
      return r.rows[0] ? toTask(r.rows[0]) : null;
    },
    async update(id, { title, description }) {
      const r = await pool.query(`UPDATE tasks SET title = $2, description = $3 WHERE id = $1 RETURNING ${COLUMNS}`, [id, title, description]);
      return r.rows[0] ? toTask(r.rows[0]) : null;
    },
    async updateStatus(id, status) {
      const r = await pool.query(`UPDATE tasks SET status = $2 WHERE id = $1 RETURNING ${COLUMNS}`, [id, status]);
      return r.rows[0] ? toTask(r.rows[0]) : null;
    },
    async remove(id) {
      const r = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
      return r.rowCount > 0;
    },
  };
}

export function taskStore() {
  return createPgTaskStore(getPool());
}
