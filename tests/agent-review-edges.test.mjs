// Edges of small modules at the platform's borders: the review client's
// decision (scripts/agent-review.mjs), the TOR download (lib/tor-file.mjs),
// the access cards' clicks (lib/project-access-slack.mjs), the model route's
// waiting (lib/model-route.mjs) and the GitHub token (lib/github-token.ts).
// Nothing here reaches a network.
import assert from "node:assert/strict";
import test from "node:test";
import { projectHomeFor, resolveGithubToken } from "../lib/github-token.ts";
import { creditError, IN_FLIGHT_TRIES, openRouterMiddleware, openRouterCallParams } from "../lib/model-route.mjs";
import { ACCESS, accessAction, accessCard, addMemberCard, approverState, cardProject } from "../lib/project-access-slack.mjs";
import { downloadTorFile, pickTorFile, TOR_FILE_LIMIT_BYTES } from "../lib/tor-file.mjs";
import { decisionBody } from "../scripts/agent-review.mjs";

const SHA = "0123456789abcdef0123456789abcdef01234567";

test("review client: a decision is bound to the full commit and carries its trimmed reason", () => {
  assert.deepEqual(decisionBody({ cardId: "ab-12_cd-34567890", action: "approve", headSha: SHA, reason: "  Checked the report. " }), {
    action: "approve",
    idempotencyKey: "review-ab12cd345678-0123456789ab-approve",
    expect: { headSha: SHA },
    reason: "Checked the report.",
  });
});

test("review client: the key is the same on a retry and differs by action, card and commit", () => {
  const of = (change) => decisionBody({ cardId: "card1", action: "approve", headSha: SHA, reason: "r", ...change }).idempotencyKey;
  assert.equal(of({ reason: "said another way" }), of({}));
  assert.equal(new Set([of({}), of({ action: "reject" }), of({ cardId: "card2" }), of({ headSha: "f".repeat(40) })]).size, 4);
});

test("review client: an unknown action, a short commit or no reason is refused for every action", () => {
  assert.throws(() => decisionBody({ cardId: "c", action: "merge", headSha: SHA, reason: "r" }), /action must be one of approve, reject, revise/);
  for (const headSha of [undefined, SHA.slice(0, 12), `${SHA}0`, "z".repeat(40)]) {
    assert.throws(() => decisionBody({ cardId: "c", action: "approve", headSha, reason: "r" }), /40-character commit SHA/, String(headSha));
  }
  for (const action of ["approve", "reject", "revise"]) assert.throws(() => decisionBody({ cardId: "c", action, headSha: SHA, reason: " \n" }), new RegExp(`^Error: ${action} needs a reason`));
});

const FILE = { id: "F1", name: "tor.md", url: "https://files.slack.com/files-pri/T0-F1/tor.md" };
const noFetch = async () => assert.fail("no request may be sent");

test("TOR file: exactly the size limit is accepted, one byte more is not", () => {
  assert.equal(pickTorFile([{ ...FILE, size: TOR_FILE_LIMIT_BYTES }]).status, "file");
  assert.equal(pickTorFile([{ ...FILE, size: TOR_FILE_LIMIT_BYTES + 1 }]).status, "refused");
});

test("TOR file: other attachments beside the one TOR are ignored", () => {
  assert.deepEqual(pickTorFile([null, { id: "F0", name: "logo.png" }, FILE]), { status: "file", file: FILE });
  assert.deepEqual(pickTorFile([null, undefined]), { status: "none" });
  assert.deepEqual(pickTorFile(undefined), { status: "none" });
});

test("TOR file: the bot token is not sent to a host that only looks like Slack's, or without a link or token", async () => {
  for (const url of ["https://files.slack.com.evil.example/x", "https://xfiles.slack.com/x", "https://files.slack.com@evil.example/x", "https://slack.com/x"]) {
    assert.deepEqual(await downloadTorFile({ file: { ...FILE, url }, token: "t", fetchImpl: noFetch }), { ok: false, reason: "The TOR file is not a Slack upload." }, url);
  }
  assert.deepEqual(await downloadTorFile({ file: { ...FILE, url: null }, token: "t", fetchImpl: noFetch }), { ok: false, reason: "The TOR file has no download link." });
  assert.deepEqual(await downloadTorFile({ file: FILE, token: "", fetchImpl: noFetch }), { ok: false, reason: "karant.ai could not read Slack files." });
});

test("TOR file: a streamed file is put together from its pieces, also when a letter is split between two", async () => {
  const bytes = Buffer.from("# ขอบเขตงาน\n");
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(bytes.subarray(0, 4)));
      controller.enqueue(new Uint8Array(bytes.subarray(4)));
      controller.close();
    },
  });
  const result = await downloadTorFile({ file: FILE, token: "t", fetchImpl: async () => new Response(body, { headers: { "content-type": "text/markdown" } }) });
  assert.equal(result.ok, true);
  assert.equal(result.text, "# ขอบเขตงาน\n");
});

test("TOR file: a stream past the limit is cut off, not read to its end", async () => {
  let sent = 0;
  let cancelled = false;
  const body = new ReadableStream({
    pull(controller) {
      sent += 1;
      if (sent > 50) controller.close();
      else controller.enqueue(new Uint8Array(400_000).fill(97));
    },
    cancel() {
      cancelled = true;
    },
  });
  const result = await downloadTorFile({ file: FILE, token: "t", fetchImpl: async () => new Response(body) });
  assert.deepEqual(result, { ok: false, reason: "The TOR file is larger than 1 MB." });
  assert.equal(cancelled, true);
  assert.ok(sent < 10, `${sent} pieces were read`);
});

test("TOR file: a failed or empty download is refused with why", async () => {
  const get = (response) => downloadTorFile({ file: FILE, token: "t", fetchImpl: async () => response });
  assert.deepEqual(await get(new Response("no", { status: 403 })), { ok: false, reason: "Slack did not return the TOR file (403)." });
  assert.deepEqual(await get(new Response("")), { ok: false, reason: "The TOR file was refused: empty file." });
  assert.deepEqual(await get(new Response(Buffer.from([0xff, 0xfe, 0x41]))), { ok: false, reason: "The TOR file was refused: binary file." });
});

test("access card: only a person who may change it gets buttons", () => {
  const view = { project: { key: "demo" }, organization: { name: "Acme" }, members: [], stages: [{ stage: "uat", title: "UAT", approvers: [] }] };
  const buttons = (card) => card.blocks.filter((block) => block.type === "actions").flatMap((block) => block.elements.map((element) => element.action_id));
  assert.deepEqual(buttons(accessCard(view)), []);
  assert.deepEqual(buttons(accessCard(view, { manage: true })), [ACCESS.add, ACCESS.remove, ACCESS.approvers, ACCESS.done]);
});

test("access card: with nobody left to add there is no empty dropdown, which Slack would refuse", () => {
  const card = addMemberCard({ project: { key: "demo" }, organization: { name: "Acme" }, candidates: [{ slackId: null, name: "Web only" }] });
  assert.deepEqual(card.blocks.at(-1).elements.map((element) => element.action_id), [ACCESS.home]);
});

test("access click: a button value that is broken or of the wrong kind names no project and nobody", () => {
  for (const value of [undefined, "{", "null", "7", JSON.stringify({ projectId: 5, pick: { id: "U1" } })]) {
    assert.deepEqual(accessAction({ actionId: ACCESS.saveAdd, value }), { kind: ACCESS.saveAdd, projectId: null, pick: null }, String(value));
  }
  const value = JSON.stringify({ projectId: "demo", stage: "uat", picked: ["U1", 5, null], toggle: "U1" });
  assert.deepEqual(accessAction({ actionId: ACCESS.toggle, value }), { kind: ACCESS.toggle, projectId: "demo", stage: "uat", rule: null, picked: [] });
  assert.deepEqual(accessAction({ actionId: ACCESS.saveApprovers, value }).picked, ["U1"]);
  assert.equal(approverState([{ elements: [{ action_id: ACCESS.home, value }] }]), null);
  assert.equal(approverState(undefined), null);
  assert.equal(cardProject([{ type: "section" }, { elements: [{ value: "{" }] }]), null);
});

function budgetFull(retryAfter) {
  return Object.assign(new Error("full"), { statusCode: 402, responseHeaders: retryAfter === undefined ? {} : { "retry-after": retryAfter }, data: { error: { message: "in flight", metadata: { limit_source: "openrouter_in_flight_budget" } } } });
}

test("model route: the wait before trying again is OpenRouter's, at most 30 seconds, and 5 when it names none", async (t) => {
  t.mock.method(console, "warn", () => {});
  const waits = [];
  t.mock.method(globalThis, "setTimeout", (done, ms) => {
    waits.push(ms);
    queueMicrotask(done);
  });
  const errors = ["2", "600", undefined, "soon", "-1"].map(budgetFull);
  assert.equal(errors.length, IN_FLIGHT_TRIES - 1);
  const answer = { content: [] };
  const result = await openRouterMiddleware({ sink: async () => {} }).wrapGenerate({
    params: {},
    doGenerate: async () => {
      if (errors.length) throw errors.shift();
      return answer;
    },
  });
  assert.equal(result, answer);
  assert.deepEqual(waits, [2000, 30_000, 5000, 5000, 5000]);
});

test("model route: a failure that is not about credit reaches the caller as it is, after one try", async () => {
  const failure = Object.assign(new Error("bad gateway"), { statusCode: 502 });
  let tries = 0;
  const call = async () => {
    tries += 1;
    throw failure;
  };
  const middleware = openRouterMiddleware({ sink: async () => {} });
  await assert.rejects(middleware.wrapGenerate({ params: {}, doGenerate: call }), (error) => error === failure);
  await assert.rejects(middleware.wrapStream({ params: {}, doStream: call }), (error) => error === failure);
  assert.equal(tries, 2);
});

test("model route: a credit refusal with an unreadable body still gets the plain reason", () => {
  const error = Object.assign(new Error("Payment\n  Required"), { statusCode: 402, responseBody: "<html>" });
  const said = creditError(error);
  assert.match(said.message, /^OpenRouter has no credit left for this call \(HTTP 402: Payment Required\)\./);
  assert.equal(said.cause, error);
});

test("model route: the caller's own OpenRouter options are kept beside the effort, and its params are not changed", () => {
  const params = Object.freeze({ reasoning: "high", headers: Object.freeze({ "X-Title": "a", other: "b" }), providerOptions: Object.freeze({ openrouter: Object.freeze({ user: "u" }), gateway: Object.freeze({ x: 1 }) }) });
  const sent = openRouterCallParams(params);
  assert.deepEqual(sent.providerOptions, { openrouter: { user: "u", reasoning: { effort: "high" } }, gateway: { x: 1 } });
  assert.deepEqual(sent.headers, { other: "b" });
});

// Sets these settings for one test only; undefined removes one.
function settings(t, values) {
  for (const [name, value] of Object.entries(values)) {
    const before = process.env[name];
    t.after(() => {
      if (before === undefined) delete process.env[name];
      else process.env[name] = before;
    });
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
}

test("GitHub token: a connector that returns no token stops the work", async (t) => {
  settings(t, { GITHUB_APP_ID: undefined, GITHUB_APP_PRIVATE_KEY: undefined, GITHUB_APP_INSTALLATION_ID: undefined, GITHUB_CONNECTOR: "github/test", GITHUB_TOKEN: "must-not-be-used" });
  t.mock.method(globalThis, "fetch", noFetch);
  await assert.rejects(resolveGithubToken({ getToken: async () => ({}) }), { message: "GitHub connector returned an empty token." });
});

test("GitHub token: without the platform's database no project home is made", async (t) => {
  settings(t, { DATABASE_URL: undefined });
  assert.equal(await projectHomeFor({}, { definition: "standard" }), null);
});
