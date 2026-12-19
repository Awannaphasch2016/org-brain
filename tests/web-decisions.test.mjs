// The Decisions page (first release, step 5): lib/web-decisions.mjs and
// GET /web/orgs/:orgId/decisions.
import assert from "node:assert/strict";
import test from "node:test";
import { bangkokDay, decisionFeed } from "../lib/web-decisions.mjs";
import { getDecisions } from "../lib/web-api.mjs";
import { recordDecision } from "../lib/gate-decision-audit.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const as = (externalId) => ({ identity: { provider: "clerk", tenant: ISSUER, externalId } });
const AGENT = "9ece44f4-86f6-4701-ae5e-53595bc63539";
const GRANT = "a1301f0e-f13d-40e8-8093-e079c8dbce74";
const row = (action, at, detail, { target = "", actor = "you" } = {}) => ({ action, at, target, actor_user_id: actor, detail: typeof detail === "string" ? detail : JSON.stringify(detail) });

test("a day is the Bangkok date", () => {
  assert.equal(bangkokDay("2026-12-17T16:59:00Z"), "2026-12-17");
  assert.equal(bangkokDay("2026-12-17T17:00:00Z"), "2026-12-18");
});

test("each recorded decision reads as one sentence with who made it, what it covers and whether it holds", () => {
  const rows = [
    row("agent.grant", "2026-12-15T14:49:09Z", { grant: GRANT, project: "plant", phases: ["*"], actions: ["phase.approve", "phase.reject", "phase.request_revision"], expiresAt: "2027-01-14T23:59:59Z" }, { target: `agent:${AGENT}` }),
    row("gate.decision", "2026-12-17T06:28:23Z", { project: "plant", stage: "closure", pr: 37, action: "revise", outcome: "revise", decided: true, by: "delegate-agent", agentId: AGENT }),
    row("gate.decision", "2026-12-17T06:31:47Z", { project: "plant", stage: "closure", pr: 37, action: "approve", outcome: "approved", decided: true, by: "delegate-agent", agentId: AGENT }),
    row("gate.decision", "2026-12-17T07:00:00Z", { project: "plant", stage: "uat", pr: 33, action: "approve", decided: false }),
    row("agent.decision", "2026-12-17T06:31:47Z", { grant: GRANT, project: "plant", stage: "closure", action: "approve", status: 200, outcome: "approved" }, { target: `agent:${AGENT}` }),
    row("agent.decision", "2026-12-17T05:00:00Z", { grant: GRANT, project: "plant", stage: "closure", action: "run.answer", status: 200 }, { target: `agent:${AGENT}` }),
    row("agent.decision.refused", "2026-12-15T06:48:27Z", { action: "project.create", reason: "no grant in force lets this agent set up a new project" }, { target: `agent:${AGENT}`, actor: null }),
    row("agent.grant", "2026-12-15T07:19:20Z", { grant: "8dd78072", covers: "new-projects", added: ["project.create"], why: "Added by Claude Code at the owner request." }, { target: `agent:${AGENT}` }),
    row("project.setup", "2026-12-15T07:59:00Z", "team of 1; 4 of 4 steps have an approver", { target: "plant", actor: "pat" }),
    row("member.role", "2026-12-06T21:04:52Z", "none -> pm", { target: "U0CPTB230RZ" }),
  ];
  const uses = [
    row("agent.decision", "2026-12-17T06:28:23Z", { grant: GRANT, action: "revise", outcome: "revise", status: 200 }),
    row("agent.decision", "2026-12-17T06:31:47Z", { grant: GRANT, action: "approve", outcome: "approved", status: 200 }),
    row("agent.decision", "2026-12-17T06:40:00Z", { grant: GRANT, action: "approve", outcome: "approved", status: 409 }),
  ];
  const feed = decisionFeed({
    rows,
    youId: "you",
    names: new Map([["pat", "Pat"]]),
    agents: new Map([[AGENT, "Approval agent"]]),
    projects: new Map([["plant", "plant"]]),
    grants: [
      { id: GRANT, project_id: "p1", actions: ["phase.approve"], expires_at: "2027-01-14T23:59:59Z", revoked_at: null },
      { id: "8dd78072-0000-0000-0000-000000000000", project_id: null, actions: ["project.create"], expires_at: "2026-12-16T00:00:00Z", revoked_at: null },
    ],
    uses,
    now: new Date("2026-12-17T08:00:00Z"),
  });
  const by = Object.fromEntries(feed.map((entry) => [entry.text, entry]));
  assert.deepEqual(feed.map((entry) => entry.at), [...feed.map((entry) => entry.at)].sort().reverse(), "newest first");
  // Not recorded as decided, and the delegate agent's own gate row, are not listed twice.
  assert.equal(feed.length, 8);

  const grant = by["Let Approval agent approve, reject and send back on every step of plant until 15 Jan."];
  assert.ok(grant, Object.keys(by).join("\n"));
  assert.deepEqual([grant.type, grant.by.kind, grant.scope.kind, grant.mark, grant.withoutYou], ["authority", "you", "project", "holds", false]);
  assert.deepEqual(grant.effect, { used: 2, approved: 1, sentBack: 1, rejected: 0, answered: 0, lastUsedAt: "2026-12-17T06:31:47.000Z" });

  const sentBack = by["Sent Closure back for revision (pull request #37)."];
  assert.deepEqual([sentBack.type, sentBack.by, sentBack.mark, sentBack.withoutYou, sentBack.day], ["acceptance", { kind: "delegate-agent", name: "Approval agent" }, "no-longer-holds", true, "2026-12-17"]);
  assert.equal(by["Approved Closure (pull request #37)."].mark, "holds");

  assert.equal(by["Approval agent answered a phase agent's question in Closure."].type, "product");
  const refused = by["Approval agent tried to set up new projects and was refused: no grant in force lets this agent set up a new project."];
  assert.equal(refused.mark, "did-not-take");

  const standing = by["Also let Approval agent set up new projects until 16 Dec."];
  assert.deepEqual([standing.by.kind, standing.scope, standing.mark], ["claude-code", { kind: "new-projects", projectKey: null, name: "All new projects" }, "no-longer-holds"]);

  const setup = by["Set up plant: team of 1; 4 of 4 steps have an approver."];
  assert.deepEqual([setup.type, setup.by, setup.withoutYou], ["people", { kind: "person", name: "Pat" }, true]);
  assert.equal(by["Changed a member's job role: none -> pm."].type, "people");
});

test("an organization admin reads the decisions; a member does not", async () => {
  const { store, internal, anak } = await platformFixture();
  const pat = await store.createUser({ displayName: "Pat" });
  await store.addMember({ orgId: internal.id, userId: pat.id });
  await store.setJobRole({ orgId: internal.id, userId: pat.id, role: "dev" });
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  await store.linkIdentity({ userId: pat.id, provider: "clerk", tenant: ISSUER, externalId: "user_pat" });
  const card = { projectId: "lunch-poll", stage: "srs", pr: 4, headSha: "0123456789abcdef0123" };
  await store.createProject({ orgId: internal.id, key: "lunch-poll", workflowDefinition: "iso-29110", repository: "org/lunch-poll", createdBy: anak.id });
  await recordDecision({ status: "approved", card, decider: { via: "web", orgId: internal.id, userId: anak.id } }, { store, log: () => {} });
  // The feed orders by time alone: give the second decision a later one, or the two can tie.
  await new Promise((resolve) => setTimeout(resolve, 20));
  await recordDecision({ status: "revise", card, decider: { via: "agent", orgId: internal.id, userId: anak.id, agent: { id: "a1", name: "Review assistant", grant: "g1" } } }, { store, log: () => {} });

  const answer = await getDecisions(store, as("user_anak"), { orgId: internal.id, since: "2000-01-01T00:00:00Z", until: "2100-01-01T00:00:00Z" });
  assert.equal(answer.status, 200);
  assert.deepEqual(answer.body.decisions.map((entry) => [entry.text, entry.by.kind, entry.withoutYou]), [
    ["Sent Requirements (SRS) back for revision (pull request #4).", "delegate-agent", true],
    ["Approved Requirements (SRS) (pull request #4).", "you", false],
  ]);
  assert.equal(answer.body.decisions[1].mark, "no-longer-holds", "a later decision on the step replaced it");
  assert.equal((await getDecisions(store, as("user_pat"), { orgId: internal.id })).status, 403);
  assert.equal((await getDecisions(store, as("user_anak"), { orgId: internal.id, since: "yesterday" })).status, 400);
});

test("an older grant row that holds its actions as one string still reads (live 17 Dec: the page answered 503)", () => {
  const feed = decisionFeed({ rows: [row("agent.grant", "2026-12-14T08:30:12Z", { project: "nrct", phases: "uiux, release", actions: "phase.approve, phase.reject", expires: "7 days" }, { target: `agent:${AGENT}` })], youId: "you", agents: new Map([[AGENT, "Approval agent"]]) });
  assert.equal(feed[0].text, "Let Approval agent approve and reject on UI/UX design and Release of nrct for 7 days.");
});
