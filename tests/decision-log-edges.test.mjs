// The edges of a project's decision log (lib/decision-log.mjs) and of the
// check on a change review (lib/change-review.mjs): which GitHub issue is the
// log, what is kept when Slack fails, and which change reviews are refused.
import assert from "node:assert/strict";
import test from "node:test";
import { changePullRequestFiles, changeReviewValidationInput, validateChangeReview } from "../lib/change-review.mjs";
import { decisionLogFromMessages, decisionLogMarker, decisionLogRecord, decisionRecord, ensureDecisionLog, gateDecisionRecord, logDecision, threadDecisionContext } from "../lib/decision-log.mjs";
import { sha256 } from "../lib/srs-validate.mjs";

const AT = "2026-12-02T16:53:12.000Z";
const PERSON = "U0CFRUV378D";
const record = (over = {}) => decisionRecord({ projectId: "demo", answer: "Yes", userId: PERSON, at: AT, source: "button", ...over });
const logIssue = (number, extra = {}) => ({ number, html_url: `u${number}`, body: decisionLogMarker("demo"), ...extra });

// GitHub with a list of issues, 100 to a page, newest first as given.
// known: the answers of GET /issues/<n>; a number not in it is not found.
function github(listed = [], known = {}) {
  const calls = [];
  return {
    owner: "o",
    repo: "r",
    calls,
    async request(method, path) {
      calls.push(`${method} ${path}`);
      const page = path.match(/&page=(\d+)$/);
      if (method === "GET" && page) return listed.slice((Number(page[1]) - 1) * 100, Number(page[1]) * 100);
      if (method === "GET") return known[path.split("/").at(-1)] ?? null;
      if (path === "/repos/o/r/issues") return { number: 900, html_url: "u900" };
      return null;
    },
  };
}
const created = (client) => client.calls.filter((call) => call === "POST /repos/o/r/issues").length;

// --- the decision record -----------------------------------------------------

test("a decision's answer is kept whole up to 500 characters and its question up to 300, and cut with an ellipsis beyond", () => {
  assert.equal(record({ answer: "a".repeat(500) }).answer, "a".repeat(500));
  assert.equal(record({ answer: "a".repeat(501) }).answer, `${"a".repeat(499)}…`);
  assert.equal(record({ question: "q".repeat(300) }).question, "q".repeat(300));
  assert.equal(record({ question: "q".repeat(301) }).question, `${"q".repeat(299)}…`);
});

test("a decision with no valid time is refused, never recorded with a made-up one", () => {
  assert.throws(() => record({ at: "yesterday" }), /a decision needs a valid time/);
});

test("a gate decision made on the web has no Slack person, so it makes no record here", () => {
  assert.equal(gateDecisionRecord({ projectId: "demo", pr: 1, action: "approve", decidedBy: "web:org-1:user-1", decidedAt: AT }), null);
});

test("a gate decision with no pull request number links to nothing", () => {
  const made = gateDecisionRecord({ projectId: "demo", action: "approve", decidedBy: `slack:${PERSON}`, decidedAt: AT }, { repo: "o/r" });
  assert.deepEqual([made.question, made.link, made.decidedBy], ["Gate", null, `slack:${PERSON}`]);
});

// --- which issue is the log --------------------------------------------------

test("a remembered issue that is gone, a pull request or another project's log is not used; the list is read instead", async () => {
  const wrong = { gone: null, "a pull request": logIssue(7, { pull_request: {} }), "another project's": { ...logIssue(7), body: decisionLogMarker("other") } };
  for (const [why, answer] of Object.entries(wrong)) {
    const client = github([logIssue(3)], { 7: answer });
    assert.deepEqual(await ensureDecisionLog(client, "demo", { knownIssue: 7 }), { number: 3, url: "u3", created: false }, why);
    assert.equal(client.calls[0], "GET /repos/o/r/issues/7", why);
  }
});

test("a log beyond the first page of issues is found, not created again", async () => {
  const others = Array.from({ length: 100 }, (_, i) => ({ number: 500 - i, body: "something else" }));
  const client = github([...others, logIssue(12)]);
  assert.deepEqual(await ensureDecisionLog(client, "demo"), { number: 12, url: "u12", created: false });
  assert.equal(created(client), 0);
});

test("an invalid project id, or a decision with no project, sends GitHub nothing", async () => {
  const client = github();
  await assert.rejects(ensureDecisionLog(client, "../demo"), /invalid project id/);
  await assert.rejects(ensureDecisionLog(client, null), /invalid project id/);
  assert.equal(await logDecision(client, record({ projectId: "../demo" })), null);
  assert.equal(await logDecision(client, null), null);
  assert.deepEqual(client.calls, []);
});

test("a logged decision whose comment came back without a link points at the log issue", async () => {
  assert.deepEqual(await logDecision(github(), record()), { issue: 900, url: "u900", created: true });
});

test("the newest log issue the thread remembers for this project wins; a broken record is passed over", () => {
  const messages = [decisionLogRecord("demo", 1), decisionLogRecord("demo", 2), decisionLogRecord("other", 3), decisionLogRecord("demo", "4"), { text: '```json\n{"kind":\n```' }, null];
  assert.equal(decisionLogFromMessages(messages, "demo"), 2);
  assert.equal(decisionLogFromMessages(null, "demo"), null);
});

// --- reading the thread ------------------------------------------------------

test("a long thread is read page by page, and the pages read before Slack failed are kept", async () => {
  const cursors = [];
  const slack = {
    async request(_method, { cursor }) {
      cursors.push(cursor ?? null);
      if (cursor === "c2") throw new Error("slack is down");
      return cursor ? { ok: true, messages: [{ ts: "2", text: "Which option?" }], response_metadata: { next_cursor: "c2" } } : { ok: true, messages: [decisionLogRecord("demo", 8)], response_metadata: { next_cursor: "c1" } };
    },
  };
  const context = await threadDecisionContext({ slack, channelId: "C1", threadTs: "1", messageTs: "2", projectIdFrom: (messages) => (messages.length === 2 ? "demo" : null) });
  assert.deepEqual(context, { projectId: "demo", question: "Which option?", logIssue: 8 });
  assert.deepEqual(cursors, [null, "c1", "c2"]);
});

// --- the check on a change review --------------------------------------------

const TOR = "# TOR";
const item = (heading, klass, disposition) => `## ${heading}\n\nClass: ${klass}\nDisposition: ${disposition}\n`;
const errorsOf = (review, over = {}) => validateChangeReview({ review, torText: TOR, expectedTorSha256: sha256(TOR), originalSrs: "Source: IS-001", revisedSrs: "Source: IS-001", ...over }).errors;

test("every item of a review is checked, also one whose heading carries a title", () => {
  const review = `${item("CR-001", "elaboration", "accept")}\n${item("CR-002: Add a login page", "contradiction", "accept")}`;
  assert.deepEqual(errorsOf(review), ["CR-002 contradicts the frozen TOR and cannot be accepted"]);
});

test("a review with no items, or an item with no class or an unknown disposition, is refused", () => {
  assert.deepEqual(errorsOf("# Change review\n"), ["no CR-nnn items were found"]);
  assert.deepEqual(errorsOf("## CR-001\n\nFeedback: more colours\n\nDisposition: maybe\n"), ["CR-001 class must be elaboration or contradiction", "CR-001 disposition must be accept or reject"]);
});

test("a changed TOR, or no baseline hash to compare it with, is refused", () => {
  const review = item("CR-001", "elaboration", "reject");
  assert.deepEqual(errorsOf(review), []);
  assert.deepEqual(errorsOf(review, { torText: `${TOR} edited` }), ["TOR hash does not match the frozen baseline"]);
  assert.deepEqual(errorsOf(review, { expectedTorSha256: "" }), ["TOR hash does not match the frozen baseline"]);
});

test("a scope id waived with no reason counts as dropped; with a reason it is kept", () => {
  const review = item("CR-001", "elaboration", "accept");
  const row = (reason) => `| Requirement | Source IS | Status | Reason |\n| --- | --- | --- | --- |\n| FR-001 | IS-001 | N/A | ${reason} |`;
  assert.deepEqual(errorsOf(review, { revisedSrs: "# SRS", revisedTraceability: row("") }), ["revised SRS drops IS-001"]);
  assert.deepEqual(errorsOf(review, { revisedSrs: "# SRS", revisedTraceability: row("Deferred.") }), []);
});

test("what was not revised is checked, and committed, as it was", () => {
  const loaded = { srsText: "srs", torText: TOR, torSha256: "h", traceabilityText: "rows" };
  assert.deepEqual(changeReviewValidationInput({ loaded, review: null, revisedSrs: "", revisedTraceability: null }), {
    review: "", originalSrs: "srs", revisedSrs: "srs", originalTraceability: "rows", revisedTraceability: "rows", torText: TOR, expectedTorSha256: "h",
  });
  // An emptied traceability file is a revision, not a missing one.
  assert.equal(changeReviewValidationInput({ loaded, review: "", revisedSrs: "", revisedTraceability: "" }).revisedTraceability, "");
  assert.deepEqual(changePullRequestFiles({ projectId: "demo", review: "r", revisedSrs: "s", report: "v" }), [
    { path: "projects/demo/docs/change-review.md", content: "r" },
    { path: "projects/demo/docs/change-validation.md", content: "v" },
    { path: "projects/demo/docs/srs.md", content: "s" },
  ]);
});
