// Every SQL statement the application sends. All values travel as parameters ($n), never
// inside the SQL text. Each write is one statement, so a failure leaves no partial change
// (FR-019). There is no statement that deletes a task or edits a title or description.

export const SQL = Object.freeze({
  // Migrations bookkeeping
  CREATE_MIGRATIONS_TABLE:
    'CREATE TABLE IF NOT EXISTS schema_migrations (version integer PRIMARY KEY, name text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())',
  SELECT_APPLIED_MIGRATIONS: 'SELECT version FROM schema_migrations ORDER BY version',
  INSERT_APPLIED_MIGRATION: 'INSERT INTO schema_migrations (version, name) VALUES ($1, $2)',
  ADVISORY_LOCK: 'SELECT pg_advisory_lock($1)',
  ADVISORY_UNLOCK: 'SELECT pg_advisory_unlock($1)',
  BEGIN: 'BEGIN',
  COMMIT: 'COMMIT',
  ROLLBACK: 'ROLLBACK',

  // Account (single row, id = 1)
  SELECT_ACCOUNT: 'SELECT id, email, password_hash FROM account WHERE id = 1',
  INSERT_ACCOUNT: 'INSERT INTO account (id, email, password_hash) VALUES (1, $1, $2)',
  // One statement: new hash and every session ended together (FR-025).
  CHANGE_PASSWORD:
    'WITH updated AS (UPDATE account SET password_hash = $1 WHERE id = 1 RETURNING id) DELETE FROM session WHERE account_id IN (SELECT id FROM updated)',
  // Sessions go with the account by ON DELETE CASCADE. Tasks are untouched.
  DELETE_ACCOUNT: 'DELETE FROM account WHERE id = 1',

  // Sessions (only the SHA-256 hash of the token is stored)
  INSERT_SESSION:
    'INSERT INTO session (token_hash, account_id, created_at, last_seen_at) VALUES ($1, 1, $2, $2)',
  SELECT_SESSION:
    'SELECT s.token_hash, s.last_seen_at FROM session s JOIN account a ON a.id = s.account_id WHERE s.token_hash = $1',
  TOUCH_SESSION: 'UPDATE session SET last_seen_at = $2 WHERE token_hash = $1',
  DELETE_SESSION: 'DELETE FROM session WHERE token_hash = $1',

  // Tasks
  INSERT_TASK:
    'INSERT INTO task (title, description) VALUES ($1, $2) RETURNING id, title, description, status, created_at',
  LIST_TASKS: 'SELECT id, title, status, created_at FROM task ORDER BY created_at DESC, id DESC',
  SELECT_TASK: 'SELECT id, title, description, status, created_at FROM task WHERE id = $1',
  // Last save wins: unconditional, no version check (FR-017).
  UPDATE_TASK_STATUS: 'UPDATE task SET status = $1 WHERE id = $2',
});
