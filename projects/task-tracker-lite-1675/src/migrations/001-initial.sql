-- C-007 / Data section of the architecture: accounts, tasks, account_changes.
-- Times are set by the database. No statement here or in later files deletes accounts (FR-012, NFR-007).

CREATE TABLE accounts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL,
  display_name text NOT NULL,
  role text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  version integer NOT NULL DEFAULT 1,
  sessions_valid_after timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT accounts_email_lower_check CHECK (email = lower(email) AND email <> ''),
  CONSTRAINT accounts_display_name_check CHECK (display_name = btrim(display_name) AND char_length(display_name) BETWEEN 1 AND 100),
  CONSTRAINT accounts_role_check CHECK (role IN ('member', 'administrator')),
  CONSTRAINT accounts_status_check CHECK (status IN ('active', 'disabled')),
  CONSTRAINT accounts_version_check CHECK (version >= 1)
);

CREATE UNIQUE INDEX accounts_email_key ON accounts (email);

CREATE TABLE tasks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'todo',
  creator_id bigint NOT NULL REFERENCES accounts (id),
  assignee_id bigint NULL REFERENCES accounts (id),
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT tasks_title_check CHECK (char_length(btrim(title)) BETWEEN 1 AND 200),
  CONSTRAINT tasks_description_check CHECK (char_length(description) <= 5000),
  CONSTRAINT tasks_status_check CHECK (status IN ('todo', 'in_progress', 'done')),
  CONSTRAINT tasks_version_check CHECK (version >= 1)
);

CREATE INDEX tasks_created_at_id_idx ON tasks (created_at DESC, id DESC);
CREATE INDEX tasks_assignee_id_idx ON tasks (assignee_id);

CREATE TABLE account_changes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_account_id bigint NULL REFERENCES accounts (id),
  target_account_id bigint NOT NULL REFERENCES accounts (id),
  change text NOT NULL,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  changed_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT account_changes_change_check CHECK (change IN ('created', 'role_changed', 'disabled', 'enabled'))
);

CREATE INDEX account_changes_target_idx ON account_changes (target_account_id);
