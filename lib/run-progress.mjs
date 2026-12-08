// What a run status shows about progress (owner, 2026-12-04, idea 4): the
// step's stages on a bar, the work count where a step has one, and a time
// estimate in words. Nothing in a run happens in parallel: a step is one
// agent, and where it uses helper agents they take turns, so the stages are
// a simple sequence. This file imports nothing.

const READ = /^load_|^read_file$|^glob$|^grep$|^load-knowledge$/;
const WRITE = /^write_file$|^edit_file$|^web_search$|^web_fetch$|^ask_question$|^open_items$/;

// Each stage: the words people read, and the tools that show the run is in it.
const DOCUMENT = [
  ["reading the project documents", READ],
  ["drafting the document", WRITE],
  ["checking the draft", /^validate_|^run_tests$/],
  ["opening the pull request", /^create_.*pull_request$|^create_github_issues$/],
];
// The writer and the verifier take turns inside one tool, so they are one
// stage. The web design specification's grade-refine loop is such a tool.
const UNIT = [
  ["reading the project documents", READ],
  ["drafting and reviewing the document", /^run_[a-z_]+_(unit|loop)$|^agent$|^validate_|^write_file$|^edit_file$|^ask_question$|^open_items$|^web_/],
  ["opening the pull request", /^create_.*pull_request$/],
];
// The UI/UX design runs in one tool: the builder builds, the graders grade,
// the builder revises, and the pull request is opened.
const GRADED_BUILD = [
  ["reading the approved specification", READ],
  ["building the screens, grading them, and opening the pull request", /^run_uiux_build$/],
];
const BUILD = [
  ["reading the project documents", READ],
  ["building the feature issues", /^write_file$|^edit_file$|^run_tests$|^bash$|^commit_issue$|^ask_question$|^open_items$|^web_/],
  ["testing, reviewing, and opening the pull request", /^open_reviewed_build$|^create_build_pull_request$/],
];
const TEST = [
  ["reading the project documents", READ],
  ["writing the tests", WRITE],
  ["running the tests", /^run_tests$|^bash$/],
  ["opening the pull request and waiting for browser verification", /^open_verified_test_pull_request$|^create_test_pull_request$|^get_verification$/],
];

export const STAGES = Object.freeze({
  tor: DOCUMENT,
  "project-planner": DOCUMENT,
  planning: DOCUMENT,
  acceptance: DOCUMENT,
  release: DOCUMENT,
  closure: DOCUMENT,
  specification: UNIT,
  architecture: UNIT,
  uiux: GRADED_BUILD,
  implementation: BUILD,
  tester: TEST,
});

// The usual length of a step's run, in minutes: starting values, to be
// corrected from real runs. The status says "about" and never promises.
export const USUAL_MINUTES = Object.freeze({
  tor: 6,
  "project-planner": 6,
  specification: 15,
  architecture: 15,
  uiux: 45,
  planning: 8,
  implementation: 18,
  tester: 20,
  acceptance: 8,
  release: 6,
  closure: 5,
});

// The tool whose calls count the step's work, and what one call is.
export const WORK_UNITS = Object.freeze({ implementation: { tool: "commit_issue", one: "feature issue", many: "feature issues" } });

export function stageCount(agent) {
  return STAGES[agent]?.length ?? 0;
}

// The stage (1-based) a tool call belongs to, or null. The latest stage that
// names the tool wins, so a tool used in two stages moves the run forward.
export function stageOf(agent, tool) {
  const stages = STAGES[agent];
  const name = String(tool ?? "");
  if (!stages || !name) return null;
  for (let index = stages.length - 1; index >= 0; index -= 1) {
    if (stages[index][1].test(name)) return index + 1;
  }
  return null;
}

// A run never goes back a stage.
export function nextStage(agent, previous, tool) {
  const seen = stageOf(agent, tool);
  const before = Number.isInteger(previous) ? previous : 0;
  const stage = Math.max(before, seen ?? 0);
  return stage > 0 ? Math.min(stage, stageCount(agent)) : null;
}

export function stageWords(agent, stage) {
  return STAGES[agent]?.[stage - 1]?.[0] ?? null;
}

export function progressBar(agent, stage, { done = false } = {}) {
  const total = stageCount(agent);
  if (!total) return "";
  const filled = done ? total : Math.max(0, Math.min(total, Number.isInteger(stage) ? stage : 0));
  return `${"🟩".repeat(filled)}${"⬜".repeat(total - filled)}`;
}

// "7 of 12 feature issues", "7 feature issues", or "" when the step counts
// nothing. A count above the total (revisions) is shown without it.
export function workWords(agent, work) {
  const unit = WORK_UNITS[agent];
  const count = Number(work?.count ?? 0);
  if (!unit || !Number.isInteger(count) || count < 1) return "";
  const total = Number.isInteger(work?.total) && work.total >= count ? work.total : null;
  if (total) return `${count} of ${total} ${unit.many}`;
  return `${count} ${count === 1 ? unit.one : unit.many}`;
}

// { words, late }: "about 12 min left", or late with "longer than the usual 18 min".
export function estimateWords(agent, elapsedMs) {
  const usual = USUAL_MINUTES[agent];
  if (!usual || !Number.isFinite(elapsedMs) || elapsedMs < 0) return { words: "", late: false };
  const left = usual - Math.floor(elapsedMs / 60_000);
  if (left >= 1) return { words: `about ${left} min left`, late: false };
  return { words: `longer than the usual ${usual} min`, late: true };
}
