// Chapter headings (C3, docs/slack-message-style.md, owner 2026-12-13): when
// a phase begins, its thread gets one message opening the chapter: an image
// heading in the phase's colour, then one italic line saying what the phase
// produces. The images are drawn once (scripts/render-chapter-headings.mjs)
// and served by the app (agents/specification/agent/channels/chapters.ts).

import { ALL_STEPS, PHASES } from "./phases.mjs";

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

const ORDINALS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

// The phase's place in the ISO order (lib/phases.mjs PHASES), as a word. A
// step outside that order (UI/UX design) has no number.
export function chapterNumber(phaseId) {
  const index = PHASES.findIndex((step) => step.id === phaseId);
  return index >= 0 ? ORDINALS[index] ?? String(index + 1) : null;
}

export function chapterTitle(phaseId) {
  return ALL_STEPS.find((step) => step.id === phaseId)?.title ?? null;
}

// "Chapter three: Requirements (SRS)" — the image's alt text, and what
// notifications and screen readers read.
export function chapterWords(phaseId) {
  const title = chapterTitle(phaseId);
  const number = chapterNumber(phaseId);
  if (!title) return null;
  return number ? `Chapter ${number}: ${title}` : title;
}

// The message that opens a phase, or null for a phase with no chapter.
// baseUrl: the app's own address, which serves the heading images.
export function chapterMessage(phaseId, { baseUrl }) {
  const chapter = CHAPTERS[phaseId];
  const words = chapterWords(phaseId);
  if (!chapter || !words || !baseUrl) return null;
  const imageUrl = `${String(baseUrl).replace(/\/+$/, "")}${CHAPTER_PUBLIC_PATH}/${phaseId}.png`;
  return {
    text: `${words}. ${chapter.opening}`,
    blocks: [
      { type: "image", image_url: imageUrl, alt_text: words },
      { type: "rich_text", elements: [{ type: "rich_text_section", elements: [{ type: "text", text: chapter.opening, style: { italic: true } }] }] },
    ],
  };
}
