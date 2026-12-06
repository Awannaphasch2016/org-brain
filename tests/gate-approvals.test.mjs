// CD-045 (owner, 2026-12-05): a phase is decided by the people named for it.
// With several approvers the project chooses: all of them must approve, or
// any one is enough. The card shows who approved and who is still awaited.
import assert from "node:assert/strict";
import test from "node:test";
import { signSlackRequest } from "../lib/slack-signature.mjs";
import { APPROVAL_KIND, approvalsOn, approversText, GATE_APPROVERS_BLOCK, handleGateClick, renderGateCard, withApprovers } from "../lib/slack-gate.mjs";
import { gateCardTarget } from "../lib/gate-card-target.mjs";
import { gateGithub, pullFixture } from "./gate-harness.mjs";

const SECRET = "test-signing-secret";
const CHANNEL = "C0CG6SG8PNW";
const HEAD = "a".repeat(40);
const BASE = "b".repeat(40);
const SAM = "U0SAM";
const LEE = "U0LEE";
const MIA = "U0MIA";
const ALL = { mode: "named", rule: "all", approvers: [SAM, LEE] };

function harness() {
  return gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }] },
  });
}

// One click on the card of pull request #12, by a person the policy allows.
function click(github, userId, { action = "approve", plan = ALL, at = "2026-12-05T10:02:00.000Z", reason } = {}) {
  const now = Date.parse(at);
  // A document phase: its one mandatory check has passed in the harness.
  const value = JSON.stringify({ projectId: "demo", stage: "tor", pr: 12, headSha: HEAD, action, repo: "o/r" });
  const timestamp = String(Math.floor(now / 1000));
  return handleGateClick({
    actionId: `gate:${action}`,
    value,
    actor: { id: userId, isBot: false, teamId: "T0TEAM" },
    channelId: CHANNEL,
    messageTs: "1700000000.000100",
    threadTs: "1700000000.000100",
    ciWait: { timeoutMs: 0 },
    rawBody: value,
    requestTimestamp: timestamp,
    signature: signSlackRequest({ signingSecret: SECRET, timestamp, rawBody: value }),
    now,
    env: { SLACK_SIGNING_SECRET: SECRET },
    client: github.client,
    // The merge step's list: everyone named for the phase; with the rules
    // off or without a plan, whoever the policy allows (here, the clicker).
    allowedUserIds: plan?.approvers?.length ? plan.approvers : [userId],
    allowedChannelIds: [],
    policy: async () => ({ allowed: true }),
    approvalPlan: async () => plan,
    reason,
  });
}

const approvalComments = (github) => (github.state.comments[12] ?? []).filter((comment) => comment.body.includes(APPROVAL_KIND));
const decisionComments = (github) => (github.state.comments[12] ?? []).filter((comment) => comment.body.includes("factory-gate-decision"));

test("when all must approve, the first approval is recorded and merges nothing; the last one approves the phase", async () => {
  const github = harness();
  const first = await click(github, SAM);
  assert.equal(first.status, "approval-recorded");
  assert.deepEqual(first.approvals.map((entry) => entry.userId), [SAM]);
  assert.deepEqual(first.waiting, [LEE]);
  assert.equal(github.state.merges.length, 0);
  assert.equal(approvalComments(github).length, 1);
  assert.equal(decisionComments(github).length, 0, "no decision is recorded yet");
  assert.match(approvalComments(github)[0].body, /Approval recorded: 1 of 2/);

  // The same person again: nothing new, and still waiting.
  const again = await click(github, SAM, { at: "2026-12-05T10:05:00.000Z" });
  assert.deepEqual({ status: again.status, replay: again.replay, waiting: again.waiting }, { status: "approval-recorded", replay: true, waiting: [LEE] });
  assert.equal(approvalComments(github).length, 1);
  assert.equal(github.state.merges.length, 0);

  // The last approver: the phase is approved, by their decision, with both approvals listed.
  const last = await click(github, LEE, { at: "2026-12-05T11:15:00.000Z" });
  assert.equal(last.status, "approved");
  assert.equal(last.decision.decidedBy, `slack:T0TEAM:${LEE}`);
  assert.equal(github.state.merges.length, 1);
  assert.deepEqual(last.approvals, [{ userId: SAM, at: "2026-12-05T10:02:00.000Z" }, { userId: LEE, at: "2026-12-05T11:15:00.000Z" }]);
  assert.equal(decisionComments(github).length, 1);
});

test("when any one is enough, or one person is named, the first click approves", async () => {
  for (const plan of [{ mode: "named", rule: "any", approvers: [SAM, LEE] }, { mode: "named", rule: "all", approvers: [SAM] }]) {
    const github = harness();
    const result = await click(github, SAM, { plan });
    assert.equal(result.status, "approved", JSON.stringify(plan));
    assert.equal(github.state.merges.length, 1);
    assert.equal(approvalComments(github).length, 0);
    assert.deepEqual(result.approvals.map((entry) => entry.userId), [SAM]);
  }
  // Rules switched off: one click by whoever the policy allowed, as before.
  const off = harness();
  const decided = await click(off, MIA, { plan: { mode: "off", rule: "any", approvers: [] } });
  assert.equal(decided.status, "approved");
  assert.equal(decided.plan.mode, "off");
  // No plan at all (the platform has no database): the gate works as it always did.
  const none = harness();
  const plain = await click(none, SAM, { plan: null });
  assert.equal(plain.status, "approved");
  assert.equal(plain.plan, undefined);
});

test("one approver's revision or rejection takes effect at once, whatever the rule", async () => {
  for (const [action, status] of [["revise", "revise"], ["reject", "rejected"]]) {
    const github = harness();
    assert.equal((await click(github, SAM)).status, "approval-recorded");
    const sent = await click(github, LEE, { action, reason: "The acceptance criteria are not all covered." });
    assert.equal(sent.status, status);
    assert.equal(github.state.merges.length, 0);
    // The earlier approval decides nothing afterwards: this commit has its decision.
    const late = await click(github, SAM, { at: "2026-12-05T12:00:00.000Z" });
    assert.equal(late.status, action === "reject" ? "reask" : "ignored");
    assert.equal(github.state.merges.length, 0);
  }
});

test("only approvals of people who are named now count", async () => {
  const github = harness();
  // Mia approved while she was named with Sam; then Lee replaced her.
  assert.equal((await click(github, MIA, { plan: { mode: "named", rule: "all", approvers: [SAM, MIA] } })).status, "approval-recorded");
  const sam = await click(github, SAM, { plan: ALL });
  assert.deepEqual({ status: sam.status, waiting: sam.waiting }, { status: "approval-recorded", waiting: [LEE] });
  assert.deepEqual(sam.approvals.map((entry) => entry.userId), [SAM]);
  assert.equal(github.state.merges.length, 0);
  // What is read back from the pull request: one approval per person, the bot's comments only.
  const comments = [...github.state.comments[12].map((comment) => ({ authorLogin: comment.user.login, body: comment.body })), { authorLogin: "someone-else", body: github.state.comments[12][0].body.replace(MIA, "U0FAKE") }];
  assert.deepEqual(approvalsOn(comments, github.state.comments[12][0].user.login, 12, HEAD).map((entry) => entry.userId), [MIA, SAM]);
  assert.deepEqual(approvalsOn(comments, github.state.comments[12][0].user.login, 12, "c".repeat(40)), [], "another commit starts again");
});

test("the card says who decides: the approvers and their rule, who approved and who is awaited, blocked, or rules off", () => {
  const approvals = [{ userId: SAM, at: "2026-12-05T10:02:00.000Z" }];
  assert.equal(approversText({ plan: null }), null);
  assert.equal(approversText({ plan: { mode: "named", rule: "any", approvers: [SAM] } }), `*Approver:* <@${SAM}>`);
  assert.equal(approversText({ plan: { mode: "named", rule: "any", approvers: [SAM, LEE] } }), `*Approvers:* <@${SAM}>, <@${LEE}> · any one of them decides`);
  const waiting = approversText({ plan: ALL, approvals });
  assert.match(waiting, /^\*Approvals: 1 of 2\* · all must approve\n:white_check_mark: <@U0SAM> · <!date\^\d+\^\{time\}\|10:02 UTC>\n:hourglass_flowing_sand: waiting for <@U0LEE>$/);
  assert.match(approversText({ plan: ALL }), /^\*Approvals: 0 of 2\* · all must approve\n:hourglass_flowing_sand: waiting for <@U0SAM>\n:hourglass_flowing_sand: waiting for <@U0LEE>$/);
  const done = approversText({ plan: ALL, approvals: [...approvals, { userId: LEE, at: "2026-12-05T11:15:00.000Z" }], approved: true });
  assert.match(done, /^\*Approved: 2 of 2\*\n:white_check_mark: <@U0SAM>[^\n]+\n:white_check_mark: <@U0LEE>[^\n]+$/);
  assert.match(approversText({ plan: { mode: "named", rule: "any", approvers: [] }, stage: "implementation" }), /\*Blocked:\* nobody is allowed to approve Build on this project\. A PM on the project, or an organization admin, can allow someone whose role is eligible\./);
  assert.match(approversText({ plan: { mode: "off", rule: "any", approvers: [] } }), /Approval rules are off:\* any organisation admin can decide/);
  // Someone who is no longer named is not shown as having approved.
  assert.match(approversText({ plan: ALL, approvals: [{ userId: MIA, at: "2026-12-05T09:00:00.000Z" }] }), /^\*Approvals: 0 of 2\*/);
});

test("the approvers block sits above the decision buttons, is replaced in place, and never hides which gate the card is for", () => {
  const card = renderGateCard({ projectId: "demo", stage: "uat", repo: "o/r", pr: 12, headSha: HEAD });
  const target = gateCardTarget(card);
  const once = withApprovers(card.blocks, { plan: ALL, projectId: "demo", stage: "uat" });
  const at = once.findIndex((block) => block.block_id === GATE_APPROVERS_BLOCK);
  const buttons = once.findIndex((block) => block.type === "actions" && String(block.block_id).startsWith("gate:"));
  assert.ok(at >= 0 && at < buttons);
  assert.deepEqual(gateCardTarget({ ...card, blocks: once }), target);
  // Updating it leaves one block, with the new text.
  const twice = withApprovers(once, { plan: ALL, approvals: [{ userId: SAM, at: "2026-12-05T10:02:00.000Z" }], projectId: "demo", stage: "uat" });
  assert.equal(twice.filter((block) => String(block.block_id).startsWith(GATE_APPROVERS_BLOCK)).length, 1);
  assert.match(twice.find((block) => block.block_id === GATE_APPROVERS_BLOCK).text.text, /1 of 2/);
  assert.equal(twice.length, once.length);
  // A blocked card also offers the way to fix it, and is still read as the same gate.
  const blocked = withApprovers(card.blocks, { plan: { mode: "named", rule: "any", approvers: [] }, projectId: "demo", stage: "uat" });
  const fix = blocked.find((block) => block.block_id === `${GATE_APPROVERS_BLOCK}:fix`);
  assert.equal(fix.elements[0].text.text, "Name approvers");
  assert.deepEqual(JSON.parse(fix.elements[0].value), { projectId: "demo", stage: "uat" });
  assert.deepEqual(gateCardTarget({ ...card, blocks: blocked }), target);
  // Naming approvers afterwards removes the button; no plan removes the block.
  assert.equal(withApprovers(blocked, { plan: ALL, projectId: "demo", stage: "uat" }).some((block) => block.block_id === `${GATE_APPROVERS_BLOCK}:fix`), false);
  assert.deepEqual(withApprovers(once, { plan: null }), card.blocks);
});
