// The files on a reply (lib/reply-files.mjs), the build review's result
// (lib/review-core.mjs) and the SRS card's coverage (lib/srs-gate.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { downloadReplyFile, pickReplyFiles, refusedFilesNotice, REPLY_FILE_LIMIT_BYTES, safeFileName, storeReplyFiles, withReplyFiles } from "../lib/reply-files.mjs";
import { assessReview, componentStatements, reviewCommentBody, reviewGateNote } from "../lib/review-core.mjs";
import { srsCoverage } from "../lib/srs-gate.mjs";

const NOW = new Date("2026-12-10T16:30:00.123Z");
const FOLDER = "projects/demo/intake/replies/20261210T163000Z-";

function replyBranch() {
  const blobs = [];
  const log = { tree: null, commit: null };
  return {
    log,
    blobs,
    owner: "o",
    repo: "r",
    async request(method, path, { body } = {}) {
      if (method === "GET" && path.includes("/git/ref/heads/")) return { object: { sha: "1".repeat(40) } };
      if (method === "GET" && path.includes("/git/commits/")) return { tree: { sha: "2".repeat(40) } };
      if (method === "POST" && path.endsWith("/git/blobs")) return { sha: String(blobs.push(body.encoding === "base64" ? Buffer.from(body.content, "base64").toString() : body.content)) };
      if (method === "POST" && path.endsWith("/git/trees")) { log.tree = body.tree; return { sha: "3".repeat(40) }; }
      if (method === "POST" && path.endsWith("/git/commits")) { log.commit = body; return { sha: "4".repeat(40) }; }
      if (method === "PATCH" && path.includes("/git/refs/heads/replies/demo")) return {};
      throw new Error(`unhandled ${method} ${path}`);
    },
  };
}

test("two files whose names become the same are both kept, each at its own path", async () => {
  const client = replyBranch();
  const files = [
    { name: "notes.md", text: "first" },
    { name: "notes.md", text: "second" },
    { name: "2-notes.md", text: "third" },
    { name: "สรุป.txt", text: "summary" },
    { name: "รายงาน.txt", text: "report" },
  ];
  const stored = await storeReplyFiles(client, { projectId: "demo", files, by: "slack:U1", now: NOW });
  assert.deepEqual(stored.slice(0, 3).map((file) => file.path), ["notes.md", "2-notes.md", "2-2-notes.md"].map((name) => FOLDER + name));
  // How a name without Latin letters is stored is not fixed here, only that each has its own path.
  assert.ok(stored.every((file) => file.path.startsWith(FOLDER)));
  assert.equal(new Set(stored.map((file) => file.path)).size, files.length);
  assert.deepEqual(stored.map(({ name, text }) => ({ name, text })), files);
  assert.deepEqual(client.log.tree.map((entry) => entry.path), stored.map((file) => file.path));
  assert.deepEqual(client.blobs, files.map((file) => file.text));
  assert.match(client.log.commit.message, /^Files from a reply in demo by slack:U1: notes\.md, notes\.md,/);
});

test("the size limit is met exactly at 1 MB, by the stated size and by the bytes received", async () => {
  const at = { name: "a.txt", size: REPLY_FILE_LIMIT_BYTES };
  assert.deepEqual(pickReplyFiles([null, at, { ...at, size: at.size + 1 }]), { accepted: [at], refused: [{ name: "a.txt", reason: "it is larger than 1 MB" }] });
  assert.deepEqual(pickReplyFiles(undefined), { accepted: [], refused: [] });
  assert.deepEqual(pickReplyFiles([{ size: 1 }, { name: "RUN.EXE" }, { name: "md" }]).refused.map((file) => file.name), ["file", "RUN.EXE", "md"]);
  assert.equal(pickReplyFiles([{ name: "NOTES.MD" }]).accepted.length, 1);
  const got = await downloadReplyFile({ file: { name: "a.txt", url: "https://files.slack.com/a" }, token: "x", fetchImpl: async () => new Response("x".repeat(REPLY_FILE_LIMIT_BYTES)) });
  assert.equal(got.ok, true);
});

test("the bot token is sent only to Slack over https, and nothing is asked without a token or a link", async () => {
  const never = async () => assert.fail("nothing is sent");
  const reasonFor = async (url, token = "x") => (await downloadReplyFile({ file: { name: "a.md", url }, token, fetchImpl: never })).reason;
  assert.equal(await reasonFor(undefined), "it has no download link");
  for (const url of ["http://files.slack.com/a", "https://notslack.com/a", "https://slack.com.evil.example/a", "https://files.slack.com@evil.example/a"]) {
    assert.equal(await reasonFor(url), "it is not a Slack upload", url);
  }
  assert.equal(await reasonFor("https://files.slack.com/a", null), "karant.ai could not read Slack files");
  const sent = [];
  await downloadReplyFile({ file: { name: "a.md", url: "https://slack-files.com/a" }, token: "x", fetchImpl: async (url, init) => (sent.push([url, init.headers.authorization]), new Response("ok")) });
  assert.deepEqual(sent, [["https://slack-files.com/a", "Bearer x"]]);
});

test("a download that fails names its file and never throws, so the reply goes on", async () => {
  const file = { name: "a.md", url: "https://files.slack.com/a" };
  const refused = { ok: false, name: "a.md", reason: "the download from Slack failed" };
  assert.deepEqual(await downloadReplyFile({ file, token: "x", fetchImpl: async () => { throw new TypeError("fetch failed"); } }), refused);
  assert.deepEqual(await downloadReplyFile({ file, token: "x", fetchImpl: async () => ({ ok: true, arrayBuffer: async () => { throw new Error("terminated"); } }) }), refused);
  assert.deepEqual(await downloadReplyFile({ file, token: "x", fetchImpl: async () => new Response("", { status: 404 }) }), { ok: false, name: "a.md", reason: "Slack did not return it (404)" });
});

test("a stored name cannot leave its folder, is at most 80 characters, and is never empty", () => {
  assert.equal(safeFileName("..\\..\\x.md"), "x.md");
  assert.equal(safeFileName("résumé.md"), "resume.md");
  assert.equal(safeFileName(`${"a".repeat(200)}.md`), `${"a".repeat(77)}.md`);
  for (const name of ["", "...", null, undefined, "สรุป"]) assert.equal(safeFileName(name), "file", String(name));
});

test("a reply with only files, or with none, still reads as text", () => {
  assert.equal(withReplyFiles(undefined, undefined), "");
  assert.equal(withReplyFiles(null, [{ name: "a", path: "p/a", text: "1" }, { name: "b", path: "p/b", text: "2" }]).split("\n")[2], "The person attached these 2 files to the reply:");
  assert.equal(refusedFilesNotice([{ name: "a.pdf", reason: "why" }]), "Not read: a.pdf (why). Nothing was stored for it. Your message went on without it.");
});

test("a review counts only the issues asked about, and an unknown status or a missing result is never a pass", () => {
  const review = assessReview(["ISS-001", "ISS-002"], {
    issues: [null, { id: " ISS-001 ", status: "met", evidence: "a\n  b" }, { id: "ISS-002", status: "done" }, { id: "ISS-999", status: "met" }],
    tests: { ok: "true", summary: "x" },
    outOfScope: ["  ", "extra page"],
  });
  assert.deepEqual(review.issues, [{ id: "ISS-001", status: "met", evidence: "a b" }, { id: "ISS-002", status: "not-met", evidence: "The reviewer did not report on this issue." }]);
  assert.deepEqual(review.counts, { met: 1, partlyMet: 0, notMet: 1 });
  assert.equal(review.tests.ok, false);
  assert.deepEqual(review.outOfScope, ["extra page"]);
  assert.deepEqual(assessReview(["ISS-001"], null).counts, { met: 0, partlyMet: 0, notMet: 1 });
  assert.match(reviewGateNote(review), /\nReviewer's test run: fail\nOutside the approved scope: 1 item\(s\)/);
});

test("evidence is cut at 300 characters, and a bar in it cannot add a column to the pull request's table", () => {
  const cut = assessReview(["ISS-001"], { issues: [{ id: "ISS-001", status: "met", evidence: "x".repeat(301) }] }).issues[0].evidence;
  assert.equal(cut, `${"x".repeat(299)}…`);
  const review = assessReview(["ISS-001"], { issues: [{ id: "ISS-001", status: "met", evidence: "a | b" }] });
  assert.ok(reviewCommentBody(review).includes("\n| ISS-001 | met | a / b |\n"));
});

test("a component's statement ends at the next heading of its level or above, and keeps deeper ones", () => {
  const statements = componentStatements("### C-001 Pages\nOne\n#### Detail\nTwo\n### Notes\nNot C-001\n### C-002\n## Next\nNo\n### C-003 Last\nEnd");
  assert.deepEqual(statements, { "C-001": "Pages\nOne\n#### Detail\nTwo", "C-002": "", "C-003": "Last\nEnd" });
  assert.equal(componentStatements(`### C-001 Pages\n${"x".repeat(3000)}`)["C-001"].length, 2000);
  assert.deepEqual(componentStatements(null), {});
});

test("coverage counts a TOR statement once, and only when a requirement's Source line cites it", () => {
  const tor = "IS-001 a\nIS-001 again\nIS-002 b\nIS-003 c";
  assert.deepEqual(srsCoverage("IS-003 in the introduction\n### FR-001 Sign in\n- **Source**: IS-001, IS-009\nMentions IS-002.\n", tor), { covered: 1, total: 3 });
  assert.deepEqual(srsCoverage(null, null), { covered: 0, total: 0 });
});
