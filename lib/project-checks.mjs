// CD-036: a project that has its own repository is checked from the
// platform's repository, so nothing of the platform is copied into the
// project's repository. After a commit on a pull request there, karant.ai
// asks the platform's GitHub Actions to check that commit
// (.github/workflows/project-repo-ci.yml), and the workflow reports its
// results onto the commit as check runs. This file imports nothing.

export const CHECK_EVENT = "project-check";

// The checks the workflow reports onto a project repository's commit.
export const REPORTED_CHECKS = Object.freeze(["check", "project", "verify"]);

// Whether a client works in a project's own repository (lib/project-home.mjs).
export function inProjectRepository(client) {
  return Boolean(client?.origin && client?.projectId);
}

// Asks for the checks of one commit. Returns whether a request was sent.
export async function requestProjectChecks(client, { sha, branch = null }) {
  if (!inProjectRepository(client)) return false;
  if (typeof sha !== "string" || !/^[0-9a-f]{40}$/i.test(sha)) throw new Error("checks were requested without a commit");
  const origin = client.origin;
  await origin.request("POST", `/repos/${origin.owner}/${origin.repo}/dispatches`, {
    body: {
      event_type: CHECK_EVENT,
      client_payload: { owner: client.owner, repo: client.repo, projectId: client.projectId, sha: sha.toLowerCase(), branch },
    },
  });
  return true;
}

// The same, never throwing: a commit that is already made is not failed by a
// request that did not go out. The readiness watch asks again
// (lib/readiness-watch.mjs).
export async function requestProjectChecksQuietly(client, target, log = console.error) {
  try {
    return await requestProjectChecks(client, target);
  } catch (error) {
    log(`[project-checks] ${client?.owner}/${client?.repo} ${target?.sha}: ${error instanceof Error ? error.message : "failed"}`);
    return false;
  }
}

// Whether a card's checks must be asked for again: none of them ever showed
// up (the request did not arrive), or they have shown as running for longer
// than any run takes (the run died before reporting).
// items: a readiness result's items (lib/readiness.mjs).
export const UNSEEN_MS = 10 * 60_000;
export const STALE_MS = 75 * 60_000;

// How often a request is repeated. Live 2026-12-08 (issue #380): with a
// broken key every check run failed before reporting, and the phase watch,
// which runs every 2 minutes, asked again each time: 751 failed runs. Now a
// late check is asked for once every 10 minutes for the first hour, then
// once an hour, so a fixed key is still picked up without a click.
export const WATCH_MS = 2 * 60_000;
export const SLOW_AFTER_MS = 60 * 60_000;
function dueNow(sinceMs) {
  if (!Number.isFinite(sinceMs) || sinceMs < 0) return false;
  const every = sinceMs < SLOW_AFTER_MS ? UNSEEN_MS : SLOW_AFTER_MS;
  return sinceMs % every < WATCH_MS;
}

// The items of the checks the workflow reports.
function reportedItems(items) {
  return (items ?? []).filter((item) => REPORTED_CHECKS.includes(item?.name));
}

// How long a check has shown as running, or NaN when it is not running or
// its start is unknown; every comparison with NaN is false.
function runningMs(item, now) {
  if (item.state !== "running" || !item.run) return NaN;
  return now - Date.parse(item.run.startedAt ?? "");
}

export function checksNeedRequest(items, { cardAgeMs, now = Date.now() }) {
  const ours = reportedItems(items);
  if (ours.length === 0) return false;
  if (ours.every((item) => !item.run)) return Number.isFinite(cardAgeMs) && dueNow(cardAgeMs - UNSEEN_MS);
  return ours.some((item) => dueNow(runningMs(item, now) - STALE_MS));
}

// What the card says while its checks have not reported for too long
// (issue #360: a setup card said "Checks running" for 11+ minutes with no
// hint). null while nothing is late. The text stays the same from one watch
// run to the next, so the card is edited once.
export function checksStalledNote(items, { cardAgeMs, now = Date.now() }) {
  const ours = reportedItems(items);
  if (ours.length === 0) return null;
  const admin = 'If this does not change, an organization admin should open the platform repository\'s "Project repository checks" run on GitHub Actions.';
  if (ours.every((item) => !item.run)) {
    if (!(Number.isFinite(cardAgeMs) && cardAgeMs >= UNSEEN_MS)) return null;
    return `:warning: The checks have not started after ${UNSEEN_MS / 60_000} minutes. karant.ai has asked for them again. ${admin}`;
  }
  const stale = ours.some((item) => runningMs(item, now) >= STALE_MS);
  return stale ? `:warning: A check has shown as running for over ${STALE_MS / 60_000} minutes, longer than any run takes. karant.ai has asked for it again. ${admin}` : null;
}
