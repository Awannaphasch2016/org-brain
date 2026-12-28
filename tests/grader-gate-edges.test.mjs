// Edge cases of the grader gate (lib/grader-gate.mjs) and of the known
// verdicts (lib/known-verdicts.mjs), with fake stores: which grader is
// refused, and which label is the known verdict.
import assert from "node:assert/strict";
import test from "node:test";
import { GraderNotCalibrated, requireCalibratedGraders } from "../lib/grader-gate.mjs";
import { knownVerdicts, mayConfirm, raterIdentity, raterKey } from "../lib/known-verdicts.mjs";

const grader = (name) => ({ name, fingerprint: `${name}-fingerprint-1234567890` });

// outcomes: the newest calibration's outcome by grader name; ever: the graders that passed once.
function gateStore({ outcomes = {}, ever = [] } = {}) {
  return {
    graderCalibration: async ({ grader: name, fingerprint }) => (outcomes[name] ? { grader: name, fingerprint, outcome: outcomes[name] } : null),
    graderEverCalibrated: async ({ grader: name }) => ever.includes(name),
  };
}
const logTo = (lines) => ({ warn: (line) => lines.push(JSON.parse(line)) });

test("a refused step names only the graders that are enforced, and records nothing", async () => {
  const lines = [];
  const store = gateStore({ outcomes: { good: "calibrated", failed: "not_calibrated" }, ever: ["good", "failed", "changed"] });
  await assert.rejects(requireCalibratedGraders(store, ["good", "failed", "changed", "fresh"].map(grader), { log: logTo(lines) }), (error) => {
    assert.ok(error instanceof GraderNotCalibrated);
    assert.equal(error.name, "GraderNotCalibrated");
    assert.equal(error.agent, null);
    assert.deepEqual(error.graders, [grader("failed"), grader("changed")]);
    assert.match(error.message, /^This step can't start: its graders failed \(.*\) and changed \(.*\) have no passing calibration/);
    return true;
  });
  assert.deepEqual(lines, []);
});

test("a started step gets back its calibrations and records only the graders never calibrated", async () => {
  const lines = [];
  const allowed = await requireCalibratedGraders(gateStore({ outcomes: { good: "calibrated" }, ever: ["good"] }), [grader("good"), grader("fresh")], { agent: "specification", log: logTo(lines) });
  assert.deepEqual(allowed, [{ grader: "good", fingerprint: grader("good").fingerprint, outcome: "calibrated" }]);
  assert.deepEqual(lines, [{ event: "grader_not_calibrated", mode: "record", agent: "specification", graders: [grader("fresh")] }]);
});

test("a grader without a name or a fingerprint stops the step, even without a database", async () => {
  for (const bad of [null, { name: "x" }, { fingerprint: "y" }]) {
    await assert.rejects(requireCalibratedGraders(null, [bad], { log: logTo([]) }), GraderNotCalibrated);
  }
});

test("a step without graders starts and records nothing", async () => {
  const lines = [];
  for (const graders of [[], null, undefined]) assert.deepEqual(await requireCalibratedGraders(null, graders, { log: logTo(lines) }), []);
  assert.deepEqual(lines, []);
});

test("a database error stops the step instead of letting it start unchecked", async () => {
  const store = { ...gateStore(), graderCalibration: async () => { throw new Error("connection lost"); } };
  await assert.rejects(requireCalibratedGraders(store, [grader("good")], { log: logTo([]) }), /^Error: connection lost$/);
});

const label = (over) => ({ item_id: "item-1", verdict: "pass", rater_kind: "person", rater_tenant: "T1", rater_id: "U0OWNER", recorded_at: "2026-12-20T10:00:00Z", seq: "1", ...over });

// The person U0OWNER of workspace T1 is the platform's owner; nobody else is known.
function verdictStore(labels) {
  const store = {
    asked: [],
    lookups: 0,
    calibrationVerdicts: async (filter) => { store.asked.push(filter); return labels; },
    userByIdentity: async ({ provider, tenant, externalId }) => {
      store.lookups += 1;
      return provider === "slack" && tenant === "T1" && externalId === "U0OWNER" ? { id: "owner" } : null;
    },
    rolesOf: async () => ({ platform: ["platform_owner"], organization: [], project: [] }),
  };
  return store;
}

test("a rater is known to the authority policy by kind; a grader or platform agent is not", () => {
  const id = "0A8B1C2D-1111-2222-3333-444455556666";
  assert.deepEqual(raterIdentity({ rater_kind: "person", rater_id: id, rater_tenant: "T1" }), { provider: "orgbrain", tenant: "", externalId: id });
  assert.deepEqual(raterIdentity({ rater_kind: "person", rater_id: "U1" }), { provider: "slack", tenant: "", externalId: "U1" });
  assert.deepEqual(raterIdentity({ rater_kind: "delegate_agent", rater_id: "d1" }), { provider: "agent", tenant: "", externalId: "d1" });
  for (const kind of ["platform_agent", "grader", "owner"]) assert.equal(raterIdentity({ rater_kind: kind, rater_id: "x" }), null, kind);
});

test("the same Slack id in another workspace is another person, with no authority", async () => {
  const other = label({ rater_tenant: "T2" });
  assert.notEqual(raterKey(label()), raterKey(other));
  const store = verdictStore([]);
  assert.equal((await mayConfirm(store, label())).allowed, true);
  assert.deepEqual(await mayConfirm(store, other), { allowed: false, reason: "this person is not known to the platform", via: null });
});

test("the newest confirmed label decides, by time and then by the numeric sequence", async () => {
  const verdictOf = async (labels) => (await knownVerdicts(verdictStore(labels), ["item-1"])).get("item-1").verdict;
  assert.equal(await verdictOf([label({ verdict: "fail", seq: "9" }), label({ verdict: "pass", seq: "10" })]), "pass");
  assert.equal(await verdictOf([label({ verdict: "fail", recorded_at: "2026-12-21T10:00:00Z", seq: "1" }), label({ verdict: "pass", seq: "10" })]), "fail");
  assert.equal(await verdictOf([label({ verdict: "fail", rater_id: "U0OTHER", recorded_at: "2026-12-21T10:00:00Z" }), label()]), "pass", "a newer label without authority is passed over");
});

test("items without a confirmed label say which labels were ignored; each item and rater is asked for once", async () => {
  const [first, second] = [label({ rater_id: "U0OTHER", seq: "2" }), label({ rater_id: "U0OTHER" })];
  const store = verdictStore([second, first, label({ item_id: "item-2", rater_id: "U0OTHER" })]);
  const known = await knownVerdicts(store, ["item-1", "item-2", "item-1", "item-3"]);
  assert.deepEqual([...known.keys()], ["item-1", "item-2", "item-3"]);
  const reason = "this person is not known to the platform";
  assert.deepEqual(known.get("item-1"), { verdict: null, ignored: [{ label: first, reason }, { label: second, reason }] });
  assert.deepEqual(known.get("item-3"), { verdict: null, ignored: [] });
  assert.deepEqual(store.asked, [{ role: "label", itemIds: ["item-1", "item-2", "item-3"] }]);
  assert.equal(store.lookups, 1);
});

test("without a database no item has a known verdict", async () => {
  assert.deepEqual([...(await knownVerdicts(null, ["item-1"]))], [["item-1", { verdict: null, ignored: [] }]]);
});
