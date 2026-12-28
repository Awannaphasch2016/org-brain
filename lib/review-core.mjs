// T4 (docs/improvement-plan.md): the build is reviewed before its gate card is
// posted, by an independent reviewer inside the build's own run, and the card
// shows each issue as met, partly met, or not met.
// Findings F-014 (the review arrived after the approval), F-015 (the card
// counted commits), F-019 (the review could not be posted after the merge)
// and F-025 (nothing compared the build with the architecture's statements).
//
// This file imports nothing, so a workflow body may use it.
export const BUILD_REVIEWER = "build-reviewer";
export const REVIEW_STATUSES = Object.freeze(["met", "partly-met", "not-met"]);

export const REVIEW_SCHEMA = Object.freeze({
  type: "object",
  additionalProperties: false,
  required: ["issues", "tests", "outOfScope", "summary"],
  properties: {
    issues: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "status", "evidence"],
        properties: {
          id: { type: "string" },
          // met: the acceptance line, the requirements and the architecture
          // statements all hold. partly-met: some do not. not-met: the issue
          // is not delivered.
          status: { type: "string", enum: ["met", "partly-met", "not-met"] },
          evidence: { type: "string" },
        },
      },
    },
    tests: {
      type: "object",
      additionalProperties: false,
      required: ["ok", "summary"],
      properties: { ok: { type: "boolean" }, summary: { type: "string" } },
    },
    outOfScope: { type: "array", items: { type: "string" } },
    summary: { type: "string" },
  },
});

export function reviewMessage({ projectId, pullNumber }) {
  return [
    `Project ${projectId}. Review build pull request #${pullNumber}.`,
    "Call load_build_review first, then check every feature issue and run the tests.",
    "Return one entry for every feature issue, the test result, anything outside the approved scope, and a short summary.",
  ].join(" ");
}

const LABEL = { met: "met", "partly-met": "partly met", "not-met": "not met" };

function clean(text, limit = 300) {
  const flat = String(text ?? "").replace(/\s+/g, " ").trim();
  return flat.length > limit ? `${flat.slice(0, limit - 1)}…` : flat;
}

// An issue the reviewer did not report on counts as not met: silence is
// never read as acceptance.
export function assessReview(issueIds, data) {
  const reported = new Map((Array.isArray(data?.issues) ? data.issues : []).map((entry) => [String(entry?.id ?? "").trim(), entry]));
  const issues = (issueIds ?? []).map((id) => {
    const entry = reported.get(id);
    if (!entry || !REVIEW_STATUSES.includes(entry.status)) return { id, status: "not-met", evidence: "The reviewer did not report on this issue." };
    return { id, status: entry.status, evidence: clean(entry.evidence) };
  });
  const count = (status) => issues.filter((issue) => issue.status === status).length;
  return {
    issues,
    counts: { met: count("met"), partlyMet: count("partly-met"), notMet: count("not-met") },
    tests: { ok: data?.tests?.ok === true, summary: clean(data?.tests?.summary) },
    outOfScope: (Array.isArray(data?.outOfScope) ? data.outOfScope : []).map((entry) => clean(entry)).filter(Boolean),
    summary: clean(data?.summary, 1200),
  };
}

// What the approver sees on the build card. Evidence, not a condition.
export function reviewGateNote(review, reason = "") {
  if (!review) return `Independent review: not available (${clean(reason) || "the reviewer did not finish"}). Check the pull request yourself before approving.`;
  const open = review.issues.filter((issue) => issue.status !== "met");
  return [
    `Independent review: ${review.counts.met} met, ${review.counts.partlyMet} partly met, ${review.counts.notMet} not met, of ${review.issues.length} feature issues`,
    ...open.map((issue) => `• ${issue.id} ${LABEL[issue.status]}: ${issue.evidence}`),
    `Reviewer's test run: ${review.tests.ok ? "pass" : "fail"}`,
    ...(review.outOfScope.length ? [`Outside the approved scope: ${review.outOfScope.length} item(s), listed on the pull request`] : []),
    "The review is evidence for your decision. It is posted on the pull request.",
  ].join("\n");
}

export function reviewCommentBody(review) {
  return [
    review.summary,
    "",
    "| Issue | Acceptance | Evidence |",
    "| --- | --- | --- |",
    ...review.issues.map((issue) => `| ${issue.id} | ${LABEL[issue.status]} | ${issue.evidence.replace(/\|/g, "/")} |`),
    "",
    `Tests: ${review.tests.ok ? "pass" : "fail"}. ${review.tests.summary}`,
    "",
    ...(review.outOfScope.length ? ["Outside the approved scope:", ...review.outOfScope.map((entry) => `- ${entry}`)] : ["Nothing outside the approved scope was found."]),
  ].join("\n");
}

// The most characters of one component's statement a build review reads.
const STATEMENT_MAX = 2000;

// The architecture's own statement for each component, so the reviewer checks
// the build against what the architecture says, not only against the issue.
export function componentStatements(architecture) {
  const text = String(architecture ?? "");
  const heads = [...text.matchAll(/^### (C-\d{3})\b(.*)$/gm)];
  const out = {};
  for (const head of heads) {
    const afterHead = text.slice(head.index + head[0].length);
    const end = afterHead.search(/^#{1,3} /m);
    const body = end < 0 ? afterHead : afterHead.slice(0, end);
    out[head[1]] = `${head[2].trim()}\n${body.trim()}`.trim().slice(0, STATEMENT_MAX);
  }
  return out;
}
