// The small YAML reader and writer behind project.yaml: values survive a
// write and a read, a write touches one line, and bad input is refused.
import assert from "node:assert/strict";
import test from "node:test";
import { parseSimpleYaml, setYamlPath, torSection } from "../lib/project-yaml.mjs";

test("a value with quotes, backslashes or line breaks reads back as it was written", () => {
  for (const value of ['The "big" launch', "C:\\work\\new", "first\nsecond", "a: b # c", "it's", "", "ระบบงาน"]) {
    assert.equal(parseSimpleYaml(setYamlPath("title: old\n", "title", value)).title, value);
  }
});

test("hand-written quoted text that is not valid JSON is kept as it stands", () => {
  assert.equal(parseSimpleYaml('path: "C:\\work"').path, "C:\\work");
  assert.equal(parseSimpleYaml("path: 'say \"hi\"'").path, 'say "hi"');
});

test("scalars are read by type, and a number too long to be exact stays text", () => {
  const text = "a: null\nb: ~\nc: true\nd: false\ne: -12\nf: 999999999999999\ng: 1234567890123456\nh: \"42\"\ni: []\n";
  assert.deepEqual(parseSimpleYaml(text), { a: null, b: null, c: true, d: false, e: -12, f: 999999999999999, g: "1234567890123456", h: "42", i: [] });
});

test("a list is told from an object past comments and blank lines, and CRLF is accepted", () => {
  const text = "people:\r\n  # the approvers\r\n\r\n  - U1\r\n  - U2\r\nsrs:\r\n  status: draft\r\nempty:\r\nlast: 1\r\n";
  assert.deepEqual(parseSimpleYaml(text), { people: ["U1", "U2"], srs: { status: "draft" }, empty: {}, last: 1 });
});

test("lines the reader cannot place are refused, never dropped", () => {
  assert.throws(() => parseSimpleYaml("- U1\n"), /YAML list item is not inside an array: - U1/);
  assert.throws(() => parseSimpleYaml("just words\n"), /YAML line is not a key: just words/);
  assert.throws(() => parseSimpleYaml("people:\n  - U1\n  name: x\n"), /YAML key inside a list: name/);
});

test("a write changes only the named path, not the same key elsewhere", () => {
  const before = "# project\nstatus: active\ntor:\n  status: approved\nsrs:\n  review:\n    status: open\n  status: draft\ntesting:\n  status: draft\n";
  assert.equal(setYamlPath(before, "srs.status", "approved"), before.replace("  status: draft\ntesting", "  status: approved\ntesting"));
  assert.equal(setYamlPath(before, "srs.review.status", null), before.replace("status: open", "status: null"));
  assert.equal(setYamlPath(before, "status", "rejected"), before.replace("status: active", "status: rejected"));
});

test("a path that is missing, or exists only under another parent, is refused", () => {
  const yaml = "tor:\n  status: approved\nsrs:\n  title: x\n";
  assert.throws(() => setYamlPath(yaml, "srs.status", "approved"), /YAML path not found: srs\.status/);
  assert.throws(() => setYamlPath(yaml, "status", "approved"), /YAML path not found: status/);
});

test("a commit made of digits only is written so it reads back as text", () => {
  const commit = "1".repeat(40);
  const yaml = setYamlPath("commit: null", "commit", commit);
  assert.equal(yaml, `commit: "${commit}"\n`);
  assert.equal(parseSimpleYaml(yaml).commit, commit);
});

test("the tor section ends where the next top-level key starts", () => {
  assert.equal(torSection("id: demo\ntor:\n  status: approved\n  baseline:\n    sha256: x\nsrs:\n  status: draft\n"), "tor:\n  status: approved\n  baseline:\n    sha256: x\n");
  assert.equal(torSection("id: demo\n"), "");
});
