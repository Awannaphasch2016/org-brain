// Plan #347 (owner, 2026-12-08): the UI/UX design is drawn by a Claude Code
// task, the designer. Karant records each run, starts the designer with a
// one-time key, hands it the brief, stores its report once, and reads the
// Figma file itself for the provenance record.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  DESIGN_RESTART, restartAction, restartDesignRun, stoppedRunNotice, livenessOf, designStatusText, receiveProgress, watchDesignRuns, LIVENESS,
  bearerKey, changedPages, checkReport, designerSettings, designFiles, DESIGN_PATH, DESIGN_PUBLIC_PATH, fireDesigner, keyMatches, newRunKey,
  nodeFingerprint, provenanceRecord, readFigmaState, receiveReport, runInputs, runTimedOut, startDesignRun, startText,
  designCommitMessage, designStamp, FIGMA_LINK_LABEL, handOverDesign, openDesignPullRequest, reviseDesignRun,
  CARD_NOTE_LIMIT, designGateSummary, shortNote,
} from "../lib/design-runs.mjs";
import { deliverRecordedRevision, REVISION_DELIVERED_KIND } from "../lib/revision-delivery.mjs";
import { actionsForStage } from "../lib/gate-actions.mjs";
import { PHASE_REQUEST_URL } from "../lib/orchestrator.mjs";
import { platformFixture } from "./platform-harness.mjs";

const FILE = "KWpHnNk3aSqidbvzvc61M3";
const settings = { task: "trig_0123abc", token: "start-key", base: "https://karant.example", figmaToken: "figma-token" };
const fixedRandom = (size) => Buffer.alloc(size, 7);

// Claude Code's start address and Figma's interface, in memory.
function services({ fire = 200, figmaStatus = 200, page = { id: "0:1", name: "Screens", children: [{ id: "6:8", name: "Booking" }] } } = {}) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    const respond = (status, body) => ({ ok: status < 400, status, json: async () => body });
    if (String(url).startsWith("https://api.anthropic.com/")) return respond(fire, fire < 400 ? { claude_code_session_id: "cse_1", claude_code_session_url: "https://claude.ai/code/session_1" } : { error: "no" });
    if (figmaStatus >= 400) return respond(figmaStatus, { err: "no" });
    if (/\/v1\/files\/[^/]+\?depth=1$/.test(url)) return respond(200, { name: "booking-page", version: "2430352402300183754", lastModified: "2026-12-07T20:04:19Z", document: { children: [{ id: page.id, name: page.name }] } });
    if (/\/v1\/files\/[^/]+\/nodes\?ids=/.test(url)) return respond(200, { nodes: { [page.id]: { document: page } } });
    return respond(404, {});
  };
  return { calls, fetchImpl };
}

const report = (extra = {}) => ({ fileKey: FILE, designDocument: "# Booking page\n\nScreens: Pick a time, The day's list.", scripts: [{ description: "Draw the booking screen", code: "const f = figma.createFrame();\nreturn { id: f.id };", ranAt: "2026-12-08T03:00:00Z" }], ...extra });

test("the designer is set up from Karant's environment, and nothing starts without it", () => {
  assert.equal(designerSettings({}), null);
  assert.equal(designerSettings({ KARANT_DESIGNER_TASK: "not-a-task", KARANT_DESIGNER_TOKEN: "x" }), null);
  assert.deepEqual(designerSettings({ KARANT_DESIGNER_TASK: "trig_0123abc", KARANT_DESIGNER_TOKEN: " key ", FIGMA_TOKEN: "f" }), { task: "trig_0123abc", token: "key", base: new URL(PHASE_REQUEST_URL).origin, figmaToken: "f" });
  assert.equal(designerSettings({ KARANT_DESIGNER_TASK: "trig_1", KARANT_DESIGNER_TOKEN: "k", KARANT_PUBLIC_URL: "https://preview.example/" }).base, "https://preview.example");
  // A key pasted with quotes around it or "Bearer " in front still works.
  for (const pasted of ['"sk-ant-oat01-abc"', "'sk-ant-oat01-abc'", "Bearer sk-ant-oat01-abc", " bearer sk-ant-oat01-abc\n"]) {
    assert.equal(designerSettings({ KARANT_DESIGNER_TASK: "trig_1", KARANT_DESIGNER_TOKEN: pasted }).token, "sk-ant-oat01-abc", pasted);
  }
  assert.equal(designerSettings({ KARANT_DESIGNER_TASK: "trig_1", KARANT_DESIGNER_TOKEN: "k" }).figmaToken, null);
});

test("a run key works for its run only, and only its fingerprint is stored", () => {
  const { key, hash } = newRunKey(fixedRandom);
  assert.equal(key.length, 43);
  assert.notEqual(hash, key);
  assert.equal(keyMatches(key, hash), true);
  assert.equal(keyMatches(`${key}x`, hash), false);
  assert.equal(keyMatches(null, hash), false);
  assert.equal(bearerKey({ headers: new Headers({ authorization: `Bearer ${key}` }) }), key);
  assert.equal(bearerKey({ headers: new Headers({ authorization: key }) }), null);
  assert.equal(bearerKey({ headers: new Headers() }), null);
  assert.equal(bearerKey({ headers: new Headers({ "x-run-key": key }) }), key, "the second header carries the key when Authorization is lost");
  assert.equal(bearerKey({ headers: new Headers({ "x-run-key": "two words" }) }), null);
  const text = startText({ runId: "r1", key, base: "https://karant.example", projectKey: "booking-page", kind: "first" });
  assert.equal(text, [
    "Karant design run r1 for project booking-page (first).",
    `Inputs: GET https://karant.example/eve/specification/v1/design/runs/r1/inputs`,
    `Progress: POST https://karant.example/eve/specification/v1/design/runs/r1/progress`,
    `Report: POST https://karant.example/eve/specification/v1/design/runs/r1/report`,
    `Send the run key in a second header on every call as well, "X-Run-Key: <key>". Some environments drop the Authorization header on the way out, and karant.ai then answers "no such run".`,
    `Run key (send as "Authorization: Bearer <key>" on all three): ${key}`,
  ].join("\n"));
});

test("starting a run records it and starts the designer once, with Claude Code's start request", async () => {
  const { store } = await platformFixture();
  const { calls, fetchImpl } = services();
  const run = await startDesignRun({ store, settings, projectKey: "booking-page", threadTs: "1.0", channelId: "C1", workspaceId: "T1", startedBy: "U1", fetchImpl, random: fixedRandom });
  assert.deepEqual({ status: run.status, kind: run.kind, project: run.project_key, session: run.session_url, thread: run.thread_ts }, { status: "started", kind: "first", project: "booking-page", session: "https://claude.ai/code/session_1", thread: "1.0" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.anthropic.com/v1/claude_code/routines/trig_0123abc/fire");
  assert.deepEqual(
    { auth: calls[0].init.headers.authorization, beta: calls[0].init.headers["anthropic-beta"], version: calls[0].init.headers["anthropic-version"] },
    { auth: "Bearer start-key", beta: "experimental-cc-routine-2026-04-01", version: "2023-06-01" },
  );
  const sent = JSON.parse(calls[0].init.body).text;
  assert.match(sent, new RegExp(`^Karant design run ${run.id} for project booking-page \\(first\\)\\.`));
  assert.equal(keyMatches(sent.match(/: (\S+)$/)[1], run.key_hash), true, "the key sent matches the one stored");
  assert.equal(run.key_hash.length, 64);
  // A start Claude Code refuses is recorded as failed, and said.
  const refused = services({ fire: 401 });
  await assert.rejects(() => startDesignRun({ store, settings, projectKey: "booking-page", fetchImpl: refused.fetchImpl }), /the designer could not be started \(401\)\. Claude Code refused the start key: generate a new token on the Karant designer task \(Edit, API, Regenerate\) and set it as KARANT_DESIGNER_TOKEN on Vercel, with nothing around it\./);
  // What Claude Code said is kept in the message.
  await assert.rejects(() => fireDesigner({ settings, text: "t", fetchImpl: async () => ({ ok: false, status: 400, json: async () => ({ error: { message: "anthropic-version: header is required" } }) }) }), /\(400: anthropic-version: header is required\)\.$/);
  assert.equal((await store.latestDesignRun("booking-page")).status, "failed");
  await assert.rejects(() => startDesignRun({ store, settings: null, projectKey: "x" }), /the designer is not set up/);
  await assert.rejects(() => startDesignRun({ store, settings, projectKey: "x", kind: "revision", fetchImpl }), /a revision needs the project's Figma file/);
  await assert.rejects(() => fireDesigner({ settings, text: "t", fetchImpl: async () => ({ ok: false, status: 500, json: async () => { throw new Error("x"); } }) }), /\(500\)/);
});

test("the designer reads the brief and the reviewer's note with its key, and nobody else can", async () => {
  const { store } = await platformFixture();
  const { key, hash } = newRunKey();
  const run = await store.createDesignRun({ projectKey: "booking-page", kind: "revision", note: "Make the times bigger.", figmaFileKey: FILE, keyHash: hash });
  const readBrief = async (project) => (project === "booking-page" ? "# Booking page\n\nCustomers pick a time." : null);
  assert.deepEqual(await runInputs({ store, runId: run.id, key: "wrong", readBrief }), { status: 404, body: { error: "no such run" } });
  assert.deepEqual(await runInputs({ store, runId: "not-an-id", key, readBrief }), { status: 404, body: { error: "no such run" } });
  const read = await runInputs({ store, runId: run.id, key, readBrief, figma: { planKey: "team::1" } });
  assert.equal(read.status, 200);
  assert.deepEqual(read.body, { run: run.id, project: "booking-page", kind: "revision", brief: "# Booking page\n\nCustomers pick a time.", note: "Make the times bigger.", figma: { fileKey: FILE, fileName: "booking-page", planKey: "team::1", projectId: null } });
  assert.equal((await store.designRun(run.id)).status, "inputs-read");
  // Reading again is allowed until it reports; a missing brief is said.
  assert.equal((await runInputs({ store, runId: run.id, key, readBrief })).status, 200);
  assert.deepEqual(await runInputs({ store, runId: run.id, key, readBrief: async () => null }), { status: 409, body: { error: "the project's brief could not be read" } });
});

test("a report is checked before anything is stored", () => {
  assert.equal(checkReport(report()).ok, true);
  assert.deepEqual(checkReport(report()).report.fileUrl, `https://www.figma.com/design/${FILE}`);
  assert.match(checkReport(null).error, /not a JSON object/);
  assert.match(checkReport(report({ fileKey: "short" })).error, /fileKey/);
  assert.match(checkReport(report({ designDocument: "  " })).error, /designDocument is empty/);
  assert.match(checkReport(report({ scripts: [] })).error, /send every script that was run in Figma/);
  assert.match(checkReport(report({ scripts: [{ code: "" }] })).error, /script 1 has no code/);
  assert.match(checkReport(report({ scripts: Array.from({ length: 51 }, () => ({ code: "x" })) })).error, /at most 50 scripts/);
  assert.match(checkReport(report({ designDocument: "x".repeat(200_001) })).error, /too long/);
});

test("Karant reads the Figma file itself: version, last edit, and one fingerprint per page", async () => {
  const { calls, fetchImpl } = services();
  const state = await readFigmaState({ fileKey: FILE, token: "figma-token", fetchImpl });
  assert.deepEqual({ ...state, pages: state.pages.map(({ id, name }) => ({ id, name })) }, { fileKey: FILE, name: "booking-page", version: "2430352402300183754", lastModified: "2026-12-07T20:04:19Z", pages: [{ id: "0:1", name: "Screens" }] });
  assert.equal(state.pages[0].sha256.length, 64);
  assert.equal(calls[0].init.headers["x-figma-token"], "figma-token");
  assert.equal(calls[1].url, `https://api.figma.com/v1/files/${FILE}/nodes?ids=0%3A1`);
  await assert.rejects(() => readFigmaState({ fileKey: FILE, token: null }), /FIGMA_TOKEN is not set/);
  await assert.rejects(() => readFigmaState({ fileKey: FILE, token: "t", fetchImpl: services({ figmaStatus: 403 }).fetchImpl }), /Figma GET \/v1\/files\/KWpHnNk3aSqidbvzvc61M3 failed \(403\)/);
  // The same content gives the same fingerprint, whatever the key order; any edit changes it.
  assert.equal(nodeFingerprint({ a: 1, b: [{ c: 2, d: 3 }] }), nodeFingerprint({ b: [{ d: 3, c: 2 }], a: 1 }));
  assert.notEqual(nodeFingerprint({ a: 1 }), nodeFingerprint({ a: 2 }));
  // Release compares two readings and names what changed.
  const before = { pages: [{ id: "0:1", name: "Screens", sha256: "a" }, { id: "0:2", name: "Flows", sha256: "b" }] };
  const after = { pages: [{ id: "0:1", name: "Screens", sha256: "z" }, { id: "0:3", name: "Notes", sha256: "c" }] };
  assert.deepEqual(changedPages(before, after), [{ id: "0:1", name: "Screens", change: "edited" }, { id: "0:2", name: "Flows", change: "removed" }, { id: "0:3", name: "Notes", change: "added" }]);
  assert.deepEqual(changedPages(before, before), []);
});

test("a report is stored once, with Karant's reading of Figma, and becomes the files of the design", async () => {
  const { store } = await platformFixture();
  const { key, hash } = newRunKey();
  const run = await store.createDesignRun({ projectKey: "booking-page", kind: "first", keyHash: hash, threadTs: "1.0", channelId: "C1" });
  const { fetchImpl } = services();
  const now = () => new Date("2026-12-08T03:05:00Z");
  assert.equal((await receiveReport({ store, runId: run.id, key: "wrong", body: report(), figmaToken: "t", fetchImpl })).status, 404);
  assert.deepEqual(await receiveReport({ store, runId: run.id, key, body: report({ scripts: [] }), figmaToken: "t", fetchImpl }), { status: 400, body: { error: "scripts is empty: send every script that was run in Figma" } });
  // Figma cannot be read: nothing is stored, and the designer is told to send it again.
  const blocked = await receiveReport({ store, runId: run.id, key, body: report(), figmaToken: "t", fetchImpl: services({ figmaStatus: 500 }).fetchImpl });
  assert.equal(blocked.status, 502);
  assert.match(blocked.body.error, /Send it again\.$/);
  assert.equal((await store.designRun(run.id)).status, "started");
  const stored = await receiveReport({ store, runId: run.id, key, body: report(), figmaToken: "t", fetchImpl, now });
  assert.equal(stored.status, 202);
  assert.deepEqual(stored.body, { stored: true, version: "2430352402300183754", pages: 1 });
  const saved = await store.designRun(run.id);
  assert.deepEqual({ status: saved.status, file: saved.figma_file_key }, { status: "reported", file: FILE });
  assert.ok(saved.reported_at);
  assert.equal(JSON.parse(saved.result).figma.version, "2430352402300183754");
  // A second report of the same run is refused.
  assert.deepEqual(await receiveReport({ store, runId: run.id, key, body: report(), figmaToken: "t", fetchImpl }), { status: 409, body: { error: "this run has already reported" } });
  assert.equal((await runInputs({ store, runId: run.id, key, readBrief: async () => "b" })).status, 409, "and its key reads nothing more");
  // A revision must edit the project's own file.
  const second = newRunKey();
  const revision = await store.createDesignRun({ projectKey: "booking-page", kind: "revision", figmaFileKey: FILE, keyHash: second.hash });
  assert.match((await receiveReport({ store, runId: revision.id, key: second.key, body: report({ fileKey: "OtherFileKeyOtherFileKey1" }), figmaToken: "t", fetchImpl })).body.error, /must edit the project's existing Figma file/);

  // The files that go into the project's repository with the design.
  const files = designFiles({ projectKey: "booking-page", run: saved, result: stored.result });
  assert.deepEqual(files.map((file) => file.path), ["docs/uiux-design.md", "docs/figma/provenance.json", "docs/figma/scripts/01.js"]);
  assert.equal(files[2].content, "const f = figma.createFrame();\nreturn { id: f.id };\n", "the script exactly as it ran");
  const record = JSON.parse(files[1].content);
  assert.deepEqual({ project: record.project, run: record.designRun, url: record.figma.url, version: record.figma.version, lastModified: record.figma.lastModified, readAt: record.figma.readAt, pages: record.figma.pages.length }, { project: "booking-page", run: run.id, url: `https://www.figma.com/design/${FILE}`, version: "2430352402300183754", lastModified: "2026-12-07T20:04:19Z", readAt: "2026-12-08T03:05:00.000Z", pages: 1 });
  assert.deepEqual(record.scripts[0], { file: "docs/figma/scripts/01.js", description: "Draw the booking screen", ranAt: "2026-12-08T03:00:00Z", sha256: record.scripts[0].sha256 });
  assert.equal(provenanceRecord({ projectKey: "booking-page", run: saved, result: stored.result }).scripts[0].sha256.length, 64);
});

test("a run is starting, active, quiet, never started, disconnected, or over time, by its signs of life", () => {
  const at = Date.parse("2026-12-08T03:00:00Z");
  const min = 60_000;
  const run = (fields) => ({ started_at: "2026-12-08T03:00:00Z", status: "inputs-read", ...fields });
  assert.deepEqual(LIVENESS, { notStartedMs: 5 * min, quietMs: 5 * min, disconnectedMs: 15 * min, maxMs: 60 * min });
  assert.equal(livenessOf(run({ status: "started" }), at + 4 * min).state, "starting");
  assert.equal(livenessOf(run({ status: "started" }), at + 6 * min).state, "not-started");
  assert.equal(livenessOf(run({ last_signal_at: "2026-12-08T03:20:00Z" }), at + 24 * min).state, "active");
  assert.equal(livenessOf(run({ last_signal_at: "2026-12-08T03:20:00Z" }), at + 26 * min).state, "quiet");
  assert.equal(livenessOf(run({ last_signal_at: "2026-12-08T03:20:00Z" }), at + 36 * min).state, "disconnected");
  assert.equal(livenessOf(run({ last_signal_at: "2026-12-08T03:59:00Z" }), at + 61 * min).state, "over-time", "60 minutes is the most, even while it checks in");
  // The status message says what the designer said last and when.
  const active = designStatusText(run({ progress_note: "drew screen 2 of 5", last_signal_kind: "check-in" }), { state: "active", started: at, last: at + 20 * min });
  assert.match(active, /^:art: UI\/UX design: the designer is working\. Latest: drew screen 2 of 5\. Last sign of life <!date\^\d+\^\{time\}\|03:20 UTC> \(check-in\)\.$/);
  const quiet = designStatusText(run({ kind: "revision", last_signal_kind: "Figma edited" }), { state: "quiet", started: at, last: at + 20 * min });
  assert.match(quiet, /^:hourglass: UI\/UX design revision: no news from the designer since <[^>]+03:20 UTC> \(Figma edited\)\. Still waiting; with no sign of life by <[^>]+03:35 UTC>, karant\.ai calls it stopped\.$/);
  assert.match(designStatusText(run({ status: "started" }), { state: "starting", started: at, last: at }), /waiting for the designer to start \(asked at <[^>]+03:00 UTC>\)/);
});

test("the two addresses answer only to a run's key and tell the project's thread when the design arrives", async () => {
  const source = await readFile(new URL("../agents/specification/agent/channels/design.ts", import.meta.url), "utf8");
  assert.match(source, /GET\(`\$\{DESIGN_PATH\}\/:runId\/inputs`/);
  assert.match(source, /POST\(`\$\{DESIGN_PATH\}\/:runId\/report`/);
  assert.equal((source.match(/key: bearerKey\(request\)/g) ?? []).length, 3);
  assert.match(source, /answer\.status === 202 && run\?\.thread_ts/);
  assert.match(source, /waitUntil\(handOver\(run, result\)\)/, "the designer is answered before the hand-over");
});

// A stored report, as receiveReport keeps it.
const storedResult = {
  fileKey: FILE,
  fileUrl: `https://www.figma.com/design/${FILE}`,
  document: "# Booking page\n",
  scripts: [{ description: "Draw the booking screen", code: "figma.createFrame();", ranAt: "2026-12-08T03:00:00Z" }, { description: "Add the day's list", code: "figma.createText();", ranAt: null }],
  figma: { fileKey: FILE, name: "booking-page", version: "2430352402300183754", lastModified: "2026-12-07T20:04:19Z", pages: [{ id: "0:1", name: "Screens", sha256: "a".repeat(64) }, { id: "0:2", name: "Flows", sha256: "b".repeat(64) }] },
  readAt: "2026-12-08T03:05:00.000Z",
};
const firstRun = { id: "run-1", project_key: "booking-page", kind: "first", note: "", thread_ts: "1.0", channel_id: "C1", workspace_id: "T1", started_by: "U1" };

test("the commit of a design names the Figma file, its version, each page's fingerprint and the scripts that drew it", () => {
  const message = designCommitMessage({ projectKey: "booking-page", run: firstRun, result: storedResult });
  const lines = message.split("\n");
  assert.equal(lines[0], "UI/UX design of booking-page from Figma version 2430352402300183754");
  assert.ok(lines.includes(`Figma file: https://www.figma.com/design/${FILE} (booking-page)`));
  assert.ok(lines.includes("Figma version: 2430352402300183754, last edited 2026-12-07T20:04:19Z, read by Karant at 2026-12-08T03:05:00.000Z"));
  assert.ok(lines.includes(`- Screens (0:1) ${"a".repeat(64)}`));
  assert.ok(lines.includes(`- Flows (0:2) ${"b".repeat(64)}`));
  assert.ok(lines.includes("- projects/booking-page/docs/figma/scripts/01.js: Draw the booking screen"));
  assert.ok(lines.includes("- projects/booking-page/docs/figma/scripts/02.js: Add the day's list"));
  assert.ok(lines.includes("Provenance record: projects/booking-page/docs/figma/provenance.json"));
  const revised = designCommitMessage({ projectKey: "booking-page", run: { ...firstRun, id: "run-2", kind: "revision", note: "Bigger buttons" }, result: storedResult });
  assert.match(revised, /^Revision drawn by design run run-2 for: Bigger buttons\.$/m);
});

test("a reported design opens one pull request in the project's repository, with an approval card that links to Figma", async () => {
  const commits = [];
  const commit = async (client, input) => {
    commits.push(input);
    return { url: "https://github.com/acme/booking-page/pull/4", number: 4, branch: input.branch, headSha: "c".repeat(40), reused: false };
  };
  const client = { owner: "acme", repo: "booking-page" };
  const opened = await openDesignPullRequest(client, { projectKey: "booking-page", baseBranch: "main", stamp: "20261208T030500Z", run: firstRun, result: storedResult, commit });
  const [input] = commits;
  assert.deepEqual({ prefix: input.branchPrefix, branch: input.branch, base: input.baseBranch }, { prefix: "uiux/booking-page/", branch: "uiux/booking-page/20261208T030500Z", base: "main" });
  assert.deepEqual(input.files.map((file) => file.path), ["projects/booking-page/docs/uiux-design.md", "projects/booking-page/docs/figma/provenance.json", "projects/booking-page/docs/figma/scripts/01.js", "projects/booking-page/docs/figma/scripts/02.js"]);
  assert.equal(input.message, designCommitMessage({ projectKey: "booking-page", run: firstRun, result: storedResult }));
  assert.match(input.body, /does not merge itself/);
  // The card: the UI/UX step, its three decisions, the Figma link, and the facts.
  const text = JSON.stringify(opened.card.blocks);
  assert.match(opened.card.text, /^UI\/UX design: ready for your decision/);
  assert.ok(text.includes(`<https://www.figma.com/design/${FILE}|${FIGMA_LINK_LABEL}>`));
  assert.ok(text.includes("https://github.com/acme/booking-page/blob/" + "c".repeat(40) + "/projects/booking-page/docs/uiux-design.md"));
  assert.match(text, /Figma version 2430352402300183754/);
  assert.match(text, /2 pages: Screens, Flows/);
  assert.match(text, /Release checks that these pages have not changed since/);
  assert.deepEqual(actionsForStage("uiux", "open"), ["approve", "reject", "revise"]);
  for (const action of ["approve", "reject", "revise"]) assert.ok(text.includes(`"action_id":"gate:${action}"`), action);
});

// Live 2026-12-10 (issue #421): this revision note, pasted on one line,
// showed on the card cut at 300 characters, "…2. STK-08: on the sales order
// screen (09), show", with nothing to say that points 3 to 6 were missing.
// The commit cut it the same way, and the pull request did not have it.
const NOTE_421 = [
  "Please revise the same Figma file so that six Must requirements are fully shown, and keep everything else as it is.",
  "1. STK-02: add the second warehouse's stock home, grouped by category and then product, and a sheet to add or edit a brand or category.",
  "2. STK-08: on the sales order screen (09), show a sale of one product that spans two lots, with its cost split by lot as in the brief's FIFO example.",
  "3. STK-12: add the staff view of screens 05 and 09, with cost, lots, stock value and profit hidden.",
  "4. QTN-04: show the discount and VAT on each product line, in the quotation editor (11) and on the customer page (12).",
  "5. NFR-01: add desktop frames, 1440 px wide, of the stock home (03) and the quotation editor (11).",
  "6. NFR-03: add a user management screen where the owner adds a user and sets their access level (owner/admin or staff).",
];

test("a card shows one line of a note: whole when it fits, else cut after a whole word and ended with …", () => {
  assert.deepEqual(shortNote("Bigger buttons"), { text: "Bigger buttons", cut: false });
  assert.deepEqual(shortNote(" Bigger\n  buttons "), { text: "Bigger buttons", cut: false }, "one line on the card");
  assert.deepEqual(shortNote("a".repeat(CARD_NOTE_LIMIT)), { text: "a".repeat(CARD_NOTE_LIMIT), cut: false });
  // "…" is the last character, inside the limit.
  assert.deepEqual(shortNote("one two three", 8), { text: "one two…", cut: true });
  assert.deepEqual(shortNote("one two three", 7), { text: "one…", cut: true });
  assert.deepEqual(shortNote("screen (09), show more", 14), { text: "screen (09)…", cut: true }, "no comma left at the cut");
  // Only a single word longer than the line is cut inside it.
  assert.deepEqual(shortNote("x".repeat(400)), { text: `${"x".repeat(CARD_NOTE_LIMIT - 1)}…`, cut: true });
  // Issue #421's note, as pasted: the old cut stopped at "(09), show".
  const pasted = NOTE_421.join(" ");
  assert.equal(pasted.slice(0, 300).trim().slice(-10), "(09), show");
  assert.deepEqual(shortNote(pasted), { text: `${pasted.slice(0, CARD_NOTE_LIMIT - 1)}…`, cut: true });
  // Whatever the limit, the cut comes after a whole word.
  for (let limit = "Please".length + 1; limit < pasted.length; limit += 1) {
    const { text, cut } = shortNote(pasted, limit);
    const kept = text.slice(0, -1);
    assert.ok(cut && text.endsWith("…") && text.length <= limit, `limit ${limit}`);
    assert.ok(pasted.startsWith(kept) && /^[,;:]* /.test(pasted.slice(kept.length)), `limit ${limit}: …${kept.slice(-24)}`);
  }
});

test("issue #421: a long revision note is cut on the card, which points to the pull request, and kept whole in the commit and the pull request", async () => {
  const note = NOTE_421.join(" ");
  const run = { ...firstRun, id: "run-2", kind: "revision", note };
  const commits = [];
  const commit = async (_client, input) => {
    commits.push(input);
    return { url: "https://github.com/acme/booking-page/pull/4", number: 4, branch: "uiux/booking-page/20261208T030500Z", headSha: "d".repeat(40), reused: true };
  };
  const open = (given) => openDesignPullRequest({ owner: "acme", repo: "booking-page" }, { projectKey: "booking-page", baseBranch: "main", stamp: "20261210T090000Z", run: given, result: storedResult, commit });
  const factsOf = (card) => card.blocks.find((block) => block.type === "section" && block.text.text.startsWith("• Revised for: ")).text.text.split("\n");

  // The card: the note's start on one line, and where the rest is.
  const opened = await open(run);
  const cardLine = `• Revised for: ${shortNote(note).text} (the full note is in <https://github.com/acme/booking-page/pull/4|pull request #4>)`;
  assert.equal(factsOf(opened.card)[0], cardLine);
  assert.match(factsOf(opened.card)[1], /^• Figma version 2430352402300183754/, "the note is one fact");
  for (const block of opened.card.blocks) if (block.text) assert.ok(block.text.text.length <= 3000, "Slack takes at most 3000 characters in a section");

  // The commit and the pull request keep all of it.
  assert.ok(commits[0].message.includes(`\n\nRevision drawn by design run run-2 for: ${note}\nFigma file: `));
  assert.equal(commits[0].body, [
    `The UI/UX design of \`booking-page\`, drawn in Figma: https://www.figma.com/design/${FILE}`,
    "",
    "Revision drawn by design run run-2 for this note, given with Request revision on the approval card:",
    "",
    `> ${note}`,
    "",
    "- `projects/booking-page/docs/uiux-design.md`: the design document",
    "- `projects/booking-page/docs/figma/provenance.json`: the Figma file, version and page fingerprints it was made from",
    "- `projects/booking-page/docs/figma/scripts/`: the scripts run in Figma to draw it",
    "",
    "The decision is made on the approval card in Slack. This pull request does not merge itself.",
  ].join("\n"));

  // A note written on several lines (the reason form takes several) is one
  // line on the card, and keeps its lines in the commit and the pull request.
  const written = await open({ ...run, note: NOTE_421.join("\n") });
  assert.equal(factsOf(written.card)[0], cardLine);
  assert.ok(!factsOf(written.card).some((line) => /^• \d\. /.test(line)), "no point of the note looks like a fact of its own");
  assert.ok(commits[1].message.includes(`for: ${NOTE_421.join("\n")}\nFigma file: `));
  assert.ok(commits[1].body.includes(`card:\n\n${NOTE_421.map((line) => `> ${line}`).join("\n")}\n\n- `));

  // A short note is shown whole, without a pointer; the card says "the pull
  // request" when its number is not known; a note's own full stop is not doubled.
  assert.equal(designGateSummary({ run: { ...run, note: "Bigger buttons" }, result: storedResult }).split("\n")[0], "Revised for: Bigger buttons");
  assert.match(designGateSummary({ run, result: storedResult }).split("\n")[0], /\(09\), show… \(the full note is in the pull request\)$/);
  assert.match(designCommitMessage({ projectKey: "booking-page", run: { ...run, note: "Bigger buttons." }, result: storedResult }), /^Revision drawn by design run run-2 for: Bigger buttons\.$/m);
});

test("after a report, the design is handed over: the pull request is opened and its card goes to the project's thread", async () => {
  const requests = [];
  const client = {
    owner: "acme",
    repo: "booking-page",
    async request(method, path, options) {
      requests.push({ method, path, options });
      if (method === "GET" && path === "/repos/acme/booking-page") return { default_branch: "trunk" };
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
  const delivered = [];
  const opened = await handOverDesign({
    run: firstRun,
    result: storedResult,
    createClient: async (key) => (key === "booking-page" ? client : null),
    post: async () => ({}),
    deliver: async (input) => delivered.push(input),
    now: () => new Date("2026-12-08T03:05:00Z"),
    open: async (given, input) => ({ number: 4, headSha: "c".repeat(40), card: { text: "card", blocks: [] }, input, given }),
  });
  assert.deepEqual({ base: opened.input.baseBranch, stamp: opened.input.stamp, project: opened.input.projectKey }, { base: "trunk", stamp: "20261208T030500Z", project: "booking-page" });
  assert.equal(delivered.length, 1);
  assert.deepEqual(delivered[0], { cards: [{ text: "card", blocks: [] }], threadTs: "1.0", post: delivered[0].post, actor: { userId: "U1", teamId: "T1", channelId: "C1", threadTs: "1.0" } });
  assert.equal(designStamp(new Date("2026-12-08T03:05:00.123Z")), "20261208T030500Z");
});

test("Request revision on a design starts the designer again on the same Figma file, with the reviewer's note", async () => {
  const { store } = await platformFixture();
  const posts = [];
  const post = async (payload) => posts.push(payload.text);
  const decision = { projectId: "booking-page", stage: "uiux", pr: 4, reason: "Bigger buttons", decidedBy: "slack:T1:U9", idempotencyKey: "k1" };
  // Without the designer, or without a design to edit, nobody is started.
  assert.equal((await reviseDesignRun({ store, settings: null, decision, post })).status, "no-designer");
  assert.equal((await reviseDesignRun({ store, settings, decision, post })).status, "no-design");
  const first = await store.createDesignRun({ projectKey: "booking-page", kind: "first", keyHash: "h", threadTs: "1.0", channelId: "C1", workspaceId: "T1", startedBy: "U1" });
  await store.moveDesignRun(first.id, { from: ["started"], to: "reported", figmaFileKey: FILE, result: "{}" });
  const started = [];
  const startRun = async (input) => {
    started.push(input);
    return { id: "run-2", status: "started" };
  };
  const sent = await reviseDesignRun({ store, settings, decision, post, startRun });
  assert.equal(sent.status, "sent");
  assert.deepEqual(
    { kind: started[0].kind, note: started[0].note, file: started[0].figmaFileKey, thread: started[0].threadTs, channel: started[0].channelId, workspace: started[0].workspaceId, by: started[0].startedBy },
    { kind: "revision", note: "Bigger buttons", file: FILE, thread: "1.0", channel: "C1", workspace: "T1", by: "U9" },
  );
  assert.match(posts.at(-1), /went to the designer, who edits the same <https:\/\/www\.figma\.com\/design\/KWpHnNk3aSqidbvzvc61M3\|Figma file>/);
  // A designer that cannot be started is said, and the phase watch tries again.
  const failed = await reviseDesignRun({ store, settings, decision, post, startRun: async () => { throw new Error("Claude Code refused the start (401)"); } });
  assert.equal(failed.status, "failed");
  assert.match(posts.at(-1), /could not be started: Claude Code refused the start \(401\)\. karant\.ai tries again/);
  // A run already drawing is not started twice.
  await store.createDesignRun({ projectKey: "booking-page", kind: "revision", figmaFileKey: FILE, keyHash: "h2" });
  assert.equal((await reviseDesignRun({ store, settings, decision, post, startRun })).status, "running");
  assert.equal(started.length, 1);
});

test("a recorded design revision is delivered to the designer and its delivery is recorded on the pull request", async () => {
  const comments = [];
  const client = { owner: "acme", repo: "booking-page", identity: { botLogin: "karant[bot]" }, async request(method, path, options) {
    comments.push({ method, path, body: options?.body?.body ?? "" });
    return { id: 1 };
  } };
  const slackCalls = [];
  const outcome = await deliverRecordedRevision({
    slack: async (method, body) => { slackCalls.push({ method, body }); return { ok: true, ts: "2.0" }; },
    channelId: "C1",
    threadTs: "1.0",
    threadMessages: [],
    decision: { projectId: "booking-page", stage: "uiux", pr: 4, reason: "Bigger buttons", idempotencyKey: "k1", repo: "acme/booking-page" },
    createClient: async () => client,
    reviseDesign: async ({ decision, post }) => {
      await post({ text: `designer started for ${decision.reason}` });
      return { status: "sent", run: { id: "run-2" } };
    },
    now: () => "2026-12-08T04:00:00Z",
  });
  assert.equal(outcome.status, "sent");
  assert.equal(slackCalls[0].body.text, "designer started for Bigger buttons");
  const recorded = comments.find((entry) => entry.path.endsWith("/issues/4/comments"));
  assert.ok(recorded, "the delivery is recorded on the pull request");
  assert.ok(recorded.body.includes(REVISION_DELIVERED_KIND));
  assert.ok(recorded.body.includes('"idempotencyKey": "k1"') || recorded.body.includes('"idempotencyKey":"k1"'));
});

test("the watch keeps one status message per run, restarts a run that never started once, and says when a run stopped", async () => {
  const { store } = await platformFixture();
  const { fetchImpl, calls } = services();
  const min = 60_000;
  const messages = [];
  let next = 1;
  const post = (run, payload) => {
    const ts = `9.${next++}`;
    messages.push({ ts, thread: run.thread_ts, text: payload.text, blocks: payload.blocks });
    return { ts };
  };
  const edit = (run, ts, payload) => {
    const found = messages.find((message) => message.ts === ts);
    found.text = payload.text;
    found.blocks = payload.blocks;
    found.edits = (found.edits ?? 0) + 1;
  };
  const restart = (run) => restartDesignRun({ store, settings, runId: run.id, auto: true, fetchImpl });
  const watch = (now) => watchDesignRuns({ store, post, edit, restart, now, fetchImpl });

  // A first run: its start message becomes its status.
  const first = await startDesignRun({ store, settings, projectKey: "booking-page", threadTs: "1.0", channelId: "C1", workspaceId: "T1", startedBy: "U1", fetchImpl });
  await store.setDesignStatus(first.id, { ts: post(first, { text: "UI/UX design started" }).ts });
  const at = new Date(first.started_at).getTime();
  assert.deepEqual(await watch(at + 2 * min), [{ run: first.id, state: "starting" }]);
  assert.match(messages[0].text, /waiting for the designer to start/);
  assert.deepEqual(await watch(at + 3 * min), [], "nothing changed, nothing edited");
  assert.equal(messages[0].edits, 1);

  // Never started: karant.ai starts it once more by itself.
  const changes = await watch(at + 6 * min);
  assert.deepEqual(changes, [{ run: first.id, state: "not-started" }]);
  assert.equal((await store.designRun(first.id)).status, "failed");
  const retry = await store.latestDesignRun("booking-page");
  assert.notEqual(retry.id, first.id);
  assert.equal(retry.auto_restart, true);
  // Issue #376: the same status message says so; nothing new is posted.
  assert.equal(messages.length, 1, "one message for the whole design");
  assert.match(messages[0].text, /^:hourglass_flowing_sand: UI\/UX design: the designer did not start the first time, so karant\.ai asked it once more at <[^>]+>\. Waiting for it to start\.$/);
  assert.equal((await store.designRun(retry.id)).status_ts, messages[0].ts, "the same message is the new run's status");
  assert.deepEqual(await watch(new Date(retry.started_at).getTime() + 1 * min), [], "and it is not edited again while nothing changes");
  assert.equal(messages[0].edits, 2);
  assert.equal(calls.filter((call) => call.url.includes("/routines/")).length, 2);

  // Never started twice: a person decides, with the likely cause.
  const retryAt = new Date(retry.started_at).getTime();
  await watch(retryAt + 6 * min);
  assert.equal((await store.designRun(retry.id)).status, "not-started");
  assert.equal(messages.length, 1, "the stop is the same message too");
  assert.match(messages[0].text, /stopped: the designer never started, twice\. An admin has to check the Karant designer task first \(its Figma connector and its API start key\): starting it again before that fails the same way\. A design that still arrives is used\. Anyone on the project can press Start the design again\.$/);
  assert.equal(messages[0].blocks[1].elements[0].action_id, DESIGN_RESTART);
  assert.equal(calls.filter((call) => call.url.includes("/routines/")).length, 2, "no third start by itself");

  // A revision that reads its inputs and checks in is active, then quiet, then disconnected.
  const key = newRunKey();
  const revision = await store.createDesignRun({ projectKey: "shop-page", kind: "revision", figmaFileKey: FILE, keyHash: key.hash, threadTs: "2.0", channelId: "C1", workspaceId: "T1" });
  await runInputs({ store, runId: revision.id, key: key.key, readBrief: async () => "brief" });
  assert.equal((await receiveProgress({ store, runId: revision.id, key: key.key, body: { note: "drew screen 2 of 5" } })).status, 202);
  const revAt = new Date((await store.designRun(revision.id)).last_signal_at).getTime();
  await watch(revAt + 1 * min);
  const status = messages.at(-1);
  assert.match(status.text, /^:art: UI\/UX design revision: the designer is working\. Latest: drew screen 2 of 5\. Last sign of life .+ \(check-in\)\.$/);
  await watch(revAt + 7 * min);
  assert.match(status.text, /^:hourglass: UI\/UX design revision: no news from the designer since/);
  assert.equal(messages.at(-1), status, "quiet edits the same message");
  await watch(revAt + 16 * min);
  assert.equal((await store.designRun(revision.id)).status, "disconnected");
  assert.equal(messages.at(-1), status, "the stop notice is the status message, with its button");
  assert.match(status.text, /stopped: the designer stopped responding: no sign of life for 15 minutes\. A design that still arrives is used\./);
  assert.equal(status.blocks[1].elements[0].action_id, DESIGN_RESTART);

  // A check-in after that brings it back; a report from it is still used.
  assert.equal((await receiveProgress({ store, runId: revision.id, key: key.key, body: { note: "still drawing" } })).status, 202);
  assert.equal((await store.designRun(revision.id)).status, "inputs-read");
  assert.equal((await receiveReport({ store, runId: revision.id, key: key.key, body: report(), figmaToken: "t", fetchImpl })).status, 202);

  // A run started again tells the old designer to stop.
  const oldKey = newRunKey();
  const old = await store.createDesignRun({ projectKey: "old-page", kind: "first", keyHash: oldKey.hash });
  await store.moveDesignRun(old.id, { from: ["started"], to: "failed", error: "started again" });
  assert.deepEqual(await receiveProgress({ store, runId: old.id, key: oldKey.key, body: { note: "x" } }), { status: 409, body: { error: "a newer run replaced this one: stop now" } });
  assert.equal((await receiveProgress({ store, runId: old.id, key: "wrong", body: {} })).status, 404);

  // Starting again by a person: the same kind, note and file, once.
  const again = await restartDesignRun({ store, settings, runId: retry.id, startedBy: "U2", fetchImpl });
  assert.deepEqual({ kind: again.kind, by: again.started_by, status: again.status, auto: again.auto_restart }, { kind: "first", by: "U2", status: "started", auto: false });
  await assert.rejects(() => restartDesignRun({ store, settings, runId: retry.id, fetchImpl }), /a newer design run has started since/);
  await assert.rejects(() => restartDesignRun({ store, settings, runId: again.id, fetchImpl }), /this design run is started, so it is not started again/);
  await assert.rejects(() => restartDesignRun({ store, settings, runId: "00000000-0000-4000-8000-000000000000", fetchImpl }), /not known/);
  assert.deepEqual(restartAction({ actionId: DESIGN_RESTART, value: JSON.stringify({ run: again.id, project: "booking-page" }) }), { run: again.id, project: "booking-page" });
  assert.equal(restartAction({ actionId: "other", value: "{}" }), null);
  assert.equal(restartAction({ actionId: DESIGN_RESTART, value: "{" }), null);
  assert.equal(stoppedRunNotice(again, "over-time").text.includes("worked for 60 minutes without finishing"), true);
  // A start that failed: nothing can arrive late, and the button starts it once the cause is fixed.
  const notice = stoppedRunNotice(again, "the designer could not be started (401). Claude Code refused the start key: fix it.", { started: false });
  assert.equal(notice.text, "UI/UX design for `booking-page` did not start: the designer could not be started (401). Claude Code refused the start key: fix it. The project exists. Once the cause is fixed, press Start the design again.");
  assert.equal(notice.blocks[1].elements[0].action_id, DESIGN_RESTART);
});

test("an edit in Figma is a sign of life karant.ai sees itself; the first look is only a starting point", async () => {
  const { store } = await platformFixture();
  const key = newRunKey();
  const run = await store.createDesignRun({ projectKey: "shop-page", kind: "revision", figmaFileKey: FILE, keyHash: key.hash, threadTs: "2.0", channelId: "C1" });
  await runInputs({ store, runId: run.id, key: key.key, readBrief: async () => "brief" });
  let lastModified = "2026-12-08T03:00:00Z";
  const figmaCalls = [];
  const fetchImpl = async (url) => {
    figmaCalls.push(String(url));
    return { ok: true, status: 200, json: async () => ({ lastModified }) };
  };
  const at = new Date((await store.designRun(run.id)).last_signal_at).getTime();
  const quiet = { post: () => ({ ts: "9.1" }), edit: () => undefined, figmaToken: "t", fetchImpl };
  await watchDesignRuns({ store, ...quiet, now: at + 6 * 60_000 });
  let saved = await store.designRun(run.id);
  assert.equal(saved.figma_last_modified, "2026-12-08T03:00:00Z");
  assert.equal(saved.last_signal_kind, "inputs read", "the first look is not a sign of life");
  assert.equal(figmaCalls[0], `https://api.figma.com/v1/files/${FILE}?depth=1`);
  lastModified = "2026-12-08T03:09:00Z";
  await watchDesignRuns({ store, ...quiet, now: at + 8 * 60_000 });
  saved = await store.designRun(run.id);
  assert.equal(saved.last_signal_kind, "Figma edited");
  assert.equal(saved.figma_last_modified, "2026-12-08T03:09:00Z");
  // A check-in may name the file of a first run; another file is refused.
  const firstKey = newRunKey();
  const first = await store.createDesignRun({ projectKey: "new-page", kind: "first", keyHash: firstKey.hash });
  assert.equal((await receiveProgress({ store, runId: first.id, key: firstKey.key, body: { note: "file made", fileKey: FILE } })).status, 202);
  assert.equal((await store.designRun(first.id)).figma_file_key, FILE);
  assert.deepEqual(await receiveProgress({ store, runId: first.id, key: firstKey.key, body: { fileKey: "OtherFileKeyOtherFileKey1" } }), { status: 400, body: { error: "this run draws in another Figma file" } });
  assert.deepEqual(await receiveProgress({ store, runId: first.id, key: firstKey.key, body: { fileKey: "bad key" } }), { status: 400, body: { error: "fileKey is not a Figma file key" } });
});

test("in Slack and in the schedule, the silent-run check and the restart button are wired", async () => {
  const slack = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const handler = slack.slice(slack.indexOf("async function handleDesignRestart"), slack.indexOf("// A message that is only a mention of the app"));
  assert.ok(handler.indexOf('"thread.reply", restart.project)') < handler.indexOf("restartDesignRun("), "the permission is asked first");
  // Owner, 2026-12-08: a new UI/UX v2 project starts its SRS, not the
  // designer. Owner, 2026-12-09: a new UI/UX v1 project starts the designer,
  // as the first revision of the UI/UX workflow did; that is the only start.
  assert.equal((slack.match(/\bstartDesignRun\(/g) ?? []).length, 1, "the designer is started in one place");
  const starter = slack.slice(slack.indexOf("async function startDesigner("), slack.indexOf("async function startFirstStep("));
  assert.match(starter, /startDesignRun\(\{ store, settings: designerSettings\(\), projectKey: projectId, threadTs: at\.threadTs, channelId: at\.channelId, workspaceId: at\.teamId \?\? "", startedBy: at\.userId \}\)/);
  assert.match(starter, /if \(failed\?\.status === "failed"\) await at\.post\(stoppedRunNotice\(failed, reason, \{ started: false \}\)\);/, "a failed start offers Start again");
  assert.equal((slack.match(/startsWithDesigner\((?:definition|step\.definition)\)/g) ?? []).length, 2, "both ways of creating a project ask the workflow");
  assert.equal((slack.match(/await startDesigner\(/g) ?? []).length, 2);
  assert.match(slack, /const restart = restartAction\(action\);\n\s+if \(restart\) return handleDesignRestart\(restart, action, ctx\);/);
  const watch = await readFile(new URL("../agents/specification/agent/schedules/phase-watch.ts", import.meta.url), "utf8");
  assert.match(watch, /if \(designer && databaseConfigured\(\)\) \{[\s\S]{0,400}watchDesignRuns\(/);
  assert.match(watch, /restart: \(run: Record<string, any>\) => restartDesignRun\(\{ store, settings: designer, runId: run\.id, auto: true \}\)/);
  const design = await readFile(new URL("../agents/specification/agent/channels/design.ts", import.meta.url), "utf8");
  assert.match(design, /POST\(`\$\{DESIGN_PATH\}\/:runId\/progress`/);
  assert.equal((design.match(/key: bearerKey\(request\)/g) ?? []).length, 3, "every address answers only to the run's key");
});

test("issue #376: the designer is given the addresses production serves, under the specification agent's prefix", () => {
  // Vercel sends only /eve/<agent>/v1/... to an agent; the Slack events
  // address shows the specification agent's prefix.
  const prefix = new URL(PHASE_REQUEST_URL).pathname.replace(/\/slack$/, "");
  assert.equal(prefix, "/eve/specification/v1");
  assert.equal(DESIGN_PUBLIC_PATH, `${prefix}/design/runs`);
  assert.equal(DESIGN_PATH, "/eve/v1/design/runs", "the route itself is declared inside the agent");
});
