// The platform's database connection (Neon Postgres, DATABASE_URL). The
// schema is created the first time the database is used, and the starting
// data is applied when the database has no organisation yet (owner,
// 2026-12-05: yes to creating the schema automatically).
import startingData from "../platform/seed.json" with { type: "json" };
import { ensureSchema } from "./platform-schema.mjs";
import { applySeed } from "./platform-seed.mjs";
import { platformStore } from "./platform-store.mjs";

export function databaseConfigured(env = process.env) {
  return typeof env.DATABASE_URL === "string" && env.DATABASE_URL.trim() !== "";
}

async function neonDb(url) {
  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(url);
  return { query: async (text, params = []) => ({ rows: await sql.query(text, params) }) };
}

// Schema, then the starting data when there is none. Returns what it did.
export async function prepareDatabase(db, { seed = null } = {}) {
  const applied = await ensureSchema(db);
  const empty = (await db.query("select 1 from organizations limit 1", [])).rows.length === 0;
  // CD-045: the starting data is applied again, once, when the project-access
  // tables are new, so a database that was already in use gets the members
  // and approvers of the projects it names. Applying it finds what is there.
  // Plan #347: and again when roles are new, for the roles it names.
  const again = !empty && (applied.includes("002-project-access") || applied.includes("003-job-roles"));
  if (empty || again) await applySeed(db, seed ?? startingData);
  return { migrations: applied, seeded: empty || again };
}

let ready = null;

// The store, with the database prepared once per running instance. Throws
// when the platform has no database: callers that can work without one check
// databaseConfigured first.
export async function platform({ env = process.env, connect = neonDb } = {}) {
  if (!databaseConfigured(env)) throw new Error("The platform database is not connected: DATABASE_URL is not set.");
  if (!ready) {
    ready = (async () => {
      const db = await connect(env.DATABASE_URL);
      await prepareDatabase(db);
      return platformStore(db);
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

export function forgetPlatform() {
  ready = null;
}

// The store over the database as it is, with no migration and no starting
// data applied: for a script that only reads, or that writes one table the
// deployed app has already made (scripts/prices.mjs, the evaluations). It
// can run with a read-only role.
export async function existingPlatform({ env = process.env, connect = neonDb } = {}) {
  if (!databaseConfigured(env)) throw new Error("The platform database is not connected: DATABASE_URL is not set.");
  return platformStore(await connect(env.DATABASE_URL));
}
