// Edges of sending an approval card: Slack's limits at their boundary, whose
// messages count, and what the phase watch leaves alone.
import assert from "node:assert/strict";
import test from "node:test";
import { cardProblems, cardRetrier, deliveryReport, fitCard, latestDelivery, owedNotice, renderDeliveryRecord, sendGateCard, sendOutcome, SLACK_LIMITS, threadLink } from "../lib/card-delivery.mjs";
import { b2Card, MAX_ROWS, slackLayout } from "../lib/b2-card.mjs";
import { deploymentOnApproval } from "../lib/deployment.mjs";
import { openIssuePlanDraft, planningGateSummary } from "../lib/planning-draft.mjs";
import { renderGateCard } from "../lib/slack-gate.mjs";

const SHA = "3833b9c93239c1067b3c32ed9a7bdb4a19beb1ef";
const TARGET = { projectId: "demo", stage: "uat", repo: "acme/factory", pr: 339, headSha: SHA };
const BOT = "factory-bot[bot]";
const AT = "2026-12-06T03:50:00.000Z";
const TEMPORARY = { kind: "temporary", code: "ratelimited", detail: null, retryAfter: null };
const app = (text) => ({ bot_id: "B1", text });
const section = (length) => ({ type: "section", text: { type: "mrkdwn", text: "a".repeat(length) } });

// The phase watch over one pull request, with every message it posts.
function watch({ comments }) {
  const posted = [];
  const client = {
    owner: "acme",
    repo: "factory",
    identity: { botLogin: BOT },
    request: async (method, path) => (/\/pulls\/\d+$/.test(path) ? { number: 339, state: "open", head: { sha: SHA } } : /\/comments$/.test(path) ? comments : []),
  };
  const slack = async (method, body) => (posted.push(body), { ok: true, ts: "11.1" });
  const retry = cardRetrier({ createClient: async () => client, registry: null });
  return { posted, run: (input) => retry({ slack, channelId: "C1", threadTs: "10.1", projectId: "demo", ...input }) };
}
const kept = (record) => ({ body: renderDeliveryRecord({ target: TARGET, attempt: 1, outcome: TEMPORARY, card: renderGateCard(TARGET), at: AT, ...record }), user: { login: BOT }, authorLogin: BOT });

test("text exactly at Slack's limit passes, and one character more is shortened to fit", () => {
  assert.deepEqual(cardProblems({ blocks: [section(SLACK_LIMITS.sectionText)] }), []);
  const over = { blocks: [section(SLACK_LIMITS.sectionText + 1), { type: "header", text: { type: "plain_text", text: "h".repeat(151) } }] };
  const fitted = fitCard(over);
  assert.equal(fitted.ok, true);
  assert.deepEqual(fitted.shortened.map((problem) => [problem.type, problem.size]), [["section", 3001], ["header", 151]]);
  assert.equal(fitted.card.blocks[1].text.text, `${"h".repeat(149)}…`);
  assert.equal(over.blocks[1].text.text.length, 151, "the card given is not changed");
});

test("a card with 51 blocks is refused here and never sent to Slack", async () => {
  const sent = [];
  const result = await sendGateCard({ post: async (payload) => sent.push(payload), card: { text: "x", blocks: Array.from({ length: 51 }, () => section(1)) }, registry: null });
  assert.equal(result.status, "failed");
  assert.deepEqual([result.outcome.kind, result.outcome.code], ["format", "local_check"]);
  assert.match(result.outcome.detail, /\b51 of 50\b/);
  assert.deepEqual(sent, []);
});

test("the wait before a second attempt is kept between one and five seconds", async () => {
  for (const [retryAfter, expected] of [[60, 5000], [0.2, 1000], [undefined, 2000]]) {
    const waits = [];
    const answers = [{ ok: false, error: "ratelimited", retry_after: retryAfter }, { ok: true, ts: "1.2" }];
    const result = await sendGateCard({ post: async () => answers.shift(), card: renderGateCard(TARGET), wait: async (ms) => waits.push(ms), registry: null });
    assert.deepEqual(waits, [expected]);
    assert.equal(result.status, "delivered");
    assert.equal(result.attempts, 2);
  }
});

test("an undocumented invalid_ code is a format problem, and a refusal without a code is an unknown error", () => {
  assert.equal(sendOutcome({ result: { ok: false, error: "invalid_something_new" } }).kind, "format");
  assert.equal(sendOutcome({ result: { ok: false } }).code, "unknown_error");
});

test("a delivery record for another commit or another project is not this card's", () => {
  const comments = [kept({ status: "retrying" })];
  assert.equal(latestDelivery(comments, TARGET, BOT).status, "retrying");
  assert.equal(latestDelivery(comments, { ...TARGET, headSha: "0".repeat(40) }, BOT), null);
  assert.equal(latestDelivery(comments, { ...TARGET, projectId: "other" }, BOT), null);
  assert.equal(latestDelivery(comments, TARGET, "someone-else"), null);
});

test("a card already delivered is not posted a second time by the watch", async () => {
  const { posted, run } = watch({ comments: [kept({ status: "retrying" }), kept({ status: "delivered", attempt: 2, outcome: null, card: null })] });
  assert.equal(await run({ messages: [app(owedNotice(TARGET, TEMPORARY).text)] }), null);
  assert.deepEqual(posted, []);
});

test("the report links to the message in its thread, or to nothing without a place", () => {
  assert.equal(threadLink({ channel: "C1", threadTs: "10.1", messageTs: "11.2" }), "https://slack.com/archives/C1/p112?thread_ts=10.1");
  assert.equal(threadLink({ channel: "C1", threadTs: "10.1" }), "https://slack.com/archives/C1/p101");
  assert.equal(threadLink({ channel: "C1" }), null);
  const report = deliveryReport({ target: TARGET, record: { attempt: 2, error: { kind: "access", code: "is_archived" }, slack: { channel: "C1", threadTs: "10.1" } }, at: AT });
  assert.deepEqual(report.error, { kind: "access", code: "is_archived", detail: null });
  assert.equal(report.attempts, 2);
  assert.equal(report.thread, "https://slack.com/archives/C1/p101");
});

test("a compact card leaves out empty rows before it counts five, and an unknown kind is shown as working", () => {
  const rows = [["Empty", ""], null, ...Array.from({ length: 6 }, (_, index) => [`R${index + 1}`, "v"])];
  const card = b2Card({ kind: "nonsense", title: "T", rows });
  assert.equal(card.color, "#1d6fe0");
  assert.deepEqual(card.blocks[0].text.text.split("\n"), ["*T*", ...Array.from({ length: MAX_ROWS }, (_, index) => `R${index + 1}   v`)]);
});

test("an edit clears earlier blocks and the colour bar, and a new message sends neither", () => {
  assert.deepEqual(slackLayout({ blocks: [], color: null }, { edit: true }), { blocks: [], attachments: [] });
  assert.deepEqual(slackLayout({ blocks: [], color: null }), {});
  assert.deepEqual(slackLayout(null, { edit: true }), {});
});

test("after an Approve with no merge, no project or no architecture, no host is acted on", async () => {
  const calls = [];
  const onApproval = (text) => deploymentOnApproval({ createClient: async () => ({}), readText: async (client, path, ref) => (calls.push([path, ref]), text), hosts: { vercel: async () => calls.push("deployed") }, neonConnected: true });
  const decision = { stage: "release", projectId: "demo" };
  assert.equal(await onApproval("x")({ decision, mergeCommit: null }), null);
  assert.equal(await onApproval("x")({ decision: { stage: "release" }, mergeCommit: SHA }), null);
  assert.equal(await onApproval("x")({ decision: { ...decision, stage: "srs" }, mergeCommit: SHA }), null);
  assert.deepEqual(calls, []);
  assert.equal(await onApproval(null)({ decision, mergeCommit: SHA }), null);
  assert.deepEqual(calls, [["projects/demo/docs/architecture.md", SHA]], "read at the merged commit, and nothing deployed");
});

test("a feature-issue plan that fails its checks opens no pull request", async () => {
  const requests = [];
  const client = { owner: "o", repo: "r", request: async (...input) => requests.push(input) };
  await assert.rejects(openIssuePlanDraft(client, { projectId: "demo", stamp: "1", baseBranch: "main", architecture: "### C-001 Tasks\n", issues: "" }), /^Error: Refusing to open a feature-issue plan pull request while validation fails: ./);
  assert.deepEqual(requests, []);
});

test("the plan's summary counts each architecture component once and ignores unknown ones", () => {
  const issues = [{ source: "C-001" }, { source: "C-001, C-009" }, {}];
  assert.equal(
    planningGateSummary({ ok: true, issues, order: [] }, "### C-001 Tasks\n### C-002 Users\n"),
    "Validation: pass\nFeature issues: 3\nComponents with an issue: 1/2\nBuild order: none",
  );
});
