// Versioned migrations (C-005, FR-018, NFR-005, NFR-006).
// Migrations are applied in order by the provisioning step at deploy (src/lib/db/migrate.js).
// They only ever add structure. No migration drops, truncates or deletes data, so tasks
// survive every redeploy. The schema has no TTL, no scheduled deletion and no task delete.

export const MIGRATIONS = Object.freeze([
  Object.freeze({
    version: 1,
    name: 'create_account_session_task',
    sql: `
CREATE TABLE IF NOT EXISTS account (
  id smallint PRIMARY KEY CHECK (id = 1),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS session (
  token_hash text PRIMARY KEY,
  account_id smallint NOT NULL REFERENCES account (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS task (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title varchar(200) NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  description varchar(2000) CHECK (description IS NULL OR char_length(description) <= 2000),
  status text NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS task_created_at_id_idx ON task (created_at DESC, id DESC);
`,
  }),
]);
