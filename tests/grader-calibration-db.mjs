// A platform database for the grader calibration's tests (CD-058): PGlite,
// with the limited role calibration_price_writer created before the
// migrations (as in production), the starting data, and, for the runner's
// tests, the owner's confirmation of every item's known verdict, recorded the
// way production records it: label.mjs's SQL applied through the role.
import { PGlite } from "@electric-sql/pglite";
import { cpSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { labelSql } from "../lib/calibration-sql.mjs";
import { prepareDatabase } from "../lib/platform-db.mjs";
import { CALIBRATION_WRITER_ROLE } from "../lib/platform-schema.mjs";
import { platformStore } from "../lib/platform-store.mjs";
import { seedData } from "./platform-harness.mjs";

export const OWNER = Object.freeze({ slack: "U0CFRUV378D", team: "T0CFZ4ZT20Z" });
const manifest = JSON.parse(readFileSync(new URL("../evals/grader-calibration/manifest.json", import.meta.url), "utf8"));

// A database. dataDir: a directory to keep it in (so another process can open
// it), or none for one in memory. role: create the limited role first.
export async function calibrationDatabase({ dataDir = undefined, role = true } = {}) {
  const pg = new PGlite(dataDir);
  if (role) await pg.exec(`create role ${CALIBRATION_WRITER_ROLE} nologin`);
  const db = { query: (text, params = []) => pg.query(text, params) };
  await prepareDatabase(db, { seed: await seedData() });
  return { pg, db, store: platformStore(db) };
}

// Applies a file the calibration's scripts wrote, as a platform agent does:
// in one transaction (psql --single-transaction).
export async function applySql(pg, sql) {
  await pg.exec(`begin;\n${sql}\ncommit;`);
}

// The owner's label on an item: their known verdict.
export const ownerLabel = (item, verdict, reason = "Confirmed by the owner.") => ({ item_id: item, verdict, role: "label", rater_kind: "person", rater_id: OWNER.slack, rater_tenant: OWNER.team, detail: { reason } });

let template = null;

// A directory holding a database in which the owner confirmed the author's
// verdict of every item. Built once, copied for each caller.
export async function confirmedDatabase(dir) {
  if (!template) {
    template = (async () => {
      const path = join(mkdtempSync(join(tmpdir(), "grader-calibration-db-")), "db");
      const { pg } = await calibrationDatabase({ dataDir: path });
      await applySql(pg, labelSql(manifest.items.map((item) => ownerLabel(item.id, item.expected))));
      await pg.close();
      return path;
    })();
  }
  cpSync(await template, dir, { recursive: true });
  return dir;
}
