// Chapter headings (C2, docs/slack-message-style.md, owner 2026-12-15): when
// a phase begins, its thread gets one message opening the chapter: a thin
// rule, a small line with a square in the phase's colour and the chapter's
// number, the phase name as a text heading, then one italic line saying what
// the phase produces. No image and no card: the owner found the image heading
// (C3, 2026-12-13) less clean in Slack, where it sits in a frame. The images
// are still drawn (scripts/render-chapter-headings.mjs) and served
// (agents/specification/agent/channels/chapters.ts) for older messages.

import { ALL_STEPS, PHASES } from "./phases.mjs";
import { WORKFLOW_DEFINITIONS } from "./workflows.mjs";

export const CHAPTER_PATH = "/eve/v1/chapters";
// Eve serves this agent's routes under its name, so Slack must fetch the
// public path (as STEP_PUBLIC_PATH in lib/step-runs.mjs).
export const CHAPTER_PUBLIC_PATH = CHAPTER_PATH.replace(/^\/eve\/v1\//, "/eve/specification/v1/");

// Phase colours. The first seven are the owner's palette; the others follow
// the same weight and contrast.
export const CHAPTERS = Object.freeze({
  tor: { color: "#3a5ba0", opening: "Writes down what the client asked for: scope, users, constraints and the deadline." },
  "project-plan": { color: "#0b7a75", opening: "Turns the approved TOR into a plan: build cycles, effort and risks." },
  srs: { color: "#5243c2", opening: "Turns the approved plan into requirements, each with its own id." },
  uiux: { color: "#a3456b", opening: "Designs the screens the requirements call for." },
  architecture: { color: "#b5541c", opening: "Decides how the software is built: its parts, data and services." },
  planning: { color: "#8a6d00", opening: "Splits the architecture into feature issues a developer can pick up." },
  implementation: { color: "#2e7d32", opening: "Builds the feature issues, reviews them and opens the pull request." },
  testing: { color: "#1f6f8b", opening: "Tests the build against the requirements and reports what passed." },
  uat: { color: "#6b3fa0", opening: "The client tries the software and accepts it, or says what to change." },
  release: { color: "#a3093f", opening: "Ships the accepted build and writes the release notes." },
  closure: { color: "#4a5568", opening: "Closes the project: what was delivered, and what was learned." },
});

// Slack cannot colour text, so the phase colour is a square emoji: the
// nearest of the nine Slack has.
const SQUARES = Object.freeze({
  tor: "large_blue_square", "project-plan": "large_green_square", srs: "large_purple_square", uiux: "large_orange_square",
  architecture: "large_brown_square", planning: "large_yellow_square", implementation: "large_green_square", testing: "large_blue_square",
  uat: "large_purple_square", release: "large_red_square", closure: "black_large_square",
});

// A phase's opening line where its workflow gives it other work than the ISO
// order (owner's walkthrough, 15 December 2026: UI/UX v2's SRS opened with
// "Turns the approved plan into requirements", but that workflow has no plan;
// its SRS is written from the brief, and its Release ships no build).
const OPENINGS = Object.freeze({
  uiux: Object.freeze({
    srs: "Writes the web design specification from the brief: its pages, content and rules, each with its own id.",
    uiux: "Designs the screens from the approved specification, then imports them into Figma.",
    release: "Hands over the approved design: the Figma file and the documents it was made from.",
  }),
  "uiux-v1": Object.freeze({
    release: "Hands over the approved design: the Figma file and the documents it was made from.",
  }),
});
export function chapterOpening(phaseId, workflow = null) {
  return OPENINGS[workflow ?? ""]?.[phaseId] ?? CHAPTERS[phaseId]?.opening ?? null;
}

const ORDINALS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

// The phases of a workflow in order, or the ISO order when the workflow is
// not known.
function phasesOf(workflow) {
  return WORKFLOW_DEFINITIONS[workflow ?? ""]?.phases ?? PHASES.map((step) => step.id);
}

// The phase's place in its project's workflow, as a word (owner, 2026-12-15:
// numbered by position, so Release in a four-phase workflow is chapter three,
// not nine). A phase the workflow does not have has no number.
export function chapterNumber(phaseId, workflow = null) {
  const index = phasesOf(workflow).indexOf(phaseId);
  return index >= 0 ? ORDINALS[index] ?? String(index + 1) : null;
}

export function chapterTitle(phaseId) {
  return ALL_STEPS.find((step) => step.id === phaseId)?.title ?? null;
}

// "Chapter three of four" — or null for a phase with no number.
export function chapterCount(phaseId, workflow = null) {
  const number = chapterNumber(phaseId, workflow);
  const total = phasesOf(workflow).length;
  return number ? `Chapter ${number} of ${ORDINALS[total - 1] ?? String(total)}` : null;
}

// "Chapter three of four: Release" — what notifications and screen readers read.
export function chapterWords(phaseId, workflow = null) {
  const title = chapterTitle(phaseId);
  if (!title) return null;
  const count = chapterCount(phaseId, workflow);
  return count ? `${count}: ${title}` : title;
}

// The message that opens a phase, or null for a phase with no chapter.
// workflow: the project's workflow key, for the chapter's number.
export function chapterMessage(phaseId, { workflow = null } = {}) {
  const chapter = CHAPTERS[phaseId];
  const title = chapterTitle(phaseId);
  if (!chapter || !title) return null;
  const count = chapterCount(phaseId, workflow) ?? "Chapter";
  return {
    text: `${chapterWords(phaseId, workflow)}. ${chapterOpening(phaseId, workflow)}`,
    blocks: [
      { type: "divider" },
      { type: "context", elements: [{ type: "mrkdwn", text: `:${SQUARES[phaseId] ?? "white_large_square"}:  *${count}*` }] },
      { type: "header", text: { type: "plain_text", text: `${title} begins`, emoji: false } },
      { type: "rich_text", elements: [{ type: "rich_text_section", elements: [{ type: "text", text: chapterOpening(phaseId, workflow), style: { italic: true } }] }] },
    ],
  };
}
