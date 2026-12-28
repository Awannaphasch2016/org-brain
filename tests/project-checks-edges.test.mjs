// Asking for a project repository's checks: refusals, failures and timing
// boundaries (lib/project-checks.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { checksNeedRequest, checksStalledNote, inProjectRepository, requestProjectChecks, requestProjectChecksQuietly, STALE_MS, UNSEEN_MS, WATCH_MS } from "../lib/project-checks.mjs";

const NOW = Date.parse("2026-12-04T12:00:00Z");
const SHA = "ab".repeat(20);

function projectClient(request) {
  return { owner: "Karant-ai", repo: "demo", projectId: "demo", origin: { owner: "o", repo: "r", request } };
}
const running = (name, ageMs) => ({ name, state: "running", run: { startedAt: new Date(NOW - ageMs).toISOString() } });

test("only a client with both an origin and a project works in a project's repository", () => {
  assert.equal(inProjectRepository({ origin: {}, projectId: "demo" }), true);
  assert.equal(inProjectRepository({ origin: {} }), false);
  assert.equal(inProjectRepository({ projectId: "demo" }), false);
  assert.equal(inProjectRepository(null), false);
});

test("a value that is not a full commit id is refused before anything is sent", async () => {
  const sent = [];
  const client = projectClient(async (...call) => { sent.push(call); });
  for (const sha of [undefined, null, "", "main", "a".repeat(39), "a".repeat(41), `${"a".repeat(40)}\n`, "g".repeat(40)]) {
    await assert.rejects(requestProjectChecks(client, { sha }), { message: "checks were requested without a commit" });
  }
  assert.deepEqual(sent, []);
});

test("the commit id is sent in lower case, with no branch when none is given", async () => {
  const sent = [];
  const client = projectClient(async (method, path, options) => { sent.push(options.body.client_payload); });
  assert.equal(await requestProjectChecks(client, { sha: SHA.toUpperCase() }), true);
  assert.deepEqual(sent, [{ owner: "Karant-ai", repo: "demo", projectId: "demo", sha: SHA, branch: null }]);
});

test("the quiet request logs a failure and answers false, also with no target at all", async () => {
  const logged = [];
  const log = (line) => logged.push(line);
  const broken = projectClient(async () => { throw new Error("rate limited"); });
  assert.equal(await requestProjectChecksQuietly(broken, { sha: SHA }, log), false);
  assert.equal(await requestProjectChecksQuietly(broken, undefined, log), false);
  assert.equal(logged[0], `[project-checks] Karant-ai/demo ${SHA}: rate limited`);
  assert.equal(logged.length, 2);
  assert.equal(await requestProjectChecksQuietly(projectClient(async () => ({})), { sha: SHA }, log), true);
  assert.equal(logged.length, 2, "a request that went out logs nothing");
});

test("a card with none of the reported checks, or an unknown age, asks for nothing and warns of nothing", () => {
  const unseen = [{ name: "check", state: "missing", run: null }];
  for (const [items, cardAgeMs] of [[null, UNSEEN_MS], [[], UNSEEN_MS], [[{ name: "review", run: null }], UNSEEN_MS], [unseen, NaN], [unseen, undefined]]) {
    assert.equal(checksNeedRequest(items, { cardAgeMs, now: NOW }), false);
    assert.equal(checksStalledNote(items, { cardAgeMs, now: NOW }), null);
  }
});

test("one check stuck past the limit is enough; a finished one or one with no start time is not", () => {
  const done = { ...running("check", 2 * STALE_MS), state: "passed" };
  const noStart = { name: "verify", state: "running", run: {} };
  const at = { cardAgeMs: 2 * STALE_MS, now: NOW };
  assert.equal(checksNeedRequest([done, noStart], at), false);
  assert.equal(checksStalledNote([done, noStart], at), null);
  assert.equal(checksNeedRequest([done, running("project", STALE_MS - 1)], at), false);
  assert.equal(checksStalledNote([done, running("project", STALE_MS - 1)], at), null);
  assert.equal(checksNeedRequest([done, running("project", STALE_MS)], at), true);
  assert.match(checksStalledNote([done, running("project", STALE_MS)], at), /for over 75 minutes/);
  // Asked once per watch run's width: the next watch run leaves it alone, while the warning stays.
  assert.equal(checksNeedRequest([done, running("project", STALE_MS + WATCH_MS)], at), false);
  assert.match(checksStalledNote([done, running("project", STALE_MS + WATCH_MS)], at), /for over 75 minutes/);
});
