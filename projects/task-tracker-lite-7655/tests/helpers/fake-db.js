// In-memory stand-in for Postgres. It answers exactly the statements in
// src/lib/db/statements.js (and the migration SQL) with Postgres semantics: CHECK
// constraints, the account foreign key with cascade delete, column defaults, and
// ORDER BY created_at DESC, id DESC. Any other SQL text throws, so a test fails if the
// application sends a statement that is not one of the reviewed, parameterised ones.
import { randomUUID } from 'node:crypto';
import { SQL } from '../../src/lib/db/statements.js';
import { MIGRATIONS } from '../../src/lib/db/migrations.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUSES = new Set(['todo', 'in_progress', 'done']);
const WRITE_RE = /^\s*(INSERT|UPDATE|DELETE|WITH)\b/i;

class PgError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}

const chars = (s) => [...s].length;

export class FakeDb {
  constructor({ migrated = true, now } = {}) {
    this.tick = 0;
    this.now = now ?? (() => new Date(Date.UTC(2026, 10, 30, 9, 0, 0) + this.tick++ * 1000));
    this.account = null;
    this.sessions = new Map(); // token_hash -> { token_hash, account_id, created_at, last_seen_at }
    this.tasks = [];
    this.migrationsTable = false;
    this.appliedMigrations = new Map();
    this.schema = false;
    this.log = [];
    this.writes = 0;
    this.failing = null; // null | true | (text) => boolean
    this.snapshot = null;
    if (migrated) {
      this.migrationsTable = true;
      for (const m of MIGRATIONS) this.appliedMigrations.set(m.version, m.name);
      this.schema = true;
    }
  }

  /** Make every query (or those matching `predicate`) fail as if the database were unreachable. */
  fail(predicate = true) {
    this.failing = predicate;
  }
  restore() {
    this.failing = null;
  }

  taskCount() {
    return this.tasks.length;
  }

  async query(text, params = []) {
    this.log.push({ text, params });
    if (this.failing === true || (typeof this.failing === 'function' && this.failing(text))) {
      throw new PgError('connect ECONNREFUSED (forced failure)', 'ECONNREFUSED');
    }
    const result = this.#run(text, params);
    if (WRITE_RE.test(text)) this.writes += 1;
    return { rows: result.rows ?? [], rowCount: result.rowCount ?? (result.rows ?? []).length };
  }

  #requireSchema() {
    if (!this.schema) throw new PgError('relation does not exist', '42P01');
  }

  #run(text, p) {
    const migration = MIGRATIONS.find((m) => m.sql === text);
    if (migration) {
      this.schema = true;
      return {};
    }
    switch (text) {
      case SQL.CREATE_MIGRATIONS_TABLE:
        this.migrationsTable = true;
        return {};
      case SQL.SELECT_APPLIED_MIGRATIONS:
        return { rows: [...this.appliedMigrations.keys()].sort((a, b) => a - b).map((version) => ({ version })) };
      case SQL.INSERT_APPLIED_MIGRATION:
        if (this.appliedMigrations.has(p[0])) throw new PgError('duplicate key', '23505');
        this.appliedMigrations.set(p[0], p[1]);
        return { rowCount: 1 };
      case SQL.ADVISORY_LOCK:
      case SQL.ADVISORY_UNLOCK:
        return { rows: [{}] };
      case SQL.BEGIN:
        this.snapshot = this.#copy();
        return {};
      case SQL.COMMIT:
        this.snapshot = null;
        return {};
      case SQL.ROLLBACK:
        if (this.snapshot) Object.assign(this, this.snapshot);
        this.snapshot = null;
        return {};

      case SQL.SELECT_ACCOUNT:
        this.#requireSchema();
        return { rows: this.account ? [{ ...this.account }] : [] };
      case SQL.INSERT_ACCOUNT:
        this.#requireSchema();
        if (this.account) throw new PgError('duplicate key value violates unique constraint "account_pkey"', '23505');
        this.account = { id: 1, email: p[0], password_hash: p[1], created_at: this.now() };
        return { rowCount: 1 };
      case SQL.CHANGE_PASSWORD: {
        this.#requireSchema();
        if (!this.account) return { rowCount: 0 };
        this.account.password_hash = p[0];
        const removed = this.sessions.size;
        this.sessions.clear();
        return { rowCount: removed };
      }
      case SQL.DELETE_ACCOUNT: {
        this.#requireSchema();
        if (!this.account) return { rowCount: 0 };
        this.account = null;
        this.sessions.clear(); // ON DELETE CASCADE
        return { rowCount: 1 };
      }

      case SQL.INSERT_SESSION:
        this.#requireSchema();
        if (!this.account) throw new PgError('violates foreign key constraint "session_account_id_fkey"', '23503');
        this.sessions.set(p[0], { token_hash: p[0], account_id: 1, created_at: p[1], last_seen_at: p[1] });
        return { rowCount: 1 };
      case SQL.SELECT_SESSION: {
        this.#requireSchema();
        const s = this.sessions.get(p[0]);
        return { rows: s && this.account ? [{ token_hash: s.token_hash, last_seen_at: s.last_seen_at }] : [] };
      }
      case SQL.TOUCH_SESSION: {
        this.#requireSchema();
        const s = this.sessions.get(p[0]);
        if (!s) return { rowCount: 0 };
        s.last_seen_at = p[1];
        return { rowCount: 1 };
      }
      case SQL.DELETE_SESSION:
        this.#requireSchema();
        return { rowCount: this.sessions.delete(p[0]) ? 1 : 0 };

      case SQL.INSERT_TASK: {
        this.#requireSchema();
        const [title, description] = p;
        if (typeof title !== 'string' || chars(title) < 1 || chars(title) > 200) {
          throw new PgError('new row violates check constraint "task_title_check"', '23514');
        }
        if (description != null && chars(description) > 2000) {
          throw new PgError('new row violates check constraint "task_description_check"', '23514');
        }
        const row = { id: randomUUID(), title, description: description ?? null, status: 'todo', created_at: this.now() };
        this.tasks.push(row);
        return { rows: [{ ...row }] };
      }
      case SQL.LIST_TASKS: {
        this.#requireSchema();
        const rows = [...this.tasks]
          .sort((a, b) => b.created_at - a.created_at || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0))
          .map(({ id, title, status, created_at }) => ({ id, title, status, created_at }));
        return { rows };
      }
      case SQL.SELECT_TASK: {
        this.#requireSchema();
        if (!UUID_RE.test(String(p[0]))) throw new PgError('invalid input syntax for type uuid', '22P02');
        const t = this.tasks.find((x) => x.id === p[0]);
        return { rows: t ? [{ ...t }] : [] };
      }
      case SQL.UPDATE_TASK_STATUS: {
        this.#requireSchema();
        const [status, id] = p;
        if (!STATUSES.has(status)) throw new PgError('new row violates check constraint "task_status_check"', '23514');
        const t = this.tasks.find((x) => x.id === id);
        if (!t) return { rowCount: 0 };
        t.status = status;
        return { rowCount: 1 };
      }
      default:
        throw new Error(`FakeDb: unexpected SQL: ${text}`);
    }
  }

  #copy() {
    return {
      account: this.account ? { ...this.account } : null,
      sessions: new Map([...this.sessions].map(([k, v]) => [k, { ...v }])),
      tasks: this.tasks.map((t) => ({ ...t })),
      appliedMigrations: new Map(this.appliedMigrations),
      schema: this.schema,
      migrationsTable: this.migrationsTable,
    };
  }
}
