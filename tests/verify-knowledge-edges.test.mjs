// What scripts/knowledge.mjs refuses. verifyKnowledge reads the knowledge
// folder next to its own file, so these tests run a copy of it over a copy of
// the folder, break one thing at a time, and put it back.
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";

const repoRoot = resolve(import.meta.dirname, "..");
const GUIDELINE = "knowledge/guidelines/tor-structure.md";
const MANIFEST = "knowledge/manifest.json";
const HISTORIC_APPROVER = "Coding Agent on behalf of Anak Wannaphaschaiyong (U0CFRUV378D)";

let root;
let verify;
before(async () => {
  root = mkdtempSync(join(tmpdir(), "verify-knowledge-"));
  cpSync(join(repoRoot, "knowledge"), join(root, "knowledge"), { recursive: true });
  mkdirSync(join(root, "scripts"));
  for (const name of ["knowledge.mjs", "knowledge-entries.mjs", "defaults-catalogue.mjs"]) cpSync(join(repoRoot, "scripts", name), join(root, "scripts", name));
  symlinkSync(join(repoRoot, "lib"), join(root, "lib"));
  const { verifyKnowledge } = await import(pathToFileURL(join(root, "scripts/knowledge.mjs")).href);
  verify = () => verifyKnowledge({ checkPaths: false });
});
after(() => rmSync(root, { recursive: true, force: true }));

// Rewrites one file, expects the refusal, and puts the file back.
async function refusedWhen(path, change, reason) {
  const file = join(root, path);
  const original = readFileSync(file, "utf8");
  const changed = change(original);
  assert.notEqual(changed, original, "the test changes the file");
  writeFileSync(file, changed);
  try {
    await assert.rejects(verify(), reason);
  } finally {
    writeFileSync(file, original);
  }
}

// Adds one file, expects the refusal, and removes it.
async function refusedWith(path, contents, reason) {
  const file = join(root, path);
  writeFileSync(file, contents);
  try {
    await assert.rejects(verify(), reason);
  } finally {
    rmSync(file);
  }
}

const manifestWith = (change) => (text) => {
  const manifest = JSON.parse(text);
  change(manifest);
  return JSON.stringify(manifest);
};

test("the knowledge folder as it is passes, and its manifest is returned", async () => {
  assert.deepEqual(await verify(), JSON.parse(readFileSync(join(root, MANIFEST), "utf8")));
});

test("an approved manifest is refused without its approval, its owner, its allowed people, or confirmed rights", async () => {
  const cases = [
    [(m) => { m.agent.knowledgeOwnerSlackId = null; }, /require a knowledgeOwnerSlackId/],
    [(m) => { m.approval.approvedBy = " "; }, /require approver identity/],
    [(m) => { m.approval.approvedAt = "2026-11-09"; }, /canonical ISO approval time/],
    [(m) => { m.approval.delegation = ""; }, /record the approval delegation/],
    [(m) => { m.approval.approvedBy = "Someone on behalf of the owner"; m.approval.delegation = "The owner said yes."; }, /must say that the approval was delegated/],
    [(m) => { m.sources[0].rightsConfirmed = false; }, /must be rights-confirmed/],
    [(m) => { m.status = "draft"; }, /draft corpora cannot carry approval metadata/],
  ];
  for (const [change, reason] of cases) await refusedWhen(MANIFEST, manifestWith(change), reason);
});

// The one approval recorded by a coding agent before the rule stays valid.
// The same name with any other time is a new approval, which it may not give.
test("the historic delegated approval is accepted at its own time only", async () => {
  await refusedWhen(MANIFEST, manifestWith((m) => { m.approval.approvedBy = HISTORIC_APPROVER; m.approval.approvedAt = "2026-11-09T20:16:14.853Z"; }), /an agent cannot approve a guideline/);
});

test("the order of precedence cannot be changed in the manifest", async () => {
  await refusedWhen(MANIFEST, manifestWith((m) => { m.precedence.model.reverse(); }), /frozen four-step model/);
  await refusedWhen(MANIFEST, manifestWith((m) => { m.precedence.model.pop(); }), /frozen four-step model/);
});

test("a source is refused when its snapshot leaves its own folder, is a PDF, or does not exist", async () => {
  const cases = [
    ["knowledge/sources/srs-reference/other.txt", /must point into knowledge\/sources\/tor-reference\//],
    ["knowledge/sources/tor-reference/../../../secret.txt", /escapes its allowed directory/],
    ["knowledge/sources/tor-reference/tor.pdf", /never a PDF/],
    ["knowledge/sources/tor-reference/missing.txt", /snapshot for tor-reference does not exist/],
  ];
  for (const [path, reason] of cases) await refusedWhen(MANIFEST, manifestWith((m) => { m.sources[0].snapshotPath = path; }), reason);
  await refusedWhen(MANIFEST, manifestWith((m) => { m.sources.push(m.sources[0]); }), /source IDs must be unique/);
});

test("a file nobody reviewed, a PDF, and a symlink are each refused", async () => {
  await refusedWith("knowledge/notes.md", "not reviewed\n", /not reviewed corpus entries:\nknowledge\/notes\.md$/);
  await refusedWith("knowledge/sources/copy.PDF", "%PDF", /PDF binaries are not allowed in knowledge:\nknowledge\/sources\/copy\.PDF$/);
  const link = join(root, "knowledge/sources/link.md");
  symlinkSync(join(root, "knowledge/README.md"), link);
  try {
    await assert.rejects(verify(), /cannot contain symlinks: knowledge\/sources\/link\.md$/);
  } finally {
    rmSync(link);
  }
});

test("a guideline is refused when its opening lines do not name known sources and their priority", async () => {
  const header = (sources, priority) => (text) => text.replace(/^<!--.*-->\r?\n<!--.*-->/, `<!-- sources: ${sources} -->\n<!-- priority: ${priority} -->`);
  await refusedWhen(GUIDELINE, (text) => text.replace(/^<!--.*-->\r?\n/, ""), /must start with sources and integer priority metadata/);
  await refusedWhen(GUIDELINE, header("tor-reference", "high"), /must start with sources and integer priority metadata/);
  await refusedWhen(GUIDELINE, header("tor-reference, tor-reference", 100), /contains duplicate source references/);
  await refusedWhen(GUIDELINE, header("nowhere", 100), /references an unknown source/);
  await refusedWhen(GUIDELINE, header(",", 100), /references an unknown source/);
  await refusedWhen(GUIDELINE, header("tor-reference", 99), /priority must match its sources/);
  await refusedWhen(MANIFEST, manifestWith((m) => { m.sources[0].priority = 90; }), /priority must match its sources|references sources with different priorities/);
  await refusedWhen(MANIFEST, manifestWith((m) => { m.sources[0].status = "superseded"; }), /references an inactive source/);
});

test("a guideline that waits for approval must still name its known sources", async () => {
  const path = "knowledge/guidelines/pending.md";
  await refusedWith(path, "<!-- approval: required -->\n# Pending\n", /needs approval and must still name its sources and priority/);
  await refusedWith(path, "<!-- approval: required -->\n<!-- sources: nowhere -->\n<!-- priority: 100 -->\n", /pending\.md references an unknown source/);
  const file = join(root, path);
  writeFileSync(file, "<!-- approval: required -->\n<!-- sources: tor-reference -->\n<!-- priority: 100 -->\n");
  try {
    assert.equal((await verify()).status, "approved");
  } finally {
    rmSync(file);
  }
});

test("a guideline that names one project's own content is refused", async () => {
  await refusedWhen(GUIDELINE, (text) => `${text}\nAs in Task Tracker.\n`, /tor-structure\.md contains project-specific content/);
});

test("company.json cannot allow a person or channel the manifest does not", async () => {
  const company = "knowledge/company.json";
  await refusedWhen(company, manifestWith((c) => { c.allowedUserIds.push("U0SOMEONE"); }), /must equal those in manifest\.json/);
  await refusedWhen(company, manifestWith((c) => { c.allowedChannelIds = ["C0OTHER"]; }), /must equal those in manifest\.json/);
  await refusedWhen(company, manifestWith((c) => { c.gateApproverSlackId = "someone"; }), /needs gateApproverSlackId/);
  await refusedWhen(company, manifestWith((c) => { c.admins = []; }), /unknown fields: admins/);
});
