// CD-034 (owner, 2026-12-02): a gate card offers Approve only when every
// mandatory technical check of its phase has passed on the card's commit.
// While checks run, the first button reads "Checks running (x of y)"; it turns
// into Approve when all pass, or "Checks failed" when one fails. Reject and
// Request revision stay available throughout. A failed card is sent back to
// the agent automatically, at most twice per pull request.
//
// Live 2026-12-02: the Tester's card for pull request #301 was posted and
// offered Approve while its browser verification had failed 7 of 23
// scenarios, and the merge required only `check` and `project`.
//
// Pure functions only: lib/github.mjs reads the commit's checks.

export const READINESS_BLOCK = "gate:readiness";
export const NOT_READY_ACTION = "gate:not-ready";
export const AUTO_REVISION_KIND = "factory-auto-revision";
export const AUTO_REVISION_LIMIT = 2;

// Phases whose pull request carries product code.
export const CODE_STAGES = new Set(["implementation", "testing", "uat"]);

const LABELS = {
  check: "Platform checks",
  project: "Project build and tests",
  verify: "Browser verification",
  proof: "Proof checks",
  preview: "Vercel preview",
};

export function previewContext(projectId) {
  const name = `iso-${String(projectId ?? "").toLowerCase().replace(/[^a-z0-9-]/g, "-")}`.slice(0, 100).replace(/-+$/, "");
  return `Vercel – ${name}`;
}

// The checks a phase must pass. runs: GitHub check runs that must exist and
// pass. whenPresent: check runs that count once they appear (a project's own
// proof workflow). preview: the project's Vercel preview status, required for
// a code phase when expectPreview is set (UAT hosted on Vercel) and counted
// whenever it appears. evidence: checks that must finish but may fail.
//
// Testing (owner, 2026-12-04): the test report records the product's
// failures as defects, and approving a report with code defects starts a
// build run that fixes them (CD-030). So for testing, browser verification,
// the proof checks, and the preview must have finished, whatever their
// result; only the platform check and the project's build and tests must pass.
export const EVIDENCE_STAGES = new Set(["testing"]);

export function mandatoryChecks(stage, { projectId = null, platformCheck = "check", expectPreview = false } = {}) {
  if (CODE_STAGES.has(stage)) {
    const evidence = EVIDENCE_STAGES.has(stage) ? ["verify", "proof", "preview"] : [];
    return { runs: [platformCheck, "project", "verify"], whenPresent: ["proof"], preview: { context: previewContext(projectId), expected: Boolean(expectPreview) }, evidence };
  }
  return { runs: [platformCheck], whenPresent: [], preview: null, evidence: [] };
}

function newer(a, b) {
  const at = Date.parse(a?.startedAt ?? "") || 0;
  const bt = Date.parse(b?.startedAt ?? "") || 0;
  if (at !== bt) return at > bt;
  return Number(a?.id ?? 0) > Number(b?.id ?? 0);
}

function runState(runs, name) {
  const own = (runs ?? []).filter((run) => run?.name === name);
  if (own.length === 0) return null;
  const latest = own.reduce((best, run) => (!best || newer(run, best) ? run : best), null);
  if (latest.status !== "completed") return "running";
  return latest.conclusion === "success" ? "passed" : "failed";
}

function statusState(statuses, context) {
  const found = (statuses ?? []).find((status) => status?.context === context);
  if (!found) return null;
  if (found.state === "success") return "passed";
  if (found.state === "pending") return "running";
  return "failed";
}

// The readiness of one commit for one phase.
// Returns { state: "running" | "passed" | "failed", passed, total, items }.
export function readiness({ stage, projectId = null, checkRuns = [], statuses = [], platformCheck = "check", expectPreview = false }) {
  const plan = mandatoryChecks(stage, { projectId, platformCheck, expectPreview });
  const items = [];
  for (const name of plan.runs) items.push({ name, label: LABELS[name] ?? name, state: runState(checkRuns, name) ?? "running" });
  for (const name of plan.whenPresent) {
    const state = runState(checkRuns, name);
    if (state) items.push({ name, label: LABELS[name] ?? name, state });
  }
  if (plan.preview) {
    const state = statusState(statuses, plan.preview.context);
    if (state || plan.preview.expected) items.push({ name: "preview", label: LABELS.preview, state: state ?? "running" });
  }
  // A finished evidence check counts, and keeps what it found.
  for (const item of items) {
    if (plan.evidence.includes(item.name) && item.state === "failed") {
      item.state = "passed";
      item.found = "failures";
    }
  }
  const passed = items.filter((item) => item.state === "passed").length;
  const state = items.some((item) => item.state === "failed") ? "failed" : passed === items.length ? "passed" : "running";
  return { state, passed, total: items.length, items };
}

const MARK = { passed: "✓", running: "⏳", failed: "✗" };

export function readinessLine(result) {
  return result.items.map((item) => `${MARK[item.state]} ${item.label}${item.found ? " (ran; its failures go in the report as defects)" : ""}`).join("  ·  ");
}

export function failedChecks(result) {
  return result.items.filter((item) => item.state === "failed").map((item) => item.label);
}

// Why an Approve is refused, in one sentence.
export function notReadyText(result, pr) {
  if (result.state === "failed") return `Approve is not available for pull request #${pr}: these mandatory checks failed: ${failedChecks(result).join(", ")}. Use Request revision or Reject.`;
  return `Approve is not available yet for pull request #${pr}: ${result.passed} of ${result.total} mandatory checks have passed. The card offers Approve when all of them pass.`;
}

function readinessBlockId(result) {
  return `${READINESS_BLOCK}:${result.state}:${result.passed}:${result.total}`;
}

// The state a card shows, read back from its blocks. null when the card has
// no readiness line (a card posted before CD-034, or a phase with none).
export function readinessFromBlocks(blocks) {
  for (const block of blocks ?? []) {
    const match = String(block?.block_id ?? "").match(/^gate:readiness:(running|passed|failed):(\d+):(\d+)$/);
    if (match) return { state: match[1], passed: Number(match[2]), total: Number(match[3]) };
  }
  return null;
}

// The Approve button for a state: Approve when passed, otherwise a button
// that only explains why (action gate:not-ready).
export function approveElement(element, result) {
  if (!element) return element;
  if (result.state === "passed") return { ...element, action_id: "gate:approve", text: { type: "plain_text", text: "Approve" }, style: "primary" };
  const text = result.state === "failed" ? "✗ Checks failed" : `⏳ Checks running (${result.passed} of ${result.total})`;
  const { style, ...rest } = element;
  return { ...rest, action_id: NOT_READY_ACTION, text: { type: "plain_text", text } };
}

// Decision blocks (lib/slack-gate.mjs gateDecisionBlocks) with the Approve
// button set for this state.
export function withReadinessControls(blocks, result) {
  if (!result) return blocks;
  return (blocks ?? []).map((block) => {
    if (block?.type !== "actions") return block;
    return { ...block, elements: (block.elements ?? []).map((element) => (element?.action_id === "gate:approve" || element?.action_id === NOT_READY_ACTION ? approveElement({ ...element, action_id: "gate:approve" }, result) : element)) };
  });
}

// The card with its readiness line (before the decision controls) and its
// Approve button set for this state. Idempotent: an earlier line is replaced.
export function withReadiness(card, result, { note = null } = {}) {
  if (!result) return card;
  const blocks = (card?.blocks ?? []).filter((block) => !String(block?.block_id ?? "").startsWith(READINESS_BLOCK));
  const text = `*Mandatory checks* (${result.passed} of ${result.total} passed): ${readinessLine(result)}${note ? `\n${note}` : ""}`;
  const line = { type: "context", block_id: readinessBlockId(result), elements: [{ type: "mrkdwn", text: text.slice(0, 2900) }] };
  const at = blocks.findIndex((block) => (block?.type === "actions" || block?.type === "input") && /^(gate:|gate-cancel:|\{)/.test(String(block?.block_id ?? "")));
  const placed = [...blocks];
  placed.splice(at < 0 ? Math.max(placed.length - 1, 0) : at, 0, line);
  return { ...card, blocks: withReadinessControls(placed, result) };
}

// The automatic send-back record kept on the pull request.
export function renderAutoRevision({ projectId, stage, pr, headSha, attempt, failed, at }) {
  const record = { schema: 1, kind: AUTO_REVISION_KIND, projectId, stage, pr, headSha, attempt, failed, at };
  return [
    `**Sent back to the agent automatically** (attempt ${attempt} of ${AUTO_REVISION_LIMIT}): mandatory checks failed on commit \`${String(headSha).slice(0, 7)}\`: ${failed.join(", ")} (CD-034).`,
    "",
    `<!-- ${AUTO_REVISION_KIND} v1 -->`,
    "```json",
    JSON.stringify(record, null, 2),
    "```",
    "",
  ].join("\n");
}

// What the agent is told when its work is sent back.
export function autoRevisionReason({ pr, headSha, failed, attempt }) {
  return [
    `Mandatory checks failed on commit ${String(headSha).slice(0, 7)} of pull request #${pr}: ${failed.join(", ")}.`,
    "Read their results on the pull request (the verification comment lists each failed scenario), fix the cause in the product or its tests, and do not weaken or skip a check.",
    `This is automatic send-back ${attempt} of ${AUTO_REVISION_LIMIT}.`,
  ].join(" ");
}
