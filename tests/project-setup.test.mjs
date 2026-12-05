import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { assessProjectFormat } from "../lib/baseline.mjs";
import { buildDecision, renderDecisionComment } from "../lib/gate-decision.mjs";
import { GithubClient, openReviewedPullRequest } from "../lib/github.mjs";
import { ensureSrsPlanFields, ensureSrsReviewFields, EMPTY_PROJECT_PLAN_BLOCK, flagSrsForNewPlan } from "../lib/plan-yaml.mjs";
import { parseSimpleYaml, setYamlPath } from "../lib/project-yaml.mjs";
import { recordingYamlIssue } from "../lib/recording-pr.mjs";
import {
  assessTorUpload,
  closeSetupProject,
  createProjectSetup,
  findDuplicateSetup,
  loadSlackUpload,
  openRejectedStatusPullRequest,
  renderStarterProjectYaml,
  resolveSlackAttachmentPath,
  starterYamlAcceptsWrites,
  torFingerprint,
} from "../lib/project-setup.mjs";
import { assessWrite } from "../lib/write-policy.mjs";
import { IDENTITY, pullFixture } from "./gate-harness.mjs";

const ANAK = "U0CFRUV378D";
const SECRET = "test-signing-secret";
const STAMP = "20261114T090000Z";
const HEAD = "a".repeat(40);
const UPLOADER = `slack:T0TEAM:${ANAK}`;

test("a taken project id gets a free random numeric suffix instead of blocking setup", async () => {
  // Owner's request, 2026-11-29: a name conflict must not block a new project.
  const onMain = setupClient({ directory: true });
  const renamed = await createProjectSetup(onMain.client, setupInput({ random: () => 0.5 }));
  assert.equal(renamed.renamed, true);
  assert.equal(renamed.requestedProjectId, "demo");
  assert.equal(renamed.projectId, "demo-5500");
  assert.match(renamed.projectYaml, /^id: demo-5500$/m);
  assert.equal(renamed.branch, `setup/demo-5500/${STAMP}`);
  assert.match(JSON.stringify(renamed.card), /demo-5500/);

  const openPull = setupClient({ openPulls: [{ number: 76, head: { ref: "setup/demo/20261129T082304Z" } }] });
  const again = await createProjectSetup(openPull.client, setupInput({ random: () => 0 }));
  assert.equal(again.projectId, "demo-1000");
  assert.match(again.renameReason, /open setup or TOR pull request \(#76\)/);

  // A leftover branch from a closed attempt does not take the id.
  const leftover = setupClient({ refs: [{ ref: "refs/heads/setup/demo/old" }] });
  const kept = await createProjectSetup(leftover.client, setupInput());
  assert.equal(kept.projectId, "demo");
  assert.equal(kept.renamed, false);
});

test("a generated suffix that is also taken is never used", async () => {
  const { chooseProjectId } = await import("../lib/project-setup.mjs");
  const taken = new Set(["demo", "demo-1000"]);
  const json = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
  const client = new GithubClient({
    token: "t",
    owner: "o",
    repo: "r",
    fetchImpl: async (url) => {
      const { pathname } = new URL(url);
      if (pathname === "/repos/o/r") return json({ default_branch: "main" });
      if (pathname === "/repos/o/r/pulls") return json([]);
      const id = decodeURIComponent(pathname.split("/contents/projects/")[1] ?? "");
      return taken.has(id) ? json([{ type: "file", name: "project.yaml" }]) : json({ message: "Not Found" }, 404);
    },
  });
  const rolls = [0, 0, 0.25];
  const chosen = await chooseProjectId(client, "demo", { random: () => rolls.shift() });
  assert.equal(chosen.projectId, "demo-3250");
  await assert.rejects(() => chooseProjectId(client, "demo", { random: () => 0, attempts: 3 }), /no free project id near demo/);
  const long = "a".repeat(48);
  taken.add(long);
  const trimmed = await chooseProjectId(client, long, { random: () => 0.5 });
  assert.equal(trimmed.projectId, `${"a".repeat(43)}-5500`);
  assert.equal(trimmed.projectId.length, 48, "the suffix keeps the id within the length limit");
});

test("binary/oversize/wrong-type file refused", () => {
  assert.equal(assessTorUpload({ filename: "tor.pdf", mediaType: "application/pdf", bytes: Buffer.from("hello") }).reason, "wrong file type");
  assert.equal(
    assessTorUpload({ filename: "tor.md", mediaType: "text/plain", bytes: Buffer.from("# TOR\n") }).reason,
    "wrong file type",
  );
  assert.equal(
    assessTorUpload({ filename: "tor.md", mediaType: "text/markdown", bytes: Buffer.concat([Buffer.from("# TOR"), Buffer.from([0])]) }).reason,
    "binary file",
  );
  assert.equal(
    assessTorUpload({ filename: "tor.md", mediaType: "text/markdown", bytes: Buffer.alloc(1_000_001, 0x61) }).reason,
    "file is larger than 1 MB",
  );
  assert.equal(assessTorUpload({ filename: "tor.txt", mediaType: "text/plain", bytes: Buffer.from("plain\n") }).ok, true);
});

test("starter yaml parses and contains every key setYamlPath needs", () => {
  const yaml = renderStarterProjectYaml({
    id: "demo",
    title: "Demo",
    uploader: UPLOADER,
    uploadedAt: "2026-11-14T09:00:00.000Z",
    slackFileId: "F123",
    sourceSha256: "ab".repeat(32),
    mediaType: "text/markdown",
  });
  const parsed = parseSimpleYaml(yaml);
  assert.equal(parsed.status, "active");
  assert.equal(parsed.tor.status, "none");
  assert.equal(parsed.authorization.allowedSlackUserIds[0], ANAK);
  assert.equal(parsed.intake.source.path, "intake/tor-source.md");
  const written = starterYamlAcceptsWrites(yaml);
  assert.equal(written.tor.baseline.sha256, "value");
  assert.equal(written.srs.baseline.sourceTorCommit, "value");
  assert.equal(written.architecture.baseline.sourceSrsCommit, "value");
  assert.equal(written.intake.setupPullRequest, 1);
  assert.equal(written.projectPlan.baseline.sourceTorCommit, "value");
  assert.equal(written.srs.review.required, "value");
  assert.equal(written.planning.baseline.sourceArchCommit, "value");
  assert.equal(written.implementation.baseline.approvedBy, "value");
  assert.equal(written.release.deployed, "value");
});

test("starter contains every document block in the empty state", () => {
  const sourceSha256 = "ab".repeat(32);
  const uploadedAt = "2026-11-14T09:00:00.000Z";
  const yaml = renderStarterProjectYaml({
    id: "demo",
    title: "Demo",
    uploader: UPLOADER,
    uploadedAt,
    slackFileId: "F123",
    sourceSha256,
    mediaType: "text/markdown",
  });
  assert.equal(/[{}\[\]]/.test(yaml), false);
  const planStart = yaml.indexOf("projectPlan:");
  assert.equal(yaml.slice(planStart, yaml.indexOf("srs:")), EMPTY_PROJECT_PLAN_BLOCK);
  const parsed = parseSimpleYaml(yaml);
  assert.deepEqual(Object.keys(parsed), [
    "id",
    "title",
    "status",
    "workflowDefinition",
    "intake",
    "tor",
    "projectPlan",
    "srs",
    "architecture",
    "planning",
    "implementation",
    "testing",
    "uat",
    "release",
    "closure",
    "authorization",
  ]);
  assert.deepEqual(parsed, {
    id: "demo",
    title: "Demo",
    status: "active",
    workflowDefinition: "iso",
    intake: {
      source: {
        path: "intake/tor-source.md",
        sha256: sourceSha256,
        mediaType: "text/markdown",
        uploadedBy: UPLOADER,
        uploadedAt,
        slackFileId: "F123",
      },
      setupPullRequest: null,
    },
    tor: {
      path: "docs/tor.md",
      status: "none",
      pullRequest: null,
      branch: null,
      baseline: { mergeCommit: null, approvedAt: null, approvedBy: null, sha256: null },
    },
    projectPlan: {
      path: "docs/project-plan.md",
      status: "none",
      pullRequest: null,
      branch: null,
      baseline: {
        mergeCommit: null,
        approvedAt: null,
        approvedBy: null,
        sha256: null,
        sourceTorCommit: null,
      },
    },
    srs: {
      path: "docs/srs.md",
      status: "none",
      pullRequest: null,
      branch: null,
      baseline: {
        mergeCommit: null,
        approvedAt: null,
        approvedBy: null,
        sha256: null,
        sourceTorCommit: null,
        sourcePlanCommit: null,
        sourcePlanSha256: null,
      },
      review: {
        required: false,
        reason: null,
        flaggedAt: null,
        previousSourcePlanCommit: null,
        newPlanCommit: null,
      },
    },
    architecture: {
      path: "docs/architecture.md",
      status: "none",
      pullRequest: null,
      branch: null,
      baseline: {
        mergeCommit: null,
        approvedAt: null,
        approvedBy: null,
        sha256: null,
        sourceSrsCommit: null,
      },
    },
    planning: {
      path: "docs/feature-issues.md",
      status: "none",
      pullRequest: null,
      branch: null,
      baseline: {
        mergeCommit: null,
        approvedAt: null,
        approvedBy: null,
        sha256: null,
        sourceArchCommit: null,
      },
    },
    implementation: {
      path: "docs/implementation-report.md",
      status: "none",
      pullRequest: null,
      branch: null,
      baseline: { mergeCommit: null, approvedAt: null, approvedBy: null, sha256: null, sourcePlanningCommit: null },
    },
    testing: {
      path: "docs/test-report.md",
      status: "none",
      pullRequest: null,
      baseline: { mergeCommit: null, approvedAt: null, approvedBy: null, sha256: null, sourceImplementationCommit: null },
    },
    uat: {
      path: "docs/uat-report.md",
      status: "none",
      pullRequest: null,
      baseline: { mergeCommit: null, approvedAt: null, approvedBy: null, sha256: null, sourceTestingCommit: null },
    },
    release: {
      path: "docs/release-verification.md",
      status: "none",
      pullRequest: null,
      branch: null,
      deployed: false,
      baseline: { mergeCommit: null, approvedAt: null, approvedBy: null, sha256: null, sourceUatCommit: null },
    },
    closure: {
      path: "docs/closure-report.md",
      status: "none",
      pullRequest: null,
      baseline: { mergeCommit: null, approvedAt: null, approvedBy: null, sha256: null, sourceReleaseCommit: null },
    },
    authorization: { allowedSlackUserIds: [ANAK] },
  });
  assert.equal(recordingYamlIssue(yaml), null);
  assert.equal(assessProjectFormat(parsed).ok, true);
  assert.equal(ensureSrsPlanFields(yaml), yaml);
  assert.equal(ensureSrsReviewFields(yaml), yaml);
  const approved = setYamlPath(yaml, "srs.status", "approved");
  const flagged = flagSrsForNewPlan(approved, {
    newPlanCommit: "a".repeat(40),
    flaggedAt: "2026-11-16T00:00:00.000Z",
  });
  assert.equal(flagged.flagged, true);
  assert.equal(flagged.yaml.split("\n").length, approved.split("\n").length);
  assert.equal(parseSimpleYaml(flagged.yaml).srs.review.newPlanCommit, "a".repeat(40));
});

test("setup reads Slack attachment bytes and refuses a path outside the attachment store", () => {
  const bytes = Buffer.from("# TOR\n\nIn scope.\n");
  const loaded = loadSlackUpload({
    attachmentPath: "/workspace/.eve/attachments/abc123/tor.md",
    bytes,
  });
  assert.equal(loaded.ok, true);
  assert.equal(loaded.slackFileId, "attachment:abc123");
  assert.equal(loaded.mediaType, "text/markdown");
  assert.equal(loaded.text, bytes.toString("utf8"));
  assert.equal(resolveSlackAttachmentPath("/workspace/.eve/attachments/abc123/../../etc/passwd").ok, false);
  assert.equal(resolveSlackAttachmentPath("projects/demo/docs/tor.md").ok, false);
  assert.equal(resolveSlackAttachmentPath("/workspace/.eve/attachments/abc123/tor.pdf").ok, true);
  assert.equal(
    loadSlackUpload({ attachmentPath: "/workspace/.eve/attachments/abc123/tor.pdf", bytes }).reason,
    "wrong file type",
  );
  const source = readFileSync(new URL("../agents/tor/agent/tools/create_project.ts", import.meta.url), "utf8");
  assert.equal(source.includes("contentBase64"), false);
  assert.match(source, /readBinaryFile/);
  assert.match(source, /loadSlackUpload/);
});

test("uploader not in allowlist refused", async () => {
  let fetched = false;
  const client = {
    owner: "o",
    repo: "r",
    async request() {
      fetched = true;
      throw new Error("fetched");
    },
  };
  await assert.rejects(
    () => createProjectSetup(client, setupInput({ userId: "UOTHER" })),
    /allowlist/,
  );
  assert.equal(fetched, false);
});

test("task-tracker-lite can be created", async () => {
  const harness = setupClient();
  const opened = await createProjectSetup(harness.client, setupInput({ projectId: "task-tracker-lite" }));
  assert.equal(opened.branch, `setup/task-tracker-lite/${STAMP}`);
  assert.equal(opened.merged, false);
  const tree = harness.state.trees[0].tree.map((entry) => entry.path).sort();
  assert.deepEqual(tree, [
    "projects/task-tracker-lite/intake/tor-source.md",
    "projects/task-tracker-lite/open-items.md",
    "projects/task-tracker-lite/project.yaml",
  ]);
  assert.match(harness.state.pulls[0].body, /project\.yaml/);
  assert.match(harness.state.pulls[0].body, /intake\/tor-source\.md/);
  assert.match(harness.state.pulls[0].body, /Nothing is merged by the agent/);
  const actions = opened.card.blocks.find((block) => block.type === "actions").elements.map((element) => element.action_id);
  assert.deepEqual(actions, ["gate:approve", "gate:reject"]);
  assert.match(opened.card.blocks[0].text.text, /^Project setup: ready for your decision/);
});

test("setup PR contains project.yaml, the TOR source, and the open-items register", async () => {
  const harness = setupClient();
  const opened = await createProjectSetup(harness.client, setupInput());
  assert.equal(opened.branch, `setup/demo/${STAMP}`);
  assert.equal(opened.merged, false);
  const tree = harness.state.trees[0].tree.map((entry) => entry.path).sort();
  assert.deepEqual(tree, [
    "projects/demo/intake/tor-source.md",
    "projects/demo/open-items.md",
    "projects/demo/project.yaml",
  ]);
  const actions = opened.card.blocks.find((block) => block.type === "actions").elements.map((element) => element.action_id);
  assert.deepEqual(actions, ["gate:approve", "gate:reject"]);
  await closeSetupProject(harness.client, { projectId: "demo", pullNumber: opened.number });
  assert.equal(harness.state.merges.length, 0);
  assert.equal(harness.state.closes, 1);
});

test("intake source is immutable after setup", async () => {
  assert.equal(assessWrite("projects/demo/intake/tor-source.md").allowed, false);
  const harness = setupClient({ files: { "projects/demo/intake/tor-source.md": "sha-intake" } });
  const client = new GithubClient({
    fetchImpl: harness.fetchImpl,
    token: "test-token",
    owner: "o",
    repo: "r",
  });
  await assert.rejects(
    () =>
      openReviewedPullRequest(client, {
        projectId: "demo",
        baseBranch: "main",
        branch: "spec/demo/srs/stamp",
        title: "edit source",
        body: "no",
        files: [{ path: "projects/demo/intake/tor-source.md", content: "changed\n" }],
      }),
    /immutable after setup/,
  );
});

test("reject marks status: rejected via gate only", async () => {
  const yaml = "id: demo\ntitle: Demo\nstatus: active\n";
  const missing = rejectClient({ yaml, comments: [] });
  await assert.rejects(
    () => openRejectedStatusPullRequest(missing.client, rejectInput()),
    /gate reject decision/,
  );
  assert.equal(missing.state.merges.length, 0);
  const approved = rejectClient({ yaml, action: "approve" });
  await assert.rejects(
    () => openRejectedStatusPullRequest(approved.client, rejectInput()),
    /gate reject decision/,
  );
  const rejected = rejectClient({ yaml, action: "reject" });
  const opened = await openRejectedStatusPullRequest(rejected.client, rejectInput({ approvedBy: "attacker" }));
  assert.equal(parseSimpleYaml(opened.projectYaml).status, "rejected");
  assert.equal(opened.projectYaml.includes("attacker"), false);
  assert.equal(opened.merged, false);
  assert.equal(rejected.state.merges.length, 0);
  assert.equal(rejected.state.trees[0].tree.length, 1);
  assert.equal(rejected.state.trees[0].tree[0].path, "projects/demo/project.yaml");
});

test("pasted Slack text is stored byte for byte", async () => {
  const text = "A small app to track team tasks";
  const harness = setupClient();
  const opened = await createProjectSetup(harness.client, setupInput({
    source: "slack-message",
    text,
    slackChannelId: "C0CG6SG8PNW",
    slackMessageTs: "1700000000.000100",
    filename: undefined,
    mediaType: undefined,
    bytes: undefined,
    slackFileId: undefined,
  }));
  assert.equal(opened.branch, `setup/demo/${STAMP}`);
  const source = harness.state.blobs.find((blob) => blob.content === text);
  assert.ok(source);
  assert.equal(createHash("sha256").update(source.content).digest("hex"), createHash("sha256").update(text).digest("hex"));
  const yaml = parseSimpleYaml(harness.state.blobs.find((blob) => String(blob.content).startsWith("id:")).content);
  assert.equal(yaml.intake.source.mediaType, "text/markdown");
  assert.equal(yaml.intake.source.slackFileId, "msg:C0CG6SG8PNW:1700000000.000100");
  assert.equal(yaml.intake.source.uploadedBy, UPLOADER);
  assert.equal(yaml.intake.source.sha256, createHash("sha256").update(text).digest("hex"));
});

test("pasted text uses the same upload guards", async () => {
  const harness = setupClient();
  const pasted = (text, extra = {}) => createProjectSetup(harness.client, setupInput({
    source: "slack-message",
    text,
    slackChannelId: "C0CG6SG8PNW",
    slackMessageTs: "1700000000.000100",
    filename: undefined,
    mediaType: undefined,
    bytes: undefined,
    slackFileId: undefined,
    ...extra,
  }));
  await assert.rejects(() => pasted(""), /empty file/);
  await assert.rejects(() => pasted(" \n\t "), /empty file/);
  await assert.rejects(() => pasted(`hello\0`), /binary file/);
  await assert.rejects(() => pasted("a".repeat(1_000_001)), /file is larger than 1 MB/);
  await assert.rejects(() => pasted("hello", { userId: "UOTHER" }), /allowlist/);
  await assert.rejects(
    () => pasted("hello", { uploadedBy: "slack:T0TEAM:UOTHER" }),
    /uploader is not the signed-in Slack user/,
  );
  assert.equal(harness.state.blobs.length, 0);
});

function setupInput(overrides = {}) {
  return {
    projectId: "demo",
    title: "Demo",
    filename: "tor.md",
    mediaType: "text/markdown",
    bytes: Buffer.from("# TOR\n\nIn scope.\n"),
    slackFileId: "F123",
    uploadedBy: UPLOADER,
    uploadedAt: "2026-11-14T09:00:00.000Z",
    userId: ANAK,
    allowedUserIds: [ANAK],
    stamp: STAMP,
    ...overrides,
  };
}

function rejectInput(overrides = {}) {
  return {
    projectId: "demo",
    pullNumber: 12,
    stamp: STAMP,
    allowedUserIds: [ANAK],
    signingSecret: SECRET,
    ...overrides,
  };
}

function decisionComment(action) {
  const decision = buildDecision({
    projectId: "demo",
    stage: "setup",
    repo: "o/r",
    pr: 12,
    headSha: HEAD,
    baseSha: "c".repeat(40),
    action,
    decidedBy: UPLOADER,
    decidedAt: "2026-11-14T09:00:00.000Z",
    slack: {
      channel: "C0CG6SG8PNW",
      ts: "1700000000.000100",
      permalink: null,
      verification: "hmac",
      requestTimestamp: "1700000000",
    },
    reason: action === "approve" ? null : "out of scope",
    humanCommits: [],
    idempotencyKey: `setup-${action}`,
    signingSecret: SECRET,
  });
  return { id: 1, body: renderDecisionComment(decision, IDENTITY.label), user: { login: IDENTITY.botLogin } };
}

function setupClient({ directory = false, refs = [], files = {}, openPulls = [] } = {}) {
  const state = { trees: [], merges: [], closes: 0, blobs: [], pulls: [] };
  const fetchImpl = async (url, init = {}) => {
    const method = String(init.method ?? "GET").toUpperCase();
    const parsed = new URL(url);
    const { pathname } = parsed;
    const body = init.body ? JSON.parse(init.body) : undefined;
    if (method === "PUT" && pathname.endsWith("/merge")) {
      state.merges.push(pathname);
      return http({ merged: true });
    }
    if (method === "PATCH" && /\/pulls\/\d+$/.test(pathname)) {
      state.closes += 1;
      return http({ state: "closed" });
    }
    if (method === "GET" && pathname === "/repos/o/r") return http({ default_branch: "main" });
    if (method === "GET" && pathname.includes("/git/matching-refs/")) return http(refs);
    if (method === "GET" && pathname.includes("/contents/")) {
      const filePath = decodeURIComponent(pathname.split("/contents/")[1]);
      if (filePath === "projects/demo" && directory) return http([{ type: "dir", name: "project.yaml" }]);
      const sha = files[filePath];
      if (!sha) return http({ message: "Not Found" }, 404);
      return http({ type: "file", path: filePath, sha, encoding: "base64", content: Buffer.from("source\n").toString("base64") });
    }
    if (method === "GET" && pathname.includes("/git/ref/heads/")) {
      const name = decodeURIComponent(pathname.split("/git/ref/heads/")[1]);
      if (name === "main") return http({ object: { sha: "c".repeat(40) } });
      return http({ message: "Not Found" }, 404);
    }
    if (method === "GET" && pathname.includes("/git/commits/")) return http({ sha: "c".repeat(40), tree: { sha: "tree-base" } });
    if (method === "POST" && pathname.endsWith("/git/refs")) return http({ ref: body.ref, object: { sha: body.sha } });
    if (method === "POST" && pathname.endsWith("/git/blobs")) {
      state.blobs.push(body);
      return http({ sha: "blob-1" });
    }
    if (method === "POST" && pathname.endsWith("/git/trees")) {
      state.trees.push(body);
      return http({ sha: "tree-new" });
    }
    if (method === "POST" && pathname.endsWith("/git/commits")) return http({ sha: "d".repeat(40) });
    if (method === "PATCH" && pathname.includes("/git/refs/heads/")) return http({ object: { sha: body.sha } });
    if (method === "POST" && pathname.endsWith("/pulls")) {
      state.pulls.push(body);
      return http({ html_url: "https://github.com/o/r/pull/4", number: 4, head: { sha: "d".repeat(40) } });
    }
    if (method === "GET" && /\/pulls\/\d+$/.test(pathname)) {
      return http(pullFixture({ number: 4, headSha: "d".repeat(40), baseSha: "c".repeat(40), headRef: `setup/demo/${STAMP}` }));
    }
    if (method === "GET" && pathname === "/repos/o/r/pulls") return http(openPulls);
    if (method === "GET" && pathname.endsWith("/reviews")) return http([]);
    if (method === "GET" && pathname.endsWith("/comments")) return http([]);
    return http({ message: `unhandled ${method} ${pathname}` }, 500);
  };
  const client = new GithubClient({ fetchImpl, token: "test-token", owner: "o", repo: "r" });
  return { client, fetchImpl, state };
}

function rejectClient({ yaml, comments, action = "reject" }) {
  const issueComments = comments ?? [decisionComment(action)];
  const state = { trees: [], merges: [], blobs: [] };
  const fetchImpl = async (url, init = {}) => {
    const method = String(init.method ?? "GET").toUpperCase();
    const parsed = new URL(url);
    const { pathname } = parsed;
    const body = init.body ? JSON.parse(init.body) : undefined;
    if (method === "PUT" && pathname.endsWith("/merge")) {
      state.merges.push(pathname);
      return http({ merged: true });
    }
    if (method === "GET" && pathname === "/repos/o/r") return http({ default_branch: "main" });
    if (method === "GET" && /\/pulls\/\d+\/reviews$/.test(pathname)) return http([]);
    if (method === "GET" && /\/pulls\/\d+\/comments$/.test(pathname)) return http([]);
    if (method === "GET" && /\/issues\/\d+\/comments$/.test(pathname)) return http(issueComments);
    if (method === "GET" && /\/pulls\/\d+$/.test(pathname)) {
      return http(pullFixture({ number: 12, headSha: HEAD, baseSha: "c".repeat(40), headRef: "setup/demo/old" }));
    }
    if (method === "GET" && pathname.includes("/contents/")) {
      return http({
        type: "file",
        encoding: "base64",
        content: Buffer.from(yaml).toString("base64"),
        sha: "sha-yaml",
      });
    }
    if (method === "GET" && pathname.includes("/git/ref/heads/")) {
      const name = decodeURIComponent(pathname.split("/git/ref/heads/")[1]);
      if (name === "main") return http({ object: { sha: "c".repeat(40) } });
      return http({ message: "Not Found" }, 404);
    }
    if (method === "GET" && pathname.includes("/git/commits/")) return http({ sha: "c".repeat(40), tree: { sha: "tree-base" } });
    if (method === "POST" && pathname.endsWith("/git/refs")) return http({ ref: body.ref, object: { sha: body.sha } });
    if (method === "POST" && pathname.endsWith("/git/blobs")) {
      state.blobs.push(body.content);
      return http({ sha: "blob-1" });
    }
    if (method === "POST" && pathname.endsWith("/git/trees")) {
      state.trees.push(body);
      return http({ sha: "tree-new" });
    }
    if (method === "POST" && pathname.endsWith("/git/commits")) return http({ sha: "e".repeat(40) });
    if (method === "PATCH" && pathname.includes("/git/refs/heads/")) return http({ object: { sha: body.sha } });
    if (method === "POST" && pathname.endsWith("/pulls")) {
      return http({ html_url: "https://github.com/o/r/pull/14", number: 14, head: { sha: "e".repeat(40) } });
    }
    return http({ message: `unhandled ${method} ${pathname}` }, 500);
  };
  const client = new GithubClient({
    fetchImpl,
    token: "test-token",
    owner: "o",
    repo: "r",
    identity: IDENTITY,
  });
  return { client, state };
}

function http(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? "OK" : "Error",
    async text() {
      return JSON.stringify(body);
    },
  };
}

// A fake repo for duplicate checks: projects on main and open setup PRs.
function duplicateClient({ projects = {}, setupPulls = [] } = {}) {
  const b64 = (text) => Buffer.from(text, "utf8").toString("base64");
  const fetchImpl = async (url) => {
    const { pathname, searchParams } = new URL(url);
    const ref = searchParams.get("ref");
    if (pathname === "/repos/o/r/contents/projects") {
      return http(Object.keys(projects).map((name) => ({ type: "dir", name })));
    }
    if (pathname === "/repos/o/r/pulls") return http(setupPulls.map((pull) => ({ number: pull.number, head: { ref: pull.ref } })));
    const filePath = decodeURIComponent(pathname.split("/contents/")[1] ?? "");
    const [, id, rest] = filePath.match(/^projects\/([^/]+)\/(.+)$/) ?? [];
    const fromPull = setupPulls.find((pull) => pull.ref === ref);
    const project = fromPull && fromPull.id === id ? fromPull : ref === "main" ? projects[id] : null;
    if (!project) return http({ message: "Not Found" }, 404);
    const text = rest === "project.yaml" ? `id: ${id}\nstatus: ${project.status ?? "active"}\n` : rest === "intake/tor-source.md" ? project.tor : null;
    if (text == null) return http({ message: "Not Found" }, 404);
    return http({ type: "file", encoding: "base64", content: b64(text) });
  };
  return new GithubClient({ fetchImpl, token: "test-token", owner: "o", repo: "r" });
}

test("the same TOR pasted again is found as a duplicate setup", async () => {
  // The 2026-11-29 run found duplicate setups of the same TOR.
  const tor = "# Task Tracker Lite\n\n1.1 Document Identification\nTeam tasks.\n";
  const respaced = "  # Task Tracker Lite\r\n\r\n1.1  Document Identification \nTeam tasks.";
  assert.equal(torFingerprint(tor), torFingerprint(respaced));
  assert.notEqual(torFingerprint(tor), torFingerprint(`${tor}Another scope item.`));

  const onMain = await findDuplicateSetup(duplicateClient({ projects: { "task-tracker-lite-3": { tor } } }), { text: respaced, base: "main" });
  assert.deepEqual(onMain, { projectId: "task-tracker-lite-3", where: "default branch", pullNumber: null });

  const rejected = await findDuplicateSetup(duplicateClient({ projects: { old: { tor, status: "rejected" } } }), { text: tor, base: "main" });
  assert.equal(rejected, null, "a rejected project may be set up again");

  const inSetup = await findDuplicateSetup(
    duplicateClient({ setupPulls: [{ number: 77, ref: "setup/task-tracker-lite-4/20261129T000000Z", id: "task-tracker-lite-4", tor }] }),
    { text: tor, base: "main" },
  );
  assert.deepEqual(inSetup, { projectId: "task-tracker-lite-4", where: "open setup pull request", pullNumber: 77 });

  assert.equal(await findDuplicateSetup(duplicateClient({ projects: { other: { tor: "# Other\n" } } }), { text: tor, base: "main" }), null);
});

test("a TOR file handed over as text is set up only when its hash matches", async () => {
  const text = "# TOR\n\nIn scope.\n";
  const sha = createHash("sha256").update(text).digest("hex");
  const fileInput = (overrides = {}) => setupInput({
    source: "slack-file",
    text,
    filename: "tor.md",
    slackFileId: "F0TOR1",
    fileSha256: sha,
    bytes: undefined,
    mediaType: undefined,
    ...overrides,
  });
  await assert.rejects(
    () => createProjectSetup(setupClient().client, fileInput({ text: `${text}Edited by the model.\n` })),
    /does not match the Slack file/,
  );
  await assert.rejects(() => createProjectSetup(setupClient().client, fileInput({ filename: "tor.pdf" })), /wrong file type/);
  const harness = setupClient();
  const opened = await createProjectSetup(harness.client, fileInput());
  assert.equal(opened.merged, false);
  assert.match(opened.projectYaml, /slackFileId: file:F0TOR1/);
  assert.match(opened.projectYaml, new RegExp(`sha256: ${sha}`));
});
