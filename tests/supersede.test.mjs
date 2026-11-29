import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { closeSupersededPullRequest, GithubClient } from "../lib/github.mjs";

function client(pulls) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    const method = String(init.method ?? "GET").toUpperCase();
    const { pathname } = new URL(url);
    calls.push(`${method} ${pathname}`);
    const number = Number(pathname.match(/\/(?:pulls|issues)\/(\d+)/)?.[1]);
    const pull = pulls[number];
    const json = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
    if (method === "GET" && pathname.endsWith(`/pulls/${number}`)) return pull ? json(pull) : json({ message: "Not Found" }, 404);
    if (method === "POST" && pathname.endsWith(`/issues/${number}/comments`)) return json({ id: 1 });
    if (method === "PATCH" && pathname.endsWith(`/pulls/${number}`)) return json({ state: "closed" });
    return json({ message: "unhandled" }, 500);
  };
  return { calls, github: new GithubClient({ fetchImpl, token: "t", owner: "o", repo: "r" }) };
}

test("a superseded pull request is closed with a pointer to its replacement", async () => {
  const { calls, github } = client({ 81: { number: 81, state: "open", merged: false, head: { ref: "project-plan/demo/20261129T000000Z" } } });
  const result = await closeSupersededPullRequest(github, { pullNumber: 81, newPullNumber: 88, branchPrefix: "project-plan/demo/" });
  assert.equal(result.status, "closed");
  assert.deepEqual(calls.slice(1), ["POST /repos/o/r/issues/81/comments", "PATCH /repos/o/r/pulls/81"]);
});

test("a supersede never closes another project's, another step's, or a merged pull request", async () => {
  const { calls, github } = client({
    5: { number: 5, state: "open", merged: false, head: { ref: "tor/other/20261129T000000Z" } },
    6: { number: 6, state: "closed", merged: true, head: { ref: "project-plan/demo/20261129T000000Z" } },
    7: { number: 7, state: "closed", merged: false, head: { ref: "project-plan/demo/20261129T000000Z" } },
  });
  assert.equal((await closeSupersededPullRequest(github, { pullNumber: 5, newPullNumber: 9, branchPrefix: "project-plan/demo/" })).status, "refused");
  assert.equal((await closeSupersededPullRequest(github, { pullNumber: 6, newPullNumber: 9, branchPrefix: "project-plan/demo/" })).status, "refused");
  assert.equal((await closeSupersededPullRequest(github, { pullNumber: 7, newPullNumber: 9, branchPrefix: "project-plan/demo/" })).status, "already-closed");
  assert.equal((await closeSupersededPullRequest(github, { pullNumber: 404, newPullNumber: 9, branchPrefix: "project-plan/demo/" })).status, "failed");
  assert.equal((await closeSupersededPullRequest(github, { pullNumber: null, newPullNumber: 9, branchPrefix: "x/" })).status, "none");
  assert.equal(calls.some((call) => call.startsWith("PATCH")), false);
});

test("TOR, plan, and SRS revisions open the new pull request before closing the old one", async () => {
  // The old order closed the old pull request first, so a failed open left
  // the step with nothing to approve.
  const sources = {
    tor: await readFile(new URL("../lib/tor-draft.mjs", import.meta.url), "utf8"),
    plan: await readFile(new URL("../lib/plan-draft.mjs", import.meta.url), "utf8"),
    srs: await readFile(new URL("../lib/github.mjs", import.meta.url), "utf8").then((text) => text.slice(text.indexOf("export async function createSrsPullRequest"))),
  };
  for (const [name, source] of Object.entries(sources)) {
    assert.doesNotMatch(source, /closePullRequest\(client, input\.supersededPullNumber\)/, name);
    const opened = source.search(/openReviewedPullRequest\(client|openPull\(client/);
    const closed = source.indexOf("closeSupersededPullRequest(client");
    assert.ok(opened > 0 && closed > opened, name);
  }
});
