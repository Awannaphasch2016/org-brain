import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { verifySlackRequest } from "../node_modules/eve/dist/src/public/channels/slack/verify.js";
import { actionsForStage, gateApproverIds } from "../lib/gate-actions.mjs";
import {
  buildDecision,
  parseDecisionComment,
  renderDecisionComment,
} from "../lib/gate-decision.mjs";
import { signSlackRequest, verifySlackRequestSignature } from "../lib/slack-signature.mjs";
import { renderSrsGateCard } from "../lib/srs-gate.mjs";
import { actorFromUsersInfo, gateFailureText, handleGateClick, handleReasonReply, renderGateCard, replayPassesOn, REPLAY_PASSED_ON_TEXT, revisionInstruction, revisionToolVaries } from "../lib/slack-gate.mjs";
import { maybeStartTorAfterGate } from "../lib/tor-interview.mjs";
import { IDENTITY, gateGithub, pullFixture } from "./gate-harness.mjs";

const SECRET = "test-signing-secret";
const HEAD = "a".repeat(40);
const NEXT = "b".repeat(40);
const BASE = "c".repeat(40);
const HUMAN = "d".repeat(40);
const ANAK = "U0CFRUV378D";
const CHANNEL = "C0CG6SG8PNW";
const root = new URL("..", import.meta.url);

test("stage table offers only the actions for that stage", () => {
  const cases = [
    ["setup", "open", ["approve", "reject"]],
    ["tor", "open", ["approve", "reject", "revise"]],
    ["tor-baseline", "open", []],
    ["srs", "open", ["approve", "reject", "revise"]],
    ["srs-baseline", "open", []],
    ["architecture", "open", ["approve", "reject", "revise"]],
    ["architecture-baseline", "open", []],
    ["approved", "open", []],
    ["rejected", "open", []],
    ["hash-mismatch", "open", []],
    ["tor", "closed", []],
  ];
  for (const [stage, state, expected] of cases) {
    assert.deepEqual(actionsForStage(stage, state), expected, stage);
  }
  const tor = renderGateCard(cardInput("tor"));
  const buttons = tor.blocks.find((block) => block.type === "actions").elements;
  assert.deepEqual(buttons.map((button) => button.action_id), ["gate:approve", "gate:reject", "gate:revise"]);
  assert.equal(buttons.some((button) => String(button.action_id).startsWith("eve_input:")), false);
  assert.equal(buttons.every((button) => button.value.length < 2000), true);
  const setup = renderGateCard(cardInput("setup"));
  assert.equal(setup.blocks.find((block) => block.type === "actions").elements.length, 2);
  const baseline = renderGateCard(cardInput("tor-baseline"));
  assert.equal(baseline.blocks.some((block) => block.type === "actions"), false);
  assert.equal(gateApproverIds({}).join(","), ANAK);
  assert.deepEqual(gateApproverIds({ FACTORY_GATE_APPROVER_IDS: "U0CFRUV378D, UEXTRA" }), [ANAK]);
  assert.deepEqual(gateApproverIds({ FACTORY_GATE_APPROVER_IDS: " , " }), [ANAK]);
  assert.deepEqual(gateApproverIds({ FACTORY_GATE_APPROVER_IDS: "WBOTUSER01" }), [ANAK]);
  assert.deepEqual(gateApproverIds({ FACTORY_GATE_APPROVER_IDS: "U0OTHER" }), [ANAK]);
});

test("the SRS card offers Reject, Approve, and Revise and each routes to its handler", async () => {
  const card = renderSrsGateCard({ projectId: "demo", repo: "o/r", pr: 12, headSha: HEAD });
  const buttons = card.blocks.find((block) => block.type === "actions").elements;
  assert.deepEqual(
    buttons.map((button) => ({ action: JSON.parse(button.value).action, label: button.text.text, actionId: button.action_id })),
    [
      { action: "approve", label: "Approve", actionId: "gate:approve" },
      { action: "reject", label: "Reject", actionId: "gate:reject" },
      { action: "revise", label: "Request revision", actionId: "gate:revise" },
    ],
  );
  assert.deepEqual(actionsForStage("srs", "open"), ["approve", "reject", "revise"]);
  const expected = {
    approve: { status: "approved", merges: 1, closes: 0 },
    reject: { status: "rejected", merges: 0, closes: 1 },
    revise: { status: "revise", merges: 0, closes: 0 },
  };
  for (const button of buttons) {
    const action = JSON.parse(button.value).action;
    const harness = openHarness();
    const result = await handleGateClick({
      ...click(harness, {
        action,
        stage: "srs",
        reason: action === "approve" ? undefined : "Needs another pass.",
      }),
      actionId: button.action_id,
      value: button.value,
    });
    assert.equal(result.status, expected[action].status, action);
    assert.equal(result.decision.stage, "srs", action);
    assert.equal(result.decision.action, action, action);
    assert.equal(harness.state.merges.length, expected[action].merges, action);
    assert.equal(harness.state.closes.length, expected[action].closes, action);
  }
});

test("FACTORY_GATE_APPROVER_IDS cannot widen the approver used without the platform database", async () => {
  assert.deepEqual(gateApproverIds({ FACTORY_GATE_APPROVER_IDS: "U0OTHER" }), [ANAK]);
  const harness = openHarness();
  const result = await handleGateClick(click(harness, {
    actor: { id: "U0OTHER", isBot: false, teamId: "T0TEAM" },
    allowedUserIds: [ANAK, "U0OTHER"],
    env: { SLACK_SIGNING_SECRET: SECRET, FACTORY_GATE_APPROVER_IDS: "U0OTHER" },
  }));
  assert.equal(result.reason, "user is not a gate approver");
  assert.equal(harness.state.merges.length, 0);
  assert.equal(harness.calls.some((call) => call.method === "PUT" || call.method === "POST"), false);
});

test("W0-7: an eve-connect click is refused when its decision could not be signed", async () => {
  const harness = openHarness();
  const input = click(harness, { env: { SLACK_CONNECTOR: "connector" } });
  delete input.rawBody;
  delete input.signature;
  const result = await handleGateClick({ ...input, trustedWebhook: "eve" });
  assert.equal(result.status, "ignored");
  assert.match(result.reason, /cannot be signed/);
  assert.equal(harness.state.merges.length, 0);
  assert.equal(harness.calls.some((call) => call.method === "PUT" || call.method === "POST"), false, "no unsigned decision is written");
});

test("Slack signatures accept the fixture and reject a bad, missing, or stale signature", async () => {
  const raw = await readFile(new URL("fixtures/test/gate/block_actions.raw.txt", root), "utf8");
  const now = Date.parse("2026-11-14T08:00:00.000Z");
  const timestamp = String(Math.floor(now / 1000));
  const signature = signSlackRequest({ signingSecret: SECRET, timestamp, rawBody: raw });
  assert.deepEqual(verifySlackRequestSignature({ signingSecret: SECRET, timestamp, rawBody: raw, signature, now }), { ok: true });
  assert.equal(verifySlackRequestSignature({ signingSecret: SECRET, timestamp, rawBody: raw, signature: `${signature}00`, now }).ok, false);
  assert.equal(verifySlackRequestSignature({ signingSecret: SECRET, timestamp, rawBody: raw, signature: undefined, now }).reason, "missing signature headers");
  assert.equal(
    verifySlackRequestSignature({ signingSecret: SECRET, timestamp: String(Number(timestamp) - 301), rawBody: raw, signature, now }).reason,
    "timestamp outside allowed skew",
  );
  assert.equal(
    verifySlackRequestSignature({ signingSecret: SECRET, timestamp: String(Number(timestamp) + 301), rawBody: raw, signature, now }).reason,
    "timestamp outside allowed skew",
  );
  assert.equal(verifySlackRequestSignature({ signingSecret: SECRET, timestamp: `${timestamp}.5`, rawBody: raw, signature, now }).reason, "malformed timestamp");
  const request = new Request("https://example.test/eve/specification/v1/slack", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "x-slack-request-timestamp": timestamp,
      "x-slack-signature": signature,
    },
    body: raw,
  });
  assert.equal(await verifySlackRequest(request, { signingSecret: SECRET, now: () => now }), raw);
  const rejected = new Request("https://example.test/eve/specification/v1/slack", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "x-slack-request-timestamp": timestamp,
      "x-slack-signature": "v0=deadbeef",
    },
    body: raw,
  });
  await assert.rejects(() => verifySlackRequest(rejected, { signingSecret: SECRET, now: () => now }), /signature/i);
});

// CD-039: with the platform's permission check, the organisation's roles and
// approval policy decide who may decide a gate, not the pinned approver.
test("with the platform's permission check, the organisation's policy decides a gate", async () => {
  const asked = [];
  const policy = (answer) => async (input) => (asked.push(input), answer);
  const other = { id: "U0OTHER", isBot: false, teamId: "T0TEAM" };

  // Refused by the policy: nothing is recorded, and the reason is the policy's.
  const refusedHarness = openHarness();
  const refused = await handleGateClick({ ...click(refusedHarness, { actor: other }), policy: policy({ allowed: false, reason: "this person is not a member of Demo" }) });
  assert.deepEqual({ status: refused.status, reason: refused.reason }, { status: "ignored", reason: "this person is not a member of Demo" });
  assert.equal(refusedHarness.calls.some((call) => call.method === "PUT" || call.method === "POST"), false);
  assert.deepEqual(asked[0], { teamId: "T0TEAM", channelId: CHANNEL, userId: "U0OTHER", action: "phase.approve", projectId: "demo", stage: "tor" });

  // Allowed by the policy: someone who is not the pinned approver, and is on no allow-list, decides.
  const allowedHarness = openHarness();
  // The merge step checks the recorded decider against the people the policy lets approve here.
  const allowed = await handleGateClick({ ...click(allowedHarness, { actor: other, allowedUserIds: ["U0OTHER"] }), allowedChannelIds: [], policy: policy({ allowed: true }) });
  assert.notEqual(allowed.status, "ignored", allowed.reason);
  assert.equal(allowed.decision.decidedBy, "slack:T0TEAM:U0OTHER");
  assert.equal(allowedHarness.state.merges.length, 1);
  // If that list does not name the decider, nothing merges, whatever the click check said.
  const unlisted = openHarness();
  await assert.rejects(() => handleGateClick({ ...click(unlisted, { actor: other, allowedUserIds: [ANAK] }), policy: policy({ allowed: true }) }), /decider is not on the allowlist/);
  assert.equal(unlisted.state.merges.length, 0);

  // Each decision is asked as its own action.
  asked.length = 0;
  for (const action of ["reject", "revise"]) await handleGateClick({ ...click(openHarness(), { actor: other, action, reason: "The scope is wrong for this." }), policy: policy({ allowed: false, reason: "no" }) });
  assert.deepEqual(asked.map((input) => input.action), ["phase.reject", "phase.request_revision"]);

  // Bots and the block list are refused before the policy is asked.
  asked.length = 0;
  assert.equal((await handleGateClick({ ...click(openHarness(), { actor: { ...other, isBot: true } }), policy: policy({ allowed: true }) })).reason, "bot click");
  assert.equal((await handleGateClick({ ...click(openHarness(), { actor: other, env: { SLACK_SIGNING_SECRET: SECRET, FACTORY_GATE_DENY_SLACK_IDS: "U0OTHER" } }), policy: policy({ allowed: true }) })).reason, "user is not a gate approver");
  assert.equal(asked.length, 0);
});

test("onInteraction ignores eve controls, bots, and non-allowlisted people or channels", async () => {
  const harness = openHarness();
  assert.equal((await handleGateClick(click(harness, { actionId: "eve_input:approve" }))).reason, "eve control");
  assert.equal((await handleGateClick(click(harness, { actor: { id: "UOTHER", isBot: false, teamId: "T0TEAM" } }))).reason, "user is not on the factory allowlist");
  assert.equal((await handleGateClick(click(harness, { actor: { id: ANAK, isBot: true, teamId: "T0TEAM" } }))).reason, "bot click");
  assert.equal((await handleGateClick(click(harness, { channelId: "COTHER" }))).reason, "channel is not on the allowlist");
  assert.equal((await handleGateClick(click(harness, { allowedUserIds: [] }))).reason, "fail-closed: factory allowlist is empty");
  assert.equal(actorFromUsersInfo(ANAK, { ok: true, user: { is_bot: true } }).actor.isBot, true);
  assert.equal(actorFromUsersInfo(ANAK, { ok: false }).ok, false);
  assert.equal(harness.calls.some((call) => call.method === "POST" || call.method === "PUT"), false);
});

test("a stale button re-asks and lists human commits made since the old head", async () => {
  const harness = openHarness({ headSha: NEXT });
  const posts = [];
  const result = await handleGateClick(click(harness, { post: (payload) => posts.push(payload) }));
  assert.equal(result.status, "reask");
  assert.deepEqual(result.humanCommits.map((commit) => commit.sha), [HUMAN]);
  const rendered = JSON.stringify(posts[0].blocks);
  assert.match(rendered, /docs\/tor.md/);
  assert.match(rendered, /\+3 -1/);
  assert.equal(harness.state.merges.length, 0);
  assert.equal(harness.state.comments[12] ?? [].length, 0);
});

test("approve records the human commits and merges the pinned head once", async () => {
  const harness = openHarness();
  const first = await handleGateClick(click(harness));
  assert.equal(first.status, "approved");
  assert.deepEqual(first.decision.humanCommits, [HUMAN]);
  const comment = harness.state.comments[12].at(-1).body;
  assert.match(comment, new RegExp(IDENTITY.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  const parsed = parseDecisionComment(comment);
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.decision.humanCommits, [HUMAN]);
  assert.equal(harness.state.merges.length, 1);
  assert.equal(harness.state.merges[0].body.sha, HEAD);
  assert.equal(harness.state.merges[0].body.merge_method, "merge");
  const second = await handleGateClick(click(harness));
  assert.equal(second.status, "approved");
  assert.equal(second.replay, true);
  assert.equal(second.decision.idempotencyKey, first.decision.idempotencyKey);
  assert.equal(harness.state.merges.length, 1);
});

test("setup approval starts one TOR turn and reject starts none", async () => {
  const harness = openHarness();
  const started = new Set();
  const approved = await handleGateClick(click(harness, { stage: "setup" }));
  const follow = maybeStartTorAfterGate("tor", approved, started);
  assert.equal(approved.status, "approved");
  assert.equal(follow.firstTool, "load_tor_workspace");
  assert.equal(follow.projectId, "demo");
  assert.equal(follow.pr, 12);
  assert.equal(follow.headSha, HEAD);
  assert.match(harness.state.comments[12].at(-1).body, new RegExp(`"pr": 12`));
  assert.match(harness.state.comments[12].at(-1).body, new RegExp(HEAD));
  assert.equal(harness.state.merges.length, 1);
  assert.equal(harness.state.merges[0].body.sha, HEAD);
  assert.match(harness.state.merges[0].body.commit_message, /factory\[bot\]/);
  assert.equal(maybeStartTorAfterGate("tor", approved, started), null);
  // A repeat click on a merged, recorded approval resumes the idempotent gate
  // chain; it never merges again or starts a second TOR turn here.
  const replay = await handleGateClick(click(harness, { stage: "setup" }));
  assert.equal(replay.status, "approved");
  assert.equal(replay.replay, true);
  assert.equal(maybeStartTorAfterGate("tor", replay, started), null);
  assert.equal(harness.state.merges.length, 1);
  const rejectedHarness = openHarness();
  const rejected = await handleGateClick(click(rejectedHarness, { stage: "setup", action: "reject", reason: "Stop." }));
  assert.equal(rejected.status, "rejected");
  assert.equal(maybeStartTorAfterGate("tor", rejected, new Set()), null);
  assert.equal(rejectedHarness.state.merges.length, 0);
});

test("Gate 1 reject without a reason is refused", async () => {
  const harness = openHarness();
  const waiting = await handleGateClick(click(harness, { action: "reject" }));
  assert.equal(waiting.status, "needs-reason");
  assert.equal(harness.state.closes.length, 0);
  const comments = harness.state.comments[12] ?? [];
  assert.equal(comments.some((comment) => comment.body.includes("factory-decision")), false);
});

test("Gate 1 request revision without a reason is refused", async () => {
  const harness = openHarness();
  const waiting = await handleGateClick(click(harness, { action: "revise" }));
  assert.equal(waiting.status, "needs-reason");
  assert.equal(harness.state.closes.length, 0);
  assert.equal(harness.state.merges.length, 0);
});

test("whitespace-only reason is refused", async () => {
  const harness = openHarness();
  const refused = await handleGateClick(click(harness, { action: "reject", reason: " \n\t " }));
  assert.equal(refused.status, "refused");
  assert.equal(harness.state.closes.length, 0);
  const posts = [];
  const waiting = await handleGateClick(click(harness, { action: "revise", post: (payload) => posts.push(payload) }));
  const blank = await handleReasonReply(reply(harness, posts[0].text, "   "));
  assert.equal(blank.status, "needs-reason");
  assert.equal(harness.state.comments[12].some((comment) => comment.body.includes("factory-decision")), false);
});

test("Gate 1 reject with a reason records it on the decision", async () => {
  const harness = openHarness();
  const done = await handleGateClick(click(harness, { action: "reject", reason: "Scope is still draft." }));
  assert.equal(done.status, "rejected");
  assert.equal(done.decision.reason, "Scope is still draft.");
  assert.deepEqual(harness.state.closes, [12]);
});

test("Gate 1 request revision with a reason records it on the decision", async () => {
  const harness = openHarness();
  const done = await handleGateClick(click(harness, { action: "revise", reason: "Add the missing acceptance row." }));
  assert.equal(done.status, "revise");
  assert.equal(done.decision.reason, "Add the missing acceptance row.");
  assert.equal(harness.state.closes.length, 0);
  assert.equal(harness.state.merges.length, 0);
});

test("Gate 3 request revision requires a reason", async () => {
  const harness = openHarness();
  const waiting = await handleGateClick(click(harness, { action: "revise", stage: "srs" }));
  assert.equal(waiting.status, "needs-reason");
  assert.equal(harness.state.closes.length, 0);
  assert.equal(harness.state.merges.length, 0);
});

test("Gate 3 reject without a reason keeps the pull request open", async () => {
  const harness = openHarness();
  const waiting = await handleGateClick(click(harness, { action: "reject", stage: "srs" }));
  assert.equal(waiting.status, "needs-reason");
  assert.equal(harness.state.closes.length, 0);
  assert.equal(harness.state.merges.length, 0);
  assert.equal(harness.state.pulls[12].state, "open");
});

test("approve still completes without a reason", async () => {
  const harness = openHarness();
  const done = await handleGateClick(click(harness, { reason: undefined }));
  assert.equal(done.status, "approved");
  assert.equal(done.decision.reason, null);
  assert.equal(harness.state.merges.length, 1);
});

test("setup-stage reject also requires a reason", async () => {
  const harness = openHarness();
  const waiting = await handleGateClick(click(harness, { action: "reject", stage: "setup" }));
  assert.equal(waiting.status, "needs-reason");
  assert.equal(harness.state.closes.length, 0);
  const done = await handleGateClick(click(harness, { action: "reject", stage: "setup", reason: "Wrong customer." }));
  assert.equal(done.status, "rejected");
  assert.equal(done.decision.stage, "setup");
  assert.equal(done.decision.reason, "Wrong customer.");
});

test("a reason modal opens before any decision, and a failed modal falls back to the thread", async () => {
  const harness = openHarness();
  let opened = null;
  const modal = await handleGateClick(click(harness, {
    action: "reject",
    openReasonModal: async (view) => {
      opened = view;
    },
  }));
  assert.equal(modal.status, "refused");
  assert.equal(modal.capture, "modal");
  assert.equal(opened.callback_id, "factory-gate-reason");
  assert.equal(harness.state.closes.length, 0);
  assert.equal(harness.state.comments[12], undefined);
  const posts = [];
  const fallback = await handleGateClick(click(harness, {
    action: "reject",
    post: (payload) => posts.push(payload),
    openReasonModal: async () => {
      throw new Error("views.open failed");
    },
  }));
  assert.equal(fallback.status, "needs-reason");
  assert.match(posts[0].text, /Reply in this thread/);
});

test("the in-card reason field records the same decision", async () => {
  const harness = openHarness();
  const button = { projectId: "demo", stage: "tor", pr: 12, headSha: HEAD, action: "reject", repo: "o/r" };
  const done = await handleGateClick({
    ...click(harness, { action: "reject" }),
    value: "Scope is still draft.",
    blockId: JSON.stringify(button),
  });
  assert.equal(done.status, "rejected");
  assert.equal(done.decision.reason, "Scope is still draft.");
});

test("reject and revise require a reason, and the next allowlisted reply completes the decision", async () => {
  const harness = openHarness();
  const posts = [];
  const waiting = await handleGateClick(click(harness, { action: "reject", post: (payload) => posts.push(payload) }));
  assert.equal(waiting.status, "needs-reason");
  assert.equal(waiting.prompt, "Reply in this thread with the reason or comments");
  assert.match(posts[0].text, /Reply in this thread with the reason or comments/);
  assert.equal(harness.state.closes.length, 0);
  const empty = await handleReasonReply(reply(harness, posts[0].text, "  "));
  assert.equal(empty.status, "needs-reason");
  const done = await handleReasonReply(reply(harness, posts[0].text, "Section 3 is still draft."));
  assert.equal(done.status, "rejected");
  assert.equal(done.decision.reason, "Section 3 is still draft.");
  assert.deepEqual(harness.state.closes, [12]);
});

test("decision JSON round-trips and an unknown schema is rejected", () => {
  const decision = buildDecision({
    projectId: "demo",
    stage: "tor",
    repo: "o/r",
    pr: 12,
    headSha: HEAD,
    baseSha: BASE,
    action: "approve",
    decidedBy: `slack:T0TEAM:${ANAK}`,
    decidedAt: "2026-11-14T08:00:00.000Z",
    slack: { channel: CHANNEL, ts: "1700000000.000100", permalink: null, verification: "hmac", requestTimestamp: "1700000000" },
    reason: null,
    humanCommits: [HUMAN],
    idempotencyKey: "key",
    signingSecret: SECRET,
  });
  const parsed = parseDecisionComment(renderDecisionComment(decision, IDENTITY.label));
  assert.deepEqual(parsed.decision, decision);
  const unknown = { ...decision, schema: 2 };
  assert.equal(parseDecisionComment(renderDecisionComment(unknown, IDENTITY.label)).reason, "unknown schema");
});

test("model tools do not receive a merge tool, and the README describes the karant.ai router", async () => {
  const forbidden = [
    "mergeApprovedPullRequest",
    "mergeRecordingPullRequest",
    "sealMergeAuthorization",
    "markVerifiedDecision",
    "handleGateClick",
    "merge-auth",
    "trustedWebhook",
    "/merge",
  ];
  const files = await walk(new URL("agents/", root));
  for (const file of files) {
    if (!/\.(ts|mjs)$/.test(file.pathname)) continue;
    const text = await readFile(file, "utf8");
    for (const token of forbidden) {
      assert.equal(text.includes(token), false, `${file.pathname} contains ${token}`);
    }
  }
  const readme = await readFile(new URL("README.md", root), "utf8");
  assert.match(readme, /karant.ai/);
  assert.match(readme, /lib\/orchestrator\.mjs/);
  assert.equal(readme.includes("does not add a shared Slack router"), false);
  assert.equal(readme.includes("The installed Slack app is the Specification Agent"), false);
});

function cardInput(stage) {
  return {
    projectId: "demo",
    stage,
    repo: "o/r",
    pr: 12,
    headSha: HEAD,
    state: "open",
    humanCommits: [{ sha: HUMAN, summary: "edit the draft", files: [{ filename: "projects/demo/docs/tor.md" }], additions: 3, deletions: 1 }],
  };
}

function openHarness({ headSha = HEAD } = {}) {
  return gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha, baseSha: BASE }) },
    commits: {
      12: [
        { sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] },
        {
          sha: HUMAN,
          author: { login: "anak" },
          commit: { message: "edit the draft" },
          files: [{ filename: "projects/demo/docs/tor.md", additions: 3, deletions: 1 }],
        },
      ],
    },
  });
}

function click(harness, overrides = {}) {
  const now = Date.parse("2026-11-14T08:00:00.000Z");
  const action = overrides.action ?? "approve";
  const stage = overrides.stage ?? "tor";
  const value = JSON.stringify({ projectId: "demo", stage, pr: 12, headSha: HEAD, action, repo: "o/r" });
  const timestamp = String(Math.floor(now / 1000));
  return {
    actionId: overrides.actionId ?? `gate:${action}`,
    value,
    actor: overrides.actor ?? { id: ANAK, isBot: false, teamId: "T0TEAM" },
    channelId: overrides.channelId ?? CHANNEL,
    messageTs: "1700000000.000100",
    threadTs: "1700000000.000100",
    ciWait: overrides.ciWait ?? { timeoutMs: 0 },
    rawBody: value,
    requestTimestamp: timestamp,
    signature: signSlackRequest({ signingSecret: SECRET, timestamp, rawBody: value }),
    now,
    env: overrides.env ?? { SLACK_SIGNING_SECRET: SECRET },
    client: harness.client,
    allowedUserIds: overrides.allowedUserIds ?? [ANAK],
    allowedChannelIds: [CHANNEL],
    loadProjectUsers: async () => [ANAK],
    post: overrides.post,
    reason: overrides.reason,
    openReasonModal: overrides.openReasonModal,
    reasonCapture: overrides.reasonCapture,
  };
}

function reply(harness, pendingText, text) {
  const now = Date.parse("2026-11-14T08:05:00.000Z");
  const timestamp = String(Math.floor(now / 1000));
  const rawBody = `reason:${text}`;
  return {
    text,
    actor: { id: ANAK, isBot: false, teamId: "T0TEAM" },
    channelId: CHANNEL,
    messageTs: "1700000000.000200",
    threadTs: "1700000000.000100",
    threadMessages: [{ text: pendingText, isBot: true }],
    rawBody,
    requestTimestamp: timestamp,
    signature: signSlackRequest({ signingSecret: SECRET, timestamp, rawBody }),
    now,
    env: { SLACK_SIGNING_SECRET: SECRET },
    client: harness.client,
    allowedUserIds: [ANAK],
    allowedChannelIds: [CHANNEL],
    loadProjectUsers: async () => [ANAK],
  };
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    // Local build output (eve dev, eve info, eve build) is not source.
    if (entry.isDirectory() && [".eve", ".output", "node_modules"].includes(entry.name)) continue;
    const path = new URL(`${entry.name}${entry.isDirectory() ? "/" : ""}`, dir);
    if (entry.isDirectory()) files.push(...(await walk(path)));
    else files.push(path);
  }
  return files;
}

test("a refused merge says the approval was recorded and why the merge was refused", () => {
  assert.match(gateFailureText("merge refused: required CI is still running"), /still running, so nothing is merged yet\. Click Approve again once it is green\./);
  assert.match(gateFailureText("merge refused: required CI failed"), /required check failed, so nothing was merged\. Click Request revision/);
  assert.equal(
    gateFailureText("merge refused: head SHA moved before merge"),
    "Gate recorded the approval, but the merge was refused: head SHA moved before merge. Fix that, then click Approve again.",
  );
  assert.equal(gateFailureText("GitHub request failed (502)"), "Gate could not record the decision.");
  assert.equal(gateFailureText(""), "Gate could not record the decision.");
});

test("CD-034: an Approve while the phase's checks run is refused and records nothing; once they pass it merges", async () => {
  // Live 2026-11-29 the approval was recorded while CI ran and merged later.
  // Since CD-034 the card offers Approve only once every mandatory check has
  // passed, and the gate refuses an earlier Approve without recording it.
  const checks = { [HEAD]: [{ name: "check", status: "in_progress", conclusion: null }] };
  const harness = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "setup" }, files: [] }] },
    checks,
  });
  await assert.rejects(() => handleGateClick(click(harness, { stage: "setup" })), /^Error: Approve is not available yet for pull request #12: 0 of 1 mandatory checks have passed\./);
  assert.equal(harness.state.merges.length, 0);
  assert.equal((harness.state.comments[12] ?? []).some((comment) => comment.body.includes('"action": "approve"')), false);
  assert.match(gateFailureText("Approve is not available yet for pull request #12: 0 of 1 mandatory checks have passed."), /^Gate did not record the approval\. Approve is not available yet/);

  checks[HEAD] = [{ name: "check", status: "completed", conclusion: "success" }];
  const approved = await handleGateClick(click(harness, { stage: "setup" }));
  assert.equal(approved.status, "approved");
  assert.equal(harness.state.merges.length, 1);

  const resumed = await handleGateClick(click(harness, { stage: "setup" }));
  assert.equal(resumed.status, "approved");
  assert.equal(resumed.replay, true);
  assert.equal(resumed.decision.idempotencyKey, approved.decision.idempotencyKey);
  assert.equal(harness.state.merges.length, 1);
});

test("CD-034: an Approve on a failed check names it and records nothing", async () => {
  const harness = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "setup" }, files: [] }] },
    checks: { [HEAD]: [{ name: "check", status: "completed", conclusion: "failure" }] },
  });
  await assert.rejects(() => handleGateClick(click(harness, { stage: "setup" })), /^Error: Approve is not available for pull request #12: these mandatory checks failed: Platform checks\. Use Request revision or Reject\.$/);
  assert.equal(harness.state.merges.length, 0);
});

test("a merged pull request with no recorded approval for this card is not resumed", async () => {
  const harness = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE, state: "closed", merged: true }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "setup" }, files: [] }] },
  });
  // F-009: merged with GitHub's merge button (#110 and #139 in the first run).
  // The card says what happened and what to do, instead of looking dead.
  const posts = [];
  const result = await handleGateClick(click(harness, { stage: "setup", post: (payload) => posts.push(payload) }));
  assert.equal(result.status, "merged-outside-gate");
  assert.match(JSON.stringify(posts[0].blocks), /merged on GitHub, outside the gate\. No approval is recorded.*reissue it/);
  assert.equal(harness.state.merges.length, 0);
});

test("after a refused merge, a revision with a thread reason replaces the approval", async () => {
  // Live 2026-11-29, TOR PR #81: Approve was recorded but CI refused the merge.
  // Request revision then did nothing: its modal Submit never reached the gate,
  // and any earlier decision on the commit locked out every later one.
  // The check passed when Approve was recorded, then a re-run failed before
  // the merge.
  let reads = 0;
  let fixed = null;
  const checks = {};
  Object.defineProperty(checks, HEAD, {
    enumerable: true,
    get: () => fixed ?? ((reads += 1) === 1 ? [{ name: "check", status: "completed", conclusion: "success" }] : [{ name: "check", status: "completed", conclusion: "failure" }]),
    set: (value) => { fixed = value; },
  });
  const harness = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "tor" }, files: [] }] },
    checks,
  });
  await assert.rejects(() => handleGateClick(click(harness)), /merge refused/);

  const posts = [];
  const waiting = await handleGateClick(click(harness, { action: "revise", post: async (payload) => posts.push(payload) }));
  assert.equal(waiting.status, "needs-reason");
  assert.match(posts.at(-1).text, /factory-gate-pending/);

  const revised = await handleReasonReply(reply(harness, posts.at(-1).text, "Re-open after the CI fix; no content change."));
  assert.equal(revised.status, "revise");
  assert.equal(revised.decision.reason, "Re-open after the CI fix; no content change.");
  assert.match(revisionInstruction(revised.decision), /call create_tor_pull_request again\. The new commits go into the same pull request #12/);

  // The old Approve card can no longer merge, even once CI is green.
  checks[HEAD] = [{ name: "check", status: "completed", conclusion: "success" }];
  const stale = await handleGateClick(click(harness));
  assert.equal(stale.status, "ignored");
  assert.equal(stale.reason, "a later decision replaced this approval");
  assert.equal(harness.state.merges.length, 0);

  // Clicking Request revision again records nothing new.
  const decisions = harness.state.comments[12].filter((comment) => comment.body.includes("factory-gate-decision")).length;
  const again = await handleGateClick(click(harness, { action: "revise", reason: "Again." }));
  assert.notEqual(again.status, "revise");
  assert.equal(harness.state.comments[12].filter((comment) => comment.body.includes("factory-gate-decision")).length, decisions);
  assert.equal(harness.state.merges.length, 0);
});

test("after a recorded revision, a later reply goes to the agent and a redelivered reason stays with the gate", async () => {
  // Live 2026-12-02, PR #275: replies sent after a recorded revision were taken
  // as repeats of it and dropped, so no agent saw them and no one was told.
  const harness = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "build" }, files: [] }] },
  });
  const posts = [];
  await handleGateClick(click(harness, { action: "revise", post: async (payload) => posts.push(payload) }));
  const revised = await handleReasonReply(reply(harness, posts.at(-1).text, "npm ci has no package-lock.json"));
  assert.equal(revised.status, "revise");
  const decisions = harness.state.comments[12].filter((comment) => comment.body.includes("factory-gate-decision")).length;

  const later = await handleReasonReply(reply(harness, posts.at(-1).text, "Revise the build: create package-lock.json."));
  assert.equal(later.status, "replay");
  assert.equal(later.decidedAt, revised.decision.decidedAt);
  assert.equal(harness.state.comments[12].filter((comment) => comment.body.includes("factory-gate-decision")).length, decisions);

  const decidedSeconds = Date.parse(later.decidedAt) / 1000;
  assert.equal(replayPassesOn(later, String(decidedSeconds + 60)), true);
  assert.equal(replayPassesOn(later, String(decidedSeconds - 1)), false);
  assert.equal(replayPassesOn({ status: "replay", decidedAt: null }, String(decidedSeconds + 60)), false);
  assert.equal(replayPassesOn(revised, String(decidedSeconds + 60)), false);
  assert.equal(replayPassesOn({ status: "ignored" }, String(decidedSeconds + 60)), false);
});

test("after a revision's commits move the pull request's head, a later reply goes to the agent and the old card is not posted again", async () => {
  // CD-029: a revision adds commits to the same pull request, so its head
  // moves; the used-up reason prompt must not bring back a card for it.
  const commits = { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "build" }, files: [] }] };
  const harness = gateGithub({ pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) }, commits });
  const posts = [];
  await handleGateClick(click(harness, { action: "revise", post: async (payload) => posts.push(payload) }));
  const revised = await handleReasonReply(reply(harness, posts.at(-1).text, "Add the missing lockfile."));
  assert.equal(revised.status, "revise");
  const moved = "e".repeat(40);
  harness.state.pulls[12] = pullFixture({ number: 12, headSha: moved, baseSha: BASE });
  commits[12].push({ sha: moved, author: { login: "factory[bot]" }, commit: { message: "ISS-001: revise" }, files: [] });
  const later = [];
  const result = await handleReasonReply({ ...reply(harness, posts.at(-1).text, "continue"), post: async (payload) => later.push(payload) });
  assert.equal(result.status, "replay");
  assert.equal(replayPassesOn(result, String(Date.parse(result.decidedAt) / 1000 + 60)), true, "the reply is passed on to the agent");
  assert.deepEqual(later, [], "no card for the older commit");

  // The old card's buttons re-ask with a card for the new head.
  const stale = await handleGateClick(click(harness, { action: "approve", post: async (payload) => later.push(payload) }));
  assert.equal(stale.status, "reask");
  assert.match(JSON.stringify(later.at(-1)), /eeeeeeeeeeee/);
  assert.equal(harness.state.merges.length, 0);
});

test("a reply to a reason prompt whose pull request is closed goes to the router, and the old card is not posted again", async () => {
  // Live 2026-12-02: #275's revision prompt stayed in the thread after #281
  // superseded #275; every later "continue testing" brought back #275's card.
  const harness = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "build" }, files: [] }] },
  });
  const posts = [];
  await handleGateClick(click(harness, { action: "revise", post: async (payload) => posts.push(payload) }));
  harness.state.pulls[12].state = "closed";
  const later = [];
  const result = await handleReasonReply({ ...reply(harness, posts.at(-1).text, "continue testing"), post: async (payload) => later.push(payload) });
  assert.equal(result.status, "ignored");
  assert.equal(result.reason, "the pull request of the reason prompt is closed");
  assert.deepEqual(later, []);
  assert.equal(harness.state.comments[12].filter((comment) => comment.body.includes("factory-gate-decision")).length, 0);

  // A click on the closed pull request's card is still answered with the closed card.
  const clicked = await handleGateClick(click(harness, { action: "approve" }));
  assert.notEqual(clicked.status, "approved");
  assert.equal(harness.state.merges.length, 0);
});

test("the gate posts a notice and hands a later reply to the router instead of keeping it", async () => {
  const source = await readFile(new URL("../lib/slack-gate.ts", import.meta.url), "utf8");
  assert.match(source, /if \(replayPassesOn\(result, message\.ts\)\) \{\n[^\n]*replay-passed-on[^\n]*\n\s+await post\(ctx, \{ text: REPLAY_PASSED_ON_TEXT \}\);\n\s+return false;/);
  assert.match(REPLAY_PASSED_ON_TEXT, /already recorded\. Passing your message to the agent\./);
});

test("a merged approval cannot be replaced", async () => {
  const harness = openHarness();
  assert.equal((await handleGateClick(click(harness))).status, "approved");
  const revise = await handleGateClick(click(harness, { action: "revise", reason: "Too late." }));
  assert.notEqual(revise.status, "revise");
  assert.equal(harness.state.merges.length, 1);
});

test("revisionInstruction names each stage's pull request tool", () => {
  const base = { projectId: "demo", pr: 7, reason: "Tighten scope." };
  assert.match(revisionInstruction({ ...base, stage: "tor" }), /then call create_tor_pull_request again\./);
  assert.match(revisionInstruction({ ...base, stage: "project-plan" }), /then call create_project_plan_pull_request again\./);
  assert.match(revisionInstruction({ ...base, stage: "srs" }), /Call run_srs_unit again with projectId demo and that reason as revisionReason\./);
  // CD-029: the agent never names, opens, or closes a pull request.
  for (const stage of ["tor", "project-plan", "srs", "architecture", "implementation", "testing"]) {
    const text = revisionInstruction({ ...base, stage });
    assert.match(text, /The new commits go into the same pull request #7; do not open, close, or replace a pull request\.$/, stage);
    assert.doesNotMatch(text, /supersed/i, stage);
  }
  assert.match(revisionInstruction({ ...base, stage: "tor" }), /Reason: Tighten scope\./);
  assert.equal(revisionInstruction({ ...base, stage: "setup" }), null);
});

// Owner, 2026-12-08: the UI/UX workflow's SRS is the web design
// specification, and its UI/UX design is built in one run. A revision runs
// the step's own tool again, never the ISO SRS unit.
test("revisionInstruction names the workflow's own tool for the UI/UX workflow", () => {
  const base = { projectId: "demo", pr: 7, reason: "Use a darker header." };
  assert.match(revisionInstruction({ ...base, stage: "srs" }, { workflow: "uiux" }), /Call run_web_design_spec_loop again with projectId demo and that reason as revisionReason\./);
  assert.doesNotMatch(revisionInstruction({ ...base, stage: "srs" }, { workflow: "uiux" }), /run_srs_unit/);
  assert.match(revisionInstruction({ ...base, stage: "srs" }, { workflow: "iso" }), /Call run_srs_unit again/);
  assert.match(revisionInstruction({ ...base, stage: "uiux" }, { workflow: "uiux" }), /Call run_uiux_build again with projectId demo and that reason as revisionReason\. The new commits go into the same pull request #7;/);
  assert.equal(revisionToolVaries("srs"), true);
  assert.equal(revisionToolVaries("uiux"), false);
  assert.equal(revisionToolVaries("tor"), false);
});

test("CD-032: Request revision opens a field on the card instead of asking in the thread", async () => {
  const { reasonEntryBlocks, swapDecisionBlocks, gateDecisionBlocks } = await import("../lib/slack-gate.mjs");
  const harness = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "build" }, files: [] }] },
  });
  const posts = [];
  const result = await handleGateClick({ ...click(harness, { action: "revise", post: async (payload) => posts.push(payload) }), reasonCapture: "card" });
  assert.equal(result.status, "needs-reason");
  assert.equal(result.capture, "card");
  assert.equal(result.button.action, "revise");
  assert.deepEqual(posts, [], "no 'reply in this thread' prompt");
  assert.equal((harness.state.comments[12] ?? []).length, 0, "nothing is recorded until the reason is sent");

  // The card keeps its summary and footer; its buttons become the field and Cancel.
  const card = renderGateCard(cardInput("tor"));
  const entry = swapDecisionBlocks(card.blocks, reasonEntryBlocks(result.button));
  assert.equal(entry.at(-1).type, "context", "the footer stays last");
  assert.equal(entry.some((block) => block.type === "actions" && String(block.block_id).startsWith("gate:")), false, "the buttons are gone");
  const field = entry.find((block) => block.type === "input");
  assert.equal(field.dispatch_action, true);
  assert.equal(field.element.action_id, "gate:revise");
  assert.equal(JSON.parse(field.block_id).action, "revise");
  assert.ok(entry.some((block) => block.type === "actions" && block.elements[0].action_id === "gate:cancel-reason"));
  const restored = swapDecisionBlocks(entry, gateDecisionBlocks({ projectId: "demo", stage: "tor", repo: "o/r", pr: 12, headSha: HEAD }));
  assert.equal(restored.some((block) => block.type === "input"), false);
  assert.deepEqual(restored.find((block) => block.type === "actions").elements.map((element) => element.action_id), ["gate:approve", "gate:reject", "gate:revise"]);

  // The text sent from the field records the decision with that reason.
  const sent = await handleGateClick({ ...click(harness, { action: "revise" }), value: "Fix the lock file.", blockId: field.block_id, reasonCapture: "card" });
  assert.equal(sent.status, "revise");
  assert.equal(sent.decision.reason, "Fix the lock file.");
  const gate = await readFile(new URL("../lib/slack-gate.ts", import.meta.url), "utf8");
  assert.match(gate, /const reasonCapture = "card" as const;/);
  // A revision from the card's field reaches the agent at once.
  assert.match(gate, /if \(\(result\.status === "revise" \|\| result\.status === "reject-draft"\) && result\.decision && !\(result as \{ replay\?: boolean \}\)\.replay\) \{[\s\S]{0,300}await deliverRevision\(ctx, /);
});

// Live 2026-12-08 (#385, #386): a revision typed in the card's field of a
// project in its own repository was dropped: the typed text was read as the
// card's target, the platform's repository was used, and nobody was told.
test("a reason typed in the card's field is judged against the card's own repository, and a press that is not recorded is said", async () => {
  const { cardTarget, reasonEntryBlocks } = await import("../lib/slack-gate.mjs");
  const card = { projectId: "clinic-booking-uiux", stage: "uiux", pr: 1, headSha: HEAD, action: "revise", repo: "example-org/clinic-booking-uiux" };
  const field = reasonEntryBlocks(card)[0];
  // The button's own value, and the field's text with the card in its block id.
  assert.deepEqual(cardTarget({ value: JSON.stringify(card) }), card);
  assert.deepEqual(cardTarget({ value: "Make the time slot buttons larger.", blockId: field.block_id }), card);
  assert.equal(cardTarget({ value: "Make the time slot buttons larger." }), null);
  assert.equal(cardTarget({ value: "{\"not\":\"a card\"}" }), null);

  const gate = await readFile(new URL("../lib/slack-gate.ts", import.meta.url), "utf8");
  // The client and the deciders both come from the card, whichever way it was pressed.
  assert.match(gate, /const card = cardTarget\(\{ value: action\.value, blockId: action\.blockId \}\);/);
  assert.match(gate, /const pressed = pressedCard\(action\);\n\s+const client = await clientFor\(options\.createClient, pressed\.target\);\n\s+const clicked: Record<string, unknown> \| null = pressed\.card;/);
  assert.doesNotMatch(gate, /buttonTarget\(action\.value\)/);
  // Only a bot's click goes unanswered.
  assert.match(gate, /const whispered = result\.status === "ignored" && Boolean\(result\.reason\) && !\/\^bot click\/\.test\(String\(result\.reason\)\);/);
});

test("a revision recorded while an approval's merge waits for CI stops that merge", async () => {
  // Read from the code on 23 Dec 2026 (Hugo): the merge of an approval may
  // wait up to three minutes for a running check. A Request revision clicked
  // in that wait is accepted as replacing the approval ("that later decision
  // replaces the approval", lib/slack-gate.mjs) and its work starts. The
  // waiting merge must then not go through: the approval it holds is no
  // longer the latest decision on that commit.
  let reads = 0;
  let fixed = null;
  const checks = {};
  Object.defineProperty(checks, HEAD, {
    enumerable: true,
    // Green when Approve is clicked; a re-run is still going when the merge looks.
    get: () => fixed ?? ((reads += 1) === 1 ? [{ name: "check", status: "completed", conclusion: "success" }] : [{ name: "check", status: "in_progress", conclusion: null }]),
    set: (value) => { fixed = value; },
  });
  const harness = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "tor" }, files: [] }] },
    checks,
  });

  let revised = null;
  const ciWait = {
    timeoutMs: 60_000,
    intervalMs: 10,
    now: () => 0,
    // While the merge waits: a revision is asked for, with its reason, and
    // only then does the check turn green.
    sleep: async () => {
      const posts = [];
      const waiting = await handleGateClick(click(harness, { action: "revise", post: async (payload) => posts.push(payload) }));
      assert.equal(waiting.status, "needs-reason");
      revised = await handleReasonReply(reply(harness, posts.at(-1).text, "One more change before this is merged."));
      checks[HEAD] = [{ name: "check", status: "completed", conclusion: "success" }];
    },
  };

  await assert.rejects(() => handleGateClick(click(harness, { ciWait })), /merge refused: a later decision replaced this approval/);
  assert.equal(revised?.status, "revise", "the revision was accepted while the merge waited");
  assert.equal(harness.state.merges.length, 0, "the pull request is not merged under a replaced approval");
});
