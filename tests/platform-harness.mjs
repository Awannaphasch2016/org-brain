// A real Postgres in the test process (PGlite), so the schema's constraints
// are exercised as Postgres enforces them.
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { prepareDatabase } from "../lib/platform-db.mjs";
import { platformStore } from "../lib/platform-store.mjs";

export async function seedData() {
  return JSON.parse(await readFile(new URL("../platform/seed.json", import.meta.url), "utf8"));
}

export async function emptyDatabase() {
  const pg = new PGlite();
  return { query: (text, params = []) => pg.query(text, params) };
}

// A prepared database with the platform's starting data.
export async function platformFixture() {
  const db = await emptyDatabase();
  const prepared = await prepareDatabase(db, { seed: await seedData() });
  const store = platformStore(db);
  const anak = await store.userByIdentity({ provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0CFRUV378D" });
  // The two organisations of the starting data, by their type: the tests
  // name no organisation themselves.
  const seed = await seedData();
  const keys = { internal: seed.organizations.find((org) => org.type === "internal").key, client: seed.organizations.find((org) => org.type === "client").key };
  const internal = await store.organizationByKey(keys.internal);
  const client = await store.organizationByKey(keys.client);
  return { db, store, prepared, anak, internal, client, keys, seed };
}
