// System-test stand-in for the Postgres database, written by the tester independently of the
// build's own unit-test helper. It accepts only the reviewed statements in
// src/lib/db/statements.js and the migration SQL, and enforces the schema rules the
// migration declares: account id = 1, session -> account foreign key with ON DELETE CASCADE,
// task CHECK constraints and defaults, and ORDER BY created_at DESC, id DESC.
// Any other SQL text throws, so a system test fails if the product sends an unreviewed statement.
import { randomUUID } from 'node:crypto';
import { SQL } from '../../../src/lib/db/statements.js';
import { MIGRATIONS } from '../../../src/lib/db/migrations.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const len = (s) => [...s].length;

class DbError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}

export class PgStandIn {
  /** `now` is the database clock used for DEFAULT now(). */
  constructor({ now = () => new Date() } = {}) {
    this.now = now;
    this.tables = { account: [], session: [], task: [], schema_migrations: [] };
    this.schemaReady = false;
    this.migrationsTable = false;
    this.statements = [];
    this.down = null; // null, or a predicate over SQL text that makes the statement fail
    this.ended = 0;
    this.lastInsertAt = 0;
  }

  /** Makes the store unreachable, for every statement or only those matching `which`. */
  goDown(which = () => true) {
    this.down = which;
  }
  comeBack() {
    this.down = null;
  }
  async end() {
    this.ended += 1;
  }

  /** A deep copy of every stored row, for before/after comparisons and inspection. */
  dump() {
    return JSON.parse(JSON.stringify(this.tables));
  }

  #needSchema() {
    if (!this.schemaReady) throw new DbError('relation does not exist', '42P01');
  }

  #taskNow() {
    // now() per statement, strictly increasing so "newest first" is well defined in tests.
    let t = this.now().getTime();
    if (t <= this.lastInsertAt) t = this.lastInsertAt + 1;
    this.lastInsertAt = t;
    return new Date(t);
  }

  async query(text, params = []) {
    this.statements.push({ text, params });
    if (this.down && this.down(text)) {
      const e = new DbError('connect ETIMEDOUT (data store unreachable)', 'ETIMEDOUT');
      throw e;
    }
    const r = this.#execute(text, params);
    return { rows: r.rows ?? [], rowCount: r.rowCount ?? (r.rows ? r.rows.length : 0) };
  }

  #execute(text, p) {
    const T = this.tables;
    if (MIGRATIONS.some((m) => m.sql === text)) {
      this.schemaReady = true;
      return {};
    }
    switch (text) {
      case SQL.CREATE_MIGRATIONS_TABLE:
        this.migrationsTable = true;
        return {};
      case SQL.SELECT_APPLIED_MIGRATIONS:
        return { rows: T.schema_migrations.map((m) => ({ version: m.version })).sort((a, b) => a.version - b.version) };
      case SQL.INSERT_APPLIED_MIGRATION:
        if (T.schema_migrations.some((m) => m.version === p[0])) throw new DbError('duplicate key', '23505');
        T.schema_migrations.push({ version: p[0], name: p[1] });
        return { rowCount: 1 };
      case SQL.ADVISORY_LOCK:
      case SQL.ADVISORY_UNLOCK:
        return { rows: [{ ok: true }] };
      case SQL.BEGIN:
        this.saved = JSON.stringify({ tables: T, schemaReady: this.schemaReady });
        return {};
      case SQL.COMMIT:
        this.saved = null;
        return {};
      case SQL.ROLLBACK: {
        const s = JSON.parse(this.saved);
        this.tables = s.tables;
        this.schemaReady = s.schemaReady;
        this.saved = null;
        return {};
      }

      case SQL.SELECT_ACCOUNT:
        this.#needSchema();
        return { rows: T.account.filter((a) => a.id === 1).map((a) => ({ id: a.id, email: a.email, password_hash: a.password_hash })) };
      case SQL.INSERT_ACCOUNT:
        this.#needSchema();
        if (T.account.length) throw new DbError('duplicate key value violates unique constraint', '23505');
        T.account.push({ id: 1, email: p[0], password_hash: p[1], created_at: this.now().toISOString() });
        return { rowCount: 1 };
      case SQL.CHANGE_PASSWORD: {
        this.#needSchema();
        const a = T.account.find((x) => x.id === 1);
        if (!a) return { rowCount: 0 };
        a.password_hash = p[0];
        const n = T.session.filter((s) => s.account_id === 1).length;
        T.session = T.session.filter((s) => s.account_id !== 1);
        return { rowCount: n };
      }
      case SQL.DELETE_ACCOUNT: {
        this.#needSchema();
        const n = T.account.length;
        T.account = [];
        T.session = []; // ON DELETE CASCADE
        return { rowCount: n };
      }

      case SQL.INSERT_SESSION:
        this.#needSchema();
        if (!T.account.some((a) => a.id === 1)) throw new DbError('violates foreign key constraint', '23503');
        if (T.session.some((s) => s.token_hash === p[0])) throw new DbError('duplicate key', '23505');
        T.session.push({ token_hash: p[0], account_id: 1, created_at: new Date(p[1]).toISOString(), last_seen_at: new Date(p[1]).toISOString() });
        return { rowCount: 1 };
      case SQL.SELECT_SESSION: {
        this.#needSchema();
        const s = T.session.find((x) => x.token_hash === p[0] && T.account.some((a) => a.id === x.account_id));
        return { rows: s ? [{ token_hash: s.token_hash, last_seen_at: new Date(s.last_seen_at) }] : [] };
      }
      case SQL.TOUCH_SESSION: {
        this.#needSchema();
        const s = T.session.find((x) => x.token_hash === p[0]);
        if (s) s.last_seen_at = new Date(p[1]).toISOString();
        return { rowCount: s ? 1 : 0 };
      }
      case SQL.DELETE_SESSION: {
        this.#needSchema();
        const before = T.session.length;
        T.session = T.session.filter((x) => x.token_hash !== p[0]);
        return { rowCount: before - T.session.length };
      }

      case SQL.INSERT_TASK: {
        this.#needSchema();
        const [title, description] = p;
        if (typeof title !== 'string' || len(title) < 1 || len(title) > 200) throw new DbError('violates check constraint "task_title_check"', '23514');
        if (description !== null && description !== undefined && len(description) > 2000) throw new DbError('violates check constraint "task_description_check"', '23514');
        const row = { id: randomUUID(), title, description: description ?? null, status: 'todo', created_at: this.#taskNow().toISOString() };
        T.task.push(row);
        return { rows: [{ ...row, created_at: new Date(row.created_at) }] };
      }
      case SQL.LIST_TASKS:
        this.#needSchema();
        return {
          rows: [...T.task]
            .sort((a, b) => (a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : a.id < b.id ? 1 : -1))
            .map((t) => ({ id: t.id, title: t.title, status: t.status, created_at: new Date(t.created_at) })),
        };
      case SQL.SELECT_TASK: {
        this.#needSchema();
        if (!UUID.test(String(p[0]))) throw new DbError('invalid input syntax for type uuid', '22P02');
        const t = T.task.find((x) => x.id === p[0]);
        return { rows: t ? [{ ...t, created_at: new Date(t.created_at) }] : [] };
      }
      case SQL.UPDATE_TASK_STATUS: {
        this.#needSchema();
        if (!['todo', 'in_progress', 'done'].includes(p[0])) throw new DbError('violates check constraint "task_status_check"', '23514');
        const t = T.task.find((x) => x.id === p[1]);
        if (t) t.status = p[0];
        return { rowCount: t ? 1 : 0 };
      }
      default:
        throw new Error(`PgStandIn: statement not in the reviewed set: ${text}`);
    }
  }
}
