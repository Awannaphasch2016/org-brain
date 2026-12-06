// The gate card leads with the decision (iteration 3, PR-3; Q-9): what the
// step produced, links to the deliverable, the facts, and the buttons. The
// repository, pull request, and commit are a grey line at the end. The agent's
// reply becomes the card's summary and is kept on the pull request.
import assert from "node:assert/strict";
import test from "node:test";
import { gateCardTarget } from "../lib/gate-card-target.mjs";
import { annotateGateCards } from "../lib/open-items.mjs";
import { deliverPhaseOutput, replySummary } from "../lib/orchestrator.mjs";
import { buildCardTarget } from "../lib/review.mjs";
import { gateCardLinks, renderGateCard, withCardSummary } from "../lib/slack-gate.mjs";

const HEAD = "8135f3824190950c9c9ea2029fea3f2466e77516";
const input = { projectId: "task-tracker-lite-7655", stage: "uat", repo: "Awannaphasch2016/org-brain", pr: 191, headSha: HEAD, note: "Validation: pass\nTOR in-scope items met: 6/6\nhttps://example.com/should-not-show" };

function sections(card) {
  return card.blocks.filter((block) => block.type === "section" || block.type === "header").map((block) => block.text.text).join("\n");
}

function words(card) {
  return card.blocks
    .filter((block) => block.type !== "actions" && block.type !== "input")
    .flatMap((block) => [block.text?.text, ...(block.elements ?? []).map((element) => element.text)])
    .filter(Boolean)
    .join(" ")
    .replace(/<[^|>]+\|([^>]+)>/g, "$1")
    .split(/\s+/)
    .filter(Boolean).length;
}

test("the card leads with the step and the decision, not the plumbing", () => {
  const card = renderGateCard(input);
  assert.equal(card.blocks[0].text.text, "User acceptance (UAT): ready for your decision");
  const shown = sections(card);
  const visible = shown.replace(/<[^|>]+\|([^>]+)>/g, "$1");
  assert.doesNotMatch(visible, new RegExp(HEAD.slice(0, 7)), "no commit id in the visible text of the main sections");
  assert.doesNotMatch(shown, /model cannot merge|Commits by people|Head `/);
  assert.match(shown, /• Validation: pass\n• TOR in-scope items met: 6\/6/);
  assert.doesNotMatch(shown, /should-not-show/);
  const context = card.blocks.at(-1);
  assert.equal(context.type, "context");
  assert.match(context.elements[0].text, /Project `task-tracker-lite-7655` · Awannaphasch2016\/org-brain #191 · commit `8135f38`/);
  assert.ok(words(card) < 120, `card has ${words(card)} words`);
});

test("the card links the document at the commit being decided, the changes, and the pull request", () => {
  const links = gateCardLinks(input);
  // L-112: each link is named for what the reviewer wants to do.
  assert.deepEqual(links.map((link) => link.label), ["View results", "View changes", "Open pull request"]);
  // The acceptance report's link lands on its results, not on the top of the file.
  assert.equal(links[0].url, `https://github.com/Awannaphasch2016/org-brain/blob/${HEAD}/projects/task-tracker-lite-7655/docs/uat-report.md#results`);
  assert.deepEqual(gateCardLinks({ ...input, stage: "srs" })[0], { label: "View document", url: `https://github.com/Awannaphasch2016/org-brain/blob/${HEAD}/projects/task-tracker-lite-7655/docs/srs.md` });
  assert.equal(links[1].url, "https://github.com/Awannaphasch2016/org-brain/pull/191/files");
  assert.match(sections(renderGateCard(input)), /<https:\/\/github\.com\/[^|]+\/docs\/uat-report\.md#results\|View results>/);
  assert.deepEqual(gateCardLinks({ ...input, stage: "setup" }).map((link) => link.label), ["View changes", "Open pull request"]);
});

test("changes people made are shown only when there are some", () => {
  assert.doesNotMatch(sections(renderGateCard(input)), /Changes people made/);
  const card = renderGateCard({ ...input, humanCommits: [{ sha: "a".repeat(40), summary: "Fix wording", files: [{ filename: "docs/uat-report.md" }], additions: 1, deletions: 1 }] });
  assert.match(sections(card), /\*Changes people made on this pull request\*\n• `aaaaaaaaaaaa` Fix wording/);
});

test("the card's target is read from its buttons, so its text can change", () => {
  const card = renderGateCard({ ...input, stage: "implementation", pr: 180 });
  assert.deepEqual(gateCardTarget(card), { stage: "implementation", pr: 180, headSha: HEAD, projectId: "task-tracker-lite-7655", repo: "Awannaphasch2016/org-brain" });
  assert.deepEqual(buildCardTarget([card]), { projectId: "task-tracker-lite-7655", pullNumber: 180, repo: "Awannaphasch2016/org-brain" });
  // A card posted before the redesign is still understood.
  const old = { blocks: [{ type: "section", text: { text: `Project \`demo\`\nHead \`${HEAD}\`` } }, { type: "actions", block_id: `gate:srs:9:${HEAD.slice(0, 12)}`, elements: [] }] };
  assert.deepEqual(gateCardTarget(old), { stage: "srs", pr: 9, headSha: HEAD, projectId: "demo", repo: null });
});

test("the open items go above the links and the buttons, and none due is one short line", async () => {
  const card = renderGateCard(input);
  const register = "| ID | Summary | Needed by | Status | Proposed | Decision | Decided by |\n| --- | --- | --- | --- | --- | --- | --- |\n";
  const [annotated] = await annotateGateCards([card], async () => register);
  // L-112: the links come last before the buttons.
  const at = annotated.blocks.findIndex((block) => block.block_id === "gate:links");
  assert.equal(annotated.blocks[at + 1].type, "actions");
  assert.match(annotated.blocks[at - 1].text.text, /^\*Open items:\* none due at this gate \(0 for later gates\)\.$/);
});

test("the reply's opening becomes the card's summary", () => {
  const reply = "**I've opened the UAT report.** All 6 TOR items are met; 9 of 37 acceptance criteria are only partly met because they need the live site.\n\n**Partly met (9).**\n- AC-020 …";
  assert.equal(replySummary(reply), "I've opened the UAT report. All 6 TOR items are met; 9 of 37 acceptance criteria are only partly met because they need the live site.");
  const long = `${"This sentence is long enough to count. ".repeat(20)}`;
  assert.ok(replySummary(long).length <= 420);
  assert.match(replySummary(long), /count\.$/);
  const card = withCardSummary(renderGateCard(input), "Short summary.");
  assert.equal(card.blocks[1].text.text, "Short summary.");
});

test("with a gate card, the reply goes to the pull request and the card carries its opening", async () => {
  const posts = [];
  const notes = [];
  const reply = "I opened the UAT report for your decision.\n\nDetails: …";
  await deliverPhaseOutput({
    reply,
    cards: [renderGateCard(input)],
    post: async (payload) => posts.push(payload),
    recordNotes: async (entry) => notes.push(entry),
    review: null,
  });
  assert.deepEqual(notes, [{ pr: 191, text: reply, projectId: "task-tracker-lite-7655", repo: "Awannaphasch2016/org-brain", stage: "uat", headSha: HEAD, summary: null, decisions: null }]);
  assert.equal(posts.length, 2, "only the card is posted, then the next step");
  assert.match(posts[1].text, /^Next step for you: decide on the .+ card above \(pull request #191\)/);
  assert.equal(posts[0].blocks[1].text.text, "I opened the UAT report for your decision.");
});

test("without a place to keep it, or when keeping it fails, the reply is posted as before", async () => {
  const posts = [];
  await deliverPhaseOutput({ reply: "Opened.", cards: [renderGateCard(input)], post: async (payload) => posts.push(payload), review: null });
  assert.equal(posts[0].text, "Opened.");
  const failing = [];
  await deliverPhaseOutput({ reply: "Opened.", cards: [renderGateCard(input)], post: async (payload) => failing.push(payload), recordNotes: async () => { throw new Error("GitHub down"); }, review: null });
  assert.equal(failing[0].text, "Opened.");
  assert.match(failing[1].blocks[1].text.text, /^The agent's work for this step is in pull request #191/);
  const noCard = [];
  await deliverPhaseOutput({ reply: "A question first.", post: async (payload) => noCard.push(payload), recordNotes: async () => assert.fail("no card, no notes") });
  assert.equal(noCard[0].text, "A question first.");
});

test("a build review keeps its full text on the pull request and posts its opening", async () => {
  const { startBuildReview } = await import("../lib/review.mjs");
  const build = renderGateCard({ projectId: "demo", stage: "implementation", repo: "o/r", pr: 180, headSha: "8135f3824190950c9c9ea2029fea3f2466e77516" });
  const posts = [];
  const notes = [];
  const review = "**All nine issues look right.** Tests pass; the Next.js layer has not run yet.\n\nPer issue: …";
  await startBuildReview({ cards: [build], post: async (payload) => posts.push(payload.text), startAgent: async () => ({ agent: "reviewer", sessionId: "s" }), readReply: async () => ({ reply: review }), recordNotes: async (entry) => notes.push(entry), log: () => undefined });
  assert.deepEqual(notes, [{ pr: 180, text: review, projectId: "demo", repo: "o/r" }]);
  assert.equal(posts.at(-1), "Review of build #180: All nine issues look right. Tests pass; the Next.js layer has not run yet. The full review is on the pull request.");
  const without = [];
  await startBuildReview({ cards: [build], post: async (payload) => without.push(payload.text), startAgent: async () => ({ agent: "reviewer", sessionId: "s" }), readReply: async () => ({ reply: review }), log: () => undefined });
  assert.equal(without.at(-1), `Review of build #180:\n${review}`);
});
