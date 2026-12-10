// L-112: the gate card is the first page of a review. It says which revision
// it is, its links are named for what the reviewer wants to do and land on
// the place that answers it, decisions are counted on the card and listed in
// the phase document, the pull request's brief repeats the card and links
// back to it, and a decided card shows its outcome.
import assert from "node:assert/strict";
import test from "node:test";
import { gateCardTarget } from "../lib/gate-card-target.mjs";
import { parseFencedRecord } from "../lib/gate-decision.mjs";
import { annotateGateCards, decisionsUrl, resolveOpenItem, seedOpenItems, parseOpenItems } from "../lib/open-items.mjs";
import { BRIEF_KIND, briefNumber, deliverPhaseOutput, documentSummary, notesRecorder, renderGateBrief } from "../lib/orchestrator.mjs";
import { verificationUrl } from "../lib/readiness-watch.mjs";
import { cardLinks, changesUrl, closedCard, documentLead, draftDocumentLabel, GATE_WHERE_BLOCK, renderGateCard, withCardLink, withCardRevision } from "../lib/slack-gate.mjs";
import { reportSummary, uatAttention, withUatDecisions, withUatRun } from "../lib/uat.mjs";

const HEAD = "3833b9c93239c1067b3c32ed9a7bdb4a19beb1ef";
const EARLIER = "1111111111111111111111111111111111111111";
const TARGET = { projectId: "demo", stage: "uat", repo: "o/r", pr: 339, headSha: HEAD };
const BOT = "factory-bot[bot]";
const ANAK = "U0CFRUV378D";

const labels = (card) => cardLinks(card).map((link) => link.label);

test("links are put in the order of a review, whatever order they were added in", () => {
  let card = renderGateCard(TARGET);
  assert.deepEqual(labels(card), ["View results", "View changes", "Open pull request"]);
  card = withCardLink(card, { label: draftDocumentLabel("uat"), url: "https://slack/files/1.pdf" });
  card = withCardLink(card, { label: "Read decisions", url: "https://github.com/o/r/blob/x/d.md#decisions-for-this-gate" });
  card = withCardLink(card, { label: "View verification", url: "https://github.com/o/r/pull/339#issuecomment-2" });
  // The agent's notes stand in for the top of the pull request.
  card = withCardLink(card, { label: "Read notes", url: "https://github.com/o/r/pull/339#issuecomment-1", replaces: "Open pull request" });
  assert.deepEqual(labels(card), ["View results", "View verification", "Read decisions", "Read notes", "View changes", "View draft acceptance report"]);
  // A link added twice is replaced, not repeated.
  card = withCardLink(card, { label: "View changes", url: changesUrl({ ...TARGET, since: EARLIER }) });
  assert.equal(labels(card).filter((label) => label === "View changes").length, 1);
  assert.equal(cardLinks(card).find((link) => link.label === "View changes").url, `https://github.com/o/r/pull/339/files/${EARLIER}..${HEAD}`);
  // The decision buttons are untouched.
  assert.deepEqual(gateCardTarget(card), gateCardTarget(renderGateCard(TARGET)));
});

test("the card says which revision of which pull request it is", () => {
  const first = withCardRevision(renderGateCard(TARGET), { ...TARGET, revision: 1 });
  assert.equal(first.blocks[1].block_id, GATE_WHERE_BLOCK);
  assert.equal(first.blocks[1].elements[0].text, "`demo`  ·  *revision 1*, the first card for this gate  ·  pull request #339  ·  commit `3833b9c`");
  const second = withCardRevision(first, { ...TARGET, revision: 2 });
  assert.equal(second.blocks.filter((block) => block.block_id === GATE_WHERE_BLOCK).length, 1);
  assert.match(second.blocks[1].elements[0].text, /\*revision 2\*  ·  pull request #339/);
  assert.equal(withCardRevision(first, { ...TARGET, revision: null }), first);
});

test("a brief's number is the count of briefs before it, and a commit keeps its number", () => {
  const brief = (revision, headSha) => ({ authorLogin: BOT, body: renderGateBrief({ ...TARGET, headSha, revision, text: "notes" }) });
  assert.deepEqual(briefNumber([], HEAD, BOT), { revision: 1, previousSha: null });
  assert.deepEqual(briefNumber([brief(1, EARLIER)], HEAD, BOT), { revision: 2, previousSha: EARLIER });
  // Delivered again for the same commit: the same number.
  assert.deepEqual(briefNumber([brief(1, EARLIER), brief(2, HEAD)], HEAD, BOT), { revision: 2, previousSha: EARLIER });
  // Notes written before briefs had numbers count as one revision each.
  const older = { authorLogin: BOT, body: "**Notes from the agent for this pull request**\n\nfirst" };
  assert.equal(briefNumber([older, older], HEAD, BOT).revision, 3);
  // Somebody else's comment is not a brief.
  assert.equal(briefNumber([{ ...brief(7, EARLIER), authorLogin: "someone" }], HEAD, BOT).revision, 1);
});

test("the brief names the revision, repeats the card, and keeps the agent's notes whole", () => {
  const body = renderGateBrief({ ...TARGET, revision: 2, previousSha: EARLIER, summary: "Evaluated against 55 criteria.", decisions: { line: "**Decisions for this gate: 6**  ·  5 recorded as changed from the company default  ·  1 had no default", url: "https://github.com/o/r/blob/x/uat-report.md#decisions-for-this-gate" }, text: "Not fully met: AC-055." });
  const lines = body.split("\n");
  assert.equal(lines[0], "**Gate brief: User acceptance (UAT) · revision 2 · commit `3833b9c`**");
  assert.equal(lines[1], "Slack card: not posted yet.");
  assert.match(body, /\*\*From the document\.\*\* Evaluated against 55 criteria\./);
  assert.match(body, /\*\*Decisions for this gate: 6\*\*.*1 had no default\. \[Read decisions\]\(https:\/\/github\.com\/o\/r\/blob\/x\/uat-report\.md#decisions-for-this-gate\)/);
  assert.match(body, new RegExp(`\\[View changes since revision 1\\]\\(https://github\\.com/o/r/pull/339/files/${EARLIER}\\.\\.${HEAD}\\)`));
  assert.match(body, /\*\*Notes from the agent for this pull request\*\*\n\nNot fully met: AC-055\./);
  assert.deepEqual(parseFencedRecord(body, BRIEF_KIND), { schema: 1, kind: BRIEF_KIND, projectId: "demo", stage: "uat", pr: 339, headSha: HEAD, revision: 2 });
});

// A pull request's comments, as the GitHub client the gate uses.
function github(comments = []) {
  const posted = [];
  const patched = [];
  const client = {
    owner: "o",
    repo: "r",
    identity: { botLogin: BOT },
    request: async (method, path, options) => {
      if (method === "POST") {
        const comment = { id: 500 + posted.length, body: options.body.body, user: { login: BOT }, html_url: `https://github.com/o/r/pull/339#issuecomment-${500 + posted.length}` };
        posted.push(comment);
        return comment;
      }
      if (method === "PATCH") {
        patched.push({ path, body: options.body.body });
        return { id: 1 };
      }
      return [...comments, ...posted];
    },
  };
  return { client, posted, patched, createClient: async () => client };
}

const REGISTER = (() => {
  const seeded = seedOpenItems("demo");
  const uat = parseOpenItems(seeded).find((item) => item.neededBy === "uat");
  return { text: resolveOpenItem(seeded, "demo", { id: uat.id, decision: "No UAT deployment at this gate", decidedBy: ANAK, on: "2026-12-06" }).text, id: uat.id };
})();

test("a turn's card and brief agree: revision, notes link, decisions, and the brief links back to the card", async () => {
  const hub = github();
  const posts = [];
  const post = async (payload) => {
    posts.push(payload);
    return { ok: true, ts: `1796529200.00010${posts.length}`, channel: "C0CG6SG8PNW" };
  };
  const reply = "I've written the acceptance report.\n\nNot fully met: AC-055.";
  await deliverPhaseOutput({ reply, cards: [renderGateCard(TARGET)], agent: "acceptance", sessionId: "s1", threadTs: "1796110314.869889", post, review: null, recordNotes: notesRecorder(hub.createClient), readRegister: async () => REGISTER.text });
  const card = posts[0];
  // The card.
  assert.match(card.blocks[1].elements[0].text, /\*revision 1\*, the first card for this gate  ·  pull request #339/);
  assert.equal(card.blocks[2].text.text, "I've written the acceptance report.");
  assert.deepEqual(labels(card), ["View results", "Read decisions", "Read notes", "View changes"]);
  const links = Object.fromEntries(cardLinks(card).map((link) => [link.label, link.url]));
  assert.equal(links["Read notes"], "https://github.com/o/r/pull/339#issuecomment-500");
  assert.equal(links["Read decisions"], `https://github.com/o/r/blob/${HEAD}/projects/demo/docs/uat-report.md#decisions-for-this-gate`);
  assert.equal(links["View changes"], "https://github.com/o/r/pull/339/files");
  const text = JSON.stringify(card.blocks);
  assert.match(text, /\*Decisions for this gate: 1\*  ·  1 had no default/);
  assert.doesNotMatch(text, /No UAT deployment at this gate/);
  // The brief.
  assert.equal(hub.posted.length, 1);
  assert.match(hub.posted[0].body, /^\*\*Gate brief: User acceptance \(UAT\) · revision 1 · commit `3833b9c`\*\*\nSlack card: not posted yet\./);
  assert.match(hub.posted[0].body, /\*\*Decisions for this gate: 1\*\*  ·  1 had no default\. \[Read decisions\]/);
  // Once the card is in Slack, the brief links to it.
  assert.equal(hub.patched.length, 1);
  assert.equal(hub.patched[0].path, "/repos/o/r/issues/comments/500");
  assert.match(hub.patched[0].body, /\n\[Decide in Slack\]\(https:\/\/slack\.com\/archives\/C0CG6SG8PNW\/p1796529200000101\?thread_ts=1796110314\.869889\)\n/);
  assert.doesNotMatch(hub.patched[0].body, /not posted yet/);
});

test("a second revision's card says so and shows only what changed since the first", async () => {
  const hub = github([{ id: 1, user: { login: BOT }, body: renderGateBrief({ ...TARGET, headSha: EARLIER, revision: 1, text: "first" }) }]);
  const posts = [];
  await deliverPhaseOutput({ reply: "Revised.", cards: [renderGateCard(TARGET)], agent: "acceptance", sessionId: "s1", threadTs: "10.1", post: async (payload) => posts.push(payload), review: null, recordNotes: notesRecorder(hub.createClient) });
  assert.match(posts[0].blocks[1].elements[0].text, /^`demo`  ·  \*revision 2\*  ·  pull request #339/);
  assert.equal(cardLinks(posts[0]).find((link) => link.label === "View changes").url, `https://github.com/o/r/pull/339/files/${EARLIER}..${HEAD}`);
  assert.match(hub.posted[0].body, /Gate brief: User acceptance \(UAT\) · revision 2/);
  assert.match(hub.posted[0].body, /\[View changes since revision 1\]/);
});

test("a summary the step's tool took from the document is kept on the card and repeated in the brief", async () => {
  const lead = documentLead({ stage: "uat", summary: "Evaluated against the 55 acceptance criteria." });
  assert.equal(lead, "*You are approving* the User Acceptance Test Report. Approve records it as the baseline.\n_From the document:_ Evaluated against the 55 acceptance criteria.");
  const card = renderGateCard({ ...TARGET, summary: lead });
  assert.equal(documentSummary(card), "Evaluated against the 55 acceptance criteria.");
  assert.equal(documentSummary(renderGateCard(TARGET)), null);
  const hub = github();
  const posts = [];
  await deliverPhaseOutput({ reply: "The agent's own opening paragraph.", cards: [card], agent: "acceptance", sessionId: "s1", threadTs: "10.1", post: async (payload) => posts.push(payload), review: null, recordNotes: notesRecorder(hub.createClient) });
  assert.equal(posts[0].blocks[2].text.text, lead);
  assert.match(hub.posted[0].body, /\*\*From the document\.\*\* Evaluated against the 55 acceptance criteria\./);
  assert.match(hub.posted[0].body, /The agent's own opening paragraph\./);
});

test("Read decisions lands on the document's section, or on the register where the document has none", async () => {
  assert.equal(decisionsUrl(TARGET), `https://github.com/o/r/blob/${HEAD}/projects/demo/docs/uat-report.md#decisions-for-this-gate`);
  assert.equal(decisionsUrl({ ...TARGET, stage: "architecture" }), `https://github.com/o/r/blob/${HEAD}/projects/demo/open-items.md`);
  assert.equal(decisionsUrl({ ...TARGET, repo: null }), null);
  // A gate with nothing decided gets no link.
  const [plain] = await annotateGateCards([renderGateCard({ ...TARGET, stage: "tor" })], async () => seedOpenItems("demo"));
  assert.ok(!labels(plain).includes("Read decisions"));
});

const REPORT = [
  "# UAT report: Demo",
  "",
  "- Project: demo",
  "",
  "## Summary",
  "",
  "Demo was evaluated against the six in-scope TOR items and the 55 SRS acceptance criteria.",
  "Task creation is shown by the approved tests.",
  "",
  "Not fully met:",
  "",
  "- AC-055: not met.",
  "",
  "## Results",
  "",
  "| Item | Result | Evidence | Note |",
  "| --- | --- | --- | --- |",
  "| AC-001 | met | TC-001 | |",
  `| AC-050 | partly met | TC-019 | The scan was not run (${REGISTER.id}). |`,
  "| AC-047 | partly met | TC-019 | Needs the production deployment; due at closure (OI-013). |",
  "",
  "## Test run at UAT",
  "",
  "Command: `node --test`. Result: pass.",
  "",
].join("\n");

test("the acceptance report's own summary is the card's summary", () => {
  assert.equal(reportSummary(REPORT), "Demo was evaluated against the six in-scope TOR items and the 55 SRS acceptance criteria. Task creation is shown by the approved tests.");
  assert.equal(reportSummary("# No summary here"), "");
});

test("the full decision list is written into the acceptance report, once", () => {
  const run = { stdout: "# tests 3\n# pass 3\n# fail 0", stderr: "", command: "node --test", ok: true };
  const written = withUatDecisions(withUatRun(REPORT, run), REGISTER.text);
  assert.deepEqual(written.split("\n").filter((line) => line.startsWith("## ")), ["## Summary", "## Results", "## Test run at UAT", "## Decisions for this gate"]);
  assert.match(written, new RegExp(`- \\*\\*${REGISTER.id}\\*\\* \\(no company default\\): .*\\*\\*Decision:\\*\\* No UAT deployment at this gate\\. Decided by ${ANAK} 2026-12-06\\.`));
  // Written again on a revision: the same report, not two sections.
  assert.equal(withUatDecisions(withUatRun(written, run), REGISTER.text), written);
  // Nothing decided for this gate: no section.
  assert.doesNotMatch(withUatDecisions(REPORT, seedOpenItems("demo")), /Decisions for this gate/);
});

test("a result that is not met is traced to a decision for this gate, or to an item open for a later gate", () => {
  const rows = [
    { item: "AC-001", result: "met", note: "" },
    { item: "AC-050", result: "partly met", note: `The scan was not run (${REGISTER.id}).` },
    { item: "AC-047", result: "partly met", note: "Needs the production deployment (OI-013)." },
    { item: "AC-055", result: "not met", note: "No item cited." },
  ];
  assert.deepEqual(uatAttention(rows, REGISTER.text), [
    `Not fully met by a decision made for this gate: AC-050 partly met (${REGISTER.id})`,
    "Not fully met until a later gate: AC-047 partly met (OI-013, due at Closure)",
  ]);
  assert.deepEqual(uatAttention(rows, null), []);
});

test("a decided card shows its outcome in place of its buttons", () => {
  const card = renderGateCard(TARGET);
  const revised = closedCard(card, { status: "revise", userId: ANAK, reason: "AC-038 is recorded as met,\nbut verification failed it." });
  assert.equal(gateCardTarget(revised), null, "no buttons are left to click");
  const line = revised.blocks.find((block) => block.block_id === "gate-closed").elements[0].text;
  assert.equal(line, ":leftwards_arrow_with_hook: *Closed. Revision requested* by <@U0CFRUV378D>: “AC-038 is recorded as met, but verification failed it.” A new card follows when the agent has revised it.");
  // The rest of the card stays: its summary, its links, its footer.
  assert.deepEqual(labels(revised), labels(card));
  assert.equal(revised.blocks.at(-1).type, "context");
  assert.match(closedCard(card, { status: "rejected", userId: ANAK, reason: "Wrong build" }).blocks.find((block) => block.block_id === "gate-closed").elements[0].text, /\*Closed\. Rejected\* by <@U0CFRUV378D>: “Wrong build”\. Nothing was merged\./);
  assert.match(closedCard(card, { status: "approved", userId: ANAK }).blocks.find((block) => block.block_id === "gate-closed").elements[0].text, /^:white_check_mark: \*Approved\* by <@U0CFRUV378D>\.$/);
  // A reason that ends its own sentence takes no second full stop (live 9 Dec, #386).
  assert.match(closedCard(card, { status: "revise", userId: ANAK, reason: "Make the time slots larger." }).blocks.find((block) => block.block_id === "gate-closed").elements[0].text, /: “Make the time slots larger\.” A new card follows/);
});

test("the browser verification of a commit is found by its comment on the pull request", async () => {
  const comments = [
    { id: 11, body: `<!-- iso-verification sha=${EARLIER} -->\nold`, user: { login: "github-actions[bot]" } },
    { id: 12, body: `<!-- iso-verification sha=${HEAD} -->\n**Verification by the project check**`, user: { login: "github-actions[bot]" } },
  ];
  const { client } = github(comments);
  assert.equal(await verificationUrl(client, TARGET), "https://github.com/o/r/pull/339#issuecomment-12");
  assert.equal(await verificationUrl(github().client, TARGET), null);
});

// Owner, 2026-12-06: the label says what the reviewer will see; the file's format is left out.
test("the link to the draft file names the document it opens, for every step", () => {
  assert.equal(draftDocumentLabel("srs"), "View draft specification");
  assert.equal(draftDocumentLabel("uat"), "View draft acceptance report");
  assert.equal(draftDocumentLabel("tor"), "View draft terms of reference");
  assert.equal(draftDocumentLabel("testing"), "View draft test report");
  for (const stage of ["tor", "project-plan", "srs", "architecture", "planning", "implementation", "testing", "uat", "release", "closure"]) {
    assert.match(draftDocumentLabel(stage), /^View draft [a-z -]+$/, stage);
    assert.doesNotMatch(draftDocumentLabel(stage), /pdf/i, stage);
  }
});

test("Reject draft on the Project plan closes the card, says so, and sends the planner a fresh attempt (org-brain-ui #15)", async () => {
  const { decisionNotice, revisionInstruction } = await import("../lib/slack-gate.mjs");
  assert.match(decisionNotice("reject-draft", { stage: "project-plan", pr: 7 }).text, /^Draft rejected: Project plan \(pull request #7\)\. Nothing was merged\. The agent makes a fresh attempt on a new pull request\.$/);
  const closed = closedCard(renderGateCard(TARGET), { status: "reject-draft", userId: ANAK, reason: "Cycles are too long." });
  assert.match(closed.blocks.find((block) => block.block_id === "gate-closed").elements[0].text, /\*Closed\. Draft rejected\* by <@U0CFRUV378D>: “Cycles are too long\.” The agent makes a fresh attempt on a new pull request\./);
  const instruction = revisionInstruction({ action: "reject-draft", stage: "project-plan", pr: 7, projectId: "demo", reason: "Cycles are too long." });
  assert.match(instruction, /pull request #7 .* is closed\. Reason: Cycles are too long\. Make a fresh attempt for that reason, then call create_project_plan_pull_request again; it opens a new pull request\./);
  // An SRS revision names the tool the workflow runs the step with.
  assert.match(revisionInstruction({ action: "revise", stage: "srs", pr: 3, projectId: "demo", reason: "x" }), /Call run_srs_unit again/);
  assert.match(revisionInstruction({ action: "revise", stage: "srs", pr: 3, projectId: "demo", reason: "x" }, { workflow: "uiux" }), /Call run_web_design_spec_loop again/);
  const { readFile } = await import("node:fs/promises");
  const gate = await readFile(new URL("../lib/slack-gate.ts", import.meta.url), "utf8");
  assert.doesNotMatch(gate, /Call create_srs_pull_request again/, "no special SRS instruction bypasses the workflow's tool");
});
