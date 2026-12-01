// A tiny SQL-level fake of the `tasks` and `sessions` tables behind the pg stub, answering
// exactly the statements the stores issue. `fail` makes matching statements reject with a code.
import { randomUUID } from 'node:crypto';
import { stubs } from './stubs.mjs';

export function installFakeDb() {
  const db = { tasks: new Map(), sessions: new Map(), fail: null, failOn: null, statements: [] };
  let last = 0;
  stubs.pg.handler = async (text, params = []) => {
    db.statements.push({ text, params });
    if (db.fail && (!db.failOn || db.failOn.test(text))) {
      throw Object.assign(new Error(`database unavailable "${params.join(' ')}"`), { code: db.fail });
    }
    const row = (t) => ({ id: t.id, title: t.title, description: t.description, status: t.status, created_at: t.createdAt });
    if (text.startsWith('INSERT INTO tasks')) {
      let t = Date.now();
      if (t <= last) t = last + 1;
      last = t;
      const task = { id: randomUUID(), title: params[0], description: params[1], status: params[2], createdAt: new Date(t) };
      db.tasks.set(task.id, task);
      return { rows: [row(task)], rowCount: 1 };
    }
    if (text.startsWith('SELECT id, title, description, status, created_at FROM tasks ORDER BY')) {
      const rows = [...db.tasks.values()].sort((a, b) => b.createdAt - a.createdAt || (a.id < b.id ? 1 : -1)).map(row);
      return { rows, rowCount: rows.length };
    }
    if (text.startsWith('SELECT id, title, description, status, created_at FROM tasks WHERE id')) {
      const t = db.tasks.get(params[0]);
      return { rows: t ? [row(t)] : [], rowCount: t ? 1 : 0 };
    }
    if (text.startsWith('UPDATE tasks SET title')) {
      const t = db.tasks.get(params[0]);
      if (!t) return { rows: [], rowCount: 0 };
      t.title = params[1];
      t.description = params[2];
      return { rows: [row(t)], rowCount: 1 };
    }
    if (text.startsWith('UPDATE tasks SET status')) {
      const t = db.tasks.get(params[0]);
      if (!t) return { rows: [], rowCount: 0 };
      t.status = params[1];
      return { rows: [row(t)], rowCount: 1 };
    }
    if (text.startsWith('DELETE FROM tasks')) {
      const n = db.tasks.delete(params[0]) ? 1 : 0;
      return { rows: [], rowCount: n };
    }
    if (text.startsWith('INSERT INTO sessions')) {
      db.sessions.set(params[0], { token_hash: params[0], account_email: params[1], created_at: new Date(params[2]) });
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith('SELECT token_hash')) {
      const s = db.sessions.get(params[0]);
      return { rows: s ? [{ ...s }] : [], rowCount: s ? 1 : 0 };
    }
    if (text === 'DELETE FROM sessions WHERE token_hash = $1') {
      db.sessions.delete(params[0]);
      return { rows: [], rowCount: 1 };
    }
    if (text === 'DELETE FROM sessions WHERE created_at < $1') {
      let n = 0;
      for (const [k, s] of db.sessions) if (s.created_at < new Date(params[0])) { db.sessions.delete(k); n += 1; }
      return { rows: [], rowCount: n };
    }
    throw new Error(`fake db: unexpected statement ${text}`);
  };
  return db;
}
