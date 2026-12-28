// The edges of three small modules that turn input into text or a name: the
// request trace id and its story (lib/request-trace.mjs), the stored grader
// prompts (lib/commands/prompts.mjs) and the design documents' rules
// (lib/uiux-step.mjs).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { promptsRecord, promptsShow } from "../lib/commands/prompts.mjs";
import { chainEntries, channelRequestTrace, renderChain, requestTraceChain, REQUEST_TRACE_MAX, slackRequestTrace, startedBy } from "../lib/request-trace.mjs";
import { journeysProblems, screensProblems } from "../lib/uiux-step.mjs";

// --- request trace ----------------------------------------------------------------

const chainOf = (overrides = {}) => ({
  requestTraceId: null, startedBy: { kind: "unknown" }, startedByDecision: null,
  runs: [], gateCards: [], decisions: [], effects: [], obligations: [], events: [], modelCalls: [], startedNext: [], ...overrides,
});

test("the story names what started the work, for every kind of start", () => {
  const actedFor = "0b9e4f0a-1111-4222-8333-444455556666";
  const openings = {
    "slack:T1:C1:171.5": "started by a Slack message or press in C1 at 171.5",
    "web:req-1": "started by an Org Brain UI request (req-1)",
    "agent-api:req-2": "started by a delegate agent's API call (req-2)",
    "cli:req-3": "started by a command of the ob command line (req-3)",
    [actedFor]: `started by decision ${actedFor}`,
    "made by hand": "started by unknown",
  };
  for (const [id, what] of Object.entries(openings)) {
    assert.equal(chainEntries(chainOf({ requestTraceId: id, startedBy: startedBy(id) }))[0].what, what, id);
  }
});

test("an id made from odd input still reads back as one request of its channel, within the limit", () => {
  const slack = slackRequestTrace({ teamId: "T:1", channelId: "C 1", ts: "9".repeat(300) });
  assert.ok(slack.length <= REQUEST_TRACE_MAX);
  assert.deepEqual(startedBy(slack), { kind: "slack", teamId: "T-1", channelId: "C-1", ts: "9".repeat(60) });
  assert.deepEqual(startedBy(channelRequestTrace("cli", " a:b c ")), { kind: "cli", request: "a-b-c" });
  assert.notEqual(channelRequestTrace("web", "  "), channelRequestTrace("web", "  "), "a blank id gets a new one each time");
  assert.throws(() => channelRequestTrace("slack", "1"), /no request channel slack/);
});

test("a decision nobody recorded has no story, and nothing further is read for it", async () => {
  const store = { actedForById: async () => null, requestTraceRows: () => assert.fail("read") };
  assert.equal(await requestTraceChain(store, { decision: "missing", requestTraceId: "web:1" }), null);
  assert.equal(await requestTraceChain(store, {}), null);
  assert.deepEqual(chainEntries(null), []);
  assert.equal(renderChain(null), "No such decision or request trace id.\n");
});

test("the story is in time order, shows a stop only for a stopped run, and survives details that are not JSON", () => {
  const run = (id, status, at, extra = {}) => ({ id, status, kind: "srs", stage: "srs", started_as: "first", started_at: at, ...extra });
  const entries = chainEntries(chainOf({
    startedBy: startedBy("web:1"),
    runs: [
      run("r2", "running", new Date("2026-12-20T03:00:00Z")),
      run("r1", "failed", "2026-12-20T01:00:00Z", { ended_at: "2026-12-20T02:00:00Z", stop_reason: "timeout" }),
    ],
    effects: [{ id: "e1", action: "merge", effect_state: "done", follows: "d1", execution: "{not json", created_at: "2026-12-20T04:00:00Z" }],
  }));
  assert.deepEqual(entries.map(({ at, what }) => [at, what]), [
    ["2026-12-20T01:00:00.000Z", "started by an Org Brain UI request (1)"],
    ["2026-12-20T01:00:00.000Z", "srs run first started"],
    ["2026-12-20T02:00:00.000Z", "srs run stopped: timeout"],
    ["2026-12-20T03:00:00.000Z", "srs run first started"],
    ["2026-12-20T04:00:00.000Z", "merge done"],
  ]);
});

// --- grader prompts ---------------------------------------------------------------

const invalid = (message) => (error) => error.code === "invalid_input" && message.test(error.message);
const record = (options, readFile = () => "text") => promptsRecord.parse({ options: { name: "grader", file: "prompt.txt", ...options } }, { readFile });

test("a grader prompt is kept exactly as given and named by the sha256 of its UTF-8 bytes", () => {
  const text = "  ให้คะแนน\r\n\n";
  const parsed = record({ name: " srs-verifier " }, () => text);
  assert.deepEqual(parsed, { name: "srs-verifier", text, hash: createHash("sha256").update(Buffer.from(text, "utf8")).digest("hex"), dryRun: false });
});

test("a grader prompt that cannot be stored whole is refused", () => {
  assert.throws(() => record({}, () => { throw new Error("ENOENT"); }), invalid(/could not be read: ENOENT/));
  assert.throws(() => record({}, () => "a\u0000b"), invalid(/NUL/));
  assert.throws(() => record({}, () => "x".repeat(200001)), invalid(/longer than 200000/));
  assert.equal(record({}, () => "x".repeat(200000)).text.length, 200000);
  assert.throws(() => record({ name: "n".repeat(201) }), invalid(/longer than 200 /));
  assert.equal(record({ name: "n".repeat(200) }).name.length, 200);
});

test("a stored prompt is shown only for a hash start that names exactly one", async () => {
  const hash = "ab".repeat(32);
  const row = { hash, name: "grader", text: "text", created_at: "2026-12-21T00:00:00Z", runs: "3" };
  const show = (rows) => promptsShow.read(null, promptsShow.parse({ positional: [` ${hash.slice(0, 12).toUpperCase()} `] }), { external: { query: async (_sql, values) => (assert.deepEqual(values, [hash.slice(0, 12)]), { rows }) } });
  assert.deepEqual(await show([row]), { prompt: { hash, name: "grader", createdAt: "2026-12-21T00:00:00.000Z", runs: 3, text: "text" } });
  await assert.rejects(show([row, { ...row, hash: `${hash.slice(0, 63)}c` }]), invalid(/more than one/));
  await assert.rejects(show([]), (error) => error.code === "not_found");
  for (const given of [undefined, "abcdef12345", "%".repeat(12), "a".repeat(65)]) assert.throws(() => promptsShow.parse({ positional: [given] }), invalid(/12 or more/), String(given));
});

// --- design documents -------------------------------------------------------------

const page = (body) => `<!doctype html><html><head><title>Shop</title></head><body>${body}</body></html>`;

test("a screen's name may hold a > sign: the rest of its tag still counts", () => {
  assert.deepEqual(screensProblems(page('<section class="screen" aria-label="Cart > Empty" data-width="390"></section><section aria-label=\'Cart > Full\' class=\'wide screen\' data-width=1280></section>')), []);
});

test("only the class screen makes a section a screen, and a part of the journeys page is counted", () => {
  assert.deepEqual(screensProblems(page('<section class="screenshot" aria-label="A" data-width="390"></section>')), ['design/screens.html has no <section class="screen">: each screen is one, and becomes one Figma frame']);
  const part = (name, kind) => `<section class="journeys" aria-label="${name}" data-part="${kind}" data-width="1440"></section>`;
  const parts = [part("Journeys", "journeys"), part("Buy", "journey-sitemap"), part("Sitemap", "sitemap"), part("Shared", "shared")];
  assert.deepEqual(journeysProblems(page(parts.join(""))), []);
  assert.deepEqual(journeysProblems(page([...parts, part("Sitemap again", "sitemap")].join(""))), ['design/journeys.html has 2 sections with data-part="sitemap"; at most 1']);
});
