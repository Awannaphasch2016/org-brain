// The refusals and boundaries of starting a project: the id, the uploaded
// terms of reference, what counts as a person's request, and the plan's card.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { namedDefinition, proposeDefinition, requestFrom, setupRequestFrom } from "../lib/onboarding.mjs";
import { planGateSummary, sectionFiveTotal } from "../lib/plan-draft.mjs";
import {
  PROJECT_ID_MAX,
  assessProjectId,
  assessTorUpload,
  closeSetupProject,
  mediaTypeForTorFilename,
  openRejectedStatusPullRequest,
  projectIdAvailable,
  renderStarterProjectYaml,
  slackUserFromUploader,
} from "../lib/project-setup.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";

const INVALID_ID = { ok: false, reason: "invalid project id" };

test("a project id is lower-case letters, digits and hyphens, up to the longest length allowed", () => {
  for (const id of ["a", "0-start", "task-tracker-2", "a".repeat(PROJECT_ID_MAX)]) assert.deepEqual(assessProjectId(id), { ok: true }, id);
  for (const id of ["", "-a", "Demo", "a_b", "a/b", "../a", "a.b", "a b", "a\n", "a".repeat(PROJECT_ID_MAX + 1), null, undefined, 7, ["a"]]) {
    assert.deepEqual(assessProjectId(id), INVALID_ID, JSON.stringify(id));
  }
});

test("an upload of exactly 1 MB is taken; an empty or missing one and text that is not UTF-8 are refused", () => {
  const upload = (bytes) => assessTorUpload({ filename: "TOR.MD", mediaType: "text/markdown", bytes });
  const largest = Buffer.alloc(1_000_000, 0x61);
  assert.deepEqual(upload(largest), { ok: true, text: largest.toString("utf8"), sha256: createHash("sha256").update(largest).digest("hex") });
  assert.deepEqual(upload(Buffer.alloc(0)), { ok: false, reason: "empty file" });
  assert.deepEqual(upload(undefined), { ok: false, reason: "empty file" });
  assert.deepEqual(upload(Uint8Array.from([0x61, 0xff, 0xfe])), { ok: false, reason: "binary file" });
});

test("the media type comes from the end of the file's name only", () => {
  assert.equal(mediaTypeForTorFilename("Scope.MD"), "text/markdown");
  assert.equal(mediaTypeForTorFilename("scope.txt"), "text/plain");
  for (const name of ["scope.md.pdf", "md", "", null, undefined]) assert.equal(mediaTypeForTorFilename(name), null, String(name));
});

test("only a whole slack:<workspace>:<user> value names an uploader", () => {
  assert.equal(slackUserFromUploader("slack:T0TEAM:U0ONE"), "U0ONE");
  assert.equal(slackUserFromUploader("slack:T0TEAM:W0ONE"), "W0ONE");
  for (const value of ["U0ONE", "slack::U0ONE", "slack:T0TEAM:B0BOT", "slack:T0TEAM:U0ONE\n    - U0TWO", "slack:T0:X:U0ONE", null]) {
    assert.equal(slackUserFromUploader(value), null, String(value));
  }
});

test("the starter file quotes the title and pins the company knowledge only at a full commit", () => {
  const render = (extra) => renderStarterProjectYaml({ id: "demo", title: "Demo", uploader: "slack:T0TEAM:U0ONE", uploadedAt: "2026-12-05T00:00:00.000Z", slackFileId: "F1", sourceSha256: "a".repeat(64), mediaType: "text/markdown", ...extra });
  const commit = "b".repeat(40);
  assert.deepEqual(parseSimpleYaml(render({ knowledgeCommit: commit })).companyKnowledge, { commit });
  for (const bad of ["b".repeat(39), "main", `${commit}\nstatus: rejected`]) assert.equal(render({ knowledgeCommit: bad }), render({}), bad);
  assert.ok(render({ title: "Demo\nstatus: rejected" }).split("\n").includes('title: "Demo\\nstatus: rejected"'), "a line break in the title stays inside the title");
});

// A GitHub client that answers from a table of "METHOD path" and records what was asked.
function github(answers) {
  const asked = [];
  return {
    asked,
    owner: "o",
    repo: "r",
    identity: { botLogin: "karant[bot]", kind: "app", label: "karant.ai" },
    async request(method, path) {
      asked.push(`${method} ${path}`);
      const key = `${method} ${path.replace("/repos/o/r", "")}`;
      if (!(key in answers)) throw new Error(`unexpected request: ${key}`);
      return answers[key];
    },
  };
}
const withPulls = (refs, { existing = null, base = "main" } = {}) =>
  github({
    "GET ": { default_branch: base },
    [`GET /contents/projects/demo?ref=${encodeURIComponent(base)}`]: existing,
    "GET /pulls?state=open&per_page=100": refs.map((ref, index) => ({ number: index + 1, head: { ref } })),
  });

test("a project id is taken by a folder on the default branch or by its own open setup or TOR pull request", async () => {
  assert.deepEqual(await projectIdAvailable(withPulls([], { existing: [{ name: "project.yaml" }] }), "demo"), { ok: false, reason: "project id already exists on the default branch" });
  for (const ref of ["setup/demo/1", "tor/demo/1"]) {
    assert.deepEqual(await projectIdAvailable(withPulls(["other", ref]), "demo"), { ok: false, reason: "project id already has an open setup or TOR pull request (#2)" });
  }
  // Another project whose id only starts the same, and other kinds of branches, do not hold it.
  assert.deepEqual(await projectIdAvailable(withPulls(["setup/demo-2/1", "tor/demo2/1", "spec/demo/srs/1"], { base: "release/next" }), "demo"), { ok: true, base: "release/next" });
  await assert.rejects(projectIdAvailable(github({ "GET ": {} }), "demo"), { message: "repository has no default branch" });
});

const pullAnswers = (pull) => ({ "GET /pulls/4": { number: 4, state: "open", ...pull }, "GET /pulls/4/reviews": [], "GET /pulls/4/comments": [], "GET /issues/4/comments": [] });

test("a merged setup pull request is never closed, nor one of a project whose id only starts the same", async () => {
  const cases = [
    [{ merged: true, head: { ref: "setup/demo/1" } }, "refusing to close a merged setup pull request"],
    [{ head: { ref: "setup/demo-2/1" } }, "refusing to close a pull request that is not this project's setup"],
    [{}, "refusing to close a pull request that is not this project's setup"],
  ];
  for (const [pull, message] of cases) {
    const client = github(pullAnswers(pull));
    await assert.rejects(closeSetupProject(client, { projectId: "demo", pullNumber: 4 }), { message });
    assert.deepEqual(client.asked.filter((entry) => !entry.startsWith("GET ")), []);
  }
});

test("a rejection with a bad id or stamp asks GitHub nothing, and one that cannot be verified writes nothing", async () => {
  const input = { projectId: "demo", pullNumber: 4, stamp: "20261205T000000Z", allowedUserIds: ["U0ONE"], signingSecret: "test" };
  const silent = github({});
  await assert.rejects(openRejectedStatusPullRequest(silent, { ...input, projectId: "../demo" }), { message: "invalid project id" });
  await assert.rejects(openRejectedStatusPullRequest(silent, { ...input, stamp: "20261205" }), { message: "invalid setup stamp: 20261205" });
  assert.deepEqual(silent.asked, []);

  await assert.rejects(openRejectedStatusPullRequest(github(pullAnswers({})), input), { message: "the pull request has no head commit" });
  const nobody = github(pullAnswers({ head: { sha: "a".repeat(40) } }));
  nobody.identity = null;
  await assert.rejects(openRejectedStatusPullRequest(nobody, input), { message: "refusing to read a gate decision without a GitHub identity" });
  assert.deepEqual(nobody.asked.filter((entry) => !entry.startsWith("GET ")), []);
});

test("a message without text proposes and names nothing; a mention with a display name is not part of the text", () => {
  assert.deepEqual(proposeDefinition(), { key: null, reason: null });
  assert.equal(namedDefinition(null), null);
  assert.deepEqual(proposeDefinition({ text: "<@U0BOT|demo> new project" }), { key: null, reason: null }, "the app's own name proposes nothing");
  assert.equal(namedDefinition("<@U0BOT|karant> ISO: a tracker"), "iso");
});

test("a person's request skips empty entries and the app's messages, and keeps files sent without text", () => {
  const file = { id: "F1", name: "brief.md" };
  const messages = [null, { ts: "1.0", user: "U1", text: "<@U0BOT>", files: [file] }, { ts: "2.0", user: "U1", text: "card", isBot: true, files: [{ id: "F2" }] }, { ts: "3.0", user: "U2", text: "  A page.  \n\n\n\nFor phones.  " }];
  assert.deepEqual(requestFrom(messages), { text: "A page.\n\nFor phones.", files: [file] });
  assert.deepEqual(requestFrom(undefined), { text: "", files: [] });
  assert.deepEqual(setupRequestFrom(messages, { user: ["U1", "U2"], after: "1.0" }), { text: "A page.\n\nFor phones.", files: [], firstTs: "3.0", count: 1 });
  assert.deepEqual(setupRequestFrom(null, { user: "U1" }), { text: "", files: [], firstTs: null, count: 0 });
  assert.deepEqual(setupRequestFrom(messages), { text: "", files: [], firstTs: null, count: 0 }, "without a person, nobody's messages count");
});

test("the plan's card counts each cycle once and only the scope items the terms of reference have", () => {
  const plan = "I-001 I-001 I-002\nIS-001 IS-001 IS-009\n## 5. Economic evaluation\n| Cycle | Days |\n| --- | --- |\n| **Total** | |\n";
  assert.equal(planGateSummary({ plan, tor: "IS-001 IS-002 IS-002", elicitationLog: "" }), "Validation: fail\nCycles: 2\nIS coverage: 1/2\nSection 5 total person-days: not set");
  assert.equal(sectionFiveTotal(null), null);
  assert.equal(sectionFiveTotal("## 5. Economic evaluation\n| Subtotal | 3 |\n| TOTAL | 1 | 8 |\n"), "8", "a subtotal is not the total");
});
