import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { DEFAULT_GATE_APPROVER_SLACK_ID } from "../lib/gate-actions.mjs";
import { buildIndex, loadEntries } from "../scripts/knowledge-entries.mjs";

const repoRoot = new URL("..", import.meta.url).pathname;
const read = async (path) => JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), "utf8"));

test("company.json records the gate approver pinned in code and the manifest's allowlists", async () => {
  const company = await read("knowledge/company.json");
  const manifest = await read("knowledge/manifest.json");
  assert.equal(company.gateApproverSlackId, DEFAULT_GATE_APPROVER_SLACK_ID);
  assert.equal(company.owner.slackId, manifest.agent.knowledgeOwnerSlackId);
  assert.deepEqual(company.allowedChannelIds, manifest.agent.allowedChannelIds);
  assert.deepEqual(company.allowedUserIds, manifest.agent.allowedUserIds);
});

test("the decision register is complete, dated, and records what each decision replaced", async () => {
  const { entries } = await loadEntries({ repoRoot });
  const decisions = buildIndex(entries).entries.filter((entry) => entry.class === "decision");
  assert.deepEqual(decisions.map((entry) => entry.id), Array.from({ length: decisions.length }, (_, index) => `CD-${String(index + 1).padStart(3, "0")}`));
  for (const decision of decisions) assert.equal(decision.decidedBy, DEFAULT_GATE_APPROVER_SLACK_ID, decision.id);
  const byId = new Map(decisions.map((entry) => [entry.id, entry]));
  assert.equal(byId.get("CD-003").status, "superseded");
  assert.equal(byId.get("CD-003").supersededBy, "CD-005");
  // The owner's decisions D-1 to D-5 and OD-1 to OD-8 each have a record.
  const cited = new Set(decisions.flatMap((entry) => entry.sources));
  for (const id of ["D-1", "D-2", "D-3", "D-4", "D-5", "OD-1", "OD-2", "OD-3", "OD-4", "OD-5", "OD-6", "OD-7", "OD-8"]) {
    assert.ok(cited.has(id), `${id} has no decision record`);
  }
});
