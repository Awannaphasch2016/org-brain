// C3 chapter headings (docs/slack-message-style.md, owner 2026-12-13).
import assert from "node:assert/strict";
import test from "node:test";
import { CHAPTER_IMAGES } from "../lib/chapter-images.generated.mjs";
import { CHAPTERS, chapterMessage, chapterOpening, chapterWords } from "../lib/chapters.mjs";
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

test("a chapter message is a rule, a small numbered line, a text heading and one italic line", () => {
  assert.equal(chapterWords("srs"), "Chapter three of ten: Requirements (SRS)", "the ISO order when the workflow is not known");
  assert.equal(chapterWords("uiux"), "UI/UX design", "a step the workflow does not have has no number");
  // Owner, 2026-12-15: numbered by position in the project's workflow.
  assert.equal(chapterWords("release", "uiux"), "Chapter three of four: Release");
  assert.equal(chapterWords("closure", "uiux"), "Chapter four of four: Closure");
  const message = chapterMessage("release", { workflow: "uiux" });
  assert.deepEqual(message.blocks.map((block) => block.type), ["divider", "context", "header", "rich_text"], "no image and no card");
  assert.equal(message.blocks[1].elements[0].text, ":large_red_square:  *Chapter three of four*");
  assert.equal(message.blocks[2].text.text, "Release begins");
  assert.deepEqual(message.blocks[3].elements[0].elements[0].style, { italic: true });
  assert.match(message.text, /^Chapter three of four: Release\. Hands over the approved design/);
  assert.equal(chapterMessage("nope"), null);
});

test("the first step after setup opens with its chapter, before its status", async () => {
  const { readFile } = await import("node:fs/promises");
  const slack = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const start = slack.slice(slack.indexOf("async function startFirstStep("), slack.indexOf("async function", slack.indexOf("async function startFirstStep(") + 10));
  assert.match(start, /const chapter = chapterMessage\(first\.id, \{ workflow: made\.workflow \}\);\s*if \(chapter\) await Promise\.resolve\(at\.post\(chapter\)\)/);
  assert.ok(start.indexOf("chapterMessage(") < start.indexOf("runPhaseWork("), "the chapter is posted before the status");
  assert.ok(start.indexOf("chapterMessage(") < start.indexOf("startStepRunner("), "also for a step on the step runner");
});

test("a phase opens with what it does in its own workflow", () => {
  // Owner's walkthrough, 15 December 2026: UI/UX v2 has no plan and ships no build.
  assert.match(chapterOpening("srs", "uiux"), /from the brief/);
  assert.match(chapterOpening("release", "uiux"), /approved design/);
  assert.equal(chapterOpening("srs", "iso"), CHAPTERS.srs.opening);
  assert.equal(chapterOpening("srs"), CHAPTERS.srs.opening);
  assert.match(chapterMessage("srs", { workflow: "uiux" }).text, /^Chapter one of four: Requirements \(SRS\)\. Writes the web design specification/);
});
