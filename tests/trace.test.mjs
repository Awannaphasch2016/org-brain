import assert from "node:assert/strict";
import test from "node:test";
import { trace, traceLine } from "../lib/trace.mjs";

test("a trace line names the project, the step, and the outcome as key=value pairs", () => {
  assert.equal(
    traceLine({ project: "task-tracker-lite-1675", thread: "1796110314.869889", step: "gate-reason", result: "replay", skipped: undefined }),
    "[trace] project=task-tracker-lite-1675 thread=1796110314.869889 step=gate-reason result=replay",
  );
  assert.equal(traceLine({ project: null, pending: false, count: 3 }), "[trace] project=- pending=false count=3");
});

test("a trace line never carries message text or a token", () => {
  const line = traceLine({ text: "Revise the build for pull request #275", token: "ghs_abc123", auth: "Bearer xyz", slack: "xoxb-1-2" });
  assert.equal(line, "[trace] text=[unsafe] token=[redacted] auth=[redacted] slack=[redacted]");
  assert.ok(traceLine({ id: "a".repeat(200) }).length < 100);
});

test("a reason, error, or cause keeps its text, quoted, with tokens removed", () => {
  assert.equal(
    traceLine({ step: "srs-unit", error: "writer failed: The agent could not produce a result matching the requested schema." }),
    '[trace] step=srs-unit error="writer failed: The agent could not produce a result matching the requested schema."',
  );
  assert.equal(traceLine({ reason: "key ghs_abc123def failed for Bearer xyz.abc" }), '[trace] reason="key [redacted] failed for [redacted]"');
  assert.equal(traceLine({ reason: new Error("spend limit reached") }), '[trace] reason="spend limit reached"');
  assert.ok(traceLine({ reason: "x ".repeat(400) }).length < 330);
  assert.equal(traceLine({ text: "a person's words" }), "[trace] text=[unsafe]");
});

test("trace writes one line and never throws", () => {
  const lines = [];
  trace({ step: "received" }, (line) => lines.push(line));
  assert.deepEqual(lines, ["[trace] step=received"]);
  assert.doesNotThrow(() => trace({ step: "x" }, () => { throw new Error("log failed"); }));
});
