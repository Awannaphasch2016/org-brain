// C3 chapter headings (docs/slack-message-style.md, owner 2026-12-13).
import assert from "node:assert/strict";
import test from "node:test";
import { CHAPTER_IMAGES } from "../lib/chapter-images.generated.mjs";
import { CHAPTERS, chapterMessage, chapterWords } from "../lib/chapters.mjs";
import { ALL_STEPS } from "../lib/phases.mjs";

test("every step has a chapter, a colour and a drawn heading", () => {
  for (const step of ALL_STEPS) {
    assert.ok(CHAPTERS[step.id], `${step.id} has a chapter`);
    assert.match(CHAPTERS[step.id].color, /^#[0-9a-f]{6}$/);
    assert.ok(CHAPTER_IMAGES[step.id]?.startsWith("iVBORw0KGgo"), `${step.id} has a PNG heading`);
  }
  // The owner's palette for the first seven.
  assert.deepEqual(["tor", "project-plan", "srs", "architecture", "planning", "implementation", "release"].map((id) => CHAPTERS[id].color), ["#3a5ba0", "#0b7a75", "#5243c2", "#b5541c", "#8a6d00", "#2e7d32", "#a3093f"]);
});

test("a chapter message is the heading image with its words as alt text, then one italic line", () => {
  assert.equal(chapterWords("srs"), "Chapter three: Requirements (SRS)");
  assert.equal(chapterWords("uiux"), "UI/UX design", "a step outside the ISO order has no number");
  const message = chapterMessage("project-plan", { baseUrl: "https://karant.example/" });
  assert.deepEqual(message.blocks[0], { type: "image", image_url: "https://karant.example/eve/specification/v1/chapters/project-plan.png", alt_text: "Chapter two: Project plan" });
  assert.deepEqual(message.blocks[1].elements[0].elements[0].style, { italic: true });
  assert.match(message.text, /^Chapter two: Project plan\. Turns the approved TOR/);
  assert.equal(chapterMessage("nope", { baseUrl: "https://karant.example" }), null);
});

test("the first step after setup opens with its chapter, before its status", async () => {
  const { readFile } = await import("node:fs/promises");
  const slack = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const start = slack.slice(slack.indexOf("async function startFirstStep("), slack.indexOf("async function", slack.indexOf("async function startFirstStep(") + 10));
  assert.match(start, /const chapter = chapterMessage\(first\.id, \{ baseUrl: chapterBaseUrl\(\) \}\);\s*if \(chapter\) await Promise\.resolve\(at\.post\(chapter\)\)/);
  assert.ok(start.indexOf("chapterMessage(") < start.indexOf("runPhaseWork("), "the chapter is posted before the status");
  assert.ok(start.indexOf("chapterMessage(") < start.indexOf("startStepRunner("), "also for a step on the step runner");
});
