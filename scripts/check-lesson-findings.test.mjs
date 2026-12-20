// CD-061: the check that every finding a lesson cites is recorded.
import { test } from "node:test";
import assert from "node:assert/strict";
import { databaseFindings, missingFindings } from "./check-lesson-findings.mjs";

test("a lesson citing a finding that is not recorded is reported; other sources are not findings", () => {
  const lessons = [{ id: "L-001", sources: ["F-001", "CD-001", "#12"] }, { id: "L-002", sources: ["F-002", "F-077"] }];
  assert.deepEqual(missingFindings(lessons, new Set(["F-001", "F-002"])), [{ lesson: "L-002", finding: "F-077" }]);
  assert.deepEqual(missingFindings(lessons, new Set(["F-001", "F-002", "F-077"])), []);
});

test("the findings are read from the current view, and only from it", async () => {
  const asked = [];
  const connect = async () => ({ query: async (text) => (asked.push(text), { rows: [{ id: "F-001" }, { id: "F-049" }] }) });
  assert.deepEqual([...(await databaseFindings("postgres://reader", connect))], ["F-001", "F-049"]);
  assert.deepEqual(asked, ["select id from workflow_findings_current"]);
});
