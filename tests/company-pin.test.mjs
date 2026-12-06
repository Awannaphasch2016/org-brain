import assert from "node:assert/strict";
import test from "node:test";
import { decisionCounts, decisionsSection, openItemsSection, parseOpenItems, resolveOpenItem, seedOpenItems } from "../lib/open-items.mjs";
import { renderStarterProjectYaml } from "../lib/project-setup.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";

const ANAK = "U0CFRUV378D";
const SHA = "a".repeat(40);
const starter = (extra = {}) => renderStarterProjectYaml({
  id: "demo", title: "Demo", uploader: `slack:T0CFZ4ZT20Z:${ANAK}`, uploadedAt: "2026-12-01T00:00:00.000Z",
  slackFileId: "msg:C0CG6SG8PNW:1.2", sourceSha256: "b".repeat(64), mediaType: "text/markdown", ...extra,
});

test("setup records the version of the organizational brain the project started from", () => {
  const pinned = parseSimpleYaml(starter({ knowledgeCommit: SHA }));
  assert.equal(pinned.companyKnowledge.commit, SHA);
  assert.deepEqual(pinned.authorization.allowedSlackUserIds, [ANAK]);
  assert.equal(parseSimpleYaml(starter()).companyKnowledge, undefined, "no pin when the commit is unknown");
  assert.equal(parseSimpleYaml(starter({ knowledgeCommit: "main" })).companyKnowledge, undefined);
});

test("a resolved default says whether the person confirmed or changed it, and every card lists the changes", () => {
  const seeded = seedOpenItems("demo");
  const items = parseOpenItems(seeded);
  const runtime = items.find((item) => /^Runtime/.test(item.summary));
  const storage = items.find((item) => /stores its data/.test(item.summary));
  const signIn = items.find((item) => /^Sign-in provider/.test(item.summary));
  let text = resolveOpenItem(seeded, "demo", { id: runtime.id, decision: runtime.proposed, decidedBy: ANAK, on: "2026-12-01" }).text;
  text = resolveOpenItem(text, "demo", { id: storage.id, decision: "SQLite on a mounted volume", decidedBy: ANAK, on: "2026-12-01" }).text;
  text = resolveOpenItem(text, "demo", { id: signIn.id, decision: "Email and password", decidedBy: ANAK, on: "2026-12-01" }).text;
  const after = new Map(parseOpenItems(text).map((item) => [item.id, item]));
  assert.equal(after.get(runtime.id).default, "confirmed");
  assert.equal(after.get(storage.id).default, "changed");
  assert.equal(after.get(signIn.id).default, null, "no company default, so neither");
  assert.match(text, new RegExp(`- ${storage.id} \\| needed-by: architecture \\| resolved \\| .* \\| default: changed$`, "m"));
  const card = openItemsSection(text, "architecture");
  // L-112: the card carries counts; the list is one click away.
  const decided = decisionCounts(text, "architecture");
  assert.equal(decided.changed, 1);
  assert.ok(decided.confirmed >= 1);
  assert.ok(decided.none >= 1);
  assert.match(card, new RegExp(`\\*Decisions for this gate: ${decided.total}\\*  ·  1 recorded as changed from the company default  ·  ${decided.confirmed} confirmed the company default  ·  ${decided.none} had no default`));
  assert.doesNotMatch(card, /SQLite on a mounted volume/);
  assert.match(card, new RegExp(`Company defaults changed in this project so far: 1 \\(${storage.id}\\)\\.`));
  // The full list, for the phase document, says each outcome in words.
  const list = decisionsSection(text, "architecture");
  assert.match(list, /^## Decisions for this gate\n/);
  assert.match(list, new RegExp(`- \\*\\*${runtime.id}\\*\\* \\(company default confirmed\\): .*\\*\\*Decision:\\*\\* Node 24`));
  assert.match(list, new RegExp(`- \\*\\*${storage.id}\\*\\* \\(recorded as changed from the company default\\): .*SQLite on a mounted volume\\. The default was: Neon`));
  assert.match(list, new RegExp(`- \\*\\*${signIn.id}\\*\\* \\(no company default\\)`));
  // A later gate's card still counts the change.
  assert.match(openItemsSection(text, "uat"), new RegExp(`Company defaults changed in this project so far: 1 \\(${storage.id}\\)`));
});
