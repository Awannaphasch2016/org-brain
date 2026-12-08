// UI/UX design on the UI/UX workflow (owner, 2026-12-08): what the uiux agent
// may write, and what its run tells the builder and the graders. The run
// itself is agents/uiux/agent/tools/run_uiux_build.ts; the loop is
// lib/grade-refine-loop.mjs. This file imports nothing.

const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;

// Where Chromium and Playwright are installed for the graders, when they can
// be (agents/uiux/agent/lib/browser.ts).
export const BROWSER_DIR = "/tmp/karant-browser";

// The builder writes the screens in ui/ and the design document, nothing else.
export function assertUiuxPath(path) {
  const normalized = String(path ?? "").replace(/\\/g, "/").replace(/^\/workspace\//, "");
  const match = normalized.match(/^projects\/([a-z0-9][a-z0-9-]*)\/(.+)$/);
  const inside = match?.[2] ?? "";
  if (!match || inside.split("/").includes("..")) throw new Error(`the UI/UX builder writes only projects/<id>/ui/ and projects/<id>/docs/uiux-design.md: ${path}`);
  if (inside === "docs/uiux-design.md" || (inside.startsWith("ui/") && !/(^|\/)node_modules(\/|$)/.test(inside))) return normalized;
  throw new Error(`the UI/UX builder writes only projects/<id>/ui/ and projects/<id>/docs/uiux-design.md: ${path}`);
}

function browserLine(browser) {
  return browser
    ? `Browser: Chromium is installed for this run. Load it in a CommonJS script with \`const { chromium } = require("${BROWSER_DIR}/node_modules/playwright");\`.`
    : `Browser: none could be installed in this workspace, so no check can run in a browser. Say so wherever a check needs one; never describe it as passed.`;
}

// The builder's first message. "Project <id>. Workflow uiux." also tells the
// builder's harness which configuration applies (lib/harness-runtime.ts).
export function builderMessage({ projectId, browser, revisionReason = "", proposedBefore = [] }) {
  if (!PROJECT_ID.test(String(projectId))) throw new Error(`invalid project id: ${projectId}`);
  return [
    `Project ${projectId}. Workflow uiux.`,
    "",
    `You are the builder of the UI/UX design step, started by run_uiux_build. Build the screens of project ${projectId} from its approved web design specification, as your instructions under "When you are the builder" say.`,
    `- Specification (approved at the SRS gate): projects/${projectId}/docs/srs.md. Brief (the person's starting input): projects/${projectId}/docs/brief.md.`,
    `- Build in projects/${projectId}/ui/ and write projects/${projectId}/docs/uiux-design.md. Change nothing else.`,
    `- ${browserLine(browser)}`,
    "- Nobody is asked anything during this run. Where the specification leaves a product choice open, choose a sensible default, mark it **Proposed** in the design document's decision register, and build on it.",
    "- Do not call run_uiux_build, load_uiux_workspace, ask_question or open_items.",
    revisionReason
      ? `- This is a revision the approver requested at the gate: "${String(revisionReason).slice(0, 2000)}". Start from the version already in projects/${projectId}/ui/, the one the approver saw, and change what the request asks.`
      : "",
    proposedBefore.length ? `- Decisions already recorded as Proposed: ${proposedBefore.join("; ")}.` : "",
    "",
    "When the build is done and its tests pass, return what you built (3 to 6 points) and every Proposed decision.",
  ].filter((line) => line !== "").join("\n");
}

// What one code grader of a round is sent. Every grader of a round gets the
// same message, except its scratch folder and port.
export function uiGraderMessage({ projectId, round, grader, commit, browser }) {
  const port = 4100 + Number(grader);
  const scratch = `/tmp/grader-r${round}-g${grader}`;
  return [
    `Project ${projectId}. Workflow uiux.`,
    "",
    `Grade the UI build of project ${projectId} against its approved web design specification. Round ${round}.`,
    `- Target build: the static web app in projects/${projectId}/ui/ (commit ${commit}). From /workspace, start it with \`python3 -m http.server ${port} --bind 127.0.0.1 --directory projects/${projectId}/ui\` and open http://127.0.0.1:${port}/. Stop the server before you report.`,
    `- Tests: \`node --test\` from projects/${projectId}/ui. How to run is also in projects/${projectId}/ui/README.md.`,
    `- ${browserLine(browser)}`,
    `- Your scratch folder for scripts and screenshots: ${scratch}. Write nothing anywhere else, and change no project file.`,
    `- Approved sources: projects/${projectId}/docs/srs.md, the web design specification, approved by a person at the SRS gate; its acceptance checks are the required checks. projects/${projectId}/docs/brief.md, the person's brief, unchanged. projects/${projectId}/docs/uiux-design.md is the builder's design document: its decisions marked Proposed are the builder's defaults, not the owner's.`,
    "- There are no test accounts. Data the specification says is stored is kept in the browser unless the specification requires a server.",
    "",
    "Return the verdict, every metric's score with its evidence, the required revisions (mark each product choice as a decision for the owner), and the next-level items: what each 8 or 9 needs to reach the next score. metric is the metric's number in your METRICS list. Use applicable false only where your SCORING allows N/A, and quote the scope statement in the evidence.",
  ].join("\n");
}

// What the builder is sent between rounds.
export function builderRevisionMessage({ projectId, round, findings }) {
  return [
    `Project ${projectId}. Round ${round} of grading is done: three independent code graders scored the build. Revise it as the "Revise" step of your grade-refine-loop skill says for code: plan the fixes as lead, delegate them by your team setup, review the diff, and run the tests. Never change the specification or its acceptance checks to make the build pass.`,
    "",
    findings,
    "",
    "Return what this revision changed (3 to 6 points, each tied to the findings) and every Proposed decision you added.",
  ].join("\n");
}
