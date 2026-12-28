// Edges of the open-items register (lib/open-items.mjs): what the gate reads
// from a damaged or unusual register, and what a resolution records.
import assert from "node:assert/strict";
import test from "node:test";
import { addOpenItem, annotateGateCards, assertOpenItemsResolved, decisionCounts, openItemsRefusal, openItemsSection, parseOpenItems, readRegisterFrom, registerLosses, resolveOpenItem, validateOpenItems } from "../lib/open-items.mjs";

const PERSON = "U0ANAK001";
const ON = "2026-12-28";
const register = (...lines) => ["# Open items: demo", "", ...lines, ""].join("\n");
const add = (text, item) => addOpenItem(text, "demo", { neededBy: "architecture", raisedIn: "srs", ...item }).text;
const resolve = (text, answer) => resolveOpenItem(text, "demo", { id: "OI-001", decidedBy: PERSON, on: ON, ...answer });

test("a register saved with Windows line ends still blocks its gate", () => {
  const text = register("- OI-001 | needed-by: architecture | open | Where it runs | raised-in: setup").replaceAll("\n", "\r\n");
  assert.deepEqual(parseOpenItems(text).map(({ id, raisedIn }) => ({ id, raisedIn })), [{ id: "OI-001", raisedIn: "setup" }]);
  assert.equal(validateOpenItems(text).ok, true);
  assert.equal(openItemsRefusal(text, "architecture"), "open items due by the architecture gate are not resolved: OI-001 Where it runs");
});

test("an answer in Thai is recorded as confirmed only when it is the proposed answer", () => {
  const text = add("", { summary: "Where it runs", proposed: "คลาวด์ของบริษัท" });
  assert.equal(resolve(text, { decision: "เซิร์ฟเวอร์ของลูกค้า" }).item.default, "changed");
  assert.equal(resolve(text, { decision: " คลาวด์ของบริษัท. " }).item.default, "confirmed");
  // Thai words can differ by a tone mark alone.
  assert.equal(resolve(add("", { summary: "s", proposed: "ใกล้" }), { decision: "ใกล" }).item.default, "changed");
});

test("case and punctuation do not turn a confirmed default into a changed one, and no proposal means no outcome", () => {
  const text = add("", { summary: "Where it runs", proposed: "Vercel, Singapore region" });
  assert.equal(resolve(text, { decision: "vercel - Singapore REGION." }).item.default, "confirmed");
  assert.equal(resolve(text, { decision: "Vercel, Tokyo region" }).item.default, "changed");
  assert.equal(resolve(add("", { summary: "Where it runs" }), { decision: "Vercel" }).item.default, null);
});

test("text with a separator or a line break cannot add a field or a second item to the register", () => {
  const attack = "Host | decision: yes\n- OI-009 | needed-by: tor | open | made up";
  const text = add("", { summary: attack, proposed: "a | decided-by: someone" });
  const [item, ...others] = parseOpenItems(text);
  assert.deepEqual(others, []);
  assert.equal(item.summary, "Host, decision: yes - OI-009, needed-by: tor, open, made up");
  assert.equal(item.proposed, "a, decided-by: someone");
  assert.equal(item.decision, null);
  assert.equal(item.decidedBy, null);
  const decided = parseOpenItems(resolve(text, { decision: "Vercel | default: confirmed" }).text)[0];
  assert.equal(decided.decision, "Vercel, default: confirmed");
  assert.equal(decided.default, "changed");
});

test("a new item takes the number after the highest one, also when numbers are missing", () => {
  const text = register("- OI-007 | needed-by: tor | open | Seven", "- OI-002 | needed-by: tor | open | Two");
  const { item, text: next } = addOpenItem(text, "demo", { neededBy: "uat", summary: "New" });
  assert.equal(item.id, "OI-008");
  assert.deepEqual(parseOpenItems(next).map((entry) => entry.id), ["OI-007", "OI-002", "OI-008"]);
});

test("an item without a known phase or a summary is refused", () => {
  assert.throws(() => add("", { neededBy: "later", summary: "x" }), { message: "unknown phase: later" });
  assert.throws(() => add("", { summary: " \n " }), { message: "an open item needs a summary" });
});

test("a resolution needs a known item, a person with a date, and a decision", () => {
  const text = add("", { summary: "Where it runs" });
  assert.throws(() => resolve(text, { id: "OI-002", decision: "x" }), { message: "no open item OI-002" });
  assert.throws(() => resolve(text, { decision: "  " }), { message: "a resolution needs the decision" });
  for (const who of [{ decidedBy: null }, { decidedBy: "karant.ai" }, { decidedBy: "web:not-an-id" }, { on: undefined }, { on: "28/12/2026" }]) {
    assert.throws(() => resolve(text, { decision: "x", ...who }), /resolved only by a person/, JSON.stringify(who));
  }
  const web = "web:00000000-0000-4000-8000-000000000001:00000000-0000-4000-8000-000000000002";
  assert.equal(resolve(text, { decision: "x", decidedBy: web }).item.decidedBy, `${web} ${ON}`);
});

test("validation names every fault: a repeated id, an unknown phase, a missing decision or person, a broken line", () => {
  const checked = validateOpenItems(register(
    "- OI-001 | needed-by: tor | open | One",
    "- OI-001 | needed-by: nowhere | open | Again",
    "- OI-002 | needed-by: tor | resolved | Two",
    "- OI-3 | needed-by: tor | open | Short id",
  ));
  assert.equal(checked.ok, false);
  assert.deepEqual(checked.errors, [
    "OI-001 appears more than once",
    "OI-001 is needed by an unknown phase: nowhere",
    "OI-002 is resolved without a decision",
    "OI-002 is resolved without decided-by (the deciding person's Slack id and the date)",
    "a line starting with - OI- is not in the register format",
  ]);
});

test("the gate reads the register at the commit it decides, and skips a stage that is not a phase", async () => {
  const reads = [];
  const readText = async (...args) => {
    reads.push(args);
    return register("- OI-001 | needed-by: tor | open | One");
  };
  await assertOpenItemsResolved(readText, { projectId: "demo", stage: "setup", ref: "abc" });
  assert.deepEqual(reads, []);
  await assert.rejects(assertOpenItemsResolved(readText, { projectId: "demo", stage: "tor", ref: "abc" }), { message: "approval refused: open items due by the tor gate are not resolved: OI-001 One" });
  assert.deepEqual(reads, [["projects/demo/open-items.md", "abc"]]);
  await assertOpenItemsResolved(async () => null, { projectId: "demo", stage: "tor", ref: "abc" });
  // A read that fails is not taken as "no register": the approval stops.
  await assert.rejects(assertOpenItemsResolved(async () => { throw new Error("GitHub 500"); }, { projectId: "demo", stage: "tor", ref: "abc" }), { message: "GitHub 500" });
});

test("a pull request that reopens, moves or re-signs a resolved item is named as a loss", () => {
  const base = resolve(add("", { summary: "Where it runs" }), { decision: "Vercel" }).text;
  const lost = (from, to) => {
    assert.ok(base.includes(from));
    return registerLosses(base, base.replace(from, to));
  };
  assert.deepEqual(registerLosses(base, base), []);
  assert.deepEqual(lost("| resolved |", "| open |"), ["OI-001 had its recorded decision changed"]);
  assert.deepEqual(lost(PERSON, "U0OTHER01"), ["OI-001 had its recorded decision changed"]);
  assert.deepEqual(lost("needed-by: architecture", "needed-by: closure"), ["OI-001 was replaced by a different item"]);
});

test("decisions are counted by outcome, for the asked gate only", () => {
  const line = (id, stage, rest) => `- ${id} | needed-by: ${stage} | resolved | S | decision: D | decided-by: ${PERSON} ${ON}${rest}`;
  const text = register(line("OI-001", "uat", " | default: changed"), line("OI-002", "uat", " | default: confirmed"), line("OI-003", "uat", ""), line("OI-004", "tor", ""), "- OI-005 | needed-by: uat | open | S");
  const { items, ...counts } = decisionCounts(text, "uat");
  assert.deepEqual(counts, { total: 3, changed: 1, confirmed: 1, none: 1, ids: ["OI-001", "OI-002", "OI-003"] });
  assert.equal(items.length, 3);
  assert.equal(decisionCounts(null, "uat"), null);
});

test("up to five items for later gates are named on the card; six are only counted", () => {
  const lines = (count) => register(...Array.from({ length: count }, (_, at) => `- OI-00${at + 1} | needed-by: closure | open | S`));
  assert.equal(openItemsSection(lines(5), "tor"), "*Open items:* none due at this gate (5 for later gates: OI-001, OI-002, OI-003, OI-004, OI-005).");
  assert.equal(openItemsSection(lines(6), "tor"), "*Open items:* none due at this gate (6 for later gates).");
});

test("a gate card whose register cannot be read goes out unchanged, and so does any other card", async () => {
  const sha = "a".repeat(40);
  const gate = { text: "t", blocks: [{ type: "actions", block_id: `gate:tor:7:${sha}`, elements: [{ value: JSON.stringify({ stage: "tor", pr: 7, headSha: sha, projectId: "demo" }) }] }] };
  const other = { text: "hello", blocks: [] };
  const asked = [];
  const out = await annotateGateCards([gate, other], async (target) => {
    asked.push(target.projectId);
    throw new Error("GitHub 500");
  });
  assert.equal(out[0], gate);
  assert.equal(out[1], other);
  assert.deepEqual(asked, ["demo"]);
  assert.deepEqual(await annotateGateCards(null, async () => ""), []);
});

test("a phase workspace without a register reads as an empty one", async () => {
  const paths = [];
  assert.equal(await readRegisterFrom({ readTextFile: async ({ path }) => { paths.push(path); return null; } }, "demo"), "");
  assert.deepEqual(paths, ["projects/demo/open-items.md"]);
  assert.equal(await readRegisterFrom({ readTextFile: async () => { throw new Error("ENOENT"); } }, "demo"), "");
});
