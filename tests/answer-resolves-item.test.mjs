// Org-brain-ui #122: an answer given during a step settles the open item it
// was asked about, so the gate card does not list it again.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { toAnswerWithResponder, webDeciderFromResponder } from "../lib/ask-answer.mjs";
import { srsUnitInput, revisionDecisionLine } from "../lib/srs-unit-core.mjs";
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
  assert.match(tool, /resolveAnsweredItem\(ctx, input\.openItem/);
  const instructions = await readFile(new URL("../agents/specification/agent/subagents/srs-writer/instructions.md", import.meta.url), "utf8");
  assert.match(instructions, /pass it to `ask_question` as `openItem`/);
});

test("every phase agent's ask_question resolves the item it settles", async () => {
  // The shared tool, which each phase agent and the Architecture writer re-export.
  const tool = await readFile(new URL("../lib/tools/ask_question.ts", import.meta.url), "utf8");
  assert.match(tool, /openItem:/);
  assert.match(tool, /resolveAnsweredItem\(ctx, input\.openItem/);
  const step = await readFile(new URL("../lib/tools/resolve-open-item.ts", import.meta.url), "utf8");
  assert.match(step, /"use step"/);
  assert.match(step, /resolveOpenItem\(/);
  const instructions = await readFile(new URL("../agents/architecture/agent/subagents/architecture-writer/instructions.md", import.meta.url), "utf8");
  assert.match(instructions, /pass it to `ask_question` as `openItem`/);
});

test("a revision tells the writer who the approver is, so a decision in the reason is recorded", async () => {
  // Live 12 Dec 2026 (org-brain-ui #122): "Amend OI-027" in a Request revision
  // reason changed the document, but the item stayed open and blocked Approve.
  const web = `web:${ORG}:${USER}`;
  assert.match(revisionDecisionLine("U0CFRUV378D"), /open_items resolve and decidedBy U0CFRUV378D/);
  assert.match(revisionDecisionLine(web), new RegExp(`decidedBy ${web}`));
  assert.equal(revisionDecisionLine(null), "");
  assert.equal(revisionDecisionLine("someone"), "", "an id the register would refuse is never offered");
  const input = srsUnitInput({ projectId: "plants", branch: "b", revisionReason: "OI-019: the delivery team resets it", pullNumber: 6, approver: "U0CFRUV378D" });
  assert.match(input, /requested a revision of the SRS: OI-019[^\n]*\nThe approver who requested it is U0CFRUV378D\./);
  assert.doesNotMatch(srsUnitInput({ projectId: "plants", branch: "b", approver: "U0CFRUV378D" }), /approver who requested/, "only on a revision");
  for (const file of ["agents/specification/agent/tools/run_srs_unit.ts", "agents/architecture/agent/tools/run_architecture_unit.ts"]) {
    const tool = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
    assert.match(tool, /approver: actorIdFromAuth\(ctx\.session\.auth\.current\)/, file);
  }
  for (const writer of ["agents/specification/agent/subagents/srs-writer", "agents/architecture/agent/subagents/architecture-writer"]) {
    assert.match(await readFile(new URL(`../${writer}/instructions.md`, import.meta.url), "utf8"), /the reason itself decides a register item/, writer);
  }
});

test("the SRS writer asks material decisions one by one and minor details as one list of defaults (owner, 15 Dec)", async () => {
  // Live 12 Dec: office-plant-watering-tracker's SRS asked 21 questions.
  const instructions = await readFile(new URL("../agents/specification/agent/subagents/srs-writer/instructions.md", import.meta.url), "utf8");
  assert.match(instructions, /A material decision changes what the product does for its users, its scope, who may do what, what data is kept, or how acceptance is proven/);
  assert.match(instructions, /Do not ask minor details one by one\. Choose a default for each and put them all in one question per round/);
  assert.match(instructions, /the recommended option to accept them all and an option to change some/);
  assert.match(instructions, /A default the person accepted this way is their decision/, "a person still makes every decision");
  assert.match(instructions, /SRS section "Constraints, assumptions and dependencies"/);
  assert.match(instructions, /do not decide it yourself/, "the writer still never decides an open item itself");
});
