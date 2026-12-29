// What the goals routes refuse, and what they do when a source fails.
import assert from "node:assert/strict";
import test from "node:test";
import { evidenceState, getGoals, NOTE_LIMIT, postEvidenceJudgment } from "../lib/web-goals.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const owner = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } };

// One database for the file, because making it is slow. One test below stores a
// judgment in it, so a test that reads judgments gives its own.
let shared;
async function signedInStore() {
  const { store, anak } = await platformFixture();
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  return store;
}

// The fixture's store with the platform owner signed in; overrides replace
// single store methods.
async function ownerStore(overrides = {}) {
  const store = await (shared ??= signedInStore());
  return new Proxy(store, { get: (target, key) => overrides[key] ?? (typeof target[key] === "function" ? target[key].bind(target) : target[key]) });
}
const noWrite = { addEvidenceJudgment: async () => assert.fail("nothing is stored") };
const judge = (store, body, where = {}) => postEvidenceJudgment(store, owner, { goalKey: "goal-3", position: "1", body, ...where });

test("the goals are still shown when the bus cannot be read, with nothing produced", async () => {
  const { status, body } = await getGoals(await ownerStore({ latestEvidenceJudgments: async () => [] }), owner, { sql: { query: async () => { throw new Error("bus down"); } } });
  assert.equal(status, 200);
  assert.equal(body.goals.length, 4);
  assert.deepEqual([...new Set(body.goals.flatMap((goal) => goal.evidence.map((item) => item.state)))], ["nothing_yet"]);
});

test("a judgment that is incomplete or too long is refused and not stored", async () => {
  const store = await ownerStore(noWrite);
  const bodies = [undefined, {}, { verdict: "produced" }, { verdict: "Verified" }, { verdict: "rejected", note: "   " }, { verdict: "rejected", note: 5 }, { verdict: "verified", note: "x".repeat(NOTE_LIMIT + 1) }];
  for (const body of bodies) assert.equal((await judge(store, body)).status, 400, JSON.stringify(body)?.slice(0, 60));
});

test("a position that is no piece of evidence is not found", async () => {
  const store = await ownerStore(noWrite);
  for (const position of ["0", "99", "1.5", "one", "", undefined]) assert.equal((await judge(store, { verdict: "verified" }, { position })).status, 404, String(position));
});

test("a note is trimmed before its length is checked and before it is stored", async () => {
  const judged = await judge(await ownerStore(), { verdict: "rejected", note: `  ${"x".repeat(NOTE_LIMIT)}\n` });
  assert.equal(judged.status, 201);
  assert.equal(judged.body.judgment.note, "x".repeat(NOTE_LIMIT));
  assert.equal(judged.body.judgment.position, 1);
});

test("the database's refusal of a judgment is a permission answer; any other failure is not hidden", async () => {
  const failing = (message) => ownerStore({ addEvidenceJudgment: async () => { throw new Error(message); } });
  const refused = await judge(await failing("user u1 has no say over goal-3"), { verdict: "verified" });
  assert.equal(refused.status, 403);
  await assert.rejects(judge(await failing("connection lost"), { verdict: "verified" }), /^Error: connection lost$/);
});

test("a person nobody knows reads and judges nothing", async () => {
  const store = await ownerStore({ ...noWrite, goals: async () => assert.fail("the goals are not read") });
  const stranger = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_unknown" } };
  assert.equal((await getGoals(store, stranger)).status, 403);
  assert.equal((await postEvidenceJudgment(store, stranger, { goalKey: "goal-3", position: "1", body: { verdict: "verified" } })).status, 403);
});

test("a judgment made at the same moment as the production covers it", () => {
  const at = "2026-12-17T01:00:00Z";
  assert.equal(evidenceState({ at }, { at, verdict: "rejected" }), "rejected");
});
