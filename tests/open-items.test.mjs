import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { keptOpenItemsFile, openItemsFile } from "../lib/github.mjs";
import {
  addOpenItem,
  annotateGateCards,
  assertOpenItemsResolved,
  DEFAULTS_CATALOGUE,
  itemsDueAt,
  openItemsSection,
  parseOpenItems,
  registerLosses,
  resolveOpenItem,
  seedOpenItems,
  validateOpenItems,
} from "../lib/open-items.mjs";
import { gateFailureText, handleGateClick, renderGateCard } from "../lib/slack-gate.mjs";
import { signSlackRequest } from "../lib/slack-signature.mjs";
import { gateGithub, pullFixture } from "./gate-harness.mjs";

const ANAK = "U0CFRUV378D";
const HEAD = "a".repeat(40);
const AGENTS = ["tor", "project-planner", "specification", "architecture", "planning", "implementation", "tester", "acceptance", "release", "closure"];

test("setup seeds the register from the defaults catalogue, all open, with proposals", () => {
  const seeded = seedOpenItems("demo");
  const checked = validateOpenItems(seeded);
  assert.deepEqual(checked.errors, []);
  assert.equal(checked.items.length, DEFAULTS_CATALOGUE.length);
  assert.ok(checked.items.every((item) => item.status === "open" && item.raisedIn === "setup"));
  const hosting = checked.items.find((item) => /UAT environment is hosted/.test(item.summary));
  assert.equal(hosting.neededBy, "architecture");
  assert.match(hosting.proposed, /Vercel/);
  assert.ok(checked.items.some((item) => item.neededBy === "project-plan" && /production deployment/.test(item.summary)));
});

test("an item is due at the gate of the phase that needs it and at every later gate", () => {
  const items = parseOpenItems(seedOpenItems("demo"));
  assert.deepEqual(itemsDueAt(items, "tor"), []);
  assert.ok(itemsDueAt(items, "project-plan").every((item) => item.neededBy === "project-plan"));
  assert.ok(itemsDueAt(items, "srs").some((item) => item.neededBy === "srs"));
  assert.equal(itemsDueAt(items, "srs").some((item) => item.neededBy === "architecture"), false);
  assert.equal(itemsDueAt(items, "closure").length, items.length);
  assert.deepEqual(itemsDueAt(items, "setup"), []);
});

test("only a person resolves an item, with the decision, their Slack id, and the date", () => {
  const seeded = seedOpenItems("demo");
  assert.throws(() => resolveOpenItem(seeded, "demo", { id: "OI-005", decision: "Node 24", decidedBy: "agent", on: "2026-12-01" }), /only by a person/);
  assert.throws(() => resolveOpenItem(seeded, "demo", { id: "OI-005", decision: " ", decidedBy: ANAK, on: "2026-12-01" }), /needs the decision/);
  const resolved = resolveOpenItem(seeded, "demo", { id: "OI-005", decision: "Node 24 | LTS", decidedBy: ANAK, on: "2026-12-01" });
  assert.equal(resolved.item.decision, "Node 24, LTS");
  assert.equal(resolved.item.decidedBy, `${ANAK} 2026-12-01`);
  assert.deepEqual(validateOpenItems(resolved.text).errors, []);

  const added = addOpenItem(resolved.text, "demo", { neededBy: "uat", summary: "Client feedback channel", raisedIn: "srs" });
  assert.equal(added.item.id, `OI-${String(DEFAULTS_CATALOGUE.length + 1).padStart(3, "0")}`);
  assert.throws(() => addOpenItem(resolved.text, "demo", { neededBy: "later", summary: "x" }), /unknown phase/);

  const forged = resolved.text.replace(`decided-by: ${ANAK} 2026-12-01`, "decided-by: the agent");
  assert.ok(validateOpenItems(forged).errors.includes("OI-005 is resolved without decided-by (the deciding person's Slack id and the date)"));
  assert.ok(validateOpenItems(`${resolved.text}- OI-099 broken line\n`).errors.includes("a line starting with - OI- is not in the register format"));
  assert.throws(() => openItemsFile("demo", forged), /Refusing the open-items register/);
  assert.deepEqual(openItemsFile("demo", resolved.text).map((file) => file.path), ["projects/demo/open-items.md"]);
  assert.deepEqual(openItemsFile("demo", ""), []);
});

test("the gate card shows the items due by its gate", async () => {
  const seeded = seedOpenItems("demo");
  assert.match(openItemsSection(seeded, "project-plan"), /Open items due by this gate: 3\.\* Approve is refused until they are resolved/);
  assert.match(openItemsSection(seeded, "tor"), /Open items due by this gate:\* none\.\nOpen for later gates: 11\./);
  assert.equal(openItemsSection(null, "tor"), null);
  const card = renderGateCard({ projectId: "demo", stage: "architecture", repo: "o/r", pr: 12, headSha: HEAD });
  const reads = [];
  const [annotated] = await annotateGateCards([card], async (target) => {
    reads.push(target);
    return seeded;
  });
  assert.deepEqual(reads, [{ stage: "architecture", pr: 12, headSha: HEAD, projectId: "demo" }]);
  const at = annotated.blocks.findIndex((block) => block.type === "actions");
  assert.match(annotated.blocks[at - 1].text.text, /OI-008 Where the UAT environment is hosted \(proposed: Vercel preview deployment \(D-1\)\)/);
  const [untouched] = await annotateGateCards([card], async () => null);
  assert.deepEqual(untouched, card);
  const [failed] = await annotateGateCards([card], async () => {
    throw new Error("GitHub down");
  });
  assert.deepEqual(failed, card);
});

test("an Approve is refused, and nothing recorded, while an item due by the gate is open", async () => {
  const seeded = seedOpenItems("demo");
  const read = async () => seeded;
  await assert.rejects(() => assertOpenItemsResolved(read, { projectId: "demo", stage: "project-plan", ref: HEAD }), /^Error: approval refused: open items due by the project-plan gate are not resolved: OI-001/);
  await assertOpenItemsResolved(read, { projectId: "demo", stage: "tor", ref: HEAD });
  await assertOpenItemsResolved(async () => null, { projectId: "demo", stage: "closure", ref: HEAD });
  await assertOpenItemsResolved(read, { projectId: "demo", stage: "setup", ref: HEAD });
  assert.match(gateFailureText("approval refused: open items due by the srs gate are not resolved: OI-004 Users"), /^Gate did not record the approval: .*Answer them in this thread/);

  const harness = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: "c".repeat(40) }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }] },
    contents: { [`${HEAD}:projects/demo/open-items.md`]: seeded },
  });
  const now = Date.parse("2026-11-14T08:00:00.000Z");
  const value = JSON.stringify({ projectId: "demo", stage: "project-plan", pr: 12, headSha: HEAD, action: "approve", repo: "o/r" });
  const timestamp = String(Math.floor(now / 1000));
  await assert.rejects(
    () =>
      handleGateClick({
        actionId: "gate:approve",
        value,
        actor: { id: ANAK, isBot: false, teamId: "T0TEAM" },
        channelId: "C0CG6SG8PNW",
        messageTs: "1700000000.000100",
        threadTs: "1700000000.000100",
        ciWait: { timeoutMs: 0 },
        rawBody: value,
        requestTimestamp: timestamp,
        signature: signSlackRequest({ signingSecret: "s", timestamp, rawBody: value }),
        now,
        env: { SLACK_SIGNING_SECRET: "s" },
        client: harness.client,
        allowedUserIds: [ANAK],
        allowedChannelIds: ["C0CG6SG8PNW"],
        loadProjectUsers: async () => [ANAK],
      }),
    /approval refused: open items due by the project-plan gate/,
  );
  assert.equal((harness.state.comments[12] ?? []).length, 0);
  assert.equal(harness.state.merges.length, 0);
});

test("every phase agent has the same open_items tool and is told to use it", async () => {
  const first = await readFile(`agents/${AGENTS[0]}/agent/tools/open_items.ts`, "utf8");
  for (const agent of AGENTS) {
    assert.equal(await readFile(`agents/${agent}/agent/tools/open_items.ts`, "utf8"), first, agent);
    assert.match(await readFile(`agents/${agent}/agent/instructions.md`, "utf8"), /## Open items/, agent);
  }
  assert.match(first, /factoryConfig\.allowedUserIds\.includes\(input\.decidedBy\)/);
});

test("every phase pull request tool commits the register", async () => {
  const tools = {
    tor: "create_tor_pull_request",
    "project-planner": "create_project_plan_pull_request",
    specification: "create_srs_pull_request",
    architecture: "create_architecture_pull_request",
    planning: "create_issue_plan_pull_request",
    implementation: "create_build_pull_request",
    tester: "create_test_pull_request",
    acceptance: "create_uat_pull_request",
    release: "create_release_pull_request",
    closure: "create_closure_pull_request",
  };
  for (const [agent, tool] of Object.entries(tools)) {
    assert.match(await readFile(`agents/${agent}/agent/tools/${tool}.ts`, "utf8"), /openItems: await readRegisterFrom\(sandbox, projectId\)/, tool);
  }
});

test("an SRS with many users must say how accounts are created, real or simulated, and verify it (D-5)", async () => {
  const { accountProvisioningErrors } = await import("../lib/srs-validate.mjs");
  const base = "# Scope\n\nUsers: multiple\n\n# Functional Requirements\n\n### FR-001\n\nThe application shall let a team member create a task.\n\nSource: IS-001\n";
  const provisioning = "\n### FR-002\n\nThe application shall let an administrator invite a team member.\n\nSource: IS-006\nAccount provisioning: invitation by an administrator\nAccount type: real\n";
  const verifies = "\n# Acceptance Criteria\n\n### AC-001\n\nAn invited member can sign in.\n\nVerifies: FR-002\n";
  assert.deepEqual(accountProvisioningErrors(base + provisioning + verifies), []);
  assert.deepEqual(accountProvisioningErrors("# Scope\n\nUsers: single\n"), []);
  assert.deepEqual(accountProvisioningErrors("# Scope\n\nA team.\n"), ["the SRS must state Users: single or Users: multiple (under Scope, with the actors)"]);
  assert.deepEqual(accountProvisioningErrors(base + verifies), ["Users: multiple needs a functional requirement with Account provisioning: how user accounts are created and made available"]);
  assert.deepEqual(accountProvisioningErrors(base + provisioning.replace("Account type: real", "Account type: maybe") + verifies), ["FR-002 must give Account type: real, simulated, or both"]);
  assert.deepEqual(accountProvisioningErrors(base + provisioning.replace("Account type: real", "Account type: simulated") + verifies), []);
  assert.deepEqual(accountProvisioningErrors(base + provisioning + verifies.replace("FR-002", "FR-001")), ["no acceptance criterion verifies account provisioning (FR-002)"]);
  const item = parseOpenItems(seedOpenItems("demo")).find((entry) => entry.neededBy === "srs");
  assert.match(item.summary, /how user accounts are created and made available/);
  assert.ok(parseOpenItems(seedOpenItems("demo")).some((entry) => entry.neededBy === "architecture" && /provisioned in UAT and in production/.test(entry.summary)));
});

test("a pull request may add and resolve items, never drop or replace the project's existing ones", async () => {
  // Live 2026-11-30 (pull request #167): the architecture agent had no
  // register in its workspace, started a new one, and its pull request
  // replaced eleven items with four.
  const base = seedOpenItems("demo");
  const fresh = addOpenItem("", "demo", { neededBy: "architecture", summary: "Runtime and version", raisedIn: "architecture" }).text;
  assert.match(registerLosses(base, fresh).join("; "), /OI-001 was replaced by a different item; OI-002 is missing/);

  const added = addOpenItem(base, "demo", { neededBy: "architecture", summary: "Web framework", raisedIn: "architecture" }).text;
  const resolved = resolveOpenItem(added, "demo", { id: "OI-001", decision: "The PM", decidedBy: ANAK, on: "2026-11-30" }).text;
  assert.deepEqual(registerLosses(base, resolved), []);
  // A recorded decision cannot be rewritten or reopened later.
  const rewritten = resolved.replace("decision: The PM", "decision: Someone else");
  assert.match(registerLosses(resolved, rewritten).join(), /OI-001 had its recorded decision changed/);
  assert.deepEqual(registerLosses("", base), []);

  const client = { owner: "o", repo: "r", request: async (method, path) => (path.includes("/contents/") ? { encoding: "base64", content: Buffer.from(base).toString("base64"), type: "file" } : null) };
  await assert.rejects(() => keptOpenItemsFile(client, { projectId: "demo", baseBranch: "main", openItems: fresh }), /does not keep the project's existing items .*Load the project's register first/);
  assert.equal((await keptOpenItemsFile(client, { projectId: "demo", baseBranch: "main", openItems: resolved })).length, 1);
  assert.deepEqual(await keptOpenItemsFile(client, { projectId: "demo", baseBranch: "main", openItems: "" }), []);
});

test("every phase loader puts the register in the agent's workspace", async () => {
  const { readdir } = await import("node:fs/promises");
  for (const agent of AGENTS) {
    const tools = (await readdir(`agents/${agent}/agent/tools`)).filter((name) => /^load.*\.ts$/.test(name));
    assert.ok(tools.length > 0, agent);
    for (const tool of tools) {
      const text = await readFile(`agents/${agent}/agent/tools/${tool}`, "utf8");
      // Either every project file is written, or the register is written by name.
      assert.match(text, /writeLoadedFiles\(|Object\.entries\(|REGISTER_FILE/, `${agent}/${tool}`);
    }
  }
});
