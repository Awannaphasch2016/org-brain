// Owner, 2026-12-10 (org-brain #449, step 1): an agent run can work for an
// Org Brain user who uses the web, with no Slack account. The tools check
// web:<orgId>:<userId> the way they check a Slack user id.
import assert from "node:assert/strict";
import test from "node:test";
import { resolveForwardedPrincipal } from "../node_modules/eve/dist/src/channel/forwarded-principal.js";
import { actorIdFromAuth, orgBrainUserFromAuth, planLoadProject, slackUserIdFromAuth } from "../lib/authz.mjs";
import { phaseDeciders, projectActors, projectStarters, webActorId } from "../lib/authorize.mjs";
import { actorFromDecision, forwardedOrgBrainPrincipal, forwardedPrincipal, phaseTrustedForwarders } from "../lib/phase-actor.mjs";
import { startPhaseAgent } from "../lib/phase-hop.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ORG = "11111111-1111-4111-8111-111111111111";
const USER = "22222222-2222-4222-8222-222222222222";
const PROJECT = "prj_D4lCsHuXRH1ZLAXvliq5BkCDHwbm";
const ISSUER = "https://oidc.vercel.com/anak2";
const forwarder = { authenticator: "oidc", issuer: ISSUER, principalId: `${ISSUER}:owner:anak2:project:org-brain:environment:production`, principalType: "runtime", subject: "x", attributes: { project_id: PROJECT, environment: "production" } };

async function inDeployment(run) {
  const before = { id: process.env.VERCEL_PROJECT_ID, env: process.env.VERCEL_ENV, target: process.env.VERCEL_TARGET_ENV };
  process.env.VERCEL_PROJECT_ID = PROJECT;
  process.env.VERCEL_ENV = "production";
  delete process.env.VERCEL_TARGET_ENV;
  try {
    return await run();
  } finally {
    for (const [key, value] of [["VERCEL_PROJECT_ID", before.id], ["VERCEL_ENV", before.env], ["VERCEL_TARGET_ENV", before.target]]) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test("a session started for an Org Brain user carries that user, and the agent accepts it", async () => {
  const calls = [];
  await startPhaseAgent({
    agent: "project-planner",
    message: "Call load_plan_workspace first.",
    actor: { webUserId: USER, orgId: ORG, channelId: null, threadTs: null },
    env: { VERCEL_URL: "factory.example" },
    auth: { authorization: "Bearer test" },
    fetchImpl: async (url, init) => {
      calls.push(JSON.parse(init.body));
      return { ok: true, async json() { return { sessionId: "s1", deliveryId: "d1" }; } };
    },
  });
  const forwarded = calls[0].forwardedPrincipal;
  assert.equal(forwarded.current.principalId, `orgbrain:${ORG}:${USER}`);
  const accepted = await inDeployment(() => resolveForwardedPrincipal({ trustedForwarders: phaseTrustedForwarders, forwarder, payload: { message: "x", forwardedPrincipal: forwarded } }));
  assert.equal(accepted.accepted, true);
  assert.deepEqual(orgBrainUserFromAuth(accepted.auth), { orgId: ORG, userId: USER });
  assert.equal(actorIdFromAuth(accepted.auth), webActorId(ORG, USER));
  assert.equal(slackUserIdFromAuth(accepted.auth), null, "an Org Brain user is never taken for a Slack user");
});

test("a forged Org Brain principal is refused", async () => {
  const good = forwardedOrgBrainPrincipal({ webUserId: USER, orgId: ORG }).current;
  const forged = { ...good, attributes: { ...good.attributes, org_brain_user_id: "33333333-3333-4333-8333-333333333333" } };
  const refused = await inDeployment(() => resolveForwardedPrincipal({ trustedForwarders: phaseTrustedForwarders, forwarder, payload: { message: "x", forwardedPrincipal: { current: forged } } }));
  assert.notEqual(refused.accepted, true);
  assert.throws(() => forwardedOrgBrainPrincipal({ webUserId: "nope", orgId: ORG }), /refuses/);
  assert.equal(forwardedPrincipal({ userId: "U0CFRUV378D", teamId: "T1" }).current.authenticator, "slack", "Slack users are unchanged");
});

test("the work after a web decision runs for the person who decided", () => {
  assert.deepEqual(actorFromDecision({ decidedBy: `web:${ORG}:${USER}` }, { channelId: "C1", threadTs: "1.0" }), { webUserId: USER, orgId: ORG, channelId: "C1", threadTs: "1.0" });
  assert.equal(actorFromDecision({ decidedBy: "slack:T1:U0CFRUV378D" }).userId, "U0CFRUV378D");
});

test("the tools' check accepts a web actor on the list and refuses one that isn't", () => {
  const me = webActorId(ORG, USER);
  assert.equal(planLoadProject({ userId: me, allowedUserIds: [me], projectAllowedUserIds: [me] }).denied, false);
  assert.equal(planLoadProject({ userId: me, allowedUserIds: ["U0CFRUV378D"], projectAllowedUserIds: ["U0CFRUV378D"] }).denied, true);
  assert.equal(planLoadProject({ userId: "web:not-a-uuid:x", allowedUserIds: ["web:not-a-uuid:x"], projectAllowedUserIds: ["web:not-a-uuid:x"] }).denied, true);
});

test("project members, starters and step approvers are listed by Slack id and by web id", async () => {
  const { store, anak, internal } = await platformFixture();
  const tenant = "T0CFZ4ZT20Z";
  const web = await store.createUser({ displayName: "Web Only" });
  await store.addMember({ orgId: internal.id, userId: web.id });
  await store.setJobRole({ orgId: internal.id, userId: web.id, role: "pm" });
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: tenant, channelId: "C1" });
  const project = await store.createProject({ orgId: internal.id, key: "acme", workflowDefinition: "iso", repository: "org/acme", createdBy: anak.id });
  await store.assignRole({ userId: web.id, role: "project_member", orgId: internal.id, projectId: project.id });
  await store.setPhaseApprovers({ orgId: internal.id, projectId: project.id, phase: "srs", userIds: [anak.id, web.id], rule: "any" });

  const members = await projectActors(store)({ projectKey: "acme", tenant });
  assert.ok(members.includes("U0CFRUV378D") && members.includes(webActorId(internal.id, anak.id)), "a Slack user is listed both ways");
  assert.ok(members.includes(webActorId(internal.id, web.id)), "a web-only member is listed by web id");
  const deciders = await phaseDeciders(store)({ projectKey: "acme", phase: "srs", tenant });
  assert.ok(deciders.includes(webActorId(internal.id, web.id)) && deciders.includes("U0CFRUV378D"));
  const starters = await projectStarters(store)({ tenant: "", orgId: internal.id });
  assert.ok(starters.includes(webActorId(internal.id, web.id)), "a web session finds its organisation's starters without a workspace");
});

test("the permission check takes a person by web id, in a web thread or a Slack channel", async () => {
  const { slackPolicy, authorizer } = await import("../lib/authorize.mjs");
  const { store, anak, internal } = await platformFixture();
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C1" });
  await store.createProject({ orgId: internal.id, key: "acme", workflowDefinition: "iso", repository: "org/acme", createdBy: anak.id });
  const policy = slackPolicy(authorizer(store));
  const me = webActorId(internal.id, anak.id);
  assert.equal((await policy({ teamId: "", channelId: "web:acme", userId: me, action: "thread.reply", projectId: "acme" })).allowed, true);
  assert.equal((await policy({ teamId: "T0CFZ4ZT20Z", channelId: "C1", userId: me, action: "thread.reply", projectId: "acme" })).allowed, true);
  assert.equal((await policy({ teamId: "", channelId: "web:acme", userId: webActorId(internal.id, "33333333-3333-4333-8333-333333333333"), action: "thread.reply", projectId: "acme" })).allowed, false, "a web id of nobody here");
});
