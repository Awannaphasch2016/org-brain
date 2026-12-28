import { assertOpenItemsResolved } from "./open-items.mjs";
import { deliverableFor, stepTitle } from "./phases.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { GATE_ACTIONS } from "./permissions.mjs";
import { decideWithoutDatabase } from "./authority.mjs";
import { startedByDecision } from "./request-trace.mjs";
import {
  ACTION_LABELS,
  actionNeedsReason,
  actionsForStage,
  gateApproverIds,
  gateDenyIds,
  stageIsKnown,
} from "./gate-actions.mjs";
import { renderGateReasonModal, requireGateReason } from "./gate-reason.mjs";
import { notReadyText } from "./readiness.mjs";
import { approvalPlanFor } from "./approval-plan.mjs";
import {
  DECISION_KIND,
  PENDING_KIND,
  REASON_PROMPT,
  buildDecision,
  buildPending,
  gateIdempotencyKey,
  parseDecisionComment,
  parseFencedRecord,
  slackUserIdFromDecidedBy,
  webUserIdFromDecidedBy,
  renderDecisionComment,
  renderPendingComment,
} from "./gate-decision.mjs";
import { verifySlackRequestSignature } from "./slack-signature.mjs";
import {
  assertInsideProject,
  closePullRequest,
  commentOnPullRequest,
  getPullRequestStatus,
  humanCommitsSince,
  listIssueComments,
  listPullRequestCommits,
  mergeApprovedPullRequest,
  commitReadiness,
  readRepoTextFile,
} from "./github.mjs";

const SHA = /^[0-9a-f]{40}$/i;
const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;
const REPO = /^[^/\s]+\/[^/\s]+$/;

// The decision comment is written before the merge, so a refused merge still
// leaves the approval recorded. Say so, and why, instead of a generic failure.
export function gateFailureText(message) {
  const text = String(message ?? "");
  if (/^merge refused: required CI is still running$/.test(text)) {
    return "Gate recorded the approval. The required check is still running, so nothing is merged yet. Click Approve again once it is green.";
  }
  if (/^merge refused: required CI failed$/.test(text)) {
    return "Gate recorded the approval, but the required check failed, so nothing was merged. Click Request revision and give the failure as the reason, so the agent fixes it.";
  }
  // CD-034: an Approve before every mandatory check has passed.
  if (/^Approve is not available/.test(text)) return `Gate did not record the approval. ${text}`;
  // W0-5: nothing takes effect without the record of who decided.
  if (text === AUDIT_REFUSED) return "Gate did not record the decision: the record of who decided could not be saved, so nothing was changed. Try again in a minute; if it happens again, tell the platform team.";
  // W2-1: the step reached its send-back cap (lib/send-back.mjs).
  const capped = text.match(/^send-back refused: (.+)$/s);
  if (capped) return `Gate did not record the Request revision: ${capped[1]}. Nothing was changed.`;
  // W1-4: an open obligation blocks the gate (lib/obligations.mjs).
  const blocked = text.match(/^approval blocked: (.+)$/s);
  if (blocked) return `Gate did not record the approval: ${blocked[1]}. Nothing was changed. Approve again once they are done.`;
  const unresolved = text.match(/^approval refused: (.+)$/s);
  if (unresolved) {
    return `Gate did not record the approval: ${unresolved[1]}. Answer them in this thread so the agent records the decisions, then click Approve on the new card.`;
  }
  const refused = text.match(/^merge refused: (.+)$/s);
  if (refused) {
    return `Gate recorded the approval, but the merge was refused: ${refused[1]}. Fix that, then click Approve again.`;
  }
  return "Gate could not record the decision.";
}

// What the thread says once a decision is recorded, in the step's own words.
// Live 2026-11-30: "Gate recorded approved for pull request #191."
// codeFixes (Testing only): the report's open defects that need a code fix,
// [] when there are none, or null when they could not be read. Owner,
// 2026-12-04: the notice said "UAT starts next" before the gate chain sent
// the defects back to the build (CD-030).
export function decisionNotice(status, decision, { codeFixes, next: given } = {}) {
  const stage = decision?.stage ?? null;
  const step = stepTitle({ stage });
  const pr = decision?.pr ? ` (pull request #${decision.pr})` : "";
  if (status === "approved" && stage === "testing" && codeFixes !== undefined) {
    if (codeFixes === null) return { text: `Approved: ${step}${pr}. Recording it as the new baseline. What starts next depends on the report's open defects; karant.ai posts it here shortly.` };
    if (codeFixes.length > 0) {
      const ids = codeFixes.map((defect) => defect.id).join(", ");
      return { text: `Approved: ${step}${pr}. Recording it as the new baseline. The report has open defects that need a code fix (${ids}), so a build run fixes them next; testing runs again after that build is approved.` };
    }
  }
  if (status === "approved") {
    // CD-037: `given` is what the project's workflow definition starts next
    // (null: nothing). When it is not known, the notice says nothing about it:
    // no phase order is assumed.
    const then = given ? ` ${stepTitle({ agent: given })} starts next.` : "";
    return { text: `Approved: ${step}${pr}. Recording it as the new baseline.${then}` };
  }
  if (status === "rejected") return { text: `Rejected: ${step}${pr}. Nothing was merged.` };
  if (status === "revise") return { text: `Revision requested: ${step}${pr}. The agent is revising it.` };
  if (status === "reject-draft") return { text: `Draft rejected: ${step}${pr}. Nothing was merged. The agent makes a fresh attempt on a new pull request.` };
  return { text: `Recorded ${status}: ${step}${pr}.` };
}

export function actorFromUsersInfo(userId, info) {
  if (!info || info.ok !== true || !info.user) {
    return { ok: false, reason: "slack user lookup failed" };
  }
  const isBot = info.user.is_bot === true || info.user.is_app_user === true || Boolean(info.user.bot_id);
  return { ok: true, actor: { id: userId, isBot } };
}

export function parseGateButtonValue(value) {
  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch {
    return { ok: false, reason: "button value is not JSON" };
  }
  if (!parsed || typeof parsed !== "object") return { ok: false, reason: "button value is not an object" };
  if (typeof parsed.projectId !== "string" || !PROJECT_ID.test(parsed.projectId)) {
    return { ok: false, reason: "button project is invalid" };
  }
  if (!stageIsKnown(parsed.stage)) return { ok: false, reason: "button stage is invalid" };
  if (!Number.isInteger(parsed.pr) || parsed.pr < 1) return { ok: false, reason: "button pull request is invalid" };
  if (typeof parsed.headSha !== "string" || !SHA.test(parsed.headSha)) {
    return { ok: false, reason: "button head SHA is invalid" };
  }
  if (!["approve", "reject", "revise", "reject-draft"].includes(parsed.action)) {
    return { ok: false, reason: "button action is invalid" };
  }
  if (typeof parsed.repo !== "string" || !REPO.test(parsed.repo)) {
    return { ok: false, reason: "button repo is invalid" };
  }
  return { ok: true, button: parsed };
}

// Where each stage's document lives in a project, for the card's link
// (lib/phases.mjs: each step's deliverable).
export function stageDocumentPath(stage) {
  return deliverableFor(stage)?.path ?? null;
}

// L-112: a link is named for what the reviewer wants to do, and lands on the
// place that answers it. The order is the order of a review: the result, its
// evidence, the decisions behind it, the agent's reasoning, the change, the
// file to keep.
export const LINK_LABELS = Object.freeze({
  results: "View results",
  document: "View document",
  verification: "View verification",
  decisions: "Read decisions",
  notes: "Read notes",
  changes: "View changes",
  pullRequest: "Open pull request",
});
// The link to the draft of the step's document, as one file (owner,
// 2026-12-06: the label says what the reviewer will see, so they can tell
// whether it helps them decide; the file's format is left out).
const DRAFT_PREFIX = "View draft ";
const DRAFT_NAMES = Object.freeze({
  tor: "terms of reference",
  "project-plan": "project plan",
  srs: "specification",
  uiux: "design document",
  architecture: "architecture",
  planning: "feature-issue plan",
  implementation: "implementation report",
  testing: "test report",
  uat: "acceptance report",
  release: "release notes",
  closure: "closure report",
});
export function draftDocumentLabel(stage) {
  return `${DRAFT_PREFIX}${DRAFT_NAMES[stage] ?? String(deliverableFor(stage)?.name ?? "document").toLowerCase()}`;
}

const LINK_ORDER = [LINK_LABELS.results, LINK_LABELS.document, LINK_LABELS.verification, LINK_LABELS.decisions, LINK_LABELS.notes, LINK_LABELS.changes, LINK_LABELS.pullRequest];

// Where a stage's document answers "what was the result": the label of its
// link and the section it lands on.
const DOCUMENT_LINKS = Object.freeze({
  uat: { label: LINK_LABELS.results, anchor: "#results" },
  testing: { label: LINK_LABELS.results, anchor: "" },
});

export function documentLink({ projectId, stage, repo, headSha, anchor = null }) {
  const path = stageDocumentPath(stage);
  if (!path || !projectId || !headSha || !repo) return null;
  const link = DOCUMENT_LINKS[stage] ?? { label: LINK_LABELS.document, anchor: "" };
  return { label: link.label, url: `https://github.com/${repo}/blob/${headSha}/projects/${projectId}/${path}${anchor ?? link.anchor}` };
}

// What changed: the whole pull request, or only the commits since an earlier
// card's commit.
export function changesUrl({ repo, pr, headSha = null, since = null }) {
  const base = `https://github.com/${repo}/pull/${pr}/files`;
  return since && headSha && since !== headSha ? `${base}/${since}..${headSha}` : base;
}

// The card's links: the document at the commit being decided, what changed,
// and the pull request.
export function gateCardLinks({ projectId, stage, repo, pr, headSha }) {
  const links = [];
  const document = documentLink({ projectId, stage, repo, headSha });
  if (document) links.push(document);
  links.push({ label: LINK_LABELS.changes, url: changesUrl({ repo, pr }) });
  links.push({ label: LINK_LABELS.pullRequest, url: `https://github.com/${repo}/pull/${pr}` });
  return links;
}

function rank(label) {
  if (label.startsWith(DRAFT_PREFIX)) return 99;
  const at = LINK_ORDER.indexOf(label);
  return at < 0 ? 50 : at;
}

// The links on a card, in the order shown. -> [{ label, url }]
export function cardLinks(card) {
  const block = (card?.blocks ?? []).find((entry) => entry?.block_id === GATE_LINKS_BLOCK);
  return [...String(block?.text?.text ?? "").matchAll(/<([^|>]+)\|([^>]+)>/g)].map((match) => ({ url: match[1], label: match[2] }));
}

export const GATE_SUMMARY_BLOCK = "gate:summary";
export const GATE_LINKS_BLOCK = "gate:links";

// The card with one more line above its links, for example the preview's state.
export function withCardNote(card, note) {
  if (!note) return card;
  const blocks = [...(card?.blocks ?? [])];
  const at = blocks.findIndex((block) => block?.block_id === GATE_LINKS_BLOCK);
  blocks.splice(at < 0 ? blocks.length : at, 0, { type: "context", elements: [{ type: "mrkdwn", text: note }] });
  return { ...card, blocks };
}

// The card with one more link, put where it belongs in the order of a review.
// A link with the same label is replaced; `replaces` names a link this one
// stands in for (the agent's notes stand in for the pull request's top).
export function withCardLink(card, { label, url, replaces = null }) {
  if (!url) return card;
  const links = cardLinks(card).filter((link) => link.label !== label && link.label !== replaces);
  links.push({ label, url });
  const ordered = links.map((link, index) => ({ link, index })).sort((a, b) => rank(a.link.label) - rank(b.link.label) || a.index - b.index).map((entry) => entry.link);
  const text = ordered.map((link) => `<${link.url}|${link.label}>`).join("  ·  ");
  const blocks = (card?.blocks ?? []).map((block) => (block?.block_id === GATE_LINKS_BLOCK ? { ...block, text: { type: "mrkdwn", text } } : block));
  return { ...card, blocks };
}

// A summary taken from the document itself, led by what an Approve accepts.
// The same summary goes into the pull request's gate brief.
export const FROM_DOCUMENT = "_From the document:_";
export function documentLead({ stage, summary }) {
  const name = deliverableFor(stage)?.name ?? stepTitle({ stage });
  const text = String(summary ?? "").trim();
  if (!text) return "";
  return `*You are approving* the ${name}. Approve records it as the baseline.\n${FROM_DOCUMENT} ${text}`;
}

export const GATE_WHERE_BLOCK = "gate:where";

// The card with the line that says which revision of which pull request it
// is (L-112: nothing on a card said "revision 2"; two cards for one pull
// request differed by seven characters of a commit id).
export function withCardRevision(card, { projectId, pr, headSha, revision }) {
  if (!Number.isInteger(revision) || revision < 1) return card;
  const first = revision === 1 ? ", the first card for this gate" : "";
  const line = { type: "context", block_id: GATE_WHERE_BLOCK, elements: [{ type: "mrkdwn", text: `\`${projectId}\`  ·  *revision ${revision}*${first}  ·  pull request #${pr}  ·  commit \`${String(headSha).slice(0, 7)}\`` }] };
  const blocks = (card?.blocks ?? []).filter((block) => block?.block_id !== GATE_WHERE_BLOCK);
  const at = blocks.findIndex((block) => block?.type === "header");
  blocks.splice(at + 1, 0, line);
  return { ...card, blocks };
}

// A decided card: its buttons give way to one line that says what was
// decided, by whom, and why (L-112: a card kept its buttons, or the reason
// field, after its decision).
export function closedCard(card, { status, userId = null, name = null, reason = null }) {
  // A web decision by someone without Slack names them (org-brain-ui #38).
  const by = userId ? ` by <@${userId}>` : name ? ` by ${String(name).replace(/[<>*_~`]/g, "").slice(0, 80)} on Org Brain UI` : "";
  const said = reason ? String(reason).replace(/\s+/g, " ").trim().slice(0, 300) : "";
  const why = said ? `: “${said}”` : "";
  // A reason that ends its own sentence takes no second full stop (live
  // 9 Dec, #386: “Make the time slots larger.”.).
  const stop = /[.!?]$/.test(said) ? "" : ".";
  const words = status === "approved"
    ? `:white_check_mark: *Approved*${by}.`
    : status === "rejected"
      ? `:no_entry: *Closed. Rejected*${by}${why}${stop} Nothing was merged.`
      : status === "reject-draft"
      ? `:no_entry: *Closed. Draft rejected*${by}${why}${stop} The agent makes a fresh attempt on a new pull request.`
      : `:leftwards_arrow_with_hook: *Closed. Revision requested*${by}${why}${stop} A new card follows when the agent has revised it.`;
  return { ...card, blocks: swapDecisionBlocks(card?.blocks ?? [], [{ type: "context", block_id: "gate-closed", elements: [{ type: "mrkdwn", text: words }] }]) };
}

// A gate card, decision first (iteration 3, PR-3): what the step produced,
// what needs the person's attention, the key facts, links to the deliverable,
// and the decision buttons. The repository, pull request, and commit are in a
// grey line at the end. Live 2026-11-30: cards led with "Head <sha>", "The
// model cannot merge", and "Commits by people: none".
//
// note: the step's facts, one per line (each phase tool's gate summary).
// summary: what the agent says it produced; deliverPhaseOutput fills it from
// the agent's reply when the card is posted.
export function renderGateCard({
  projectId,
  stage,
  repo,
  pr,
  headSha,
  state = "open",
  humanCommits = [],
  stale = false,
  note = "",
  summary = "",
  mergedOutsideGate = false,
}) {
  const actions = actionsForStage(stage, state);
  const step = stage === "setup" ? "Project setup" : stepTitle({ stage });
  const title = state === "open" ? `${step}: ready for your decision` : `${step}: pull request #${pr}`;
  const lead = stale
    ? "This card replaces an earlier one: people added commits after it. Review them, then decide here."
    : summary || `The agent's work for this step is in pull request #${pr}. Open the document, then decide below.`;
  const facts = String(note ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !/^https?:\/\//.test(line));
  const blocks = [
    { type: "header", text: { type: "plain_text", text: title.slice(0, 150) } },
    { type: "section", block_id: GATE_SUMMARY_BLOCK, text: { type: "mrkdwn", text: lead } },
  ];
  if (facts.length) {
    blocks.push({ type: "section", text: { type: "mrkdwn", text: facts.map((line) => `• ${line}`).join("\n").slice(0, 2900) } });
  }
  blocks.push({
    type: "section",
    block_id: GATE_LINKS_BLOCK,
    text: { type: "mrkdwn", text: gateCardLinks({ projectId, stage, repo, pr, headSha }).map((link) => `<${link.url}|${link.label}>`).join("  ·  ") },
  });
  const shown = humanCommits.slice(0, 20);
  if (shown.length) {
    const commitLines = shown
      .map((commit) => {
        const files = (commit.files ?? []).map((file) => file.filename).join(", ") || "no files";
        return `• \`${commit.sha.slice(0, 12)}\` ${commit.summary} (${files}, +${commit.additions ?? 0} -${commit.deletions ?? 0})`;
      })
      .join("\n");
    const extra = humanCommits.length > shown.length ? `\n…and ${humanCommits.length - shown.length} more.` : "";
    blocks.push({ type: "section", text: { type: "mrkdwn", text: `*Changes people made on this pull request*\n${commitLines}${extra}` } });
  }
  if (actions.length === 0) {
    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text:
          state === "open"
            ? "No approval buttons are offered for this stage."
            : mergedOutsideGate
              ? "This pull request was merged on GitHub, outside the gate. No approval is recorded, so the next phase cannot start. Ask karant.ai in this thread to reissue it, then approve on the new card."
              : "This pull request is no longer open, so there is nothing to approve.",
      },
    });
  } else {
    blocks.push(...gateDecisionBlocks({ projectId, stage, repo, pr, headSha, actions }));
  }
  blocks.push({
    type: "context",
    elements: [{ type: "mrkdwn", text: `Project \`${projectId}\` · ${repo} #${pr} · commit \`${headSha.slice(0, 7)}\` · Only a person's decision here merges it.` }],
  });
  const text = `${title} (pull request #${pr})`;
  return { text, blocks };
}

// The card's decision controls: the buttons, then a reason field for each
// action that needs a reason (Slack sends the field when Enter is pressed).
export function gateDecisionBlocks({ projectId, stage, repo, pr, headSha, actions = actionsForStage(stage, "open") }) {
  const blocks = [{
    type: "actions",
    block_id: `gate:${stage}:${pr}:${headSha.slice(0, 12)}`,
    elements: actions.map((action) => {
      const element = {
        type: "button",
        action_id: `gate:${action}`,
        text: { type: "plain_text", text: ACTION_LABELS[action] },
        value: JSON.stringify({ projectId, stage, pr, headSha, action, repo }),
      };
      if (action === "approve") element.style = "primary";
      if (action === "reject" || action === "reject-draft") element.style = "danger";
      return element;
    }),
  }];
  return blocks;
}

// The card a press is about: its button's value, or, for a reason typed in the
// card's field, the field's block id (reasonEntryBlocks). Live 2026-12-08
// (#385, #386): the typed text was read as the target, so a project in its own
// repository was checked against the platform's and the decision was dropped
// without a word. null when the press names no card.
export function cardTarget({ value, blockId } = {}) {
  for (const raw of [value, blockId]) {
    try {
      const parsed = JSON.parse(String(raw ?? ""));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && parsed.projectId) return parsed;
    } catch {
      // Not a card's target: typed text, or no value at all.
    }
  }
  return null;
}

// CD-032: a reason is entered on the card, never as a thread message. Clicking
// Request revision or Reject turns the card's buttons into this: one field for
// the reason (sent on Enter) and a Cancel button that brings the buttons back.
export function reasonEntryBlocks(button) {
  const encoded = JSON.stringify({ projectId: button.projectId, stage: button.stage, pr: button.pr, headSha: button.headSha, action: button.action, repo: button.repo });
  const label = button.action === "revise" ? "Revision instructions" : "Reason for rejecting";
  return [
    {
      type: "input",
      dispatch_action: true,
      block_id: encoded.slice(0, 255),
      label: { type: "plain_text", text: label },
      hint: { type: "plain_text", text: "Press Enter to send. Messages in the thread are not read while this step waits for your decision." },
      element: {
        type: "plain_text_input",
        action_id: `gate:${button.action}`,
        multiline: false,
        placeholder: { type: "plain_text", text: button.action === "revise" ? "What should the agent change?" : "Why is this rejected?" },
      },
    },
    {
      type: "actions",
      block_id: `gate-cancel:${button.pr}:${String(button.headSha).slice(0, 12)}`,
      elements: [{ type: "button", action_id: "gate:cancel-reason", text: { type: "plain_text", text: "Cancel" }, value: encoded }],
    },
  ];
}

const DECISION_BLOCK = /^(gate:|gate-cancel:|\{)/;

// The card's blocks with its decision controls (buttons, reason fields,
// Cancel) replaced. The grey footer stays last.
export function swapDecisionBlocks(blocks, replacement) {
  const kept = (blocks ?? []).filter((block) => !((block?.type === "actions" || block?.type === "input") && DECISION_BLOCK.test(String(block?.block_id ?? ""))));
  const footer = kept.length && kept[kept.length - 1]?.type === "context" ? kept.length - 1 : kept.length;
  return [...kept.slice(0, footer), ...replacement, ...kept.slice(footer)];
}

// CD-045: who decides this card, shown on it. plan: lib/authorize.mjs
// approvalPlanner. approvals: [{ userId, at }] given so far on this commit.
// approved: the phase is approved, so nobody is awaited any more.
// The block ids do not start with "gate:", so nothing reads them as decision
// controls (lib/gate-card-target.mjs, swapDecisionBlocks).
export const GATE_APPROVERS_BLOCK = "approvers";
export const ACCESS_OPEN_ACTION = "access_open";

function slackTime(at) {
  const seconds = Math.floor(new Date(at).getTime() / 1000);
  return Number.isFinite(seconds) ? `<!date^${seconds}^{time}|${new Date(seconds * 1000).toISOString().slice(11, 16)} UTC>` : "";
}

export function approversText({ plan, approvals = [], approved = false, stage = null }) {
  if (!plan) return null;
  const step = stepTitle({ stage });
  if (plan.approvers.length === 0) {
    return `:no_entry: *Blocked:* nobody is allowed to approve ${step} on this project. A PM on the project, or an organization admin, can allow someone whose role is eligible.`;
  }
  const given = approvals.filter((entry) => plan.approvers.includes(entry.userId));
  if (plan.rule !== "all" || plan.approvers.length === 1) {
    if (approved && given.length) return `*Approved* by <@${given[0].userId}> · ${slackTime(given[0].at)}`;
    return plan.approvers.length === 1 ? `*Approver:* <@${plan.approvers[0]}>` : `*Approvers:* ${plan.approvers.map((id) => `<@${id}>`).join(", ")} · any one of them decides`;
  }
  const lines = [`*${approved ? "Approved" : "Approvals"}: ${given.length} of ${plan.approvers.length}*${approved ? "" : " · all must approve"}`];
  for (const entry of given) lines.push(`:white_check_mark: <@${entry.userId}> · ${slackTime(entry.at)}`);
  for (const id of plan.approvers) if (!given.some((entry) => entry.userId === id)) lines.push(`:hourglass_flowing_sand: waiting for <@${id}>`);
  return lines.join("\n");
}

// The card's blocks with the approvers block added, or replaced when it is
// already there. It sits above the decision controls. A blocked card also
// gets a button that opens the project's access card.
export function withApprovers(blocks, { plan, approvals = [], approved = false, projectId = null, stage = null }) {
  const text = approversText({ plan, approvals, approved, stage });
  const kept = (blocks ?? []).filter((block) => !String(block?.block_id ?? "").startsWith(GATE_APPROVERS_BLOCK));
  if (!text) return kept;
  const added = [{ type: "section", block_id: GATE_APPROVERS_BLOCK, text: { type: "mrkdwn", text } }];
  if (plan.mode === "named" && plan.approvers.length === 0 && projectId) {
    added.push({ type: "actions", block_id: `${GATE_APPROVERS_BLOCK}:fix`, elements: [{ type: "button", action_id: ACCESS_OPEN_ACTION, text: { type: "plain_text", text: "Name approvers" }, value: JSON.stringify({ projectId, stage }) }] });
  }
  const at = kept.findIndex((block) => (block?.type === "actions" || block?.type === "input") && DECISION_BLOCK.test(String(block?.block_id ?? "")));
  const footer = kept.length && kept[kept.length - 1]?.type === "context" ? kept.length - 1 : kept.length;
  const index = at >= 0 ? at : footer;
  return [...kept.slice(0, index), ...added, ...kept.slice(index)];
}

// One approver's approval of a commit whose phase needs all of its approvers
// (a comment on the pull request, like a decision). It decides nothing by
// itself: the phase is approved by the decision the last approver's click records.
export const APPROVAL_KIND = "factory-gate-approval";

// members: the plan's [{ userId, externalId }], so an approval given on the
// web counts for the same person on Slack and the other way round. as: the
// ids to answer in: "slack" (Slack user ids) or "web" (Org Brain user ids).
export function approvalsOn(comments, botLogin, pr, headSha, { members = [], as = "slack" } = {}) {
  const seen = new Map();
  for (const comment of comments ?? []) {
    if (comment.authorLogin !== botLogin) continue;
    const record = parseFencedRecord(comment.body, APPROVAL_KIND);
    if (!record || record.pr !== pr || record.headSha !== headSha) continue;
    const slackId = slackUserIdFromDecidedBy(record.approvedBy);
    const webId = webUserIdFromDecidedBy(record.approvedBy);
    const member = members.find((entry) => (slackId && entry.externalId === slackId) || (webId && entry.userId === webId));
    const userId = as === "web" ? webId ?? member?.userId ?? null : slackId ?? member?.externalId ?? null;
    if (userId && !seen.has(userId)) seen.set(userId, { userId, at: record.approvedAt });
  }
  return [...seen.values()];
}

function renderApprovalComment(record, identityLabel) {
  return [`Approval recorded: ${record.given} of ${record.needed}. The phase is approved once every approver named for it has approved.`, identityLabel ? `GitHub identity: ${identityLabel}` : null, "", "<!-- factory-gate-approval v1 -->", "```json", JSON.stringify(record, null, 2), "```", ""]
    .filter((line) => line !== null)
    .join("\n");
}

// The card with the agent's own summary in place of the default lead.
export function withCardSummary(card, summary) {
  if (!summary) return card;
  const blocks = (card?.blocks ?? []).map((block) => (block?.block_id === GATE_SUMMARY_BLOCK ? { ...block, text: { type: "mrkdwn", text: summary } } : block));
  return { ...card, blocks };
}

export function renderSrsReviewNotice({ projectId }) {
  return {
    text: `SRS needs review for ${projectId}`,
    blocks: [
      { type: "header", text: { type: "plain_text", text: "SRS needs review" } },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `Project \`${projectId}\` has a new agreed project plan. The SRS stays in this project and needs review before Phase 3 continues. There are no approval buttons.`,
        },
      },
    ],
  };
}

export function renderHashMismatchAlert({ projectId, reason = "tor-hash-mismatch" }) {
  return {
    text: `TOR hash mismatch for ${projectId}`,
    blocks: [
      { type: "header", text: { type: "plain_text", text: "TOR hash mismatch" } },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `Project \`${projectId}\` is stopped (\`${reason}\`). Revert the TOR on the default branch or start a new project. There are no approval buttons.`,
        },
      },
    ],
  };
}

function authorizeClick({ actor, channelId, factoryUserIds, projectUserIds, env, action = GATE_ACTIONS.approve }) {
  if (!actor || actor.isBot) return { allowed: false, reason: "bot click" };
  const userId = actor.id;
  if (gateDenyIds(env).includes(userId)) return { allowed: false, reason: "user is not a gate approver" };
  if (!Array.isArray(factoryUserIds) || factoryUserIds.length === 0) {
    return { allowed: false, reason: "fail-closed: factory allowlist is empty" };
  }
  if (!factoryUserIds.includes(userId)) {
    return { allowed: false, reason: "user is not on the factory allowlist" };
  }
  // W2-2: without the database, the one named branch of mayDecide decides
  // (lib/authority.mjs): the owner alone.
  if (decideWithoutDatabase({ provider: "slack", externalId: userId }, action).allowed !== true) return { allowed: false, reason: "user is not a gate approver" };
  if (!Array.isArray(projectUserIds) || projectUserIds.length === 0 || !projectUserIds.includes(userId)) {
    return { allowed: false, reason: "user is not authorized for this project" };
  }
  if (!channelId || !Array.isArray(actor.allowedChannelIds) || !actor.allowedChannelIds.includes(channelId)) {
    return { allowed: false, reason: "channel is not on the allowlist" };
  }
  return { allowed: true };
}

// CD-039: who may decide a gate. With the platform's permission check
// (input.policy, lib/authorize.mjs slackPolicy) the organisation's roles and
// approval policy decide. Bots and the block list are refused first, either
// way. Without a policy (the platform has no database connected) the earlier
// rule applies: the allow-lists and the one pinned approver.
async function authorizeDecision(input, { actor, button, projectUsers, env }) {
  if (typeof input.policy !== "function") {
    return authorizeClick({ actor: { ...actor, allowedChannelIds: input.allowedChannelIds }, channelId: input.channelId, factoryUserIds: input.allowedUserIds, projectUserIds: await projectUsers(), env, action: GATE_ACTIONS[button?.action] ?? GATE_ACTIONS.approve });
  }
  if (!actor || actor.isBot) return { allowed: false, reason: "bot click" };
  if (gateDenyIds(env).includes(actor.id)) return { allowed: false, reason: "user is not a gate approver" };
  const action = GATE_ACTIONS[button.action];
  if (!action) return { allowed: false, reason: "button action is invalid" };
  const decided = await input.policy({ teamId: actor.teamId ?? null, channelId: input.channelId, userId: actor.id, action, projectId: button.projectId, stage: button.stage });
  return decided?.allowed === true ? { allowed: true } : { allowed: false, reason: decided?.reason ?? "not allowed", ...(decided?.say ? { say: decided.say } : {}) };
}

function resolveVerification({ rawBody, signature, requestTimestamp, trustedWebhook, env, now }) {
  if (rawBody != null && signature && requestTimestamp != null) {
    const checked = verifySlackRequestSignature({
      signingSecret: env.SLACK_SIGNING_SECRET,
      timestamp: requestTimestamp,
      rawBody,
      signature,
      now,
    });
    if (!checked.ok) return checked;
    return { ok: true, method: "hmac" };
  }
  if (trustedWebhook === "eve" && env.SLACK_SIGNING_SECRET) return { ok: true, method: "hmac" };
  if (trustedWebhook === "eve" && env.SLACK_CONNECTOR) return { ok: true, method: "eve-connect" };
  return { ok: false, reason: "slack signature was not verified" };
}

async function defaultProjectUsers(client, projectId, ref) {
  const path = assertInsideProject(projectId, `projects/${projectId}/project.yaml`);
  const text = await readRepoTextFile(client, path, ref);
  if (!text) return [];
  const parsed = parseSimpleYaml(text);
  const ids = parsed.authorization?.allowedSlackUserIds;
  return Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : [];
}

function permalinkFor(channel, ts) {
  if (!channel || !ts) return null;
  return `https://slack.com/archives/${channel}/p${String(ts).replace(".", "")}`;
}

// The newest decision the gate recorded for this pull request and head.
function latestDecision(comments, botLogin, pr, headSha) {
  let latest = null;
  for (const comment of comments) {
    if (comment.authorLogin !== botLogin) continue;
    const parsed = parseDecisionComment(comment.body);
    if (parsed.ok && parsed.decision.pr === pr && parsed.decision.headSha === headSha) latest = parsed.decision;
  }
  return latest;
}

// An approval whose merge was refused (CI not green) leaves the pull request
// open. The approver may still ask for a revision or reject it; that later
// decision replaces the approval, and a replayed Approve no longer merges.
// Any other recorded decision stands: a commit is decided once.
function replacesApproval(prior, pull, action) {
  return prior.action === "approve" && !pull.merged && ["revise", "reject", "reject-draft"].includes(action);
}

const REVISION_TOOLS = Object.freeze({
  tor: "create_tor_pull_request",
  "project-plan": "create_project_plan_pull_request",
  srs: "create_srs_pull_request",
  // F-039: a revision of a later gate was recorded and never reached the agent.
  planning: "create_issue_plan_pull_request",
  implementation: "open_reviewed_build",
  testing: "open_verified_test_pull_request",
  uat: "create_uat_pull_request",
  release: "create_release_pull_request",
  closure: "create_closure_pull_request",
});

// Steps that run in one tool (a writer-and-verifier unit, or a grade-refine
// loop): a revision runs that tool again.
const UNIT_TOOLS = { srs: "run_srs_unit", architecture: "run_architecture_unit", uiux: "run_uiux_build" };
// Where a workflow runs a step with another tool: the UI/UX workflow's SRS is
// the web design specification (harness/bindings.mjs "uiux/srs").
const WORKFLOW_UNIT_TOOLS = Object.freeze({ uiux: Object.freeze({ srs: "run_web_design_spec_loop" }) });

// Whether a stage's revision tool depends on the project's workflow.
export function revisionToolVaries(stage) {
  return Object.values(WORKFLOW_UNIT_TOOLS).some((tools) => Boolean(tools[stage]));
}

// The message the thread's bound phase session gets after a recorded revision.
// CD-029: a revision continues the step run. The agent calls the same tool
// again and the workflow adds its commits to the same pull request, whose new
// head gets the next gate card; the agent never names, opens, or closes one.
// workflow: the project's workflow key, when the stage's tool depends on it.
export function revisionInstruction(decision, { workflow = null } = {}) {
  const tool = REVISION_TOOLS[decision?.stage];
  // A rejected draft (Project plan's Reject draft) closes its pull request:
  // the agent starts again on a new one.
  if (decision?.action === "reject-draft") {
    if (!tool || !Number.isInteger(decision?.pr)) return null;
    return [
      `Gate rejected the draft in pull request #${decision.pr} for project ${decision.projectId}; that pull request is closed.`,
      `Reason: ${decision.reason ?? ""}`,
      `Make a fresh attempt for that reason, then call ${tool} again; it opens a new pull request.`,
    ].join(" ");
  }
  const unit = WORKFLOW_UNIT_TOOLS[workflow]?.[decision?.stage] ?? UNIT_TOOLS[decision?.stage];
  if ((!tool && !unit) || !Number.isInteger(decision?.pr)) return null;
  return [
    `Gate requested a revision of pull request #${decision.pr} for project ${decision.projectId}.`,
    `Reason: ${decision.reason ?? ""}`,
    unit
      ? `Call ${unit} again with projectId ${decision.projectId} and that reason as revisionReason.`
      : `Revise the drafts for that reason, then call ${tool} again.`,
    `The new commits go into the same pull request #${decision.pr}; do not open, close, or replace a pull request.`,
  ].join(" ");
}

function recordedDecision(comments, botLogin, key) {
  const comment = decisionForKey(comments, botLogin, key);
  if (!comment) return null;
  const parsed = parseDecisionComment(comment.body);
  return parsed.ok && parsed.decision.action === "approve" ? parsed.decision : null;
}

function decisionForKey(comments, botLogin, key) {
  return comments.find((comment) => {
    if (comment.authorLogin !== botLogin) return false;
    const parsed = parseDecisionComment(comment.body);
    return parsed.ok && parsed.decision.idempotencyKey === key;
  });
}

export function resolveGateClick(input) {
  const fromValue = parseGateButtonValue(String(input.value ?? ""));
  if (fromValue.ok) return { ok: true, button: fromValue.button, reason: input.reason };
  const fromBlock = parseGateButtonValue(String(input.blockId ?? ""));
  if (!fromBlock.ok) return fromBlock;
  return { ok: true, button: fromBlock.button, reason: input.value };
}

export async function handleGateClick(input) {
  const env = input.env ?? process.env;
  const actionId = input.actionId ?? "";
  if (actionId.startsWith("eve_input:")) return { status: "ignored", reason: "eve control" };
  if (!actionId.startsWith("gate:")) return { status: "ignored", reason: "not a gate action" };

  const verification = resolveVerification({ ...input, env });
  if (!verification.ok) return { status: "ignored", reason: verification.reason };
  if (verification.method === "eve-connect" && !String(input.client?.identity?.botLogin ?? "").endsWith("[bot]")) {
    return { status: "ignored", reason: "eve-connect decisions require the GitHub App bot" };
  }
  if (!env.SLACK_SIGNING_SECRET) return { status: "ignored", reason: "decisions cannot be signed: the gate signing key is not configured" };

  const resolved = resolveGateClick(input);
  if (!resolved.ok) return { status: "ignored", reason: resolved.reason };
  const button = resolved.button;
  const suppliedReason = resolved.reason;
  if (actionId !== `gate:${button.action}`) return { status: "ignored", reason: "action id does not match the button" };
  const repo = `${input.client.owner}/${input.client.repo}`;
  if (button.repo !== repo) return { status: "ignored", reason: "button repo does not match the gate repository" };
  if (!input.client.identity?.botLogin) return { status: "ignored", reason: "GitHub identity is unresolved" };

  const allowed = await authorizeDecision(input, {
    actor: input.actor,
    button,
    env,
    projectUsers: () => (input.loadProjectUsers
      ? input.loadProjectUsers({ projectId: button.projectId, ref: button.headSha })
      : defaultProjectUsers(input.client, button.projectId, button.headSha)),
  });
  if (!allowed.allowed) return { status: "ignored", reason: allowed.reason, ...(allowed.say ? { say: allowed.say } : {}) };
  if (!input.actor?.teamId) return { status: "ignored", reason: "slack team is missing" };

  const key = gateIdempotencyKey({
    repo,
    pr: button.pr,
    teamId: input.actor.teamId,
    channel: input.channelId,
    messageTs: input.messageTs,
    userId: input.actor.id,
    action: button.action,
    headSha: button.headSha,
  });
  return decideOpenCard(input, { button, suppliedReason, repo, key, who: slackDecider(input, verification.method, env) });
}

// The Slack person deciding, for decideOpenCard and recordDecision.
function slackDecider(input, method, env, requestTimestamp = input.requestTimestamp ?? Math.floor((input.now ?? Date.now()) / 1000)) {
  return {
    kind: "slack",
    ref: `slack:${input.actor.teamId}:${input.actor.id}`,
    approverId: input.actor.id,
    approvers: (plan) => plan.approvers,
    binding: { slack: { channel: input.channelId, ts: input.messageTs, permalink: permalinkFor(input.channelId, input.messageTs), verification: method, requestTimestamp: String(requestTimestamp) } },
    // W0-7: every channel signs its record with the same key as the web path;
    // the merge gate refuses an unsigned record.
    signingSecret: env.SLACK_SIGNING_SECRET,
  };
}

// The decision on an open card, for every channel (org-brain-ui #38): Slack
// after its request and permission checks, the web after the person's
// session and permission checks. who: { kind, ref (decidedBy), approverId
// (the id the approval plan counts), approvers(plan), binding (the record's
// slack or web part), signingSecret }.
// Owner, 2026-12-13: a decision an AI agent takes for a person is checked
// again right before anything is written or merged (input.reauthorize, from
// lib/agent-api.mjs), so a grant taken back, a key revoked or a person who
// lost the right in the meantime stops it. Throws when refused.
async function recheck(input) {
  if (typeof input.reauthorize !== "function") return;
  let decided;
  try {
    decided = await input.reauthorize();
  } catch {
    decided = { allowed: false, reason: "the permission check could not be made" };
  }
  if (decided?.allowed !== true) throw new Error(`approval refused: the delegation is no longer in force (${decided?.reason ?? "refused"})`);
}

// W0-5: the record of who decided (lib/gate-decision-audit.mjs, given by the
// caller as input.audit) is written before the decision takes effect: before
// the decision or approval comment, the merge and the close. If it cannot be
// written, the decision is refused and nothing is changed.
export const AUDIT_REFUSED = "decision refused: the record of who decided could not be written";

// W1-3 (owner, 19 Dec 2026): input.audit also writes the decision's
// acted-for record and returns it; input.auditEffect(...) writes the effect
// that follows it (the merge, the close), which never refuses: it happened.
async function auditBefore(input, status, button) {
  if (typeof input.audit !== "function") return null;
  try {
    return (await input.audit({ status, card: { projectId: button.projectId, stage: button.stage, pr: button.pr, headSha: button.headSha } })) ?? null;
  } catch (error) {
    console.error(`[gate-audit] AUDIT WRITE FAILED, decision refused: project=${button.projectId} stage=${button.stage} pr=${button.pr} outcome=${status} error=${error instanceof Error ? error.name : "failed"}`);
    throw new Error(AUDIT_REFUSED);
  }
}

async function decideOpenCard(input, { button, suppliedReason, repo, key, who }) {
  const env = input.env ?? process.env;
  const pull = await getPullRequestStatus(input.client, button.pr);
  const commits = await listPullRequestCommits(input.client, button.pr);
  const botLogin = input.client.identity?.botLogin ?? null;
  // A repeat Approve on the same card after a refused merge: the approval is
  // already recorded. If the pull request has since been merged (by this click
  // or an earlier retry), report it approved so the gate chain resumes. The
  // chain is idempotent per decision and does not start a second session.
  if (button.action === "approve" && pull.merged && pull.headSha === button.headSha) {
    const merged = await listIssueComments(input.client, button.pr);
    const recorded = recordedDecision(merged, botLogin, key);
    if (recorded && latestDecision(merged, botLogin, button.pr, button.headSha)?.action === "approve") {
      return { status: "approved", decision: recorded, humanCommits: [], replay: true };
    }
  }
  if (pull.state !== "open" || pull.headSha !== button.headSha) {
    const headMoved = pull.headSha !== button.headSha;
    const human = humanCommitsSince(commits, {
      botLogin,
      afterSha: headMoved ? button.headSha : null,
    });
    // F-009: merged with GitHub's merge button, so the gate recorded nothing.
    // Say that plainly; twice in the first run it looked like a dead card.
    const mergedOutsideGate = Boolean(pull.merged) && latestDecision(await listIssueComments(input.client, button.pr), botLogin, button.pr, pull.headSha ?? button.headSha)?.action !== "approve";
    const card = renderGateCard({
      ...button,
      headSha: pull.headSha ?? button.headSha,
      state: pull.state === "open" ? "open" : "closed",
      humanCommits: human,
      stale: headMoved,
      mergedOutsideGate,
    });
    if (input.post) await input.post(card);
    return { status: mergedOutsideGate ? "merged-outside-gate" : "reask", humanCommits: human, card };
  }

  const offered = actionsForStage(button.stage, "open");
  if (!offered.includes(button.action)) return { status: "ignored", reason: "action is not offered for this stage" };

  const comments = await listIssueComments(input.client, button.pr);
  const existing = decisionForKey(comments, botLogin, key);
  if (existing) {
    if (button.action === "approve" && latestDecision(comments, botLogin, button.pr, button.headSha)?.action !== "approve") {
      return { status: "ignored", reason: "a later decision replaced this approval" };
    }
    if (button.action === "approve" && pull.state === "open" && !pull.merged) {
      await recheck(input);
      await mergeApprovedPullRequest(input.client, gateMergeInput(input, button));
      const recorded = recordedDecision(comments, botLogin, key);
      if (recorded) return { status: "approved", decision: recorded, humanCommits: [], replay: true };
    }
    if (button.action === "reject" && pull.state === "open") await closePullRequest(input.client, button.pr);
    return { status: "replay" };
  }
  const prior = latestDecision(comments, botLogin, button.pr, button.headSha);
  if (prior && !replacesApproval(prior, pull, button.action)) return { status: "ignored", reason: "a decision is already recorded for this commit" };
  // W2-1: a Request revision past the step's send-back cap is refused before
  // the reason is asked for, so the person is not asked for nothing.
  if (button.action === "revise") await assertSendBackOpen(input, button);

  // CD-045: a phase whose rule is "all" is approved by its last approver's
  // click. Each earlier click is recorded as that person's approval and
  // merges nothing. Only approvals of people who are named now count.
  let collected = null;
  if (button.action === "approve") {
    const plan = await (input.approvalPlan ?? approvalPlanFor)({ projectId: button.projectId, stage: button.stage, teamId: input.actor?.teamId ?? null, channelId: input.channelId ?? null });
    if (plan?.mode === "named" && plan.rule === "all" && plan.approvers.length > 1) {
      const given = approvalsOn(comments, botLogin, button.pr, button.headSha, { members: plan.members ?? [], as: who.kind }).filter((entry) => who.approvers(plan).includes(entry.userId));
      const mine = given.some((entry) => entry.userId === who.approverId);
      const at = new Date(input.now ?? Date.now()).toISOString();
      const approvals = mine ? given : [...given, { userId: who.approverId, at }];
      const waiting = who.approvers(plan).filter((id) => !approvals.some((entry) => entry.userId === id));
      if (waiting.length > 0) {
        if (!mine) {
          await recheck(input);
          await assertApprovable(input, button);
          await auditBefore(input, "approval-recorded", button);
          await commentOnPullRequest(input.client, button.pr, renderApprovalComment({
            schema: 1,
            kind: APPROVAL_KIND,
            projectId: button.projectId,
            stage: button.stage,
            repo,
            pr: button.pr,
            headSha: button.headSha,
            approvedBy: who.ref,
            approvedAt: at,
            given: approvals.length,
            needed: plan.approvers.length,
            idempotencyKey: key,
          }, input.client.identity?.label));
        }
        return { status: "approval-recorded", plan, approvals, waiting, replay: mine, button: { ...button, repo } };
      }
      collected = { plan, approvals };
    } else if (plan) {
      collected = { plan, approvals: [{ userId: who.approverId, at: new Date(input.now ?? Date.now()).toISOString() }] };
    }
  }

  if (actionNeedsReason(button.action)) {
    const assessed = requireGateReason(button.action, suppliedReason);
    if (!assessed.ok) {
      if (suppliedReason !== undefined) {
        return { status: "refused", reason: assessed.reason };
      }
      if (input.reasonCapture === "modal") {
        return { status: "refused", reason: assessed.reason, capture: "modal" };
      }
      // CD-032: the reason is asked for on the card, not in the thread.
      if (input.reasonCapture === "card") {
        return { status: "needs-reason", capture: "card", reason: assessed.reason, button: { ...button, repo } };
      }
      if (input.openReasonModal) {
        try {
          await input.openReasonModal(renderGateReasonModal({
            title: button.action === "revise" ? "Request revision" : "Reject",
            button,
          }));
          return { status: "refused", reason: assessed.reason, capture: "modal" };
        } catch {
          // The modal could not be opened. The thread reply below is the fallback.
        }
      }
      const pendingKey = comments.some((comment) => {
        if (comment.authorLogin !== botLogin) return false;
        const pending = parseFencedRecord(comment.body, PENDING_KIND);
        return pending?.idempotencyKey === key;
      });
      const pending = buildPending({
        projectId: button.projectId,
        stage: button.stage,
        repo,
        pr: button.pr,
        headSha: button.headSha,
        action: button.action,
        requestedBy: who.ref,
        idempotencyKey: key,
        slack: { channel: input.channelId, threadTs: input.threadTs ?? null, messageTs: input.messageTs },
      });
      if (!pendingKey) {
        await commentOnPullRequest(
          input.client,
          button.pr,
          renderPendingComment(pending, input.client.identity?.label),
        );
      }
      const prompt = renderPendingComment(pending, null);
      if (input.post && !pendingKey) await input.post({ text: prompt, blocks: [] });
      return { status: "needs-reason", prompt: REASON_PROMPT, reason: assessed.reason };
    }
    return recordDecision({ ...input, reason: assessed.reason }, button, key, commits, who);
  }

  // Owner, 19 Dec 2026: a delegate agent's approval keeps its reason in the
  // signed record, so the decision can be traced to why it was made. A
  // person's approval carries none, as before.
  const recorded = await recordDecision({ ...input, reason: input.agent ? String(input.reason ?? "").trim().slice(0, 2000) || null : null }, button, key, commits, who);
  return collected ? { ...recorded, ...collected } : recorded;
}

// Owner, 2026-12-10 (org-brain-ui #38): a decision taken on Org Brain UI,
// signed by the Org Brain user (web:<orgId>:<userId>). The caller has checked
// the person's Clerk session and that the platform lets them decide here; the
// same checks as a Slack click follow (card open on its commit, mandatory
// checks, open items, one decision per key) and the same record is written.
// card: the gate_cards row; person: { orgId, userId }.
export async function handleWebDecision(input) {
  const env = input.env ?? process.env;
  const { card, person } = input;
  if (!env.SLACK_SIGNING_SECRET) return { status: "ignored", reason: "the gate's signing secret is not set" };
  if (!input.client.identity?.botLogin) return { status: "ignored", reason: "GitHub identity is unresolved" };
  const repo = `${input.client.owner}/${input.client.repo}`;
  const button = { action: input.action, projectId: card.project_key, stage: card.stage, repo: card.repo || repo, pr: Number(card.pr), headSha: card.head_sha };
  if (button.repo !== repo) return { status: "ignored", reason: "card repo does not match the gate repository" };
  const ref = `web:${person.orgId}:${person.userId}`;
  // Owner, 2026-12-13: an AI agent deciding for the person (input.agent:
  // { id, name, grant }). The decision counts as the person's, and the record
  // names the agent and the grant. Without a recheck it is not taken.
  const agent = input.agent ?? null;
  if (agent && typeof input.reauthorize !== "function") return { status: "ignored", reason: "an agent's decision needs its delegation checked" };
  const key = [agent ? "agent" : "web", repo, button.pr, person.orgId, card.id, person.userId, ...(agent ? [agent.id] : []), button.action, button.headSha, String(input.idempotencyKey ?? "")].join(":");
  const who = {
    kind: "web",
    ref,
    approverId: person.userId,
    approvers: (plan) => (plan.members ?? []).map((member) => member.userId),
    binding: { web: { cardId: card.id, orgId: person.orgId, requestTimestamp: String(Math.floor((input.now ?? Date.now()) / 1000)), ...(agent ? { agent: { id: agent.id, name: agent.name ?? null, grant: agent.grant } } : {}) } },
    signingSecret: env.SLACK_SIGNING_SECRET,
  };
  return decideOpenCard({ ...input, policy: input.policy ?? (() => ({ allowed: true })), allowedUserIds: [ref], reasonCapture: "web" }, { button, suppliedReason: input.reason ?? "", repo, key, who });
}

// CD-034, T1: what must hold before an approval is recorded, so a refused
// approval leaves nothing behind: every mandatory check of the phase has
// passed on the card's commit, and the items this gate needs are resolved.
// W1-4: then the gate's obligations (input.gateEvidence, from
// lib/gate-decision-audit.mjs): the register's items and the required checks
// are recorded as obligations, and the approval is refused while an open
// obligation blocks this gate. This is the point that blocks a decision
// taking effect: nothing has been commented, merged or recorded yet.
async function assertApprovable(input, button) {
  const ready = await commitReadiness(input.client, { sha: button.headSha, stage: button.stage, projectId: button.projectId, env: input.env ?? process.env });
  if (ready.state !== "passed") throw new Error(notReadyText(ready, button.pr));
  let register = null;
  await assertOpenItemsResolved(async (path, ref) => (register = await readRepoTextFile(input.client, path, ref)), { projectId: button.projectId, stage: button.stage, ref: button.headSha });
  if (typeof input.gateEvidence === "function") {
    await input.gateEvidence({ card: { projectId: button.projectId, stage: button.stage, pr: button.pr, headSha: button.headSha }, register, readiness: ready });
  }
}

function gateMergeInput(input, button) {
  return {
    pullNumber: button.pr,
    projectId: button.projectId,
    stage: button.stage,
    // CD-039: with the platform's permission check, the merge step verifies
    // the decider against the people the policy lets approve here
    // (input.allowedUserIds, from lib/authorize.mjs allowedIdentities).
    // Without it, against the one pinned approver.
    allowedUserIds: typeof input.policy === "function" ? [...(input.allowedUserIds ?? [])] : gateApproverIds(input.env ?? process.env),
    signingSecret: (input.env ?? process.env).SLACK_SIGNING_SECRET,
    env: input.env ?? process.env,
    ciWait: input.ciWait ?? { timeoutMs: 3 * 60_000 },
  };
}

// W2-1: the human send-back loop's cap (input.sendBack, from
// lib/gate-decision-audit.mjs; lib/send-back.mjs). At the cap it throws
// "send-back refused: ...", before anything is commented or recorded. Who
// may decide the gate is not changed by it.
async function assertSendBackOpen(input, button) {
  if (typeof input.sendBack !== "function") return;
  await input.sendBack({ card: { projectId: button.projectId, stage: button.stage, pr: button.pr, headSha: button.headSha } });
}

async function recordDecision(input, button, key, commits, who) {
  // T1: an item needed by this gate must be resolved before the approval is
  // recorded, so a refused approval leaves no decision behind.
  await recheck(input);
  if (button.action === "approve") await assertApprovable(input, button);
  if (button.action === "revise") await assertSendBackOpen(input, button);
  const human = humanCommitsSince(commits, { botLogin: input.client.identity?.botLogin ?? null });
  const decision = buildDecision({
    projectId: button.projectId,
    stage: button.stage,
    repo: button.repo,
    pr: button.pr,
    headSha: button.headSha,
    baseSha: (await getPullRequestStatus(input.client, button.pr)).baseSha,
    action: button.action,
    decidedBy: who.ref,
    decidedAt: new Date(input.now ?? Date.now()).toISOString(),
    ...who.binding,
    reason: String(input.reason ?? "").trim() || null,
    humanCommits: human.map((commit) => commit.sha),
    idempotencyKey: key,
    signingSecret: who.signingSecret,
  });
  const actedFor = await auditBefore(input, { approve: "approved", reject: "rejected", "reject-draft": "reject-draft", revise: "revise" }[button.action] ?? String(button.action), button);
  // The effect that follows the decision's acted-for record, once known.
  const effect = async (state, what, detail = null) => {
    if (actedFor && typeof input.auditEffect === "function") await input.auditEffect({ decision: actedFor, state, what, detail }).catch(() => undefined);
  };
  // W3-3: the decision's comment on the pull request is an effect too, kept
  // as a run event with the decision's request trace id.
  const noted = async (outcome, detail = null) => {
    if (actedFor && typeof input.noteEffect === "function") await input.noteEffect({ decision: actedFor, name: "gate.decision.commented", outcome, what: `decision written on pull request #${button.pr}`, detail }).catch(() => undefined);
  };
  try {
    await commentOnPullRequest(input.client, button.pr, renderDecisionComment(decision, input.client.identity?.label));
  } catch (error) {
    await noted("failed", error instanceof Error ? error.message : "it failed");
    throw error;
  }
  await noted("confirmed");
  // W3-3 (lib/request-trace.mjs): the decision's acted-for record and its
  // request trace id, for the work it starts and the card's update.
  const traced = actedFor ? { actedFor: { id: actedFor.id, requestTraceId: actedFor.requestTraceId ?? null, projectKey: actedFor.projectKey ?? null, subject: actedFor.subject ?? null } } : {};
  if (button.action === "approve") {
    try {
      await recheck(input);
      await mergeApprovedPullRequest(input.client, gateMergeInput(input, button));
    } catch (error) {
      await effect("failed", `merge pull request #${button.pr}`, error instanceof Error ? error.message : "it failed");
      throw error;
    }
    await effect("confirmed", `merged pull request #${button.pr}`);
    return { status: "approved", decision, humanCommits: human, ...traced };
  }
  if (button.action === "reject" || button.action === "reject-draft") {
    try {
      await closePullRequest(input.client, button.pr);
    } catch (error) {
      await effect("failed", `close pull request #${button.pr}`, error instanceof Error ? error.message : "it failed");
      throw error;
    }
    await effect("confirmed", `closed pull request #${button.pr}`);
    return {
      status: button.action === "reject-draft" ? "reject-draft" : "rejected",
      decision,
      humanCommits: human,
      ...traced,
    };
  }
  // W1-5, W3-3: a revision is the same piece of work, so the revised run
  // carries the decision's request trace id (its own id when nothing came
  // before it).
  return { status: "revise", decision, humanCommits: human, actedForId: actedFor?.id ?? null, requestTraceId: startedByDecision(actedFor, { revision: true }), ...traced };
}

export function pendingFromThread(threadMessages) {
  const found = [];
  for (const message of threadMessages ?? []) {
    if (!message?.isBot) continue;
    const pending = parseFencedRecord(message.text ?? "", PENDING_KIND);
    if (pending?.kind === PENDING_KIND) found.push(pending);
  }
  return found.at(-1) ?? null;
}

// A reply in a thread whose reason prompt already has a decision. A copy of
// the reason reply itself (Slack redelivers events) was sent before the
// decision and stays with the gate. A message written after the decision is
// someone talking to the agent, so the router gets it (live 2026-12-02: two
// replies after a recorded revision got no answer and reached no agent).
export const REPLAY_PASSED_ON_TEXT = "That revision was already recorded. Passing your message to the agent.";

export function replayPassesOn(result, messageTs) {
  if (result?.status !== "replay") return false;
  const decided = Date.parse(String(result.decidedAt ?? ""));
  const sent = Number(messageTs);
  return Number.isFinite(decided) && Number.isFinite(sent) && sent * 1000 > decided;
}

export async function handleReasonReply(input) {
  const env = input.env ?? process.env;
  const verification = resolveVerification({ ...input, env });
  if (!verification.ok) return { status: "ignored", reason: verification.reason };
  if (!env.SLACK_SIGNING_SECRET) return { status: "ignored", reason: "decisions cannot be signed: the gate signing key is not configured" };
  if (!input.actor || input.actor.isBot) return { status: "ignored", reason: "bot click" };
  const pending = pendingFromThread(input.threadMessages);
  if (!pending) return { status: "ignored", reason: "no pending gate reason" };
  const assessed = requireGateReason(pending.action, input.text);
  if (!assessed.ok) return { status: "needs-reason", prompt: REASON_PROMPT, reason: assessed.reason };
  const reason = assessed.reason;
  if (pending.requestedBy !== `slack:${input.actor.teamId}:${input.actor.id}`) {
    return { status: "ignored", reason: "reason is from a different person" };
  }
  if (pending.slack?.channel !== input.channelId) return { status: "ignored", reason: "channel is not on the allowlist" };
  const allowed = await authorizeDecision(input, {
    actor: input.actor,
    button: pending,
    env,
    projectUsers: () => (input.loadProjectUsers
      ? input.loadProjectUsers({ projectId: pending.projectId, ref: pending.headSha })
      : defaultProjectUsers(input.client, pending.projectId, pending.headSha)),
  });
  if (!allowed.allowed) return { status: "ignored", reason: allowed.reason, ...(allowed.say ? { say: allowed.say } : {}) };
  const comments = await listIssueComments(input.client, pending.pr);
  const stored = comments.find((comment) => {
    if (comment.authorLogin !== input.client.identity?.botLogin) return false;
    const parsed = parseFencedRecord(comment.body, PENDING_KIND);
    return parsed?.idempotencyKey === pending.idempotencyKey;
  });
  if (!stored) return { status: "ignored", reason: "pending record is not on the pull request" };
  const button = {
    projectId: pending.projectId,
    stage: pending.stage,
    repo: pending.repo,
    pr: pending.pr,
    headSha: pending.headSha,
    action: pending.action,
  };
  const parsed = parseGateButtonValue(JSON.stringify(button));
  if (!parsed.ok) return { status: "ignored", reason: parsed.reason };
  const pull = await getPullRequestStatus(input.client, button.pr);
  // A prompt whose pull request is closed (rejected or merged) is stale: a
  // reply in the thread is no longer its reason. The reply goes to the router
  // instead of bringing back the old card (live 2026-12-02: after #275 was
  // superseded by #281 and #281 approved, every "continue testing" re-posted
  // #275's card and never reached the Tester).
  if (pull.state !== "open") return { status: "ignored", reason: "the pull request of the reason prompt is closed" };
  // A prompt that already has its decision is used up. CD-029: a revision
  // adds commits to the same pull request, so its head moves on; a later reply
  // is someone talking to the agent, not a reason, and must not bring back a
  // card for the older commit.
  const existing = decisionForKey(comments, input.client.identity?.botLogin, pending.idempotencyKey);
  if (existing) {
    const recorded = parseDecisionComment(existing.body);
    return { status: "replay", decidedAt: recorded.ok ? recorded.decision.decidedAt ?? null : null };
  }
  if (pull.headSha !== button.headSha) {
    const commits = await listPullRequestCommits(input.client, button.pr);
    const human = humanCommitsSince(commits, {
      botLogin: input.client.identity?.botLogin,
      afterSha: button.headSha,
    });
    const card = renderGateCard({
      ...button,
      headSha: pull.headSha ?? button.headSha,
      state: "open",
      humanCommits: human,
      stale: true,
    });
    if (input.post) await input.post(card);
    return { status: "reask", card, humanCommits: human };
  }
  // The same rule as for a click: the commit may have been decided on another
  // card, or on the web, after this prompt was posted.
  const prior = latestDecision(comments, input.client.identity?.botLogin, button.pr, button.headSha);
  if (prior && !replacesApproval(prior, pull, button.action)) return { status: "ignored", reason: "a decision is already recorded for this commit" };
  const commits = await listPullRequestCommits(input.client, button.pr);
  const requestTimestamp = input.requestTimestamp ?? pending.slack?.messageTs ?? "0";
  return recordDecision(
    { ...input, reason, requestTimestamp },
    button,
    pending.idempotencyKey,
    commits,
    slackDecider(input, verification.method, env, requestTimestamp),
  );
}

export { DECISION_KIND };
