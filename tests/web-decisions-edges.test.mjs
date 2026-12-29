// The Decisions page's rows (lib/web-decisions.mjs decisionFeed): what still
// holds, what is left out, and rows with parts missing.
import assert from "node:assert/strict";
import test from "node:test";
import { decisionFeed } from "../lib/web-decisions.mjs";

const NOW = new Date("2026-12-20T00:00:00Z");
const row = (action, at, detail, fields = {}) => ({ action, at, target: "", actor_user_id: "you", detail, ...fields });
const decided = (at, detail) => row("gate.decision", at, { project: "plant", stage: "srs", action: "approve", ...detail });
const marks = (rows, extra = {}) => decisionFeed({ rows, youId: "you", now: NOW, ...extra }).map((entry) => entry.mark);

test("a gate decision stops holding only through a later decision that took effect on the same step of the same project", () => {
  const first = decided("2026-12-17T01:00:00Z", {});
  const after = (detail) => marks([first], { later: [decided("2026-12-18T01:00:00Z", detail)] });
  assert.deepEqual(after({}), ["no-longer-holds"]);
  assert.deepEqual(after({ project: "other" }), ["holds"]);
  assert.deepEqual(after({ stage: "uat" }), ["holds"]);
  assert.deepEqual(after({ decided: false }), ["holds"], "one approval of several replaces nothing");
  assert.deepEqual(marks([first], { later: [decided("2026-12-16T01:00:00Z", {})] }), ["holds"], "an earlier one replaces nothing");
});

test("a grant holds until it is taken back or its last moment has come", () => {
  const held = (fields) => marks([row("agent.grant", "2026-12-17T01:00:00Z", { grant: "g1", project: "plant", actions: ["phase.approve"] })], { grants: [{ id: "g1", project_id: "p", actions: ["phase.approve"], expires_at: null, revoked_at: null, ...fields }] });
  assert.deepEqual(held({}), ["holds"]);
  assert.deepEqual(held({ revoked_at: "2026-12-18T00:00:00Z" }), ["no-longer-holds"]);
  assert.deepEqual(held({ expires_at: NOW.toISOString() }), ["no-longer-holds"]);
  assert.deepEqual(held({ expires_at: new Date(NOW.getTime() + 1).toISOString() }), ["holds"]);
});

test("a grant's effect counts only its own uses that succeeded", () => {
  const use = (at, detail) => row("agent.decision", at, detail);
  const [entry] = decisionFeed({
    rows: [row("agent.grant", "2026-12-17T01:00:00Z", { grant: "g1", project: "plant", actions: ["phase.approve"] })],
    grants: [{ id: "g1", project_id: "p", actions: ["phase.approve"] }],
    uses: [use("2026-12-18T02:00:00Z", { grant: "g1", action: "run.answer" }), use("2026-12-18T01:00:00Z", { grant: "g1", action: "reject", outcome: "rejected", status: 200 }), use("2026-12-19T01:00:00Z", { grant: "g1", outcome: "approved", status: 400 }), use("2026-12-19T02:00:00Z", { grant: "g2", outcome: "approved", status: 200 })],
    now: NOW,
  });
  assert.deepEqual(entry.effect, { used: 2, approved: 0, sentBack: 0, rejected: 1, answered: 1, lastUsedAt: "2026-12-18T02:00:00.000Z" });
});

test("a delegate agent's failed action and its own gate row are left out, and so is an action the page does not read", () => {
  const feed = decisionFeed({
    rows: [
      row("agent.decision", "2026-12-17T01:00:00Z", { action: "run.retry", status: 409 }),
      row("agent.decision", "2026-12-17T02:00:00Z", { action: "phase.approve", status: 200 }),
      row("member.invited", "2026-12-17T03:00:00Z", {}),
      row("agent.decision", "2026-12-17T04:00:00Z", { action: "run.retry", status: 200, project: "plant" }),
    ],
    now: NOW,
  });
  assert.deepEqual(feed.map((entry) => [entry.text, entry.type, entry.withoutYou]), [["A delegate agent started the run again.", "recovery", true]]);
});

test("a decision with nobody recorded is not the reader's, also when nobody is signed in", () => {
  const [entry] = decisionFeed({ rows: [{ ...decided("2026-12-17T01:00:00Z", {}), actor_user_id: null }], youId: null, now: NOW });
  assert.deepEqual([entry.by, entry.withoutYou], [{ kind: "person", name: null }, true]);
});

test("a detail that is missing or no JSON still gives a row", () => {
  const feed = decisionFeed({
    rows: [row("member.role", "2026-12-17T02:00:00Z", null), row("project.approvals", "2026-12-17T01:00:00Z", "{broken", { target: "project:plant" })],
    projects: new Map([["plant", "Plant monitor"]]),
    youId: "you",
    now: NOW,
  });
  assert.deepEqual(feed.map((entry) => [entry.text, entry.scope.name]), [["Changed a member's job role.", null], ["Changed who approves steps of plant: {broken.", "Plant monitor"]]);
});
