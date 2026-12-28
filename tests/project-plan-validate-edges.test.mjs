import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { applyAgreedPlanHeader, planHeaderDiffAllowed } from "../lib/plan-header.mjs";
import { parsePlanElicitation, validateProjectPlan } from "../lib/project-plan-validate.mjs";

const fixture = (name) => readFile(new URL(`../fixtures/test/p2-plan-complete/${name}`, import.meta.url), "utf8");
const PLAN = await fixture("plan.md");
const TOR = await fixture("tor.md");
const PEL = await fixture("pel.md");
const APPROVER = "U0CFRUV378D";

function errorsOf({ plan = PLAN, log = PEL, ...rest } = {}) {
  return validateProjectPlan({ plan, tor: TOR, elicitationLog: log, ...rest }).errors;
}

// Replaces text in the complete plan, and fails when the text is not there.
function edited(from, to, text = PLAN) {
  assert.ok(text.includes(from), `the fixture no longer has: ${from}`);
  return text.replace(from, to);
}

function entry(id, fields) {
  return [`## ${id}`, ...Object.entries(fields).map(([name, value]) => `- ${name}: ${value}`)].join("\n");
}

test("the complete plan is the valid starting point of these tests", () => {
  assert.deepEqual(errorsOf(), []);
});

test("an empty estimator name or date is missing, even when the next line has text", () => {
  assert.deepEqual(errorsOf({ plan: edited("- Name: Anak", "- Name:") }), ["final figures without estimator name"]);
  const swapped = edited("- Name: Anak\n- Date: 2026-11-14", "- Date:\n- Name: Anak");
  assert.deepEqual(errorsOf({ plan: swapped }), ["final figures without estimator date"]);
});

test("a logged figure does not take its approval from the next entry", () => {
  const log = [
    entry("PEL-001", { field: "s5.work.I-001.final", value: "3" }),
    entry("PEL-002", { field: "s6.risks", value: "none identified", responder: APPROVER, resolution: "approved" }),
  ].join("\n\n");
  const [first, second] = parsePlanElicitation(log);
  assert.deepEqual([first.field, first.value, first.responder, first.resolution], ["s5.work.I-001.final", "3", null, ""]);
  assert.deepEqual([second.field, second.responder, second.resolution], ["s6.risks", APPROVER, "approved"]);
  assert.deepEqual(errorsOf({ log }), ["final figure without matching PEL answer"]);
});

test("an empty field in a logged entry stays empty", () => {
  const [item] = parsePlanElicitation(["## PEL-001", "- field: s5.work.I-001.final", "- value:", "- responder:", "- resolution: approved"].join("\n"));
  assert.equal(item.value, "");
  assert.equal(item.responder, "");
  assert.equal(item.resolution, "approved");
});

test("the caller's approver list decides whose answer makes a figure final", () => {
  const log = entry("PEL-001", { field: "s5.work.I-001.final", value: "3", responder: "slack:T0TEAM:U0SECOND99", resolution: "approved" });
  assert.deepEqual(errorsOf({ log }), ["final figure without matching PEL answer"]);
  assert.deepEqual(errorsOf({ log, approverIds: ["U0SECOND99"] }), []);
  assert.deepEqual(errorsOf({ log, approverIds: [] }), ["final figure without matching PEL answer"]);
});

test("sections in the wrong order are named", () => {
  const start = PLAN.indexOf("## 6. Risks");
  const end = PLAN.indexOf("## 7. Documents we will produce");
  assert.ok(start > 0 && end > start);
  const moved = `${PLAN.slice(0, start)}${PLAN.slice(end)}\n\n${PLAN.slice(start, end)}`;
  assert.deepEqual(errorsOf({ plan: moved }), ["section out of order: 7. Documents we will produce"]);
});

test("a scope id the TOR does not have is refused", () => {
  const line = PLAN.match(/^.*in scope:.*$/im)[0];
  assert.deepEqual(errorsOf({ plan: edited(line, `${line}, IS-099`) }), ["§2 cites unknown IS-099"]);
});

test("a Slack id or a bot is refused as the one who agreed; a team is not", () => {
  const row = PLAN.match(/^\| 1 \|.*$/m)[0];
  const agreedBy = (who) => edited(row, `| 1 | 2026-11-14 | ${who} | First plan |`);
  const refused = ["§1 agreed-by cell contains a Slack id or bot"];
  assert.deepEqual(errorsOf({ plan: agreedBy(APPROVER) }), refused);
  assert.deepEqual(errorsOf({ plan: agreedBy("the bot") }), refused);
  assert.deepEqual(errorsOf({ plan: agreedBy("delivery team") }), []);
});

test("a plan without risks needs an approved answer that there are none", () => {
  const start = PLAN.indexOf("## 6. Risks");
  const plan = `${PLAN.slice(0, start)}## 6. Risks\n\nNone identified.\n\n${PLAN.slice(PLAN.indexOf("## 7. Documents"))}`;
  const answer = (resolution) => `${PEL.trimEnd()}\n\n${entry("PEL-099", { field: "s6.risks", value: "none", responder: APPROVER, resolution })}\n`;
  assert.deepEqual(errorsOf({ plan }), ["empty §6 without confirmed none"]);
  assert.deepEqual(errorsOf({ plan, log: answer("input") }), ["empty §6 without confirmed none"]);
  assert.deepEqual(errorsOf({ plan, log: answer("approved") }), []);
});

const HEADER = ["**Status:** draft", "", "| Version | Date | Agreed by (team) | What changed |", "| --- | --- | --- | --- |", "| 1 | 2026-11-14 | delivery team | First plan |", "", "The draft of the note.", "Status: draft"].join("\n");

test("stamping a plan changes the first status line only and adds one dated row above the older ones", () => {
  assert.equal(
    applyAgreedPlanHeader(HEADER.replaceAll("\n", "\r\n"), { agreedOn: "2026-12-01T08:00:00.000Z" }),
    ["**Status:** agreed", "", "| Version | Date | Agreed by (team) | What changed |", "| --- | --- | --- | --- |", "|  | 2026-12-01 | team | Agreed |", "| 1 | 2026-11-14 | delivery team | First plan |", "", "The draft of the note.", "Status: draft"].join("\n"),
  );
});

test("a plan that is already agreed, or has no version history, is not stamped", () => {
  const history = "| Version | Date |\n| --- | --- |";
  assert.throws(() => applyAgreedPlanHeader(`Status: agreed\n${history}`, { agreedOn: "2026-12-01" }), { message: "plan status line is missing" });
  assert.throws(() => applyAgreedPlanHeader(null, { agreedOn: "2026-12-01" }), { message: "plan status line is missing" });
  assert.throws(() => applyAgreedPlanHeader("Status: draft\n", { agreedOn: "2026-12-01" }), { message: "plan version history is missing" });
});

test("only the stamp itself is an allowed change to an approved plan", () => {
  const stamped = applyAgreedPlanHeader(HEADER, { agreedOn: "2026-12-01" });
  assert.equal(planHeaderDiffAllowed(HEADER, stamped), true);
  assert.equal(planHeaderDiffAllowed(HEADER, HEADER), false, "no stamp");
  assert.equal(planHeaderDiffAllowed(HEADER, HEADER.replace("draft", "agreed")), false, "no version row");
  assert.equal(planHeaderDiffAllowed(HEADER, stamped.replace("| 1 | 2026-11-14 | delivery team | First plan |\n", "")), false, "an older row removed");
  assert.equal(planHeaderDiffAllowed(HEADER, stamped.replace("First plan", "Second plan")), false, "an older row changed");
  assert.equal(planHeaderDiffAllowed(HEADER, stamped.replace("Status: draft", "Status: agreed")), false, "two status lines changed");
});
