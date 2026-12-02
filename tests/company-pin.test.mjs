import assert from "node:assert/strict";
import test from "node:test";
import { openItemsSection, parseOpenItems, resolveOpenItem, seedOpenItems } from "../lib/open-items.mjs";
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
  assert.match(card, new RegExp(`• ${runtime.id} .*: Node 24 \\(company default confirmed\\)`));
  assert.match(card, new RegExp(`• ${storage.id} .*: SQLite on a mounted volume \\(changed from the company default\\)`));
  assert.match(card, /\*Company defaults changed for this project: 1\.\*/);
  // A later gate's card still shows the change.
  assert.match(openItemsSection(text, "uat"), new RegExp(`• ${storage.id}: SQLite on a mounted volume \\(default was: Neon`));
});
