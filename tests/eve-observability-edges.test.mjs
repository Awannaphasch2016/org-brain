// What is recorded about a platform agent's work when something is missing
// or fails: lifecycle events (lib/eve-observability.ts), model call records
// (lib/model-usage.mjs), and the team shown on the working card
// (lib/run-team.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { karantLifecycle } from "../lib/eve-observability.ts";
import { callingAgent, callScope, callUsage, modelCallRecord, parentAgentOf, setCallScope, setSubagentParent } from "../lib/model-usage.mjs";
import { setEventSink } from "../lib/obs.mjs";
import { memberName, mergeNotes, mergeTeams, notesMarker, readNotesMarker, readTeamMarker, rememberActivity, rotated, saidLine, teamList, teamMarker, trackTeamFact } from "../lib/run-team.mjs";

// The lifecycle handlers, with the records they leave.
function recorder(t) {
  const records = [];
  setEventSink((record) => { records.push(record); });
  t.after(() => setEventSink(null));
  return { on: karantLifecycle().events, records };
}

test("a subagent's failed call is recorded with its own name, its parent and its trace", async (t) => {
  const { on, records } = recorder(t);
  await on["session.started"]({ sessionId: "lead-1", rootSessionId: "lead-1", agentName: "specification", traceSeed: { traceId: "t-1" } });
  await on["session.started"]({ sessionId: "sub-1", rootSessionId: "lead-1", parentLineage: { sessionId: "lead-1", callId: "c-1", subagentName: "srs-writer" }, traceSeed: { traceId: "t-2" } });
  await on["model.call.settled"]({ outcome: "failed", error: new Error("no credit"), scope: { sessionId: "sub-1" } });
  const { name, outcome, agent, parentAgent, sessionId, rootSessionId, parentSessionId, eveTraceId, errorMessage } = records.at(-1);
  assert.deepEqual(
    { name, outcome, agent, parentAgent, sessionId, rootSessionId, parentSessionId, eveTraceId, errorMessage },
    { name: "model.call.settled", outcome: "failed", agent: "srs-writer", parentAgent: "specification", sessionId: "sub-1", rootSessionId: "lead-1", parentSessionId: "lead-1", eveTraceId: "t-2", errorMessage: "no credit" },
  );
});

test("a failed turn keeps the last thing the model said; a completed turn leaves no record", async (t) => {
  const { on, records } = recorder(t);
  const scope = { sessionId: "turns-1", rootSessionId: "turns-1", turnId: "turn-1" };
  await on["model.call.settled"]({
    outcome: "completed", scope, finishReason: "tool-calls", responseModelId: "a/b", usage: { inputTokens: 10, outputTokens: 4, inputTokenDetails: { cacheReadTokens: 3 } },
    providerMetadata: { openrouter: { usage: { cost: 0.25 } } },
    content: [{ type: "text", text: "Trying" }, { type: "tool-call", toolName: "save", input: { a: 1 } }, { type: "file" }],
  });
  const call = records.at(-1);
  assert.deepEqual([call.inputTokens, call.outputTokens, call.cachedTokens, call.costUsd], [10, 4, 3, 0.25]);
  const said = '[text] Trying\n[tool-call save] {"a":1}\n[file]';
  assert.equal(call.attrs.outputChars, said.length);

  await on["turn.settled"]({ outcome: "completed", sessionId: "turns-1", turnId: "turn-1" });
  assert.equal(records.length, 1);
  await on["turn.settled"]({ outcome: "failed", error: new Error("schema"), sessionId: "turns-1", turnId: "turn-1" });
  assert.equal(records.length, 2);
  assert.equal(records[1].payload, said);
  assert.equal(records[1].errorMessage, "schema");
  assert.deepEqual(records[1].attrs, { turnId: "turn-1", lastFinishReason: "tool-calls" });
});

test("a cost the usage reports, even 0, is taken before the provider's; none stays unknown", async (t) => {
  const { on, records } = recorder(t);
  const settle = (usage, providerMetadata) => on["model.call.settled"]({ outcome: "completed", scope: { sessionId: "cost-1" }, finishReason: "stop", usage, providerMetadata });
  await settle({ costUsd: 0 }, { openrouter: { usage: { cost: 5 } } });
  await settle({}, undefined);
  assert.deepEqual(records.map((record) => record.costUsd), [0, null]);
});

test("a tool call's output is kept only when the call did not complete, under the tool's name", async (t) => {
  const { on, records } = recorder(t);
  const run = async (outcome) => {
    let held;
    const ctx = { state: { get: () => held, set: (value) => { held = value; } } };
    on["call.requested"]({ toolName: "commit" }, ctx);
    await on["call.settled"]({ outcome, output: { why: "x" }, durationMs: 7, scope: { sessionId: "calls-1" } }, ctx);
    assert.equal(held, undefined, "the call's state is cleared");
  };
  await run("completed");
  await run("failed");
  assert.deepEqual(records.map(({ outcome, payload, attrs, durationMs }) => [outcome, payload, attrs.tool, durationMs]), [["completed", "", "commit", 7], ["failed", '{"why":"x"}', "commit", 7]]);
});

test("a model call's record never has a negative duration, and an unknown start leaves it unknown", () => {
  assert.equal(modelCallRecord({ startedAt: 2_000, endedAt: 1_000 }).durationMs, 0);
  assert.equal(modelCallRecord({ endedAt: 1_000 }).durationMs, null);
  assert.equal(modelCallRecord({ endedAt: 1_000 }).at, "1970-01-01T00:00:01.000Z");
  assert.equal(modelCallRecord({ endedAt: 1_000 }).status, "unknown");
});

test("a reported cost of 0 is a known cost, and a cost that is not a number is unknown", () => {
  const cost = (value) => callUsage({ providerMetadata: { openrouter: { usage: { cost: value } } } }).costUsd;
  assert.equal(cost(0), 0);
  assert.equal(cost("0.5"), null);
  assert.equal(cost(NaN), null);
});

test("the calling platform agent and its scope are trimmed and cut to what the store keeps", (t) => {
  t.after(() => setCallScope(null));
  assert.equal(callingAgent({ "X-Title": `  ${"a".repeat(120)}` }), "a".repeat(100));
  setCallScope(() => ({ project: ` ${"p".repeat(120)}`, workflow: 7, organization: " acme " }));
  assert.deepEqual(callScope(), { projectKey: "p".repeat(100), workflow: "", organization: "acme" });
  setCallScope("not a function");
  assert.deepEqual(callScope(), { projectKey: "", workflow: "", organization: "" });
});

test("a platform agent is never registered as its own parent", () => {
  setSubagentParent("edge-self", "edge-self");
  setSubagentParent("edge-orphan", "");
  assert.equal(parentAgentOf("edge-self"), "");
  assert.equal(parentAgentOf("edge-orphan"), "");
});

test("a team marker is read back as written; members with an unsafe name or an unknown state are left out", () => {
  const team = [{ name: "writer", state: "running" }, { name: "bad name)", state: "done" }, { name: "verifier", state: "paused" }, { name: "grader_2", state: "failed" }];
  assert.equal(teamMarker(team), " (team writer=running,grader_2=failed)");
  assert.deepEqual(readTeamMarker(`Working${teamMarker(team)}`), [team[0], team[3]]);
  assert.equal(teamMarker([]), "");
  assert.equal(readTeamMarker("(team writer=paused)"), null);
  assert.equal(readTeamMarker(null), null);
});

test("a member that runs again shows as running, and a team shows at most six members", () => {
  assert.deepEqual(teamList({ a: { name: "writer", state: "failed" }, b: { name: "writer", state: "running" }, c: { name: "writer", state: "done" } }), [{ name: "writer", state: "running" }]);
  const many = Array.from({ length: 7 }, (_, index) => ({ name: `m${index}`, state: "done" }));
  assert.deepEqual(teamList(Object.fromEntries(many.map((member) => [member.name, member]))), many.slice(0, 6));
  assert.deepEqual(mergeTeams([{ name: "writer", state: "running" }], [{ name: "writer", state: "done" }]), [{ name: "writer", state: "done" }]);
});

test("a task that ends without completing is failed; an unknown task or another kind of task adds no member", () => {
  const state = {};
  trackTeamFact({ type: "task.started", data: { kind: "agent", taskId: "1", name: "writer" } }, state);
  trackTeamFact({ type: "task.started", data: { kind: "tool", taskId: "2", name: "search" } }, state);
  trackTeamFact({ type: "task.ended", data: { taskId: "9", outcome: "completed" } }, state);
  trackTeamFact({ type: "task.ended", data: { taskId: "1", outcome: "cancelled" } }, state);
  trackTeamFact(null, state);
  assert.deepEqual(state.team, { 1: { name: "writer", state: "failed" } });
});

test("someone's words are shown on one line, without code, markup or mentions, cut to the limit", () => {
  assert.equal(saidLine("# Done\n\n<@U123> *wrote* `srs.md` ```js\nx\n``` , ok & <!channel>"), "Done wrote srs.md, ok");
  assert.equal(saidLine("a".repeat(110)), "a".repeat(110));
  assert.equal(saidLine("a".repeat(111)), `${"a".repeat(109)}…`);
  assert.equal(saidLine(null), "");
});

test("a notes marker is read back as written, and a damaged one is no notes", () => {
  const notes = { lines: { writer: { asked: "Write ✓" }, "bad name": { asked: "x" } }, latest: [{ to: "writer", text: "Write ✓", at: 5 }, { text: "from nobody", at: 6 }] };
  assert.deepEqual(readNotesMarker(`Working${notesMarker(notes)}`), { lines: { writer: { asked: "Write ✓" } }, latest: [{ to: "writer", text: "Write ✓", at: 5 }] });
  assert.equal(readNotesMarker("(notes bm90LWpzb24)"), null);
  assert.equal(notesMarker({ lines: {}, latest: [] }), "");
});

test("a member asked again starts a new line; a report alone completes the line it had", () => {
  const before = { lines: { writer: { asked: "Draft", found: "Drafted" }, grader: { asked: "Grade" } }, latest: [] };
  const seen = { lines: { writer: { asked: "Revise" }, grader: { found: "8 of 10" } }, latest: [] };
  assert.deepEqual(mergeNotes(before, seen).lines, { writer: { asked: "Revise" }, grader: { asked: "Grade", found: "8 of 10" } });
  assert.deepEqual(mergeNotes(null, seen), seen);
  assert.equal(mergeNotes(null, null), null);
});

test("the lead's line keeps its last three distinct activities and shows one a minute", () => {
  const state = {};
  for (const label of ["read", "write", "", "read", "check", "commit"]) rememberActivity(state, label);
  assert.deepEqual(state.recent, ["read", "check", "commit"]);
  assert.deepEqual([0, 59_999, 60_000, 180_000].map((now) => rotated(state.recent, now)), ["read", "read", "check", "read"]);
  assert.equal(rotated([], 0), "");
  assert.equal(memberName("srs-writer"), "Srs writer");
  assert.equal(memberName(null), "");
});
