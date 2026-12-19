import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import {
  checkCitations,
  checkKnowledge,
  checkOwnerComments,
  checkRecords,
  commentOf,
  declares,
  knowledgeRecords,
  parseOrigin,
  scanCode,
  scanComments,
} from "./check-knowledge.mjs";

test("plan W2-6: the repository's knowledge records, their mechanisms and the code's citations point at each other", () => {
  assert.deepEqual(checkKnowledge(), { records: [], citations: [], owner: [] });
});

test("the first migrated batch, CD-045 to CD-050, carries the write-path front matter", () => {
  const records = knowledgeRecords().filter((record) => /^CD-0(4[5-9]|50)$/.test(record.id));
  assert.equal(records.length, 6);
  for (const record of records) {
    for (const field of ["grade", "mechanism", "origin", "retireWhen"]) assert.ok(record.data[field], `${record.id} has ${field}`);
  }
});

// A throwaway repository with the given files, committed so git ls-files sees them.
function repo(files) {
  const root = mkdtempSync(join(tmpdir(), "check-knowledge-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  execFileSync("git", ["init", "-q"], { cwd: root });
  execFileSync("git", ["add", "-A"], { cwd: root });
  return root;
}

const record = (id, extra = "") => `---\nid: ${id}\ntitle: A rule\nclass: decision\nstatus: approved\naudience: platform\nphases: []\nsources: [#1]\ndate: 2026-12-19\ndecidedBy: U0CFRUV378D\n${extra}---\n\nThe rule.\n`;
const writePath = (mechanism, grade = "tested") => `grade: ${grade}\nmechanism: ${mechanism}\norigin: owner, 2026-12-19, #1\nretireWhen: The owner retires the rule\n`;

test("links both ways: a mechanism that cites its record, and a record that lists its citing code, pass", () => {
  const root = repo({
    "knowledge/decisions/CD-001.md": record("CD-001", writePath("[lib/rule.mjs#rule, tests/rule.test.mjs]")),
    "lib/rule.mjs": "// CD-001: the rule.\nexport function rule() {}\n",
    "tests/rule.test.mjs": "// CD-001: the rule holds.\n",
  });
  const records = knowledgeRecords(root);
  assert.deepEqual(checkRecords(root, records), []);
  assert.deepEqual(checkCitations(records, scanCode(root)), []);
});

test("a dangling mechanism (no file, no symbol) and a mechanism that does not cite its record fail", () => {
  const root = repo({
    "knowledge/decisions/CD-001.md": record("CD-001", writePath("[lib/gone.mjs, lib/rule.mjs#missing, lib/silent.mjs, tests/rule.test.mjs]")),
    "lib/rule.mjs": "// CD-001\nexport function rule() {}\n",
    "lib/silent.mjs": "export const x = 1;\n",
    "tests/rule.test.mjs": "// CD-001\n",
  });
  const problems = checkRecords(root).join("\n");
  assert.match(problems, /mechanism lib\/gone\.mjs is not a file in the repository \(dangling\)/);
  assert.match(problems, /lib\/rule\.mjs declares no missing \(dangling\)/);
  assert.match(problems, /mechanism lib\/silent\.mjs does not cite CD-001/);
});

test("a code comment citing a record that does not exist, or that does not list the file, fails", () => {
  const root = repo({
    "knowledge/decisions/CD-001.md": record("CD-001", writePath("[tests/rule.test.mjs]")),
    "knowledge/decisions/CD-002.md": record("CD-002"),
    "lib/other.mjs": "// CD-001 and CD-002 say so.\n// CD-009 is not written.\nconst s = \"CD-404 in a string is not a citation\";\n",
    "tests/rule.test.mjs": "// CD-001\n",
  });
  const problems = checkCitations(knowledgeRecords(root), scanCode(root)).join("\n");
  assert.match(problems, /lib\/other\.mjs:1: cites CD-001, but knowledge\/decisions\/CD-001\.md does not list lib\/other\.mjs/);
  assert.doesNotMatch(problems, /CD-002/, "a record without the write-path front matter is not asked for its mechanism yet");
  assert.match(problems, /lib\/other\.mjs:2: cites CD-009, which is not a record/);
  assert.doesNotMatch(problems, /CD-404/);
});

test("the schema: all four fields, a known grade, an origin with the record's date, and grade agreeing with mechanism", () => {
  const root = repo({
    "knowledge/decisions/CD-001.md": record("CD-001", "grade: tested\n"),
    "knowledge/decisions/CD-002.md": record("CD-002", writePath("debt", "strong")),
    "knowledge/decisions/CD-003.md": record("CD-003", writePath("debt", "tested")),
    "knowledge/decisions/CD-004.md": record("CD-004", writePath("[lib/a.mjs]", "tested")),
    "knowledge/decisions/CD-005.md": record("CD-005", "grade: debt\nmechanism: debt\norigin: owner, 2026-12-01, #1\nretireWhen: The owner retires it\n"),
    "knowledge/decisions/CD-006.md": record("CD-006", writePath("debt", "debt")),
    "lib/a.mjs": "// CD-004\n",
  });
  const problems = checkRecords(root).join("\n");
  assert.match(problems, /CD-001\): the write-path front matter is all or nothing; missing mechanism, origin, retireWhen/);
  assert.match(problems, /CD-002\): grade strong is not one of tested, coded, prompted, debt/);
  assert.match(problems, /CD-003\): grade debt and mechanism debt go together/);
  assert.match(problems, /CD-004\): grade tested needs a test/);
  assert.match(problems, /CD-005\): origin's date 2026-12-01 is not the record's date 2026-12-19/);
  assert.doesNotMatch(problems, /CD-006/, "knowledge debt, declared, is allowed");
});

test("owner comments: a new one without a CD id fails, a baselined one passes, the baseline only shrinks", () => {
  const scans = [{ path: "lib/a.mjs", ...scanComments("// Owner, 2026-12-10: old rule.\nconst a = 1; // (owner, 19 Dec 2026) new rule\n\n// CD-001 (owner, 2026-12-11): cited.\nconst b = 2;\n// Owner, 2026-12-12: also cited,\n// in the same comment as CD-001.\n") }];
  const baseline = { "lib/a.mjs": ["// Owner, 2026-12-10: old rule."] };
  const problems = checkOwnerComments(scans, baseline);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /lib\/a\.mjs:2: an owner decision in a comment with no record: "\/\/ \(owner, 19 Dec 2026\) new rule"/);
  const stale = checkOwnerComments(scans, { ...baseline, "lib/b.mjs": ["// Owner, 2026-12-01: gone."] }).join("\n");
  assert.match(stale, /"\/\/ Owner, 2026-12-01: gone\." no longer matches a comment; the baseline only shrinks/);
  const grown = checkOwnerComments(scans, { "lib/a.mjs": ["// Owner, 2026-12-10: old rule.", "// (owner, 19 Dec 2026) new rule"] }, baseline).join("\n");
  assert.match(grown, /is not in the main branch's baseline; the baseline never grows/);
});

test("comments, origins and symbols are read as written", () => {
  assert.equal(commentOf("const url = \"https://example.com\";"), null);
  assert.equal(commentOf("  * Owner, 2026-12-10"), "* Owner, 2026-12-10");
  assert.equal(commentOf("x(); // owner decision"), "// owner decision");
  assert.deepEqual(parseOrigin("owner, 2026-12-19, plan #347 (recorded in #348)"), { who: "owner", date: "2026-12-19", where: "plan #347 (recorded in #348)" });
  assert.equal(parseOrigin("the owner, yesterday"), null);
  assert.ok(declares("export const REASON_MAX = 500;", "REASON_MAX"));
  assert.ok(declares("export async function putApprovals() {}", "putApprovals"));
  assert.ok(!declares("putApprovals();", "putApprovals"));
});
