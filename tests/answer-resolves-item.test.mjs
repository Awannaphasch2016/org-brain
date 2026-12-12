// Org-brain-ui #122: an answer given during a step settles the open item it
// was asked about, so the gate card does not list it again.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { toAnswerWithResponder, webDeciderFromResponder } from "../lib/ask-answer.mjs";
import { addOpenItem, itemsDueAt, parseOpenItems, renderOpenItems, resolveOpenItem } from "../lib/open-items.mjs";

const ORG = "11111111-1111-1111-1111-111111111111";
const USER = "22222222-2222-2222-2222-222222222222";

test("an answer names who decided: a Slack id, or a web user's id", () => {
  assert.equal(toAnswerWithResponder({ status: "answered", optionId: "Asia/Bangkok", responder: { id: "slack:T1:U0CFRUV378D" } }).decider, "U0CFRUV378D");
  assert.equal(toAnswerWithResponder({ status: "answered", text: "Asia/Bangkok", responder: { id: `orgbrain:${ORG}:${USER}` } }).decider, `web:${ORG}:${USER}`);
  assert.equal(webDeciderFromResponder({ id: "service:x" }), null);
});

test("a web user's answer resolves an item, and the register stays valid", () => {
  const start = addOpenItem(renderOpenItems("plants", []), "plants", { neededBy: "srs", summary: "Both admins forgot the password: what then?" });
  const resolved = resolveOpenItem(start.text, "plants", { id: start.item.id, decision: "The delivery team sets a new one at the host", decidedBy: `web:${ORG}:${USER}`, on: "2026-12-12" });
  assert.equal(itemsDueAt(parseOpenItems(resolved.text), "srs").length, 0, "nothing left due at the SRS gate");
  assert.match(resolved.text, new RegExp(`web:${ORG}:${USER} 2026-12-12`));
});

test("the SRS writer's ask_question resolves the item it settles", async () => {
  const tool = await readFile(new URL("../agents/specification/agent/subagents/srs-writer/tools/ask_question.ts", import.meta.url), "utf8");
  assert.match(tool, /openItem:/);
  assert.match(tool, /resolveOpenItem\(/);
  const instructions = await readFile(new URL("../agents/specification/agent/subagents/srs-writer/instructions.md", import.meta.url), "utf8");
  assert.match(instructions, /pass it to `ask_question` as `openItem`/);
});
