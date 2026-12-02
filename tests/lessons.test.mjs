import assert from "node:assert/strict";
import test from "node:test";
import { assessWrite } from "../lib/write-policy.mjs";
import { buildIndex, loadEntries, packagedIndex } from "../scripts/knowledge-entries.mjs";

const repoRoot = new URL("..", import.meta.url).pathname;

test("every lesson cites findings that exist, and platform lessons never reach a phase agent", async () => {
  const { entries } = await loadEntries({ repoRoot });
  const lessons = buildIndex(entries).entries.filter((entry) => entry.class === "lesson");
  assert.ok(lessons.length >= 17);
  for (const lesson of lessons) {
    // loadEntries already refuses a finding that is in no projects/*/findings.md.
    assert.ok(lesson.sources.some((source) => /^F-\d{3}$/.test(source)), `${lesson.id} cites no finding`);
    assert.equal(lesson.audience === "platform", Number(lesson.id.slice(2)) >= 100, `${lesson.id}: L-1nn ids are platform lessons`);
  }
  const packaged = packagedIndex(entries).entries.map((entry) => entry.id);
  assert.ok(packaged.includes("L-001"));
  assert.ok(!packaged.some((id) => /^L-1\d\d$/.test(id)));
});

test("no agent may write company knowledge; the owner promotes a lesson by merging (CD-014)", () => {
  for (const path of ["knowledge/lessons/L-001.md", "/workspace/knowledge/lessons/L-200.md", "knowledge/company.json", "knowledge/defaults/defaults.json"]) {
    assert.equal(assessWrite(path).allowed, false, path);
  }
});
