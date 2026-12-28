// What the web shows and lets a person do at the edges of a project's life,
// and the small readers beside it: answers, chapters, prices, the inventory.
import assert from "node:assert/strict";
import test from "node:test";
import { toAnswerWithResponder, toAskQuestionRequest, webDeciderFromResponder } from "../lib/ask-answer.mjs";
import { chapterMessage, chapterNumber } from "../lib/chapters.mjs";
import { pricesAdd, pricesList } from "../lib/commands/prices.mjs";
import { PHASES } from "../lib/phases.mjs";
import { cardView, projectView, registerReader } from "../lib/web-project.mjs";
import { checkInventory, COLUMNS, readRows } from "../scripts/count-inventory.mjs";

const project = { key: "acme", workflow_definition: "iso", repository: "org/acme" };
const SHA = "a".repeat(40);
const card = (over = {}) => ({ id: "c1", project_key: "acme", stage: "srs", pr: 4, head_sha: SHA, state: "open", decision: "", posted_at: "2026-12-10T12:00:00.000Z", ...over });
const allApproved = () => Object.fromEntries(PHASES.map((phase) => [phase.block, { status: "approved" }]));

test("a project with every step approved is completed and stays on its last step", () => {
  const view = projectView({ project, register: allApproved() });
  assert.equal(view.status, "completed");
  assert.equal(view.currentStep, view.steps.at(-1).key);
  const last = PHASES.at(-1);
  const almost = projectView({ project, register: { ...allApproved(), [last.block]: { status: "none" } } });
  assert.equal(almost.status, "running");
  assert.equal(almost.steps.at(-1).state, "active", "with no session, the first step not yet approved is the active one");
});

test("a rejected project has no active step, even while a session is known", () => {
  const view = projectView({ project, register: { status: "rejected" }, session: { agent: PHASES[0].agent } });
  assert.equal(view.status, "rejected");
  assert.deepEqual([...new Set(view.steps.map((step) => step.state))], ["waiting"]);
});

test("nobody can decide a step without an open card, without signing in, or as another step's approver", () => {
  const approvers = [{ phase: "srs", user_id: "u1", display_name: "Pat" }, { phase: "tor", user_id: "u2", display_name: "Sam" }];
  const canDecide = (cards, userId) => projectView({ project, register: null, cards, approvers, userId }).steps.find((step) => step.stage === "srs").canDecide;
  assert.equal(canDecide([card()], "u1"), true);
  assert.equal(canDecide([card({ state: "decided", decision: "approved" })], "u1"), false);
  assert.equal(canDecide([card()], null), false);
  assert.equal(canDecide([card()], "u2"), false);
});

test("a card can't be approved while its checks are unknown, or once it is closed", () => {
  const passed = { state: "passed", passed: 1, total: 1, items: [] };
  assert.equal(cardView({ card: card(), repo: "org/acme", readiness: passed }).canApprove, true);
  assert.equal(cardView({ card: card(), repo: "org/acme", readiness: null }).canApprove, false);
  assert.equal(cardView({ card: card({ state: "decided", decision: "approved" }), repo: "org/acme", readiness: passed }).canApprove, false);
  assert.equal(cardView({ card: card({ state: "replaced" }), repo: "org/acme", readiness: passed }).canApprove, false);
});

test("the register reader keeps projects apart, and a failed read is tried again", async () => {
  let failing = true;
  const reads = [];
  const client = {
    owner: "org", repo: "acme",
    async request(method, path) {
      if (path.includes("/contents/")) {
        reads.push(path);
        if (failing) throw new Error("GitHub is down");
        const key = path.includes("projects/one/") ? "approved" : "none";
        return { encoding: "base64", content: Buffer.from(`tor:\n  status: ${key}\n`).toString("base64") };
      }
      if (path.includes("/branches/")) {
        assert.ok(path.endsWith("/branches/release%2F1"), "the repository's own default branch, encoded");
        return { commit: { sha: SHA } };
      }
      return { default_branch: "release/1" };
    },
  };
  const read = registerReader({ fresh: 1000, now: () => 0 });
  await assert.rejects(read(client, "one"), /GitHub is down/);
  failing = false;
  assert.deepEqual(await read(client, "one"), { sha: SHA, register: { tor: { status: "approved" } } });
  assert.equal((await read(client, "two")).register.tor.status, "none");
  assert.equal(reads.length, 3);
});

test("only a whole Org Brain principal becomes a web decider", () => {
  const ORG = "11111111-1111-4111-8111-111111111111";
  const USER = "22222222-2222-4222-8222-222222222222";
  assert.equal(webDeciderFromResponder({ id: `orgbrain:${ORG}:${USER}` }), `web:${ORG}:${USER}`);
  for (const id of [`orgbrain:${ORG}`, `orgbrain:${ORG}:${USER}:x`, `x-orgbrain:${ORG}:${USER}`, `web:${ORG}:${USER}`, "", 7, undefined]) assert.equal(webDeciderFromResponder({ id }), null, String(id));
  const answered = toAnswerWithResponder({ status: "answered", text: "yes", responder: { id: `orgbrain:${ORG}:${USER}` } }, new Date(0));
  assert.deepEqual([answered.responder, answered.decider], [null, `web:${ORG}:${USER}`]);
  // A Slack-looking id with anything around it names nobody.
  assert.equal(toAnswerWithResponder({ status: "answered", text: "yes", responder: { id: "slack:T1:U0PERSON:admin" } }).decider, null);
});

test("no answer at all is unavailable; a chosen option wins over typed text; an empty option list still offers a choice", () => {
  assert.deepEqual(toAnswerWithResponder(undefined), { status: "unavailable" });
  const both = toAnswerWithResponder({ status: "answered", optionId: "A", text: "B" });
  assert.equal(both.answer, "A");
  assert.deepEqual(toAskQuestionRequest({ question: "Which?", options: [] }), { allowFreeform: true, display: "select", prompt: "Which?", options: [] });
});

test("a chapter for a phase outside the workflow has no number; an unknown workflow counts in the ISO order", () => {
  assert.equal(chapterNumber("implementation", "uiux"), null);
  assert.equal(chapterMessage("implementation", { workflow: "uiux" }).blocks[1].elements[0].text, ":large_green_square:  *Chapter*");
  assert.equal(chapterNumber("srs", "no-such-workflow"), "three");
});

const NOW = () => new Date("2026-12-20T08:00:00.000Z");
const price = (options = {}) => ({ options: { vendor: "gateway", model: " acme/model-1 ", input: "0", output: "2.5", source: "https://example.com/prices", "fetched-at": "2026-12-20T08:00:00Z", ...options } });
const refusal = (options) => {
  try {
    pricesAdd.parse(price(options), { now: NOW });
  } catch (error) {
    return [error.code, error.message];
  }
  return null;
};

test("prices add reads a free price as 0 and a missing cache price as none", () => {
  assert.deepEqual(pricesAdd.parse(price(), { now: NOW }), {
    vendor: "gateway", model: "acme/model-1", host: null, input: 0, output: 2.5, cacheRead: null, source: "https://example.com/prices", fetchedAt: "2026-12-20T08:00:00.000Z",
  });
});

test("prices add refuses a bad price, vendor, time or missing value", () => {
  for (const input of ["-1", "abc", "Infinity", "1,5"]) assert.deepEqual(refusal({ input }), ["invalid_input", "--input must be a number of US dollars per million tokens, 0 or more"], input);
  assert.deepEqual(refusal({ output: "  " }), ["invalid_input", "--output is required"]);
  assert.deepEqual(refusal({ vendor: "direct" }), ["invalid_input", "--vendor must be gateway or openrouter"]);
  assert.deepEqual(refusal({ model: "m".repeat(201) }), ["invalid_input", "--model is longer than 200 characters"]);
  assert.equal(refusal({ model: "m".repeat(200) }), null);
  assert.deepEqual(refusal({ "fetched-at": "yesterday" }), ["invalid_input", "--fetched-at must be a time, such as 2026-12-20T08:00:00Z"]);
  assert.equal(refusal({ "fetched-at": "2026-12-20T08:05:00Z" }), null, "five minutes ahead is a clock difference");
  assert.deepEqual(refusal({ "fetched-at": "2026-12-20T08:05:01Z" }), ["invalid_input", "--fetched-at is in the future"]);
});

test("the same price again is unchanged; any difference, a free cache price included, is a new row", async () => {
  // Postgres gives numeric columns as text.
  const current = { host: null, input_usd_per_mtok: "0.000", output_usd_per_mtok: "2.50", cache_read_usd_per_mtok: null };
  const db = (row) => ({ query: async () => ({ rows: row ? [row] : [] }) });
  const args = pricesAdd.parse(price(), { now: NOW });
  const check = (change = {}, row = current) => pricesAdd.check({ db: db(row) }, { ...args, ...change });
  assert.deepEqual(await check(), { code: "unchanged", message: "the current price of acme/model-1 on gateway is already this one" });
  for (const change of [{ input: 0.1 }, { output: 2.6 }, { cacheRead: 0 }, { host: "one-host" }]) assert.equal(await check(change), null, JSON.stringify(change));
  assert.equal(await check({}, null), null, "a model without a price");
});

test("prices list gives numbers, and keeps no cache price apart from a free one", async () => {
  const row = { vendor: "gateway", model: "m", input_usd_per_mtok: "1.50", output_usd_per_mtok: "2", cache_read_usd_per_mtok: null, source: "s", fetched_at: "2026-12-20T08:00:00Z" };
  const { prices } = await pricesList.read({ query: async () => ({ rows: [row, { ...row, host: "h", cache_read_usd_per_mtok: "0" }] }) });
  const shown = { vendor: "gateway", model: "m", host: null, input: 1.5, output: 2, cacheRead: null, source: "s", fetchedAt: "2026-12-20T08:00:00.000Z" };
  assert.deepEqual(prices, [shown, { ...shown, host: "h", cacheRead: 0 }]);
});

test("an inventory source named like a built-in property is a problem, not a crash", () => {
  const row = ["constructor", "Term", "a.md:1", "drop", "", "", "", "", "Not used.", "zoe"].join(",");
  const { rows } = readRows([{ path: "inventory.csv", text: `${COLUMNS.join(",")}\n${row}` }]);
  assert.equal(checkInventory(rows).problems[0], 'inventory.csv row 2: the source "constructor" is not one of Org Brain, Karant, SS Automation, Research, New');
});
