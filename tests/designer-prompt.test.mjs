// Owner, 2026-12-15: the designer's prompt is kept in the repository and
// karant.ai checks what it asks for. This keeps the copy, the version
// karant.ai expects and the inputs it sends in step.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { DESIGNER_PROMPT_VERSION } from "../lib/design-runs.mjs";
import { JOURNEYS_PAGE, SCREENS_PAGE } from "../lib/uiux-step.mjs";

const prompt = async () => {
  const text = await readFile(new URL("../docs/routines/karant-designer.md", import.meta.url), "utf8");
  const match = text.match(/^## The prompt\n\n```text\n([\s\S]*?)\n```\s*$/m);
  assert.ok(match, "docs/routines/karant-designer.md ends with the prompt in one text block");
  return match[1];
};

test("the designer's prompt states the version karant.ai checks, and reports it", async () => {
  const text = await prompt();
  assert.ok(text.includes(`Prompt version: ${DESIGNER_PROMPT_VERSION}.`));
  assert.equal(text.split(`"promptVersion": "${DESIGNER_PROMPT_VERSION}"`).length - 1, 2, "both reports send it");
});

test("every call to karant.ai sends the run key in both headers", async () => {
  const calls = (await prompt()).split("\n").filter((line) => /<(Inputs|Progress|Report) address>`/.test(line));
  assert.equal(calls.length, 4, "a check-in, the inputs and two reports");
  for (const call of calls) assert.ok(call.includes('-H "Authorization: Bearer <run key>" -H "X-Run-Key: <run key>"'), call.slice(0, 80));
});

test("the prompt places pages where karant.ai checks for them", async () => {
  const text = await prompt();
  assert.ok(text.includes(`on a page named exactly "${SCREENS_PAGE}"`));
  assert.ok(text.includes("for each entry of inputs.requiredPages, add one Figma page named exactly its name"));
  assert.ok(text.includes("nodeId set to that page's node id, and cssSelector set to the document's selector"));
  assert.ok(JOURNEYS_PAGE.length > 0);
});
