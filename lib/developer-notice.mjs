// L-111: where a failure is reported to the developers.
//
// Owner, 2026-12-06: the destination is a placeholder for now. Until the
// owner names one (a developers' channel, an issue tracker), the report is
// kept on the pull request it is about and written to the log. Everything
// that reports a failure calls notifyDevelopers, so naming the destination
// later changes this file only.
import { commentOnPullRequest } from "./github.mjs";

export const REPORT_KIND = "factory-delivery-report";

export function renderReport(report) {
  const error = report.error?.code ? `\`${report.error.code}\`${report.error.detail ? `: ${report.error.detail}` : ""}` : "not recorded";
  const lines = [
    `**${report.what}**${report.auto ? " (reported automatically: the thread could not be told)" : ""}`,
    "",
    `- Project: \`${report.projectId}\``,
    `- Step and commit: ${report.step}, commit \`${String(report.headSha).slice(0, 7)}\`, pull request #${report.pr}`,
    `- Slack's answer: ${error}`,
    `- Attempts: ${report.attempts ?? "not recorded"} of ${report.of}`,
    ...(report.problems?.length ? [`- Local check: ${report.problems.map((problem) => `block ${problem.block + 1} (${problem.type}) ${problem.part} is ${problem.size} of ${problem.limit}`).join("; ")}`] : []),
    `- Thread: ${report.thread ?? "not known"}`,
    `- Reported by: ${report.reportedBy ? `Slack user ${report.reportedBy}` : "the workflow"}, ${report.at}`,
    `- Gate: ${report.gate}`,
    "",
    `<!-- ${REPORT_KIND} v1 -->`,
    "```json",
    JSON.stringify({ schema: 1, kind: REPORT_KIND, ...report }),
    "```",
    "",
  ];
  return lines.join("\n");
}

// -> { where, url }
export async function notifyDevelopers(report, { client, comment = commentOnPullRequest, log = console.error } = {}) {
  log(`[developer-notice] ${report.what} project=${report.projectId} pr=${report.pr} error=${report.error?.code ?? "unknown"} thread=${report.thread ?? "unknown"}`);
  if (!client) return { where: "log", url: null };
  const posted = await comment(client, report.pr, renderReport(report));
  return { where: "pull-request", url: posted?.html_url ?? null };
}
