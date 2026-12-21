// The databases the ob command tests use (plan W2-5): the platform database
// in PGlite with the limited role made before the migrations (as in
// production, where it was made by hand), a connection that acts only as
// that role (what CALIBRATION_WRITER_DATABASE_URL gives in production), and
// an experiments database with experiments/schema.sql. Connection strings are
// fake names that `connect` maps to these; every name asked for is kept, so a
// test can show the owner's login was never used.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { prepareDatabase } from "../lib/platform-db.mjs";
import { CALIBRATION_WRITER_ROLE, FINDINGS_READER_ROLE } from "../lib/platform-schema.mjs";
import { platformStore } from "../lib/platform-store.mjs";
import { postAccountKey } from "../lib/account-keys.mjs";
import { parsePerson } from "../lib/commands/index.mjs";
import { runOb } from "../scripts/ob.mjs";
import { seedData } from "./platform-harness.mjs";

export const OWNER = Object.freeze({ team: "T0CFZ4ZT20Z", slack: "U0CFRUV378D" });
export const OWNER_REF = `slack:${OWNER.team}:${OWNER.slack}`;
export const URLS = Object.freeze({ writer: "pglite://limited-writer", owner: "pglite://owner", experiments: "pglite://experiments" });

// A connection to pg that runs every query as `role` (or as the owner).
function connection(pg, role = null) {
  const as = async (tx) => {
    if (role) await tx.query(`set local role ${role}`);
  };
  return {
    query: (text, params = []) => pg.transaction(async (tx) => {
      await as(tx);
      return tx.query(text, params);
    }),
    transaction: (statements) => pg.transaction(async (tx) => {
      await as(tx);
      const out = [];
      for (const statement of statements) out.push(await tx.query(statement.text, statement.params ?? []));
      return out;
    }),
  };
}

export async function obDatabases() {
  const pg = new PGlite();
  await pg.exec(`create role ${CALIBRATION_WRITER_ROLE} nologin`);
  await pg.exec(`create role ${FINDINGS_READER_ROLE} nologin`);
  const owner = connection(pg);
  await prepareDatabase(owner, { seed: await seedData() });
  const store = platformStore(owner);
  const writer = connection(pg, CALIBRATION_WRITER_ROLE);
  // What FINDINGS_READER_DATABASE_URL gives in production (CD-061).
  const reader = connection(pg, FINDINGS_READER_ROLE);
  const exp = new PGlite();
  await exp.exec(readFileSync(new URL("../experiments/schema.sql", import.meta.url), "utf8"));
  const experiments = connection(exp);
  const byUrl = { [URLS.writer]: writer, [URLS.owner]: owner, [URLS.experiments]: experiments };
  const connected = [];
  const connect = async (url) => {
    connected.push(url);
    if (!byUrl[url]) throw new Error(`no test database at ${url}`);
    return byUrl[url];
  };
  // Both logins are set, as on a machine that has the owner's too.
  const env = { CALIBRATION_WRITER_DATABASE_URL: URLS.writer, EXPERIMENTS_DATABASE_URL: URLS.experiments, DATABASE_URL: URLS.owner };
  const files = new Map();
  // CD-077: ob takes no call without an account key. ob() runs a command the
  // way a platform agent does: with the account key named `as`, minted on the
  // account of the person `forRef` names (once per world), in OB_KEY, and no
  // --agent or --for. A call that brings its own OB_KEY (envOverride) is run
  // as given, with --agent and --for when named, to test mismatches.
  const keys = new Map();
  const key = async (as = "zoe", forRef = OWNER_REF) => {
    const id = `${as} ${forRef}`;
    if (!keys.has(id)) {
      const person = parsePerson(forRef);
      const minted = person ? await postAccountKey(store, { identity: person }, { body: { name: as } }) : null;
      if (minted?.status !== 201) throw new Error(`test harness: no account key named ${as} could be minted for ${forRef}: ${JSON.stringify(minted?.body ?? null)}`);
      keys.set(id, minted.body.secret);
    }
    return keys.get(id);
  };
  const run = (argv, runEnv) => runOb(argv, { env: runEnv, connect, readFile: (path) => files.get(path) ?? readFileSync(path, "utf8") });
  const ob = async (argv, { as = "zoe", forRef = OWNER_REF, envOverride = null } = {}) => {
    if (envOverride?.OB_KEY) return run([...argv, ...(as ? ["--agent", as] : []), ...(forRef ? ["--for", forRef] : [])], envOverride);
    return run(argv, { ...(envOverride ?? env), OB_KEY: await key(as, forRef) });
  };
  const close = async () => {
    await pg.close();
    await exp.close();
  };
  return { pg, exp, owner, writer, reader, experiments, store, env, connect, connected, files, ob, key, run, close };
}
