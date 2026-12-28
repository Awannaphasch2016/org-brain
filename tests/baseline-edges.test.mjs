// The refusals of the modules that decide what counts as approved work:
// lib/baseline.mjs, lib/tor-guard.mjs, lib/decisions.mjs and
// lib/commands/retire.mjs. No database and no network.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { assessDocumentApproval, assessProjectFormat, recordBaseline, recordingBranchName, sourceBranchMatches } from "../lib/baseline.mjs";
import { retire } from "../lib/commands/retire.mjs";
import { decisionFromFile, supersededText } from "../lib/decisions.mjs";
import { issueTorWriteGrant, torWriteAllowed } from "../lib/tor-guard.mjs";

const COMMIT = "AB".repeat(20);
const HASH = "CD".repeat(32);
const NULL_BASELINE = { mergeCommit: null, approvedAt: null, approvedBy: null, sha256: null };

function project({ srs = {}, baseline = {} } = {}) {
  return {
    tor: { path: "docs/tor.md", status: "none", baseline: NULL_BASELINE },
    srs: { path: "docs/srs.md", status: "approved", baseline: { mergeCommit: COMMIT, sha256: HASH, ...baseline }, ...srs },
  };
}

test("an approved document gives its commit and hash in lower case", () => {
  assert.deepEqual(assessDocumentApproval(project(), "srs"), { ok: true, mergeCommit: COMMIT.toLowerCase(), sha256: HASH.toLowerCase(), path: "docs/srs.md" });
});

test("a document is not approved without the approved status, a whole commit, and a whole hash", () => {
  const cases = [
    [{ srs: { status: "none" } }, "srs-not-approved"],
    [{ srs: { status: "rejected" } }, "srs-rejected"],
    [{ srs: { baseline: null } }, "srs-not-approved"],
    [{ srs: { baseline: [] } }, "srs-not-approved"],
    [{ baseline: { mergeCommit: "ab12cd3" } }, "srs-not-approved"],
    [{ baseline: { mergeCommit: null } }, "srs-not-approved"],
    [{ baseline: { sha256: null } }, "srs-not-approved"],
    [{ baseline: { sha256: HASH.slice(1) } }, "srs-not-approved"],
  ];
  for (const [change, reason] of cases) assert.deepEqual(assessDocumentApproval(project(change), "srs"), { ok: false, reason }, JSON.stringify(change));
  assert.deepEqual(assessDocumentApproval(project(), "architecture"), { ok: false, reason: "architecture-not-approved" });
  assert.deepEqual(assessDocumentApproval(project(), "authorization"), { ok: false, reason: "old-format" });
});

test("an approved document whose path leaves the project is refused", () => {
  for (const path of ["../other/docs/srs.md", "docs/../../x.md", "/etc/passwd", "", null]) {
    assert.deepEqual(assessDocumentApproval(project({ srs: { path } }), "srs"), { ok: false, reason: "path-refused" }, String(path));
  }
});

test("the retired TOR formats are refused, and a project that starts from a brief needs no TOR", () => {
  const tor = project().tor;
  const { sha256, ...withoutHash } = NULL_BASELINE;
  for (const bad of [undefined, [], { ...tor, sha256: HASH }, { ...tor, baselineId: "TOR-001" }, { ...tor, gitCommit: null }, { ...tor, status: "frozen" }, { ...tor, path: "" }, { ...tor, baseline: null }, { ...tor, baseline: withoutHash }]) {
    assert.deepEqual(assessProjectFormat({ tor: bad }), { ok: false, reason: "old-format" }, JSON.stringify(bad));
  }
  assert.deepEqual(assessProjectFormat({ startsFrom: "brief", brief: { path: "docs/brief.md" } }), { ok: true });
  assert.deepEqual(assessProjectFormat({ startsFrom: "brief" }), { ok: false, reason: "old-format" });
});

test("a baseline is not recorded with a missing or malformed decision, or into an unknown field", () => {
  const good = { pullNumber: 12, mergeCommit: COMMIT, approvedBy: "slack:T1:U1", approvedAt: "2026-11-14T08:00:00.000Z" };
  const yaml = "tor:\n  status: none\n  pullRequest: null\n  baseline:\n    mergeCommit: null\n    approvedAt: null\n    approvedBy: null\n    sha256: null\n";
  const cases = [
    ["authorization", {}, /unknown baseline document: authorization/],
    ["tor", { pullNumber: 0 }, /approved pull request number/],
    ["tor", { pullNumber: "12" }, /approved pull request number/],
    ["tor", { mergeCommit: "ab12cd3" }, /approved merge commit/],
    ["tor", { approvedBy: "" }, /decision actor/],
    ["tor", { approvedAt: null }, /decision time/],
    ["tor", { extra: { status: "approved" } }, /unknown baseline field: status/],
  ];
  for (const [block, change, reason] of cases) assert.throws(() => recordBaseline(yaml, block, { ...good, ...change }), reason);
  assert.throws(() => recordBaseline(yaml.replace("  pullRequest: null\n", ""), "tor", good), /tor\.pullRequest is missing/);
  // A field with no value is left as it was, not written.
  assert.equal(
    recordBaseline(yaml, "tor", { ...good, extra: { sha256: undefined } }).match(/^ {4}sha256: .*$/m)[0],
    "    sha256: null",
  );
});

test("branch names with another project, a path trick, or a bad stamp are refused", () => {
  assert.equal(sourceBranchMatches("tor", "demo", "tor/demo2/stamp"), false);
  assert.equal(sourceBranchMatches("tor", "demo", "tor/demo/../other"), false);
  assert.equal(sourceBranchMatches("tor", "demo", "tor/demo//baseline"), false);
  assert.equal(sourceBranchMatches("tor", "../demo", "tor/../demo/x"), false);
  assert.equal(sourceBranchMatches("tor", "demo", null), false);
  assert.throws(() => recordingBranchName("tor", "Demo", "20261114T080000Z"), /invalid project id/);
  assert.throws(() => recordingBranchName("tor", "demo", "2026-11-14"), /invalid baseline stamp/);
  assert.throws(() => recordingBranchName("nothing", "demo", "20261114T080000Z"), /unknown baseline document/);
});

test("a TOR draft in the sandbox needs the same project's TOR grant, but no branch", () => {
  const grant = { agent: "tor", projectId: "demo", branchPrefix: "tor/demo/" };
  const ask = (change) => torWriteAllowed({ filePath: "projects/demo/docs/tor.md", grant, sandbox: true, ...change }).allowed;
  assert.equal(ask({}), true);
  assert.equal(ask({ sandbox: false }), false, "outside the sandbox the branch is required");
  assert.equal(ask({ sandbox: false, branch: "tor/demo/baseline/x" }), false, "a recording branch never carries a TOR draft");
  assert.equal(ask({ grant: null }), false);
  assert.equal(ask({ grant: { ...grant, agent: "specification" } }), false);
  assert.equal(ask({ filePath: "projects/other/docs/tor.md" }), false);
  assert.equal(ask({ filePath: "projects\\other\\docs\\tor.md" }), false);
  assert.deepEqual(torWriteAllowed({ filePath: "projects/demo/docs/srs.md", grant: null }), { applies: false, allowed: true });
});

test("a TOR grant is issued for an open project only, and names that project's branches", async () => {
  // A GitHub client that holds these files on its default branch.
  const client = (files, base = "main") => ({
    owner: "o",
    repo: "r",
    async request(method, path, { allowNotFound = false } = {}) {
      if (path === "/repos/o/r") return { default_branch: base };
      const name = decodeURIComponent(path.split("/contents/")[1].split("?")[0]);
      if (!(name in files)) {
        if (allowNotFound) return null;
        throw new Error(`Not Found: ${name}`);
      }
      return { encoding: "base64", content: Buffer.from(files[name]).toString("base64") };
    },
  });
  const yaml = (status) => ({ "projects/demo/project.yaml": `status: ${status}\ntor:\n  path: docs/tor.md\n  status: none\n` });
  assert.deepEqual(await issueTorWriteGrant(client(yaml("active")), "demo"), { ok: true, grant: { agent: "tor", projectId: "demo", branchPrefix: "tor/demo/" } });
  assert.deepEqual(await issueTorWriteGrant(client(yaml("paused")), "demo"), { ok: false, reason: "TOR is not open for drafting" });
  assert.deepEqual(await issueTorWriteGrant(client({}), "demo"), { ok: false, reason: "project.yaml is not on the default branch" });
  await assert.rejects(issueTorWriteGrant(client(yaml("active"), ""), "demo"), /no default branch/);
});

const DECISION = `---
id: CD-900
title: A decision
class: decision
status: approved
audience: delivery
phases: [all]
decidedBy: U1
---

status: this line is in the text, not in the front matter
`;

test("a decision file is read whole, and each missing or wrong field is refused", () => {
  assert.deepEqual(decisionFromFile("CD-900.md", DECISION), {
    id: "CD-900", title: "A decision", status: "approved", audience: "delivery", phases: ["all"], path: "decisions/CD-900.md", text: DECISION,
    sha256: createHash("sha256").update(DECISION).digest("hex"),
  });
  const cases = [
    ["id: CD-900", "id: CD-9", /id must be CD-nnn/],
    ["title: A decision", "title:", /has no title/],
    ["class: decision", "class: lesson", /class must be decision/],
    ["status: approved", "status: unknown", /status must be one of/],
    ["audience: delivery", "audience: everyone", /audience must be one of delivery, platform/],
    ["phases: [all]", "phases: all", /phases must be a list/],
  ];
  for (const [from, to, reason] of cases) assert.throws(() => decisionFromFile("CD-900.md", DECISION.replace(from, to)), reason);
  assert.throws(() => decisionFromFile("CD-901.md", DECISION), /must be named CD-900\.md/);
});

test("superseding changes the front matter only, and only once", () => {
  const superseded = DECISION.replace("status: approved", "status: superseded");
  assert.equal(supersededText(DECISION, "CD-901"), superseded.replace("decidedBy: U1\n", "decidedBy: U1\nsupersededBy: CD-901\n"));
  assert.equal(
    supersededText(DECISION.replace("decidedBy: U1\n", ""), "CD-901"),
    superseded.replace("decidedBy: U1\n", "").replace("status: superseded\n", "status: superseded\nsupersededBy: CD-901\n"),
    "without decidedBy, the new line follows the status",
  );
  assert.throws(() => supersededText(supersededText(DECISION, "CD-901"), "CD-902"), /already names supersededBy/);
  assert.throws(() => supersededText(DECISION.replace("status: approved\n", ""), "CD-901"), /no status line/);
  assert.throws(() => supersededText("status: approved\n", "CD-901"), /no front matter/);
});

const refusal = (code) => (error) => error.name === "CommandError" && error.code === code;
const raw = (kind, id, reason = "why") => ({ positional: [kind, id], options: { reason } });

test("retire reads the vendor up to the first colon, and trims what it records", () => {
  assert.deepEqual(retire.parse(raw("model_price", " openrouter:meta/muse:free ", " unused ")), {
    kind: "model_price", subjectId: "openrouter:meta/muse:free", subject: { vendor: "openrouter", model: "meta/muse:free" }, reason: "unused",
  });
});

test("retire refuses an unknown kind, a bad name, and a missing or overlong reason", () => {
  const bad = [
    raw("toString", "x"), raw(undefined, "x"), raw("model_price", undefined), raw("model_price", "  "),
    raw("model_price", "muse"), raw("model_price", ":muse"), raw("model_price", "openrouter:"), raw("model_price", "elsewhere:muse"),
    raw("model_price", `openrouter:${"m".repeat(290)}`), raw("model_price", "openrouter:muse", " "), raw("model_price", "openrouter:muse", "r".repeat(501)),
  ];
  for (const input of bad) assert.throws(() => retire.parse(input), refusal("invalid_input"), JSON.stringify(input).slice(0, 80));
  assert.equal(retire.parse(raw("model_price", `openrouter:${"m".repeat(289)}`, "r".repeat(500))).subjectId.length, 300, "the limits themselves are allowed");
});

test("retire reports the database's open references, and leaves any other error alone", () => {
  assert.deepEqual(retire.refusedBy(new Error("refused: open references: run 7, run 9\nCONTEXT: trigger")), {
    code: "open_references", message: "refused: still referred to by run 7, run 9. Retire it when that work is closed.",
  });
  assert.equal(retire.refusedBy(new Error("connection reset")), null);
  assert.equal(retire.refusedBy(undefined), null);
});
