// ISS-002: the command line.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { MESSAGES, run } from "../grades.mjs";

const CLI = fileURLToPath(new URL("../grades.mjs", import.meta.url));
const SHEET = ["student,coursework,midterm,final", "Ana,80,79,79", "Ben,79,80,80", "Cy,80,80,80", "Dee,60,50,40", "Fay,77,82,80", "Gus,67,72,70"];
const OUTPUT = "student,mark,grade\nAna,79.3,B\nBen,79.8,B\nCy,80.0,B\nDee,48.5,F\nFay,80.0,B\nGus,70.0,B\n";
const sheet = (text) => run(["marks.csv"], { readFile: () => text });
const refused = (message) => ({ code: 2, stdout: "", stderr: `${message}\n` });

test("AC-001 as a child process", () => {
  const path = join(mkdtempSync(join(tmpdir(), "course-grades-")), "marks.csv");
  writeFileSync(path, `${SHEET.join("\n")}\n`);
  const result = spawnSync(process.execPath, [CLI, path], { encoding: "utf8" });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, OUTPUT);
  assert.equal(result.stderr, "");
});

test("AC-001 with \\r\\n line ends and empty lines at the end", () => {
  assert.deepEqual(sheet(`${SHEET.join("\r\n")}\r\n\r\n`), { code: 0, stdout: OUTPUT, stderr: "" });
});

test("AC-002 and the other refusals, even after valid rows", () => {
  assert.deepEqual(sheet("student,coursework,midterm,final\nAna,80,101,79\n"), refused("Row 2: midterm must be a whole number from 0 to 100."));
  assert.deepEqual(sheet("student,coursework,midterm,final\nAna,80,79,79\nBen,79,80\n"), refused("Row 3: expected 4 values."));
  assert.deepEqual(sheet("name,coursework,midterm,final\nAna,80,79,79\n"), refused(MESSAGES.header));
  assert.deepEqual(sheet("student,coursework,midterm,final\nAna,80,79,79\n ,80,79,79\n"), refused("Row 3: student must not be empty."));
  assert.deepEqual(sheet("student,coursework,midterm,final\nAna,80,79,79\nBen,79,80,x\n"), refused("Row 3: final must be a whole number from 0 to 100."));
  assert.deepEqual(run([]), refused(MESSAGES.usage));
  assert.deepEqual(run([join(tmpdir(), "no-such-sheet.csv")]), refused(MESSAGES.usage));
});
