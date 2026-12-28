// The verification result that the project check (scripts/project-verify.mjs,
// job "verify") posts on a pull request, and how agents read it back. It is
// evidence for the Tester, the Acceptance Evaluator, and the approver: the
// product built, started, and walked through its scenarios in real browsers.
// This file imports nothing, so a workflow body may use it.
export const VERIFICATION_MARKER = "iso-verification";
const MARKER = /<!-- iso-verification sha=([0-9a-f]{7,40}) -->/;
const DATA = /<!-- iso-verification-data ([A-Za-z0-9+/=]+) -->/;

function encode(value) {
  return Buffer.from(JSON.stringify(value), "utf8").toString("base64");
}

function decode(text) {
  return JSON.parse(Buffer.from(text, "base64").toString("utf8"));
}

export function renderVerificationComment(data, summaryMarkdown) {
  const reports = Array.isArray(data?.reports) ? data.reports : [];
  const compact = {
    commit: data?.commit ?? "",
    runUrl: data?.runUrl ?? "",
    reports: reports.map((report) => ({
      project: report.project,
      status: report.status,
      reason: report.reason ?? "",
      results: (report.results ?? []).map((result) => ({
        id: result.id,
        title: result.title,
        criteria: result.criteria ?? [],
        browser: result.browser,
        size: result.size,
        ...(result.now ? { now: result.now } : {}),
        ok: result.ok,
        failed: result.checks.filter((entry) => !entry.ok).map((entry) => entry.label),
        passed: result.checks.filter((entry) => entry.ok).length,
        error: result.error ?? null,
        video: result.video ?? null,
      })),
    })),
  };
  return [
    `<!-- iso-verification sha=${compact.commit} -->`,
    `<!-- iso-verification-data ${encode(compact)} -->`,
    "**Verification by the project check** (built, started, and walked through in real browsers). Evidence only: the approver decides on the gate card.",
    "",
    String(summaryMarkdown ?? "").trim(),
  ].join("\n");
}

// The result a comment carries, or null when it carries none that can be read.
export function parseVerificationComment(body) {
  const text = String(body ?? "");
  const marker = text.match(MARKER);
  const data = text.match(DATA);
  if (!marker || !data) return null;
  try {
    const result = decode(data[1]);
    return Array.isArray(result?.reports) ? { sha: marker[1], ...result } : null;
  } catch {
    return null;
  }
}

// The result for one project at one commit: the latest matching comment wins.
export function verificationFor(comments, { projectId, headSha }) {
  const found = (comments ?? [])
    .map((comment) => parseVerificationComment(comment?.body))
    .filter((parsed) => parsed && headSha && String(headSha).startsWith(parsed.sha));
  const latest = found.at(-1);
  if (!latest) return null;
  const report = latest.reports.find((entry) => entry.project === projectId);
  return report ? { ...report, commit: latest.commit, runUrl: latest.runUrl } : null;
}

const SIZE = { desktop: "", phone: " (phone)" };

// What the approver sees on a gate card.
export function verificationNote(report, { pending = false } = {}) {
  if (pending) return "Verification on GitHub: still running when this card was made. The result will be on the pull request.";
  if (!report) return "Verification on GitHub: no result for this commit. Check the pull request before approving.";
  if (report.status === "not-applicable") return `Verification on GitHub: not applicable (${report.reason}).`;
  const runs = report.results ?? [];
  const passed = runs.filter((result) => result.ok).length;
  const lines = [`Verification on GitHub: ${report.status}, ${passed} of ${runs.length} scenario runs passed${report.reason ? ` (${report.reason})` : ""}`];
  for (const result of runs.filter((entry) => !entry.ok).slice(0, 8)) {
    lines.push(`• ${result.id} ${result.browser}${SIZE[result.size] ?? ""}: ${[...result.failed, ...(result.error ? [result.error] : [])].join("; ").slice(0, 240)}`);
  }
  if (report.runUrl) lines.push(`Videos: ${report.runUrl}`);
  return lines.join("\n");
}
