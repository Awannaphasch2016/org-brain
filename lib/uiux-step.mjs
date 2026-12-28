// UI/UX design on the UI/UX workflow (owner, 2026-12-08): what the uiux agent
// may write, and what its run tells the builder and the graders. The run
// itself is agents/uiux/agent/tools/run_uiux_build.ts; the loop is
// lib/grade-refine-loop.mjs. This file imports nothing.
//
// Owner, 2026-12-09 (UI/UX v2): the screens are a Figma design, not a
// working web UI. The builder designs them as self-contained HTML documents
// in the project's design/ folder, which the designer imports into Figma
// unchanged with Figma's html_to_figma (lib/design-runs.mjs, kind "import").
// Each element that matches SCREEN_SELECTOR becomes one Figma frame, named
// after its aria-label. So a document keeps the rules below, which
// screensProblems checks before the graders and the import see it.

const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;

// Where Chromium and Playwright are installed for the builder's and the
// graders' checks, when they can be (agents/uiux/agent/lib/browser.ts).
export const BROWSER_DIR = "/tmp/karant-browser";

// The screens: up to eight documents in design/, the first of them
// design/screens.html. One section.screen per screen and width.
export const SCREENS_FOLDER = "design";
export const MAIN_SCREENS = "design/screens.html";
export const SCREEN_SELECTOR = "section.screen";
export const SCREEN_WIDTHS = Object.freeze([390, 1280]);
// html_to_figma makes at most 20 frames from one document.
// Eight documents: a design of some fifty screens at both widths is over a
// hundred frames, and four documents left it with no import and no release
// (live 2026-12-14, new-ui-ux-project: 111 frames in six documents).
export const SCREENS_LIMITS = Object.freeze({ documents: 8, screens: 20, bytes: 200_000 });
const SCREENS_FILE = /^design\/[a-z0-9][a-z0-9-]*\.html$/;

// Owner, 2026-12-15: every Figma design a workflow makes has a page called
// "User Journeys & Sitemaps" beside the screens: the user journeys, one
// sitemap per journey, one sitemap that joins them, and the pieces the
// journeys share. On UI/UX v2 the builder draws it as one more document in
// design/, which the designer imports onto that page; its sections match
// JOURNEYS_SELECTOR, not SCREEN_SELECTOR, and do not count as screens.
export const JOURNEYS = "design/journeys.html";
export const JOURNEYS_SELECTOR = "section.journeys";
export const JOURNEYS_WIDTH = 1440;
export const JOURNEYS_PAGE = "User Journeys & Sitemaps";
export const SCREENS_PAGE = "Screens";
// The parts the page has, by each section's data-part, and how many of each.
export const JOURNEYS_PARTS = Object.freeze([
  Object.freeze({ part: "journeys", min: 1, max: 1, what: "the journeys table: for each journey, who, what starts it, what they want to know or do, when it is done, and how often" }),
  Object.freeze({ part: "journey-sitemap", min: 1, max: 12, what: "one per journey: where the person comes in, the pages and states they pass through, what they click, and where the goal is met" }),
  Object.freeze({ part: "sitemap", min: 1, max: 1, what: "one sitemap that joins every journey: ways in, pages, states and panels, and where they lead" }),
  Object.freeze({ part: "shared", min: 1, max: 1, what: "the pieces the journeys share: each component or page against the journeys that use it, so it is designed once" }),
]);
// What the page holds, for a designer that draws it in Figma itself (UI/UX v1).
export const JOURNEYS_FORMAT = Object.freeze([
  `A page named "${JOURNEYS_PAGE}", next to the screens, with these frames in this order:`,
  ...JOURNEYS_PARTS.map(({ part, what }) => `- ${part}: ${what}.`),
  "- In every sitemap, mark each box as an entry (Slack, email, a link), a page that exists, a new page, a state or panel on a page, a place elsewhere, or the goal met, with a legend; label each arrow with what the person does.",
  "- Name pages and steps as the screens and the specification do, so each sitemap step can be found among the screens.",
]);

// Every design document in design/: the screens documents and the journeys document.
export function isScreensPath(inside) {
  return SCREENS_FILE.test(String(inside ?? ""));
}

export function isJourneysPath(inside) {
  return String(inside ?? "") === JOURNEYS;
}

// Which Figma page a design document goes on, and which elements of it become frames.
export function figmaPlacement(inside) {
  return isJourneysPath(inside) ? { page: JOURNEYS_PAGE, selector: JOURNEYS_SELECTOR } : { page: SCREENS_PAGE, selector: SCREEN_SELECTOR };
}

// At most eight screens documents and the journeys document.
export const DESIGN_DOCUMENTS_LIMIT = SCREENS_LIMITS.documents + 1;

// The builder writes the screens documents and the design document, nothing else.
export function assertUiuxPath(path) {
  const normalized = String(path ?? "").replace(/\\/g, "/").replace(/^\/workspace\//, "");
  const match = normalized.match(/^projects\/([a-z0-9][a-z0-9-]*)\/(.+)$/);
  const inside = match?.[2] ?? "";
  if (match && !inside.split("/").includes("..") && (inside === "docs/uiux-design.md" || isScreensPath(inside))) return normalized;
  throw new Error(`the UI/UX builder writes only projects/<id>/design/<name>.html and projects/<id>/docs/uiux-design.md: ${path}`);
}

const attribute = (tag, name) => {
  const match = String(tag).match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return match ? (match[1] ?? match[2] ?? match[3] ?? "") : null;
};

// What keeps any design document from being imported into Figma as it is:
// self-contained, with a title, and nothing Figma cannot import.
function documentProblems(text, path) {
  const problems = [];
  if (Buffer.byteLength(text) > SCREENS_LIMITS.bytes) problems.push(`${path} is over ${SCREENS_LIMITS.bytes / 1000} kB`);
  if (!/<title>[^<]*\S[^<]*<\/title>/i.test(text)) problems.push(`${path} has no <title>: Figma names each frame after it`);
  if (/<script\b/i.test(text)) problems.push(`${path} has a <script>: Figma imports what the document shows without running it`);
  if (/<link\b/i.test(text) || /@import\b/i.test(text)) problems.push(`${path} loads a stylesheet: keep every style in its <style> element`);
  if (/<(iframe|object|embed|video|audio|canvas)\b/i.test(text)) problems.push(`${path} has an <iframe>, <object>, <embed>, <video>, <audio> or <canvas>, which Figma cannot import`);
  for (const match of text.matchAll(/\s(src|srcset|poster)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    const value = (match[2] ?? match[3] ?? match[4] ?? "").trim();
    if (!/^data:/i.test(value)) problems.push(`${path} loads a file (${match[1]}="${value.slice(0, 60)}"): inline it as SVG or a data: URL`);
  }
  for (const match of text.matchAll(/url\(\s*(['"]?)([^'")]*)\1\s*\)/gi)) {
    const value = match[2].trim();
    if (!/^(data:|#)/i.test(value)) problems.push(`${path} loads a file in its CSS (url(${value.slice(0, 60)})): inline it as a data: URL`);
  }
  return problems;
}

// A whole <section> tag. A quoted value may hold a ">" (aria-label="Cart > Empty").
const SECTION_TAG = /<section\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi;
const sectionsWithClass = (text, name) => [...text.matchAll(SECTION_TAG)].map((found) => found[0]).filter((tag) => new RegExp(`(^|\\s)${name}(\\s|$)`).test(attribute(tag, "class") ?? ""));

// What keeps one screens document from being imported into Figma as it is,
// one line per problem; empty when it can be. path is the document's path
// inside the project folder. The journeys document has its own rules.
export function screensProblems(html, { path = MAIN_SCREENS } = {}) {
  if (isJourneysPath(path)) return journeysProblems(html, { path });
  const text = String(html ?? "");
  const problems = documentProblems(text, path);
  const screens = sectionsWithClass(text, "screen");
  if (screens.length === 0) problems.push(`${path} has no <section class="screen">: each screen is one, and becomes one Figma frame`);
  if (screens.length > SCREENS_LIMITS.screens) problems.push(`${path} has ${screens.length} screens; Figma imports at most ${SCREENS_LIMITS.screens} from one document, so put the rest in another document in design/`);
  const names = new Set();
  screens.forEach((tag, index) => {
    const name = (attribute(tag, "aria-label") ?? "").trim();
    if (!name) problems.push(`${path}: screen ${index + 1} has no aria-label: its Figma frame is named after it`);
    else if (names.has(name)) problems.push(`${path}: two screens are named "${name}"`);
    names.add(name);
    const width = Number(attribute(tag, "data-width"));
    if (!SCREEN_WIDTHS.includes(width)) problems.push(`${path}: screen ${name ? `"${name}"` : index + 1} has no data-width of ${SCREEN_WIDTHS.join(" or ")}`);
  });
  return problems;
}

// What keeps the journeys document from being imported onto its Figma page:
// the same self-contained rules, and each part of the page in a
// <section class="journeys"> of its own, with an aria-label, its data-part,
// and a data-width of JOURNEYS_WIDTH. It holds no screens.
export function journeysProblems(html, { path = JOURNEYS } = {}) {
  const text = String(html ?? "");
  const problems = documentProblems(text, path);
  if (sectionsWithClass(text, "screen").length) problems.push(`${path} has a <section class="screen">: the screens go in the other documents in design/, not on the journeys page`);
  const sections = sectionsWithClass(text, "journeys");
  if (sections.length === 0) problems.push(`${path} has no <section class="journeys">: each part of the "${JOURNEYS_PAGE}" page is one, and becomes one Figma frame`);
  if (sections.length > SCREENS_LIMITS.screens) problems.push(`${path} has ${sections.length} sections; Figma imports at most ${SCREENS_LIMITS.screens} from one document`);
  const names = new Set();
  const counts = new Map();
  sections.forEach((tag, index) => {
    const name = (attribute(tag, "aria-label") ?? "").trim();
    if (!name) problems.push(`${path}: section ${index + 1} has no aria-label: its Figma frame is named after it`);
    else if (names.has(name)) problems.push(`${path}: two sections are named "${name}"`);
    names.add(name);
    const label = name ? `"${name}"` : String(index + 1);
    if (Number(attribute(tag, "data-width")) !== JOURNEYS_WIDTH) problems.push(`${path}: section ${label} has no data-width of ${JOURNEYS_WIDTH}`);
    const part = (attribute(tag, "data-part") ?? "").trim();
    if (!JOURNEYS_PARTS.some((known) => known.part === part)) problems.push(`${path}: section ${label} has no data-part of ${JOURNEYS_PARTS.map((known) => known.part).join(", ")}`);
    else counts.set(part, (counts.get(part) ?? 0) + 1);
  });
  if (sections.length) {
    for (const { part, min, max, what } of JOURNEYS_PARTS) {
      const count = counts.get(part) ?? 0;
      if (count < min) problems.push(`${path} has no section with data-part="${part}": ${what}`);
      if (count > max) problems.push(`${path} has ${count} sections with data-part="${part}"; at most ${max}`);
    }
  }
  return problems;
}

// The same for the whole folder: documents is { [path inside the project]: html }.
// A new design must have the journeys document; an import of a design approved
// before it was required (requireJourneys: false) checks it only when present.
export function screensFolderProblems(documents, { requireJourneys = true } = {}) {
  const paths = Object.keys(documents ?? {}).filter(isScreensPath).sort();
  const screensDocuments = paths.filter((path) => !isJourneysPath(path));
  const problems = [];
  if (!paths.includes(MAIN_SCREENS)) problems.push(`${MAIN_SCREENS} is missing`);
  if (requireJourneys && !paths.includes(JOURNEYS)) problems.push(`${JOURNEYS} is missing: it is the "${JOURNEYS_PAGE}" page of the Figma design`);
  if (screensDocuments.length > SCREENS_LIMITS.documents) problems.push(`design/ has ${screensDocuments.length} screens documents; at most ${SCREENS_LIMITS.documents}, besides ${JOURNEYS}`);
  for (const path of paths) problems.push(...screensProblems(documents[path], { path }));
  return problems;
}

// The documents in import order: design/screens.html first, then the other
// screens documents by name, then the journeys document.
export function screensOrder(paths) {
  const rank = (path) => (path === MAIN_SCREENS ? 0 : isJourneysPath(path) ? 2 : 1);
  return [...paths].filter(isScreensPath).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

function browserLine(browser) {
  return browser
    ? `Browser: Chromium is installed for this run. Load it in a CommonJS script with \`const { chromium } = require("${BROWSER_DIR}/node_modules/playwright");\`.`
    : `Browser: none could be installed in this workspace, so nothing can be rendered or screenshotted. Say so wherever a check needs one; never describe it as passed.`;
}

// The workflow a step message names (see lib/web-spec-step.mjs).
function workflowKey(workflow) {
  const key = String(workflow ?? "uiux");
  if (!/^[a-z0-9][a-z0-9-]*$/.test(key)) throw new Error(`invalid workflow key: ${key}`);
  return key;
}

// The builder's first message. "Project <id>. Workflow uiux." also tells the
// builder's harness which configuration applies (lib/harness-runtime.ts).
export function builderMessage({ projectId, browser, revisionReason = "", proposedBefore = [], workflow = "uiux" }) {
  if (!PROJECT_ID.test(String(projectId))) throw new Error(`invalid project id: ${projectId}`);
  return [
    `Project ${projectId}. Workflow ${workflowKey(workflow)}.`,
    "",
    `You are the builder of the UI/UX design step, started by run_uiux_build. Design the screens of project ${projectId} from its approved web design specification, as your instructions under "When you are the builder" say. The screens become a Figma design: the designer imports your documents into Figma unchanged.`,
    `- Specification (approved at the SRS gate): projects/${projectId}/docs/srs.md. Brief (the person's starting input): projects/${projectId}/docs/brief.md.`,
    `- Write the screens in projects/${projectId}/${MAIN_SCREENS} (and at most ${SCREENS_LIMITS.documents - 1} more documents in projects/${projectId}/${SCREENS_FOLDER}/), the "${JOURNEYS_PAGE}" page in projects/${projectId}/${JOURNEYS}, and the design document in projects/${projectId}/docs/uiux-design.md. Change nothing else.`,
    `- ${browserLine(browser)}`,
    "- Nobody is asked anything during this run. Where the specification leaves a product choice open, choose a sensible default, mark it **Proposed** in the design document's decision register, and design on it.",
    "- Do not call run_uiux_build, load_uiux_workspace, ask_question or open_items.",
    revisionReason
      ? `- This is a revision the approver requested at the gate: "${String(revisionReason).slice(0, 2000)}". Start from the screens already in projects/${projectId}/${SCREENS_FOLDER}/, the ones the approver saw, and change what the request asks.`
      : "",
    proposedBefore.length ? `- Decisions already recorded as Proposed: ${proposedBefore.join("; ")}.` : "",
    "",
    "When the screens are done and keep the screens rules, return what you designed (3 to 6 points) and every Proposed decision.",
  ].filter((line) => line !== "").join("\n");
}

// What the builder is sent when its documents break the screens rules.
export function screensFixMessage({ projectId, problems }) {
  return [
    `Project ${projectId}. Your screens cannot be imported into Figma as they are. Fix exactly these, change nothing else, and check again:`,
    ...problems.map((problem) => `- ${problem}`),
    "",
    "Return what you changed (1 to 4 points).",
  ].join("\n");
}

// What one design grader of a round is sent. Every grader of a round gets
// the same message, except its scratch folder.
export function uiGraderMessage({ projectId, round, grader, commit, browser, workflow = "uiux" }) {
  const scratch = `/tmp/grader-r${round}-g${grader}`;
  return [
    `Project ${projectId}. Workflow ${workflowKey(workflow)}.`,
    "",
    `Grade the screens design of project ${projectId} against its approved web design specification. Round ${round}.`,
    `- Target: the screens documents in projects/${projectId}/${SCREENS_FOLDER}/ (commit ${commit}), first ${MAIN_SCREENS}. They are imported into Figma unchanged: each <section class="screen"> becomes one frame, named after its aria-label, at its data-width (390 or 1280 px). Open each document from the file system (file:///workspace/projects/${projectId}/...) in Chromium and screenshot each screen at its width.`,
    `- Also ${JOURNEYS}: the "${JOURNEYS_PAGE}" page, imported onto a Figma page of its own. It is not a screen: judge it under Flows, as your METRICS say.`,
    `- ${browserLine(browser)}`,
    `- Your scratch folder for scripts and screenshots: ${scratch}. Write nothing anywhere else, and change no project file.`,
    `- Approved sources: projects/${projectId}/docs/srs.md, the web design specification, approved by a person at the SRS gate; its acceptance checks say what each screen must show. projects/${projectId}/docs/brief.md, the person's brief, unchanged. projects/${projectId}/docs/uiux-design.md is the builder's design document: its decisions marked Proposed are the builder's defaults, not the owner's.`,
    "- The screens are a design, not a working app: judge what each screen shows, in each state the specification needs, not whether anything runs.",
    "",
    "Return the verdict, every metric's score with its evidence, the required revisions (mark each product choice as a decision for the owner), and the next-level items: what each 8 or 9 needs to reach the next score. metric is the metric's number in your METRICS list. Use applicable false only where your SCORING allows N/A, and quote the scope statement in the evidence.",
  ].join("\n");
}

// What the builder is sent between rounds.
export function builderRevisionMessage({ projectId, round, findings }) {
  return [
    `Project ${projectId}. Round ${round} of grading is done: three independent design graders scored the screens. Revise them as the "Revise" step of your grade-refine-loop skill says: plan the fixes as lead, delegate them by your team setup, review the result, and check every document against the screens rules again. Never change the specification or its acceptance checks to make the design pass.`,
    "",
    findings,
    "",
    "Return what this revision changed (3 to 6 points, each tied to the findings) and every Proposed decision you added.",
  ].join("\n");
}
