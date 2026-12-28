// The access checks when the database is absent or cannot be read, and whom
// the watch acts for (lib/access.ts). They have their own file because the
// module hook below applies to the whole process.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";

// lib/access.ts with the database replaced by one the test chooses.
const database = { connected: false, open: async () => { throw new Error("cannot connect"); } };
globalThis[Symbol.for("test.access.database")] = database;
const FAKE_DB = `const db = globalThis[Symbol.for("test.access.database")];
export const databaseConfigured = () => db.connected;
export const platform = () => db.open();`;
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "./platform-db.mjs" && context.parentURL?.endsWith("/lib/access.ts")) return { url: `data:text/javascript,${encodeURIComponent(FAKE_DB)}`, shortCircuit: true };
    if (specifier === "./slack-token.js") return { url: "data:text/javascript,export const slackBotToken = async () => null;", shortCircuit: true };
    if (specifier.startsWith(".") && specifier.endsWith(".js")) {
      const typed = new URL(specifier.replace(/\.js$/, ".ts"), context.parentURL);
      if (existsSync(typed)) return next(typed.href, context);
    }
    return next(specifier, context);
  },
});
const { accessPolicy, debugSources, decidersFor, setupStarter, watchActors } = await import("../lib/access.ts");
hooks.deregister();

test("without a database the callers are told to keep the stricter fixed lists", async () => {
  database.connected = false;
  assert.equal(accessPolicy(), null);
  assert.equal(decidersFor(), null);
  assert.equal(await setupStarter("T1", "C1", "1.0"), null);
  assert.deepEqual(await watchActors("T1", ["U1"]), ["U1"]);
});

test("when the database cannot be read nobody may decide, continue work or copy a project", async (t) => {
  t.after(() => { database.connected = false; });
  t.mock.method(console, "error", () => {});
  database.connected = true;
  assert.deepEqual(await decidersFor()({ teamId: "T1", channelId: "C1", action: "gate.approve" }), []);
  assert.deepEqual(await watchActors("T1", ["U1"]), []);
  assert.deepEqual(await debugSources({ teamId: "T1", channelId: "C1" }), []);
  assert.equal(await setupStarter("T1", "C1", "1.0"), null);
});

test("the watch acts for each member of the workspace's organisations once, and a debug copy is never a source", async (t) => {
  const before = database.open;
  t.after(() => { database.connected = false; database.open = before; });
  database.connected = true;
  const members = { a: ["U1", "U2"], b: ["U2", "U3"] };
  database.open = async () => ({
    organizationsInWorkspace: async ({ workspaceId }) => (workspaceId === "T1" ? [{ id: "a" }, { id: "b" }] : []),
    membersWithIdentity: async (org, { tenant }) => (tenant === "T1" ? members[org].map((external_id) => ({ external_id })) : []),
    organizationForPlace: async ({ channelId }) => (channelId === "C1" ? { id: "a" } : null),
    projectsOf: async () => [{ key: "one", workflow_definition: "iso" }, { key: "copy", workflow_definition: "debug" }],
  });
  assert.deepEqual(await watchActors("T1", ["U9"]), ["U1", "U2", "U3"]);
  assert.deepEqual(await watchActors(null, ["U9"]), []);
  assert.deepEqual(await debugSources({ teamId: "T1", channelId: "C1" }), [{ key: "one" }]);
  assert.deepEqual(await debugSources({ teamId: "T1", channelId: "C2" }), []);
});
