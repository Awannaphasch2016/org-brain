// Owner, 2026-12-06 (plan #347): a project of the UI/UX or the Prototype
// workflow starts from a brief. The brief is the starting input and is kept
// exactly as it was given. Setup makes the repository, saves the brief there,
// and records the project. A workflow whose first step starts from the brief
// (UI/UX v2: its SRS, lib/workflows.mjs briefFirst) starts that step at
// once; UI/UX v1 starts the designer (lib/design-runs.mjs); the others start
// no agent.
//
// This file holds what is particular to a brief: which workflows start from
// one, its title, and its project file. The Setup step itself, which makes
// the repository and writes the first files for every workflow, is
// lib/project-start.mjs.

import { TEST_WORKFLOWS } from "./model-test-arms.mjs";
import { WORKFLOW_DEFINITIONS } from "./workflows.mjs";

// The workflows that start from a brief: both UI/UX workflows (v1, drawn by
// the designer, and v2, designed by eve agents) and Prototype.
// The UI/UX model test's workflows start from a brief as UI/UX v2 does.
export const BRIEF_WORKFLOWS = Object.freeze(["uiux-v1", "uiux", "prototype", ...TEST_WORKFLOWS]);
export const BRIEF_PATH = "docs/brief.md";

export function startsFromBrief(definition) {
  return BRIEF_WORKFLOWS.includes(definition);
}

// The brief's first Markdown heading, or else its first line, uncut.
export function briefHeading(text) {
  const lines = String(text ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
  const heading = lines.find((line) => /^#{1,6}\s+\S/.test(line));
  return (heading ?? lines[0] ?? "").replace(/^#{1,6}\s+/, "").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
}

// A title of at most max characters, cut between words (live 9 Dec, #381:
// "…appointments by docto").
export function clipTitle(title, max = 80) {
  const text = String(title ?? "").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return (text[max] === " " ? cut : space >= max / 2 ? cut.slice(0, space) : cut).replace(/[\s,;:–—-]+$/, "");
}

// The brief's title: its first Markdown heading, or else its first line.
export function briefTitle(text) {
  return clipTitle(briefHeading(text));
}

// A project id from a title: lowercase letters, digits and hyphens, at most
// 40 characters, cut between words (live 9 Dec, #381 W5: "…clinic-appointm").
// "project" when the title has nothing usable.
export function projectIdFrom(title) {
  const full = String(title ?? "")
    .normalize("NFKD")
    .replace(/[^\x20-\x7e]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  let slug = full.slice(0, 40);
  const lastBreak = slug.lastIndexOf("-");
  if (full.length > 40 && full[40] !== "-" && lastBreak >= 12) slug = slug.slice(0, lastBreak);
  slug = slug.replace(/-+$/g, "");
  return /^[a-z0-9]/.test(slug) ? slug : "project";
}

function yamlText(value) {
  return JSON.stringify(String(value ?? ""));
}

// The project file of a project that starts from a brief. It names the
// workflow and the revision of it the project follows, and the brief, with
// the brief's fingerprint, so a later step can tell that it reads the brief
// as it was given.
export function briefProjectYaml({ projectId, title, definition, brief }) {
  const revision = WORKFLOW_DEFINITIONS[definition]?.revision;
  return [
    `id: ${projectId}`,
    `title: ${yamlText(title)}`,
    "status: active",
    `workflowDefinition: ${definition}`,
    ...(revision ? [`workflowRevision: ${revision}`] : []),
    "startsFrom: brief",
    "brief:",
    `  path: ${BRIEF_PATH}`,
    `  sha256: ${brief.sha256}`,
    `  receivedAt: ${brief.receivedAt}`,
    `  receivedFrom: ${yamlText(brief.receivedFrom)}`,
    `  source: ${yamlText(brief.source)}`,
    "",
  ].join("\n");
}
