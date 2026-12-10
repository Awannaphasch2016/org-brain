// Owner, 2026-12-08: every card press, what became of an approval-card press,
// and every dropped typed message are kept in the platform database, with ids
// and outcomes only (lib/interaction-log.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { INTERACTION, interactionDetail, pressFields, pressTarget, recordInteraction } from "../lib/interaction-log.mjs";
import { reasonEntryBlocks } from "../lib/slack-gate.mjs";
import { platformFixture } from "./platform-harness.mjs";

const button = { projectId: "clinic-booking-uiux", stage: "uiux", pr: 1, headSha: "a77bef6ad013633f9b6c9ece1cf752e59147246e", action: "revise", repo: "example-org/clinic-booking-uiux" };

test("a press names its card from the button, and a typed reason from the card's field without keeping the text", () => {
  assert.deepEqual(pressTarget({ value: JSON.stringify(button) }), { projectId: "clinic-booking-uiux", stage: "uiux", pr: 1, head: "a77bef6ad013", button: "revise", typed: false });
  // The reason field carries its card's target in its block id (CD-032).
  const field = reasonEntryBlocks(button)[0];
  const typed = pressTarget({ value: "Make the time slot buttons larger", blockId: field.block_id });
  assert.deepEqual(typed, { projectId: "clinic-booking-uiux", stage: "uiux", pr: 1, head: "a77bef6ad013", button: "revise", typed: true });
  assert.deepEqual(pressTarget({ value: "not json" }), { projectId: null, stage: null, pr: null, head: null, button: null, typed: false });
  assert.equal(pressTarget({ value: JSON.stringify({ run: "r1", project: "p-1" }) }).projectId, "p-1", "Start the design again names its project");

  const { target, fields } = pressFields({ actionId: "gate:revise", value: "Make the time slot buttons larger", blockId: field.block_id, messageTs: "1796690114.457019", user: { id: "U0CPTB230RZ" } }, { teamId: "T1", channelId: "C1", threadTs: "1796687223.788509" });
  assert.equal(target, "clinic-booking-uiux");
  assert.deepEqual(fields, { user: "U0CPTB230RZ", team: "T1", channel: "C1", thread: "1796687223.788509", message: "1796690114.457019", control: "gate:revise", stage: "uiux", pr: 1, head: "a77bef6ad013", button: "revise", typed: true });
  assert.doesNotMatch(JSON.stringify(fields), /time slot/, "what was typed is never kept");
});

test("the detail keeps ids and outcomes only: no tokens, no free text", () => {
  const detail = JSON.parse(interactionDetail({ status: "ignored", reason: "button repo does not match the gate repository", told: false, pr: 1, empty: "", none: null, token: "xoxb-123", text: "Hello <@U1>, see https://x?y=1&z=2" }));
  assert.deepEqual(detail, { status: "ignored", reason: "button repo does not match the gate repository", told: false, pr: 1, token: "[redacted]", text: "[unsafe]" });
  assert.equal(JSON.parse(interactionDetail({ reason: "x".repeat(300) })).reason.length, 161);
});

test("an event is written to audit_events and a trace line is printed; a failed write stops nothing", async () => {
  const written = [];
  const lines = [];
  const store = { audit: async (row) => written.push(row) };
  assert.equal(await recordInteraction(INTERACTION.result, "clinic-booking-uiux", { status: "ignored", told: false }, { store, log: (line) => lines.push(line) }), true);
  assert.deepEqual(written, [{ orgId: null, actorUserId: null, action: "slack.press-result", target: "clinic-booking-uiux", detail: JSON.stringify({ status: "ignored", told: false }) }]);
  assert.match(lines[0], /^\[trace\] step=slack.press-result project=clinic-booking-uiux status=ignored told=false$/);

  const broken = { audit: async () => { throw new Error("database down"); } };
  assert.equal(await recordInteraction(INTERACTION.press, "p", {}, { store: broken, log: (line) => lines.push(line) }), false);
  assert.match(lines.at(-1), /step=slack.press result=not-logged reason=Error/);
  // Without a database only the trace line is written.
  assert.equal(await recordInteraction(INTERACTION.dropped, "p", { why: "starts-from-brief" }, { enabled: false, log: (line) => lines.push(line) }), false);
});

test("the events are kept in the platform database and can be read back", async () => {
  const { store } = await platformFixture();
  await recordInteraction(INTERACTION.press, "clinic-booking-uiux", { user: "U0CPTB230RZ", control: "gate:revise", typed: false }, { store, log: () => {} });
  await recordInteraction(INTERACTION.dropped, "clinic-booking-uiux", { user: "U0CPTB230RZ", why: "starts-from-brief", mentioned: true }, { store, log: () => {} });
  const trail = await store.auditTrail(null, { limit: 10 });
  assert.deepEqual(trail.map((row) => row.action).sort(), ["slack.message-dropped", "slack.press"]);
  assert.equal(INTERACTION.lockCheck, "slack.lock-check");
  assert.deepEqual(JSON.parse(trail.find((row) => row.action === "slack.press").detail), { user: "U0CPTB230RZ", control: "gate:revise", typed: false });
});

// Live 2026-12-08 (#386): a message passed while a card waited. What the
// gate-lock check saw is kept, so the next test shows where it failed.
test("the gate-lock check keeps what it saw", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  // Owner, 2026-12-09: the check reads the card registry, and says so.
  assert.match(source, /await recordInteraction\(INTERACTION\.lockCheck, pending\?\.projectId \?\? null, \{[^}]*from: "registry", pending: pending\?\.pr \?\? null, stage: pending\?\.stage \?\? null, error: lockError \}\);/);
});

test("a run that stopped with an error offers Try again, which the app handles (owner, 9 Dec, #364)", async () => {
  const { finalNotice, RUN_RETRY } = await import("../lib/thread-messages.mjs");
  const failed = finalNotice({ agent: "tor", state: "failed", failed: { outcome: "error", message: "the tool failed" } });
  const button = failed.blocks.flatMap((block) => block.elements ?? []).find((element) => element.action_id === RUN_RETRY);
  assert.equal(button?.text?.text, "Try again");
  assert.match(failed.text, /Press Try again, or reply "continue" in this thread/);
  const done = finalNotice({ agent: "tor", state: "done" });
  assert.equal(done.blocks.some((block) => block.type === "actions"), false, "only a failed run offers it");
  const { readFileSync } = await import("node:fs");
  const slack = readFileSync(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.match(slack, /if \(action\.actionId === RUN_RETRY\) return handleRunRetry\(action, ctx\);/);
  assert.match(slack, /phaseHop\(\{ ctx, projectState, text: given\.text \?\? "continue"/);
});
