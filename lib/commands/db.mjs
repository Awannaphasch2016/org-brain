// CD-059: a command runs only over the limited login, never the owner's, and
// refuses a login that may update, delete or truncate any table.
// Plan W2-5: the connections the command layer (lib/commands/) uses.
//
// A command that writes connects only with the limited login that
// CALIBRATION_WRITER_DATABASE_URL names: a PostgreSQL login that is a member
// of the no-login role calibration_price_writer, which may SELECT and INSERT
// a few tables and UPDATE, DELETE or TRUNCATE none (migration 051). When the
// variable is missing, the command fails at once. It never falls back to
// DATABASE_URL, the owner's login. When the login it names may change or
// remove rows anywhere (the owner's login, by mistake), it is refused too.
//
// `ob experiments record` writes to the separate experiments database
// through EXPERIMENTS_DATABASE_URL (experiments/README.md), with the same
// fail-fast rule.
//
// A connection is { query(text, params) -> { rows }, transaction(statements)
// -> [{ rows }] }: statements are { text, params } run in one transaction,
// all or none.
import { CALIBRATION_WRITER_ROLE } from "../platform-schema.mjs";

// The one name of each variable. Their values are never printed.
export const WRITER_DATABASE_URL_ENV = "CALIBRATION_WRITER_DATABASE_URL";
export const EXPERIMENTS_DATABASE_URL_ENV = "EXPERIMENTS_DATABASE_URL";
const SECRET_URLS = [WRITER_DATABASE_URL_ENV, EXPERIMENTS_DATABASE_URL_ENV, "DATABASE_URL"];

// A refusal or failure with a code the envelope carries ({ code, message }).
export class CommandError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "CommandError";
    this.code = code;
  }
}

// Neon over HTTP: one query, or a list of queries in one transaction.
export async function neonConnect(url) {
  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(url);
  return {
    query: async (text, params = []) => ({ rows: await sql.query(text, params) }),
    transaction: async (statements) => (await sql.transaction(statements.map((statement) => sql.query(statement.text, statement.params ?? [])))).map((rows) => ({ rows })),
  };
}

const named = (env, name) => (typeof env?.[name] === "string" && env[name].trim() !== "" ? env[name].trim() : null);

// The limited login, checked before it is used: a member of the limited
// role, not a superuser, and allowed to UPDATE, DELETE or TRUNCATE no table.
export async function writerDatabase({ env = process.env, connect = neonConnect } = {}) {
  const url = named(env, WRITER_DATABASE_URL_ENV);
  if (!url) throw new CommandError("missing_writer_login", `${WRITER_DATABASE_URL_ENV} is not set. Commands that write connect only with the limited login it names (a member of ${CALIBRATION_WRITER_ROLE}); they never use DATABASE_URL.`);
  const db = await connect(url);
  let row;
  try {
    row = (await db.query(
      `select pg_has_role(current_user, $1, 'member') as member,
              coalesce((select rolsuper from pg_roles where rolname = current_user), false) as superuser,
              (select count(*)::int from pg_tables t
                where t.schemaname = current_schema()
                  and (has_table_privilege(current_user, format('%I.%I', t.schemaname, t.tablename), 'UPDATE')
                    or has_table_privilege(current_user, format('%I.%I', t.schemaname, t.tablename), 'DELETE')
                    or has_table_privilege(current_user, format('%I.%I', t.schemaname, t.tablename), 'TRUNCATE'))) as changeable`,
      [CALIBRATION_WRITER_ROLE],
    )).rows[0];
  } catch (error) {
    throw new CommandError("writer_login_not_limited", `the login ${WRITER_DATABASE_URL_ENV} names could not be checked as limited: ${scrub(error instanceof Error ? error.message : error, env)}`);
  }
  if (!row?.member || row.superuser || Number(row.changeable) > 0) {
    throw new CommandError("writer_login_not_limited", `the login ${WRITER_DATABASE_URL_ENV} names is not the limited login: it must be a member of ${CALIBRATION_WRITER_ROLE}, not a superuser, and may change or remove rows in no table (it may in ${Number(row?.changeable ?? 0)}).`);
  }
  return db;
}

export async function experimentsDatabase({ env = process.env, connect = neonConnect } = {}) {
  const url = named(env, EXPERIMENTS_DATABASE_URL_ENV);
  if (!url) throw new CommandError("missing_experiments_login", `${EXPERIMENTS_DATABASE_URL_ENV} is not set. Experiments are recorded only in the experiments database it names.`);
  return connect(url);
}

// A text with every connection string, the delegate agent's or account key (CD-072, CD-073) and the OpenRouter key (CD-074), taken
// out, so none is printed.
export function scrub(text, env = process.env) {
  let out = String(text ?? "");
  for (const name of [...SECRET_URLS, "OB_KEY", "OB_AGENT_KEY", "OPENROUTER_API_KEY"]) {
    const value = named(env, name);
    if (value) out = out.split(value).join(`[${name}]`);
  }
  return out;
}
