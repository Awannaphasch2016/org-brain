// The per-organisation Vercel cost (issue #484): an organisation sees its own
// apps in full and its share of the shared platform, split per billing day by
// its share of the model-call cost; other Vercel projects never show.
import assert from "node:assert/strict";
import test from "node:test";
import { getInfraCosts } from "../lib/web-api.mjs";
import { billingDayOf, sharedProjects, sharesByDay, usageFromCharges } from "../lib/vercel-usage.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const as = (externalId) => ({ identity: { provider: "clerk", tenant: ISSUER, externalId } });
const D10 = "2026-12-10T08:00:00.000Z";
const D11 = "2026-12-11T08:00:00.000Z";
const PLATFORM = "platform-app";
const shared = [PLATFORM, "org-brain-ui"];

function chargesFor(rows) {
  return rows
    .map(([day, project, usd, category = "Usage"]) =>
      JSON.stringify({ ChargeCategory: category, ChargePeriodStart: day, ListCost: usd, BilledCost: 0, Tags: project ? { ProjectName: project } : null, BillingPeriodStart: "2026-12-05T08:00:00.000Z", BillingPeriodEnd: "2027-01-05T08:00:00.000Z" }),
    )
    .join("\n");
}

async function setup(rows) {
  const fixture = await platformFixture();
  const { store, internal, client, anak } = fixture;
  const pat = await store.createUser({ displayName: "Pat" });
  await store.addMember({ orgId: internal.id, userId: pat.id });
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  await store.linkIdentity({ userId: pat.id, provider: "clerk", tenant: ISSUER, externalId: "user_pat" });
  await store.createProject({ orgId: internal.id, key: "lunch-poll", workflowDefinition: "iso-29110", repository: "org/lunch-poll", createdBy: anak.id });
  await store.createProject({ orgId: client.id, key: "client-site", workflowDefinition: "iso-29110", repository: "org/client-site", createdBy: anak.id });
  const call = (fields) => store.recordModelCall({ model: "deepseek/x", agent: "implementation", inputTokens: 100, outputTokens: 10, workflow: "iso-29110", ...fields });
  // Dec 10's billing day: internal spent 3, client 1, so internal takes 75%.
  await call({ projectKey: "lunch-poll", organization: internal.key, costUsd: 3, at: "2026-12-10T12:00:00Z" });
  await call({ projectKey: "client-site", organization: client.key, costUsd: 1, at: "2026-12-11T07:59:00Z" });
  // Dec 11's billing day: only client works.
  await call({ projectKey: "client-site", organization: client.key, costUsd: 2, at: "2026-12-11T09:00:00Z" });
  const text = chargesFor(rows);
  let reads = 0;
  const readVercel = async () => {
    reads += 1;
    return usageFromCharges(text);
  };
  return { ...fixture, pat, readVercel, reads: () => reads };
}

const ROWS = [
  [D10, PLATFORM, 4],
  [D10, "org-brain-ui", 0.8],
  [D10, "iso-lunch-poll", 0.5],
  [D10, "iso-client-site", 0.25],
  [D10, "forma", 9],
  [D10, null, 0.645, "Purchase"],
  [D11, PLATFORM, 1],
];

test("an organisation gets its own apps in full and its share of the shared platform", async () => {
  const { store, internal, readVercel } = await setup(ROWS);
  const answer = await getInfraCosts(store, as("user_anak"), { orgId: internal.id, now: "2026-12-11T10:00:00Z", readVercel, shared });
  assert.equal(answer.status, 200);
  const body = answer.body;
  assert.equal(body.periodStart, "2026-12-05T08:00:00.000Z");
  assert.deepEqual(body.ownApps, [{ vercelProject: "iso-lunch-poll", usd: 0.5 }]);
  assert.deepEqual(body.shared.map((row) => [row.vercelProject, row.poolUsd, row.sharePct, row.usd]), [
    [PLATFORM, 5, 60, 3],
    ["org-brain-ui", 0.8, 75, 0.6],
  ]);
  assert.equal(body.totalUsd, 4.1, "0.5 own + 75% of 4.8 on Dec 10, nothing of Dec 11 where only the client worked");
  assert.deepEqual(body.days, [{ day: D10, usd: 4.1 }, { day: D11, usd: 0 }]);
  assert.ok(!JSON.stringify(body).includes("forma"), "a project of no organisation is never shown");
  assert.equal(body.unattributed.vercelProjects, 0);
  assert.equal(body.basis, "allocated");
});

test("each call keeps a reading of the open day, at most one every five minutes, and fits a rate", async () => {
  const { store, client, readVercel } = await setup(ROWS);
  const first = await getInfraCosts(store, as("user_anak"), { orgId: client.id, now: "2026-12-11T10:00:00Z", readVercel, shared });
  assert.deepEqual(first.body.readings, [{ at: "2026-12-11T10:00:00.000Z", usd: first.body.totalUsd }]);
  assert.equal(first.body.fit, null, "one reading draws no line");
  await getInfraCosts(store, as("user_anak"), { orgId: client.id, now: "2026-12-11T10:02:00Z", readVercel, shared });
  const later = await getInfraCosts(store, as("user_anak"), { orgId: client.id, now: "2026-12-11T11:00:00Z", readVercel, shared });
  assert.equal(later.body.readings.length, 2, "the 10:02 call came too soon after 10:00 to keep");
  assert.ok(later.body.fit && typeof later.body.fit.usdPerHour === "number");
});

test("only an organization admin sees it, and Vercel trouble is a 503", async () => {
  const { store, internal, readVercel } = await setup(ROWS);
  assert.equal((await getInfraCosts(store, as("user_pat"), { orgId: internal.id, readVercel, shared })).status, 403);
  assert.equal((await getInfraCosts(store, as("user_anak"), { orgId: internal.id, readVercel: null, shared })).status, 503);
  const broken = async () => {
    throw new Error("down");
  };
  assert.equal((await getInfraCosts(store, as("user_anak"), { orgId: internal.id, readVercel: broken, shared })).status, 503);
  assert.equal((await getInfraCosts(store, as("user_anak"), { orgId: internal.id, since: "soon", readVercel, shared })).status, 400);
});

test("billing days run 08:00 to 08:00 UTC, and a day without cost is split by tokens", () => {
  assert.equal(billingDayOf("2026-12-11T07:59:00Z"), D10);
  assert.equal(billingDayOf("2026-12-11T08:00:00Z"), D11);
  const shares = sharesByDay([
    { day: D10, organization: "a", costUsd: 0, tokens: 30 },
    { day: D10, organization: "b", costUsd: 0, tokens: 10 },
  ]);
  assert.deepEqual(shares[D10], { a: 0.75, b: 0.25 });
});

test("the platform's projects come from settings, else from Vercel's own address for this app", () => {
  assert.deepEqual(sharedProjects({ PLATFORM_VERCEL_PROJECTS: "a, b" }), ["a", "b"]);
  assert.deepEqual(sharedProjects({ VERCEL_PROJECT_PRODUCTION_URL: "platform-app.vercel.app" }), ["platform-app", "org-brain-ui"]);
});
