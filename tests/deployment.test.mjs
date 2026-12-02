// Owner, 2026-12-02: each project ISO Workflows builds decides where it is
// hosted. Vercel is the company default (CD-004), not a constraint, and the
// thread says where every project runs, whatever its host.
import assert from "node:assert/strict";
import test from "node:test";
import { deploymentOnApproval, deploymentPlan, hostingLine, hostOf } from "../lib/deployment.mjs";

const MERGE = "b62a8858bcfa244cef0c7f01cd3651fd5391df14";

function architecture(rows) {
  const all = {
    Runtime: "Node.js 24",
    Framework: "Next.js 15",
    "UAT hosting": "Vercel preview deployment",
    "Release hosting": "Vercel production deployment",
    "Install command": "`npm ci`",
    "Build command": "`npm run build`",
    "Start command": "`npm run start`",
    ...rows,
  };
  return ["### Technology decisions", "", "| Decision | Choice | Decided by |", "| --- | --- | --- |", ...Object.entries(all).map(([decision, choice]) => `| ${decision} | ${choice} | U0CFRUV378D 2026-12-02 |`), ""].join("\n");
}

test("the deployment plan comes from the architecture's own rows, whatever the host", () => {
  assert.deepEqual(deploymentPlan(architecture({})), {
    uat: { choice: "Vercel preview deployment", host: "vercel" },
    release: { choice: "Vercel production deployment", host: "vercel" },
    framework: "Next.js 15",
    install: "npm ci",
    build: "npm run build",
    start: "npm run start",
  });
  const elsewhere = deploymentPlan(architecture({ "UAT hosting": "Render web service", "Release hosting": "The customer's own servers", "Build command": "none" }));
  assert.deepEqual(elsewhere.uat, { choice: "Render web service", host: "other" });
  assert.deepEqual(elsewhere.release, { choice: "The customer's own servers", host: "other" });
  assert.equal(elsewhere.build, null);
  assert.equal(hostOf("none"), "none");
  assert.equal(hostOf(""), "none");
  assert.equal(deploymentPlan("# Architecture\n"), null);
});

test("the hosting line says where UAT and the release run, and who deploys them", () => {
  assert.equal(
    hostingLine("demo", deploymentPlan(architecture({}))),
    "Hosting for `demo`: UAT: Vercel preview deployment, deployed by ISO Workflows; release: Vercel production deployment, deployed by ISO Workflows.",
  );
  assert.equal(
    hostingLine("demo", deploymentPlan(architecture({ "Release hosting": "The customer's own servers" }))),
    "Hosting for `demo`: UAT: Vercel preview deployment, deployed by ISO Workflows; release: The customer's own servers, not deployed by ISO Workflows: the team deploys it and records the production link in the open-items register.",
  );
  assert.match(hostingLine("demo", deploymentPlan(architecture({ "UAT hosting": "none" }))), /UAT: none recorded, so nothing is deployed/);
  assert.match(hostingLine("demo", null), /no Technology decisions table, so ISO Workflows deploys nothing/);
});

test("after the plan and the release are approved, every project's thread says where it runs, and only a platform host is acted on", async () => {
  const calls = [];
  const vercel = async (input) => (calls.push(input), `Vercel did ${input.decision.stage}.`);
  const reads = [];
  const onApproved = (text, hosts) => deploymentOnApproval({ createClient: async () => ({}), readText: async (client, path, ref) => (reads.push({ path, ref }), text), hosts });

  const onVercel = onApproved(architecture({}), { vercel });
  assert.equal(await onVercel({ decision: { stage: "planning", projectId: "demo" }, mergeCommit: MERGE }), `${hostingLine("demo", deploymentPlan(architecture({})))}\nVercel did planning.`);
  assert.deepEqual(reads[0], { path: "projects/demo/docs/architecture.md", ref: MERGE });
  assert.match(await onVercel({ decision: { stage: "release", projectId: "demo" }, mergeCommit: MERGE }), /\nVercel did release\.$/);
  assert.equal(calls[0].plan.build, "npm run build");
  assert.equal(await onVercel({ decision: { stage: "srs", projectId: "demo" }, mergeCommit: MERGE }), null, "other gates say nothing");
  assert.equal(await onVercel({ decision: { stage: "release", projectId: "demo" }, mergeCommit: null }), null, "nothing merged: nothing to deploy");

  // Hosted elsewhere: the line is posted, and Vercel is never called.
  calls.length = 0;
  const elsewhere = onApproved(architecture({ "UAT hosting": "Render web service", "Release hosting": "Render web service" }), { vercel });
  const line = await elsewhere({ decision: { stage: "release", projectId: "demo" }, mergeCommit: MERGE });
  assert.match(line, /^Hosting for `demo`: UAT: Render web service, not deployed by ISO Workflows/);
  assert.equal(line.includes("\n"), false);
  assert.equal(calls.length, 0);

  // UAT on Vercel, release elsewhere: the release Approve deploys nothing.
  const split = onApproved(architecture({ "Release hosting": "The customer's own servers" }), { vercel });
  assert.doesNotMatch(await split({ decision: { stage: "release", projectId: "demo" }, mergeCommit: MERGE }), /Vercel did/);
  assert.match(await split({ decision: { stage: "planning", projectId: "demo" }, mergeCommit: MERGE }), /\nVercel did planning\.$/);

  // On Vercel, but the platform has no Vercel token: say so instead of staying silent.
  const unconnected = onApproved(architecture({}), {});
  assert.match(await unconnected({ decision: { stage: "planning", projectId: "demo" }, mergeCommit: MERGE }), /\nVercel is not connected to ISO Workflows \(no token\), so nothing was set up or deployed there\./);
});
