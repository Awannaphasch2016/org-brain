// L-111: a gate card is checked against Slack's limits before it is sent,
// Slack's answer is read, a temporary failure gets one more attempt, and a
// failure that stays is said in the thread with a "Notify developers" button.
import assert from "node:assert/strict";
import test from "node:test";
import {
  CARD_ATTEMPTS,
  cardProblems,
  cardRetrier,
  DELIVERY_KIND,
  deliveryLog,
  failureMessage,
  fitCard,
  latestDelivery,
  missingCard,
  NOTIFY_ACTION,
  owedCard,
  owedNotice,
  renderDeliveryRecord,
  reportFailedCard,
  sendGateCard,
  sendOutcome,
  SLACK_LIMITS,
} from "../lib/card-delivery.mjs";
import { notifyDevelopers, renderReport, REPORT_KIND } from "../lib/developer-notice.mjs";
import { gateCardTarget } from "../lib/gate-card-target.mjs";
import { parseFencedRecord } from "../lib/gate-decision.mjs";
import { deliverPhaseOutput, notesRecorder } from "../lib/orchestrator.mjs";
import { renderGateCard } from "../lib/slack-gate.mjs";

const SHA = "3833b9c93239c1067b3c32ed9a7bdb4a19beb1ef";
const TARGET = { projectId: "task-tracker-lite-1675", stage: "uat", repo: "acme/factory", pr: 339, headSha: SHA };
const BOT = "factory-bot[bot]";

function gateCard(extra = []) {
  const card = renderGateCard(TARGET);
  const at = card.blocks.findIndex((block) => block.type === "actions");
  return { ...card, blocks: [...card.blocks.slice(0, at), ...extra, ...card.blocks.slice(at)] };
}

function longSection(characters) {
  const line = "• OI-017 The project owner sets up the Vercel project himself for this first run.";
  const lines = [];
  while (lines.join("\n").length < characters) lines.push(line);
  return { type: "section", text: { type: "mrkdwn", text: lines.join("\n") } };
}

// A Slack that answers each chat.postMessage from a list, then accepts.
function slackWith(answers = []) {
  const sent = [];
  const queue = [...answers];
  const post = async (payload) => {
    sent.push(payload);
    const next = queue.length ? queue.shift() : { ok: true, ts: `1.${sent.length}` };
    if (next instanceof Error) throw next;
    return next;
  };
  return { sent, post, cards: () => sent.filter((payload) => gateCardTarget(payload)) };
}

// A pull request's comments, as the GitHub client the gate uses.
function github({ comments = [], pull = { number: 339, state: "open", head: { sha: SHA } } } = {}) {
  const posted = [];
  const client = {
    owner: "acme",
    repo: "factory",
    identity: { botLogin: BOT },
    request: async (method, path, options) => {
      if (method === "POST" && /\/issues\/\d+\/comments$/.test(path)) {
        const comment = { id: posted.length + 1, body: options.body.body, user: { login: BOT }, html_url: `https://github.com/acme/factory/pull/339#issuecomment-${posted.length + 1}` };
        posted.push(comment);
        return comment;
      }
      if (/\/issues\/\d+\/comments$/.test(path)) return [...comments, ...posted];
      if (/\/pulls\/\d+$/.test(path)) return pull;
      return [];
    },
  };
  return { client, posted, createClient: async () => client };
}

function recordsIn(posted) {
  return posted.map((comment) => parseFencedRecord(comment.body, DELIVERY_KIND)).filter(Boolean);
}

test("a section over Slack's limit is found and shortened at a line end", () => {
  const card = gateCard([longSection(4076)]);
  const problems = cardProblems(card);
  assert.equal(problems.length, 1);
  assert.equal(problems[0].limit, SLACK_LIMITS.sectionText);
  assert.ok(problems[0].size > 3000);
  const fitted = fitCard(card);
  assert.equal(fitted.ok, true);
  assert.equal(fitted.shortened.length, 1);
  const text = fitted.card.blocks.find((block) => block.type === "section" && block.text.text.includes("OI-017")).text.text;
  assert.ok(text.length <= 3000);
  assert.match(text, /\n_Shortened to fit Slack\. The rest is in the pull request\._$/);
  // Cut at a line end: every kept line is whole.
  assert.ok(text.split("\n").slice(0, -1).every((line) => line.endsWith("first run.")));
  // The decision buttons are untouched.
  assert.deepEqual(gateCardTarget(fitted.card), gateCardTarget(card));
});

test("a card inside the limits is left as it is", () => {
  const card = gateCard();
  assert.deepEqual(cardProblems(card), []);
  assert.equal(fitCard(card).card, card);
});

test("a problem that shortening cannot fix is reported, not sent", async () => {
  const card = gateCard();
  const actions = card.blocks.find((block) => block.type === "actions");
  const crowded = { ...card, blocks: card.blocks.map((block) => (block === actions ? { ...block, elements: Array.from({ length: 26 }, () => block.elements[0]) } : block)) };
  assert.equal(fitCard(crowded).ok, false);
  const slack = slackWith();
  const sent = await sendGateCard({ post: slack.post, card: crowded });
  assert.equal(sent.status, "failed");
  assert.equal(sent.outcome.code, "local_check");
  // Slack is not asked to take a card known to be too large: only the
  // failure message is posted.
  assert.equal(slack.cards().length, 0);
  assert.equal(slack.sent.length, 1);
  assert.match(slack.sent[0].blocks[0].text.text, /could not be delivered/);
});

test("Slack's answers are sorted by what another attempt can fix", () => {
  assert.equal(sendOutcome({ result: { ok: true, ts: "1.2" } }).kind, "delivered");
  // A sender that hands back nothing has sent the message.
  assert.equal(sendOutcome({ result: undefined }).kind, "delivered");
  assert.equal(sendOutcome({ error: new Error("socket hang up") }).code, "no_reply");
  assert.equal(sendOutcome({ error: new Error("socket hang up") }).kind, "temporary");
  for (const code of ["ratelimited", "rate_limited", "internal_error", "fatal_error", "service_unavailable", "request_timeout"]) assert.equal(sendOutcome({ result: { ok: false, error: code } }).kind, "temporary", code);
  for (const code of ["invalid_blocks", "invalid_blocks_format", "msg_too_long", "no_text", "too_many_attachments", "invalid_arg_name"]) assert.equal(sendOutcome({ result: { ok: false, error: code } }).kind, "format", code);
  for (const code of ["channel_not_found", "not_in_channel", "is_archived", "invalid_auth", "account_inactive"]) assert.equal(sendOutcome({ result: { ok: false, error: code } }).kind, "access", code);
  assert.equal(sendOutcome({ result: { ok: false, error: "something_new" } }).kind, "unknown");
  const refused = sendOutcome({ result: { ok: false, error: "invalid_blocks", response_metadata: { messages: ["[ERROR] must be less than 3001 characters"] } } });
  assert.match(refused.detail, /3001/);
  assert.equal(sendOutcome({ result: { ok: false, error: "ratelimited", retry_after: 30 } }).retryAfter, 30);
});

test("a card Slack accepts is sent once and leaves no record", async () => {
  const slack = slackWith();
  const hub = github();
  const sent = await sendGateCard({ post: slack.post, card: gateCard(), threadTs: "10.1", log: deliveryLog(hub.createClient) });
  assert.equal(sent.status, "delivered");
  assert.equal(sent.attempts, 1);
  assert.equal(slack.sent.length, 1);
  assert.equal(slack.sent[0].threadTs, "10.1");
  assert.equal(hub.posted.length, 0);
});

test("the over-limit card of pull request #339 is shortened and delivered", async () => {
  const slack = slackWith();
  const sent = await sendGateCard({ post: slack.post, card: gateCard([longSection(4076)]) });
  assert.equal(sent.status, "delivered");
  assert.deepEqual(cardProblems({ blocks: slack.sent[0].blocks }), []);
});

test("a format rejection is not retried: the thread gets the failure message with Notify developers", async () => {
  const slack = slackWith([{ ok: false, error: "invalid_blocks", response_metadata: { messages: ["[ERROR] invalid block"] } }]);
  const hub = github();
  const sent = await sendGateCard({ post: slack.post, card: gateCard(), threadTs: "10.1", log: deliveryLog(hub.createClient), slack: { channel: "C1", threadTs: "10.1" } });
  assert.equal(sent.status, "failed");
  assert.equal(sent.attempts, 1);
  assert.equal(slack.cards().length, 1);
  const message = slack.sent[1];
  assert.equal(message.threadTs, "10.1");
  const words = message.blocks[0].text.text;
  assert.match(words, /User acceptance \(UAT\) approval card \(pull request #339\) could not be delivered/);
  assert.match(words, /Slack rejected the card's format \(`invalid_blocks`\), so sending it again will not help/);
  assert.match(words, /still waiting for your decision\*\. Nothing was approved or merged/);
  const button = message.blocks[1].elements[0];
  assert.equal(button.action_id, NOTIFY_ACTION);
  assert.equal(button.text.text, "Notify developers");
  assert.deepEqual(JSON.parse(button.value), { projectId: TARGET.projectId, stage: "uat", pr: 339, headSha: SHA, repo: "acme/factory" });
  // The failure message is not a gate card: nothing mistakes it for one.
  assert.equal(gateCardTarget(message), null);
  const [record] = recordsIn(hub.posted);
  assert.equal(record.status, "failed");
  assert.equal(record.error.code, "invalid_blocks");
  assert.match(hub.posted[0].body, /^\*\*Approval card could not be delivered to Slack\*\* \(attempt 1 of 2\)/);
});

test("a temporary failure: the thread is told attempt 2 of 2 follows, and the card waits on the pull request", async () => {
  const slack = slackWith([{ ok: false, error: "ratelimited", retry_after: 20 }]);
  const hub = github();
  const card = gateCard();
  const sent = await sendGateCard({ post: slack.post, card, threadTs: "10.1", log: deliveryLog(hub.createClient), now: () => new Date("2026-12-06T03:52:49Z") });
  assert.equal(sent.status, "owed");
  // One attempt so far; the second is the watch's.
  assert.equal(slack.cards().length, 1);
  const notice = slack.sent[1];
  assert.equal(notice.threadTs, "10.1");
  assert.match(notice.blocks[0].text.text, /did not reach Slack: Slack is limiting how fast messages can be posted\. It is being sent again within two minutes: attempt 2 of 2\./);
  assert.match(notice.text, /\(card-owed task-tracker-lite-1675 339 3833b9c93239\)/);
  const [record] = recordsIn(hub.posted);
  assert.equal(record.status, "retrying");
  assert.equal(record.attempt, 1);
  assert.equal(record.of, CARD_ATTEMPTS);
  assert.equal(record.error.retryAfter, 20);
  assert.deepEqual(record.card.blocks, JSON.parse(JSON.stringify(card.blocks)));
});

test("without a place to keep the card, the second attempt is made at once", async () => {
  const waits = [];
  const slack = slackWith([new Error("fetch failed")]);
  const sent = await sendGateCard({ post: slack.post, card: gateCard(), wait: async (ms) => waits.push(ms) });
  assert.equal(sent.status, "delivered");
  assert.equal(sent.attempts, 2);
  assert.equal(slack.cards().length, 2);
  assert.deepEqual(waits, [2000]);
});

test("two failed attempts end in the failure message, and no third attempt", async () => {
  const slack = slackWith([{ ok: false, error: "service_unavailable" }, { ok: false, error: "service_unavailable" }]);
  const sent = await sendGateCard({ post: slack.post, card: gateCard(), wait: async () => undefined });
  assert.equal(sent.status, "failed");
  assert.equal(sent.attempts, 2);
  assert.equal(slack.cards().length, 2);
  assert.match(slack.sent[2].blocks[0].text.text, /Slack did not accept it in 2 attempts \(last answer: Slack reported a problem on its side\)\. No more attempts are made\./);
});

test("when the failure message is refused too, the developers are told without a click", async () => {
  const reports = [];
  const slack = slackWith([{ ok: false, error: "invalid_blocks" }, { ok: false, error: "channel_not_found" }]);
  const sent = await sendGateCard({ post: slack.post, card: gateCard(), report: async (input) => reports.push(input), slack: { channel: "C1", threadTs: "10.1" } });
  assert.equal(sent.status, "failed");
  assert.equal(sent.said, false);
  assert.equal(reports.length, 1);
  assert.equal(reports[0].auto, true);
  assert.equal(reports[0].target.pr, 339);
});

test("a channel the app may not post in is reported at once, with no message tried", async () => {
  const reports = [];
  const slack = slackWith([{ ok: false, error: "is_archived" }]);
  const sent = await sendGateCard({ post: slack.post, card: gateCard(), report: async (input) => reports.push(input) });
  assert.equal(sent.status, "failed");
  assert.equal(slack.sent.length, 1);
  assert.equal(reports.length, 1);
});

const app = (text, blocks) => ({ bot_id: "B1", text, ...(blocks ? { blocks } : {}) });

test("the thread says which card is still owed", () => {
  const owed = owedNotice(TARGET, { kind: "temporary", code: "ratelimited" });
  assert.deepEqual(owedCard([app(owed.text, owed.blocks)]), { projectId: TARGET.projectId, pr: 339, headSha: "3833b9c93239" });
  // The card arrived after the notice: nothing is owed.
  const card = gateCard();
  assert.equal(owedCard([app(owed.text, owed.blocks), app(card.text, card.blocks)]), null);
  // A failure message after the notice ends it.
  const failed = failureMessage(TARGET, { kind: "temporary", code: "ratelimited" }, 2);
  assert.equal(owedCard([app(owed.text, owed.blocks), app(failed.text, failed.blocks)]), null);
  // A person's message with the same words is not a notice.
  assert.equal(owedCard([{ user: "U1", text: owed.text }]), null);
  assert.equal(owedCard([]), null);
});

function retrying(card, extra = {}) {
  return { id: 1, body: renderDeliveryRecord({ target: TARGET, status: "retrying", attempt: 1, outcome: { kind: "temporary", code: "ratelimited", retryAfter: null }, slack: { channel: "C1", threadTs: "10.1" }, card: { text: card.text, blocks: card.blocks }, at: "2026-12-06T03:52:49.000Z", ...extra }), user: { login: BOT } };
}

test("the watch makes the second attempt with the card kept on the pull request", async () => {
  const card = gateCard();
  const owed = owedNotice(TARGET, { kind: "temporary", code: "ratelimited" });
  const hub = github({ comments: [retrying(card)] });
  const calls = [];
  const slack = async (method, body) => {
    calls.push({ method, body });
    return { ok: true, ts: "11.1" };
  };
  const retry = cardRetrier({ createClient: hub.createClient, clock: () => new Date("2026-12-06T03:54:00Z") });
  const result = await retry({ slack, channelId: "C1", threadTs: "10.1", messages: [app(owed.text, owed.blocks)], projectId: TARGET.projectId });
  assert.deepEqual(result, { status: "card-delivered" });
  assert.equal(calls[0].method, "chat.postMessage");
  assert.equal(calls[0].body.thread_ts, "10.1");
  assert.deepEqual(gateCardTarget({ blocks: calls[0].body.blocks }), gateCardTarget(card));
  // Then the person's next step, as after any card.
  assert.match(calls[1].body.text, /^Next step for you: decide on the User acceptance \(UAT\) card above \(pull request #339\)/);
  assert.equal(recordsIn(hub.posted)[0].status, "delivered");
});

test("the watch waits for the time Slack asked for", async () => {
  const card = gateCard();
  const owed = owedNotice(TARGET, { kind: "temporary", code: "ratelimited" });
  const hub = github({ comments: [retrying(card, { outcome: { kind: "temporary", code: "ratelimited", retryAfter: 300 } })] });
  const calls = [];
  const retry = cardRetrier({ createClient: hub.createClient, clock: () => new Date("2026-12-06T03:54:00Z") });
  const result = await retry({ slack: async (method) => calls.push(method), channelId: "C1", threadTs: "10.1", messages: [app(owed.text, owed.blocks)], projectId: TARGET.projectId });
  assert.deepEqual(result, { status: "card-waiting" });
  assert.equal(calls.length, 0);
});

test("a second failure in the watch ends in the failure message", async () => {
  const card = gateCard();
  const owed = owedNotice(TARGET, { kind: "temporary", code: "ratelimited" });
  const hub = github({ comments: [retrying(card)] });
  const bodies = [];
  const slack = async (method, body) => {
    bodies.push(body);
    return bodies.length === 1 ? { ok: false, error: "ratelimited" } : { ok: true, ts: "11.2" };
  };
  const retry = cardRetrier({ createClient: hub.createClient, clock: () => new Date("2026-12-06T03:54:00Z") });
  const result = await retry({ slack, channelId: "C1", threadTs: "10.1", messages: [app(owed.text, owed.blocks)], projectId: TARGET.projectId });
  assert.deepEqual(result, { status: "card-failed" });
  assert.equal(bodies.length, 2);
  assert.match(bodies[1].blocks[0].text.text, /Slack did not accept it in 2 attempts/);
  assert.equal(bodies[1].blocks[1].elements[0].action_id, NOTIFY_ACTION);
  assert.equal(recordsIn(hub.posted)[0].status, "failed");
  assert.equal(recordsIn(hub.posted)[0].attempt, 2);
});

test("only the app's own record supplies a card to post", () => {
  const card = gateCard();
  const forged = { ...retrying(card), user: { login: "someone-else" }, authorLogin: "someone-else" };
  assert.equal(latestDelivery([forged], TARGET, BOT), null);
  const own = { body: retrying(card).body, authorLogin: BOT };
  assert.equal(latestDelivery([own], TARGET, BOT).status, "retrying");
  // A record whose card is for another pull request loses the card.
  const other = renderGateCard({ ...TARGET, pr: 7 });
  const swapped = { body: retrying(card, { card: { text: other.text, blocks: other.blocks } }).body, authorLogin: BOT };
  assert.equal(latestDelivery([swapped], TARGET, BOT).card, null);
});

const NEXT = "Next step for you: decide on the User acceptance (UAT) card above (pull request #339): Approve, Reject, or Request revision. Approve appears on it once its checks pass; the other buttons work now.";

test("a card the thread points to but never received is found", () => {
  assert.deepEqual(missingCard([app("User acceptance (UAT): done (1 min). Your decision is needed on the card below."), app(NEXT)]), { stage: "uat", pr: 339 });
  const card = gateCard();
  assert.equal(missingCard([app(card.text, card.blocks), app(NEXT)]), null);
  // A card that is owed or failed has its own path.
  const owed = owedNotice(TARGET, { kind: "temporary", code: "ratelimited" });
  assert.equal(missingCard([app(owed.text, owed.blocks), app(NEXT)]), null);
  assert.equal(missingCard([{ user: "U1", text: NEXT }]), null);
});

test("the watch sends the missing card of an open pull request again", async () => {
  const hub = github();
  const bodies = [];
  const slack = async (method, body) => {
    bodies.push(body);
    return { ok: true, ts: "12.1" };
  };
  const retry = cardRetrier({ createClient: hub.createClient, readRegister: async () => null });
  const result = await retry({ slack, channelId: "C1", threadTs: "10.1", messages: [app(NEXT)], projectId: TARGET.projectId, idle: true });
  assert.deepEqual(result, { status: "card-recovered-delivered" });
  assert.deepEqual(gateCardTarget({ blocks: bodies[0].blocks }), { stage: "uat", pr: 339, headSha: SHA, projectId: TARGET.projectId, repo: "acme/factory" });
  assert.match(bodies[1].text, /^Next step for you: decide on the User acceptance \(UAT\) card above/);
  // Not while a run is active, and not for a closed pull request.
  assert.equal(await retry({ slack, channelId: "C1", threadTs: "10.1", messages: [app(NEXT)], projectId: TARGET.projectId, idle: false }), null);
  // Nor while the step runner is still on the step (live 2026-12-17).
  const asked = [];
  const busy = cardRetrier({ createClient: hub.createClient, readRegister: async () => null, stepRunning: (step) => (asked.push(step), true) });
  assert.equal(await busy({ slack, channelId: "C1", threadTs: "10.1", messages: [app(NEXT)], projectId: TARGET.projectId, idle: true }), null);
  assert.deepEqual(asked, [{ projectId: TARGET.projectId, stage: "uat" }]);
  const closed = github({ pull: { number: 339, state: "closed", head: { sha: SHA } } });
  assert.equal(await cardRetrier({ createClient: closed.createClient })({ slack, channelId: "C1", threadTs: "10.1", messages: [app(NEXT)], projectId: TARGET.projectId }), null);
});

test("Notify developers: the report holds the error and the thread link, and the message says it was reported", async () => {
  const failed = { id: 1, body: renderDeliveryRecord({ target: TARGET, status: "failed", attempt: 1, outcome: { kind: "format", code: "invalid_blocks", detail: "[ERROR] must be less than 3001 characters" }, slack: { channel: "C1", threadTs: "10.1" }, at: "2026-12-06T03:52:49.000Z" }), user: { login: BOT } };
  const hub = github({ comments: [failed] });
  const calls = [];
  const slack = async (method, body) => {
    calls.push({ method, body });
    return { ok: true };
  };
  const { report, sent } = await reportFailedCard({ createClient: hub.createClient, notify: (given, options) => notifyDevelopers(given, { ...options, log: () => undefined }), slack, channelId: "C1", threadTs: "10.1", messageTs: "10.9", target: TARGET, userId: "U0CFRUV378D", now: () => new Date("2026-12-06T04:20:00Z") });
  assert.equal(report.error.code, "invalid_blocks");
  assert.equal(report.attempts, 1);
  assert.equal(report.thread, "https://slack.com/archives/C1/p109?thread_ts=10.1");
  assert.equal(report.reportedBy, "U0CFRUV378D");
  assert.equal(report.gate, "waiting for a decision");
  // The placeholder destination: the report is kept on the pull request.
  assert.equal(sent.where, "pull-request");
  const kept = parseFencedRecord(hub.posted[0].body, REPORT_KIND);
  assert.equal(kept.pr, 339);
  assert.match(hub.posted[0].body, /Slack's answer: `invalid_blocks`: \[ERROR\] must be less than 3001 characters/);
  // The message is edited, so the button cannot be clicked twice.
  assert.equal(calls[0].method, "chat.update");
  assert.equal(calls[0].body.ts, "10.9");
  assert.equal(calls[0].body.blocks.length, 1);
  assert.match(calls[0].body.blocks[0].text.text, /Reported by <@U0CFRUV378D>\.\* The error details and a link to this thread are saved on <https:\/\/github\.com\/acme\/factory\/pull\/339#issuecomment-1\|pull request #339> for the developers/);
});

test("the report reads as plain lines for a developer", () => {
  const text = renderReport({ what: "Slack delivery failure: approval card", projectId: "p", step: "User acceptance (UAT)", headSha: SHA, pr: 339, error: { code: "local_check", detail: null }, attempts: 1, of: 2, problems: [{ block: 5, type: "section", part: "text", size: 4076, limit: 3000 }], thread: null, reportedBy: null, auto: true, gate: "waiting for a decision", at: "2026-12-06T04:20:00Z" });
  assert.match(text, /reported automatically/);
  assert.match(text, /- Local check: block 6 \(section\) text is 4076 of 3000/);
  assert.match(text, /- Gate: waiting for a decision/);
});

// The turn's delivery (lib/orchestrator.mjs).
function statusSpy() {
  const updates = [];
  return { updates, handle: { ts: "10.2", ref: null, startedAt: Date.now(), update: async (payload) => updates.push(payload) } };
}

test("a turn whose card Slack rejects: the status does not point to a card, and no next-step line is posted", async () => {
  const slack = slackWith([{ ok: false, error: "invalid_blocks" }]);
  const status = statusSpy();
  await deliverPhaseOutput({ reply: null, cards: [gateCard()], agent: "acceptance", sessionId: "s1", threadTs: "10.1", post: slack.post, status: status.handle });
  assert.equal(slack.cards().length, 1);
  const last = status.updates.at(-1);
  assert.match(last.text, /Its approval card did not go through; see the messages below\./);
  assert.doesNotMatch(last.text, /card below/);
  assert.equal(slack.sent.some((payload) => /^Next step for you/.test(payload.text ?? "")), false);
  assert.match(slack.sent.at(-1).blocks[0].text.text, /could not be delivered/);
});

test("a turn whose card arrives is delivered as before", async () => {
  const slack = slackWith();
  const status = statusSpy();
  await deliverPhaseOutput({ reply: null, cards: [gateCard([longSection(4076)])], agent: "acceptance", sessionId: "s1", threadTs: "10.1", post: slack.post, status: status.handle });
  assert.equal(slack.cards().length, 1);
  assert.match(status.updates.at(-1).text, /Your decision is needed on the card below\./);
  assert.match(slack.sent.at(-1).text, /^Next step for you: decide on the User acceptance \(UAT\) card above/);
});

test("a card posted with no run status (the designer's hand-over) still moves the project's message to waiting for approval", async () => {
  const slack = slackWith();
  const lines = [];
  await deliverPhaseOutput({ reply: null, cards: [gateCard()], threadTs: "10.1", post: slack.post, followLine: async (line) => lines.push(line) });
  assert.equal(slack.cards().length, 1);
  const stage = gateCardTarget(gateCard()).stage;
  assert.equal(lines.length, 1);
  assert.equal(lines[0].stage, stage);
  assert.equal(lines[0].state, "decision");
});

test("whoever records a turn's notes can keep a card's delivery record", async () => {
  const hub = github();
  const recorder = notesRecorder(hub.createClient);
  await recorder.delivery.record(TARGET, renderDeliveryRecord({ target: TARGET, status: "failed", attempt: 1, outcome: { kind: "format", code: "invalid_blocks" }, at: "2026-12-06T03:52:49.000Z" }));
  assert.equal((await recorder.delivery.latest(TARGET)).status, "failed");
});
