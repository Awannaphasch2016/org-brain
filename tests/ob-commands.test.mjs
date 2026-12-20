// Plan W2-5: the command layer and the ob command line. Every forbidden
// attempt is refused and every allowed one succeeds (tests/ob-scenarios.mjs);
// scripts/ob-refusal-check.mjs runs the same scenarios many times.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { parseArgv } from "../scripts/ob.mjs";
import { obDatabases } from "./ob-harness.mjs";
import { SCENARIOS } from "./ob-scenarios.mjs";

let w;
before(async () => {
  w = await obDatabases();
});
after(async () => {
  await w.close();
});

for (const scenario of SCENARIOS) {
  test(scenario.name, async () => {
    await scenario.run(w);
  });
}

test("the command line reads the command, its words and its options", () => {
  assert.deepEqual(parseArgv(["retire", "model_price", "openrouter:x", "--reason", "why", "--agent", "zoe"]), { name: "retire", positional: ["model_price", "openrouter:x"], options: { reason: "why" }, global: { agent: "zoe" } });
  assert.deepEqual(parseArgv(["experiments", "record", "--file", "a.json", "--dry-run"]).options, { file: "a.json", "dry-run": true });
});
