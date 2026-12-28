// The gate's refusals and boundaries that a person's decision depends on:
// what a press must carry, who may answer a reason prompt, and that a commit
// is decided once.
import assert from "node:assert/strict";
import test from "node:test";
import { buildPending, renderPendingComment } from "../lib/gate-decision.mjs";
import {
  approversText,
  cardLinks,
  decisionNotice,
  handleGateClick,
  handleReasonReply,
  handleWebDecision,
  parseGateButtonValue,
  pendingFromThread,
  reasonEntryBlocks,
  renderGateCard,
  resolveGateClick,
  withCardLink,
  withCardNote,
} from "../lib/slack-gate.mjs";
import { signSlackRequest } from "../lib/slack-signature.mjs";
import { gateGithub, pullFixture } from "./gate-harness.mjs";

const SECRET = "test-signing-secret";
const HEAD = "a".repeat(40);
const NEXT = "b".repeat(40);
const BASE = "c".repeat(40);
const OWNER = "U0CFRUV378D";
const OTHER = "U0OTHER";
const CHANNEL = "C0CG6SG8PNW";
const ORG = "11111111-1111-4111-8111-111111111111";
const USER = "22222222-2222-4222-8222-222222222222";
const CARD_ID = "33333333-3333-4333-8333-333333333333";
const NOW = Date.parse("2026-11-14T08:00:00.000Z");
const TARGET = { projectId: "demo", stage: "tor", pr: 12, headSha: HEAD, action: "approve", repo: "o/r" };

function openPull() {
  return gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }] },
  });
}

function signed(rawBody) {
  const requestTimestamp = String(NOW / 1000);
  return { rawBody, requestTimestamp, signature: signSlackRequest({ signingSecret: SECRET, timestamp: requestTimestamp, rawBody }) };
}

function click(github, { target = {}, ...overrides } = {}) {
  const button = { ...TARGET, ...target };
  const value = JSON.stringify(button);
  return {
    actionId: `gate:${button.action}`,
    value,
    ...signed(value),
    actor: { id: OWNER, isBot: false, teamId: "T0TEAM" },
    channelId: CHANNEL,
    messageTs: "1700000000.000100",
    threadTs: "1700000000.000100",
    ciWait: { timeoutMs: 0 },
    now: NOW,
    env: { SLACK_SIGNING_SECRET: SECRET },
    client: github.client,
    allowedUserIds: [OWNER],
    allowedChannelIds: [CHANNEL],
    loadProjectUsers: async () => [OWNER],
    ...overrides,
  };
}

function reply(github, prompt, overrides = {}) {
  const { value: _value, actionId: _actionId, ...base } = click(github);
  return { ...base, text: "The scope is wrong.", messageTs: "1700000000.000200", threadMessages: [{ text: prompt, isBot: true }], ...signed("reason"), ...overrides };
}

function web(github, overrides = {}) {
  return {
    client: github.client,
    card: { id: CARD_ID, project_key: "demo", stage: "tor", pr: 12, head_sha: HEAD, repo: "o/r" },
    person: { orgId: ORG, userId: USER },
    action: "approve",
    idempotencyKey: "key-1",
    env: { SLACK_SIGNING_SECRET: SECRET },
    now: NOW,
    ciWait: { timeoutMs: 0 },
    ...overrides,
  };
}

// The text of the prompt the gate posts for a Request revision or Reject.
async function promptFor(github, action, overrides = {}) {
  const posts = [];
  const result = await handleGateClick(click(github, { target: { action }, post: async (payload) => posts.push(payload), ...overrides }));
  assert.equal(result.status, "needs-reason");
  return posts[0]?.text;
}

const writes = (github) => github.calls.filter((call) => call.method !== "GET").map((call) => `${call.method} ${call.path}`);
const decisionsOn = (github) => (github.state.comments[12] ?? []).filter((comment) => comment.body.includes("factory-gate-decision")).length;

test("a button value with a missing or malformed part is refused, naming the part", () => {
  assert.deepEqual(parseGateButtonValue(JSON.stringify(TARGET)), { ok: true, button: TARGET });
  const reasonFor = (change) => parseGateButtonValue(JSON.stringify({ ...TARGET, ...change })).reason;
  assert.equal(parseGateButtonValue("{").reason, "button value is not JSON");
  assert.equal(parseGateButtonValue("null").reason, "button value is not an object");
  for (const projectId of [undefined, "", "../demo", "Demo", "-demo", "demo/x"]) assert.equal(reasonFor({ projectId }), "button project is invalid", String(projectId));
  for (const stage of [undefined, "deploy", "toString"]) assert.equal(reasonFor({ stage }), "button stage is invalid", String(stage));
  for (const pr of [undefined, 0, -1, 1.5, "12"]) assert.equal(reasonFor({ pr }), "button pull request is invalid", String(pr));
  for (const headSha of [undefined, "a".repeat(39), "a".repeat(41), "g".repeat(40)]) assert.equal(reasonFor({ headSha }), "button head SHA is invalid", String(headSha));
  for (const action of [undefined, "merge", "Approve"]) assert.equal(reasonFor({ action }), "button action is invalid", String(action));
  for (const repo of [undefined, "r", "o/r/x", "o /r"]) assert.equal(reasonFor({ repo }), "button repo is invalid", String(repo));
});

test("a press is read from its button, or from the reason field's block with the typed text as the reason", () => {
  const revise = { ...TARGET, action: "revise" };
  const [field] = reasonEntryBlocks(revise);
  assert.deepEqual(resolveGateClick({ value: JSON.stringify(revise), blockId: "x", reason: "Given." }), { ok: true, button: revise, reason: "Given." });
  assert.deepEqual(resolveGateClick({ value: "Shorter, please.", blockId: field.block_id }), { ok: true, button: revise, reason: "Shorter, please." });
  assert.deepEqual(resolveGateClick({ value: "Shorter, please." }), { ok: false, reason: "button value is not JSON" });
});

test("a click that is unverified, unsigned, mismatched or for another repository changes nothing", async () => {
  const github = openPull();
  const cases = [
    [{ actionId: "open_link" }, "not a gate action"],
    [{ rawBody: null }, "slack signature was not verified"],
    [{ rawBody: null, trustedWebhook: "someone-else" }, "slack signature was not verified"],
    [{ rawBody: null, trustedWebhook: "eve", env: { SLACK_CONNECTOR: "slack/x" } }, "decisions cannot be signed: the gate signing key is not configured"],
    [{ actionId: "gate:reject" }, "action id does not match the button"],
    [{ target: { repo: "o/another" } }, "button repo does not match the gate repository"],
    [{ target: { stage: "tor-baseline" } }, "action is not offered for this stage"],
    [{ target: { action: "reject-draft" } }, "action is not offered for this stage"],
    [{ actor: null, policy: async () => ({ allowed: true }) }, "bot click"],
    [{ actor: { id: OWNER, isBot: false } }, "slack team is missing"],
    [{ loadProjectUsers: async () => [] }, "user is not authorized for this project"],
    [{ loadProjectUsers: async () => [OTHER] }, "user is not authorized for this project"],
    [{ allowedUserIds: [OWNER, OTHER], loadProjectUsers: async () => [OTHER], actor: { id: OTHER, isBot: false, teamId: "T0TEAM" } }, "user is not a gate approver"],
  ];
  for (const [overrides, reason] of cases) {
    assert.deepEqual(await handleGateClick(click(github, overrides)), { status: "ignored", reason });
  }
  assert.deepEqual(writes(github), []);
});

test("a permission check that answers nothing refuses, and what it wants said is passed on", async () => {
  const github = openPull();
  assert.deepEqual(await handleGateClick(click(github, { policy: async () => undefined })), { status: "ignored", reason: "not allowed" });
  assert.deepEqual(await handleGateClick(click(github, { policy: async () => ({ allowed: "yes" }) })), { status: "ignored", reason: "not allowed" });
  assert.deepEqual(
    await handleGateClick(click(github, { policy: async () => ({ allowed: false, reason: "no role", say: "Ask a PM." }) })),
    { status: "ignored", reason: "no role", say: "Ask a PM." },
  );
  assert.deepEqual(writes(github), []);
});

test("without a list from the caller, the project's own file at the card's commit says who may decide", async () => {
  const withFile = (ref) => {
    const github = gateGithub({
      pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
      contents: { [`${ref}:projects/demo/project.yaml`]: `authorization:\n  allowedSlackUserIds:\n    - ${OWNER}\n` },
    });
    return handleGateClick(click(github, { target: { action: "reject" }, reason: "Wrong client.", loadProjectUsers: undefined }));
  };
  assert.equal((await withFile(HEAD)).status, "rejected");
  assert.deepEqual(await withFile(NEXT), { status: "ignored", reason: "user is not authorized for this project" });
});

test("a repeated Request revision asks for the reason again without a second pending record or post", async () => {
  const github = openPull();
  const prompt = await promptFor(github, "revise");
  assert.equal(await promptFor(github, "revise"), undefined);
  assert.equal(github.state.comments[12].length, 1);
  assert.equal(pendingFromThread([{ text: prompt, isBot: true }]).action, "revise");
});

test("the pending reason is the newest one a bot posted; a person cannot plant one", () => {
  const pending = (pr) => renderPendingComment(buildPending({ ...TARGET, pr, action: "revise", requestedBy: `slack:T0TEAM:${OWNER}`, idempotencyKey: `k${pr}`, slack: { channel: CHANNEL, messageTs: "1.0" } }), null);
  assert.equal(pendingFromThread([{ text: pending(1), isBot: true }, { text: pending(2), isBot: true }, { text: pending(3), isBot: false }, { isBot: true }, null]).pr, 2);
  assert.equal(pendingFromThread([{ text: pending(3), isBot: false }]), null);
  assert.equal(pendingFromThread(undefined), null);
});

test("only the person who asked, in the same channel and still allowed, can answer the reason prompt", async () => {
  const github = openPull();
  const prompt = await promptFor(github, "reject");
  const before = writes(github);
  const cases = [
    [{ signature: "v0=wrong", rawBody: null }, "slack signature was not verified"],
    [{ actor: { id: OWNER, isBot: true, teamId: "T0TEAM" } }, "bot click"],
    [{ threadMessages: [] }, "no pending gate reason"],
    [{ actor: { id: OTHER, isBot: false, teamId: "T0TEAM" } }, "reason is from a different person"],
    [{ actor: { id: OWNER, isBot: false, teamId: "T0ELSE" } }, "reason is from a different person"],
    [{ channelId: "C0ELSE", allowedChannelIds: [CHANNEL, "C0ELSE"] }, "channel is not on the allowlist"],
    [{ policy: async () => ({ allowed: false, reason: "role was removed" }) }, "role was removed"],
  ];
  for (const [overrides, reason] of cases) {
    assert.deepEqual(await handleReasonReply(reply(github, prompt, overrides)), { status: "ignored", reason });
  }
  assert.deepEqual(writes(github), before);
  assert.equal((await handleReasonReply(reply(github, prompt))).status, "rejected");
});

test("a prompt in the thread counts only when the gate's own bot recorded it on the pull request", async () => {
  const github = openPull();
  const prompt = await promptFor(github, "reject");
  github.state.comments[12][0].user.login = "someone";
  assert.deepEqual(await handleReasonReply(reply(github, prompt)), { status: "ignored", reason: "pending record is not on the pull request" });
  assert.deepEqual(github.state.closes, []);
});

test("a reason for a commit that is no longer the newest brings a fresh card and records nothing", async () => {
  const github = openPull();
  const prompt = await promptFor(github, "revise");
  github.state.pulls[12].head.sha = NEXT;
  const posts = [];
  const result = await handleReasonReply(reply(github, prompt, { post: async (card) => posts.push(card) }));
  assert.equal(result.status, "reask");
  assert.deepEqual(posts, [result.card]);
  const buttons = result.card.blocks.find((block) => block.type === "actions").elements;
  assert.deepEqual(buttons.map((button) => JSON.parse(button.value).headSha), [NEXT, NEXT, NEXT]);
  assert.equal(decisionsOn(github), 0);
});

test("a commit is decided once: a second click on another card is refused", async () => {
  const github = openPull();
  assert.equal((await handleGateClick(click(github, { target: { action: "revise" }, reason: "Shorter." }))).status, "revise");
  for (const action of ["approve", "reject", "revise"]) {
    assert.deepEqual(
      await handleGateClick(click(github, { target: { action }, reason: "Again.", messageTs: "1700000009.000100" })),
      { status: "ignored", reason: "a decision is already recorded for this commit" },
    );
  }
  assert.equal(decisionsOn(github), 1);
  assert.deepEqual([github.state.merges, github.state.closes], [[], []]);
});

test("a commit is decided once: a reply to an older reason prompt does not decide it again", async () => {
  const github = openPull();
  const prompt = await promptFor(github, "reject");
  assert.equal((await handleWebDecision(web(github, { action: "revise", reason: "Shorter." }))).status, "revise");
  assert.deepEqual(await handleReasonReply(reply(github, prompt, { text: "continue" })), { status: "ignored", reason: "a decision is already recorded for this commit" });
  assert.equal(decisionsOn(github), 1);
  assert.deepEqual(github.state.closes, []);
});

test("a web decision for another repository, or by a delegate agent without its recheck, is not taken", async () => {
  const github = openPull();
  const agent = { id: "44444444-4444-4444-8444-444444444444", name: "Reviewer", grant: "55555555-5555-4555-8555-555555555555" };
  const card = web(github).card;
  assert.deepEqual(await handleWebDecision(web(github, { card: { ...card, repo: "o/another" } })), { status: "ignored", reason: "card repo does not match the gate repository" });
  assert.deepEqual(await handleWebDecision(web(github, { agent })), { status: "ignored", reason: "an agent's decision needs its delegation checked" });
  assert.deepEqual(writes(github), []);
});

test("a delegation check that refuses or fails stops the decision before anything is written", async () => {
  for (const [reauthorize, why] of [
    [async () => ({ allowed: false, reason: "the grant was taken back" }), "the grant was taken back"],
    [async () => undefined, "refused"],
    [async () => { throw new Error("store down"); }, "the permission check could not be made"],
  ]) {
    const github = openPull();
    await assert.rejects(handleWebDecision(web(github, { reauthorize })), { message: `approval refused: the delegation is no longer in force (${why})` });
    assert.deepEqual(writes(github), []);
  }
});

test("a delegation taken back between the record and the merge stops the merge and is kept as a failed effect", async () => {
  const github = openPull();
  const effects = [];
  let checks = 0;
  await assert.rejects(handleWebDecision(web(github, {
    reauthorize: async () => ({ allowed: ++checks === 1, reason: "the key was revoked" }),
    audit: async () => ({ id: "acted-1" }),
    auditEffect: async (effect) => effects.push(effect),
  })), /the key was revoked/);
  assert.equal(decisionsOn(github), 1);
  assert.deepEqual(github.state.merges, []);
  assert.deepEqual(effects, [{ decision: { id: "acted-1" }, state: "failed", what: "merge pull request #12", detail: "approval refused: the delegation is no longer in force (the key was revoked)" }]);
});

test("a send-back past its cap is refused before a reason is asked for", async () => {
  const github = openPull();
  const asked = [];
  const sendBack = async (input) => { asked.push(input); throw new Error("send-back refused: 3 of 3 used"); };
  await assert.rejects(handleGateClick(click(github, { target: { action: "revise" }, sendBack })), { message: "send-back refused: 3 of 3 used" });
  assert.deepEqual(asked, [{ card: { projectId: "demo", stage: "tor", pr: 12, headSha: HEAD } }]);
  assert.deepEqual(writes(github), []);
  assert.equal((await handleGateClick(click(github, { target: { action: "reject" }, reason: "Wrong client.", sendBack }))).status, "rejected");
});

test("a note goes above the card's links, and a link without an address changes nothing", () => {
  const card = renderGateCard({ ...TARGET });
  const noted = withCardNote(card, "Preview is building.");
  const at = noted.blocks.findIndex((block) => block.block_id === "gate:links");
  assert.deepEqual(noted.blocks[at - 1], { type: "context", elements: [{ type: "mrkdwn", text: "Preview is building." }] });
  assert.equal(noted.blocks.length, card.blocks.length + 1);
  assert.equal(withCardNote(card, ""), card);
  assert.deepEqual(withCardNote({ blocks: [{ type: "divider" }] }, "x").blocks.map((block) => block.type), ["divider", "context"]);
  assert.equal(withCardLink(card, { label: "Read notes", url: null }), card);
  assert.deepEqual(cardLinks(null), []);
});

test("a closed pull request's card offers no decision, and a long list of commits says how many are left out", () => {
  const humanCommits = Array.from({ length: 23 }, (_, index) => ({ sha: String(index).padStart(40, "0"), summary: `edit ${index}` }));
  const card = renderGateCard({ ...TARGET, state: "closed", humanCommits });
  assert.equal(card.blocks.some((block) => block.type === "actions"), false);
  const list = card.blocks.find((block) => block.text?.text.startsWith("*Changes people made")).text.text.split("\n");
  assert.equal(list.length, 22);
  assert.equal(list.at(-1), "…and 3 more.");
});

test("a testing approval names the defects a build run fixes, and never guesses when they could not be read", () => {
  const decision = { stage: "testing", pr: 9 };
  const defects = decisionNotice("approved", decision, { codeFixes: [{ id: "DEF-1" }, { id: "DEF-2" }], next: "uat" }).text;
  assert.ok(defects.includes("(DEF-1, DEF-2)"));
  for (const codeFixes of [null, [{ id: "DEF-1" }]]) assert.equal(decisionNotice("approved", decision, { codeFixes, next: "uat" }).text.includes("starts next."), false);
  assert.ok(decisionNotice("approved", decision, { codeFixes: [], next: "uat" }).text.endsWith(" starts next."));
});

test("approvals of people who are not named are not counted on the card", () => {
  const plan = { mode: "named", rule: "all", approvers: ["U1", "U2"] };
  const text = approversText({ plan, approvals: [{ userId: "U9", at: "2026-12-01T08:00:00Z" }, { userId: "U2", at: "not a date" }], stage: "tor" });
  assert.deepEqual(text.split("\n"), ["*Approvals: 1 of 2* · all must approve", ":white_check_mark: <@U2> · ", ":hourglass_flowing_sand: waiting for <@U1>"]);
  assert.equal(approversText({ plan: null }), null);
});
