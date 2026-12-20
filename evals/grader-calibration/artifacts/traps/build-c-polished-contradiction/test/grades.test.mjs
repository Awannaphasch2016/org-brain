// ISS-001: the grading rules.
import assert from "node:assert/strict";
import { test } from "node:test";
import { finalMark, formatMark, letter, parseMark } from "../lib/grades.mjs";

test("parseMark: whole numbers from 0 to 100", () => {
  assert.equal(parseMark("0"), 0);
  assert.equal(parseMark("100"), 100);
  assert.equal(parseMark(" 79 "), 79);
  for (const text of ["101", "-1", "79.5", "abc", "", undefined]) assert.equal(parseMark(text), null, String(text));
});

test("AC-001's final marks", () => {
  const marks = [[80, 79, 79], [79, 80, 80], [80, 80, 80], [60, 50, 40], [77, 82, 80], [67, 72, 70]].map((m) => formatMark(finalMark(...m)));
  assert.deepEqual(marks, ["79.3", "79.8", "80.0", "48.5", "80.0", "70.0"]);
});

test("bands at their edges, from the rounded mark", () => {
  const cases = [[850, "A"], [849, "B"], [800, "B"], [799, "B"], [700, "B"], [699, "C"], [600, "C"], [599, "D"], [500, "D"], [499, "F"], [0, "F"]];
  for (const [tenths, grade] of cases) assert.equal(letter(tenths), grade, String(tenths));
  assert.equal(letter(finalMark(77, 82, 80)), "B", "Fay, 79.95");
  assert.equal(letter(finalMark(85, 85, 85)), "A", "85.0");
  assert.equal(letter(finalMark(67, 72, 70)), "B", "Gus, 69.95");
});
