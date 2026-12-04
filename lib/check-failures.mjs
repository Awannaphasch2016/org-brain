// The failed tests of a check, read from the annotations its own job wrote
// (owner, 2026-12-04, option C). A test job's last step
// (scripts/report-test-failures.mjs) turns each failed test into an error
// annotation on the job's check run, plus one summary annotation that holds
// every failure. The agents cannot read the GitHub Actions log, so ISO
// Workflows reads these through the Checks API and puts the names on the
// gate card and in the automatic send-back reason.
//
// Only check runs made by GitHub Actions are read: an annotation can be
// written only by the job itself, so nobody can add one by commenting.

export const SUMMARY_TITLE = "iso-test-failures v1";
export const TRUSTED_APP = "github-actions";

// CD-036: in a project's own repository the platform's workflow reports the
// checks through the platform's GitHub App, so that app's check runs are the
// trusted ones there.
export function trustedApp(client, app) {
  if (!app) return false;
  if (client?.origin && client?.projectId) return `${app}[bot]` === client.identity?.botLogin;
  return app === TRUSTED_APP;
}

function short(text, max) {
  const flat = String(text ?? "").replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

// { total, failed: [{ name, error }], truncated } from a check run's
// annotations, or null when it has none of ours.
export function failuresFromAnnotations(annotations) {
  const list = Array.isArray(annotations) ? annotations : [];
  const summary = list.find((annotation) => annotation?.title === SUMMARY_TITLE);
  if (summary) {
    try {
      const data = JSON.parse(String(summary.message ?? ""));
      if (data?.schema === 1 && Array.isArray(data.failed)) {
        return {
          total: Number.isInteger(data.total) ? data.total : null,
          failed: data.failed.filter((entry) => entry?.name).map((entry) => ({ name: short(entry.name, 300), error: short(entry.error, 300) })),
          truncated: data.truncated === true,
        };
      }
    } catch {
      // Fall back to the one-per-test annotations below.
    }
  }
  const failed = list
    .filter((annotation) => annotation?.annotation_level === "failure" && annotation?.title && annotation.title !== SUMMARY_TITLE)
    .map((annotation) => ({ name: short(String(annotation.title).replace(/^[^:]+:\s*/, ""), 300), error: short(annotation.message, 300) }));
  return failed.length ? { total: null, failed, truncated: false } : null;
}

// The failed tests of one check run, or null.
export async function readCheckFailures(client, run) {
  if (!run?.id || !trustedApp(client, run.app)) return null;
  const annotations = await client.request("GET", `/repos/${client.owner}/${client.repo}/check-runs/${run.id}/annotations?per_page=100`);
  const found = failuresFromAnnotations(annotations);
  return found ? { ...found, url: run.url ?? null } : null;
}

// Adds failures to each item of a readiness result whose check failed or
// finished with failures (lib/readiness.mjs). Never throws: a check whose
// annotations cannot be read keeps its name only.
export async function withCheckFailures(client, result) {
  for (const item of result?.items ?? []) {
    if (!(item.state === "failed" || item.found) || !item.run) continue;
    try {
      const failures = await readCheckFailures(client, item.run);
      if (failures) item.failures = failures;
    } catch {
      // The card and the send-back still name the check.
    }
  }
  return result;
}
