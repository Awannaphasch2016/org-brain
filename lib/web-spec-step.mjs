// The web design specification on the UI/UX workflow (owner, 2026-12-08):
// what its run tells the author and the graders. The run itself is
// agents/specification/agent/tools/run_web_design_spec_loop.ts; the loop is
// lib/grade-refine-loop.mjs. This file imports nothing.

const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;

function checked(projectId) {
  if (!PROJECT_ID.test(String(projectId ?? ""))) throw new Error(`invalid project id: ${projectId}`);
  return projectId;
}

function sources(projectId) {
  return [
    `- The specification: projects/${projectId}/docs/srs.md.`,
    `- The brief: projects/${projectId}/docs/brief.md, the person's starting input, unchanged since it was given. It is the only approved source. Never edit it.`,
    "- The company design system: /workspace/knowledge/design-systems/DS-company.md and design-system.json. The UX baseline: /workspace/knowledge/design-systems/DS-ux-baseline.md.",
  ];
}

// The workflow a step message names: the project's own (UI/UX v2, or one of
// the UI/UX model test's workflows, lib/model-test.mjs), so a session that
// cannot read the project's record still runs with its workflow's settings.
function workflowKey(workflow) {
  const key = String(workflow ?? "uiux");
  if (!/^[a-z0-9][a-z0-9-]*$/.test(key)) throw new Error(`invalid workflow key: ${key}`);
  return key;
}

// The author's first message in a run that revises at the approver's request.
// "Project <id>. Workflow uiux." also tells the author's harness which
// configuration applies (lib/harness-runtime.ts).
export function authorRequestMessage({ projectId, reason, workflow = "uiux" }) {
  checked(projectId);
  return [
    `Project ${projectId}. Workflow ${workflowKey(workflow)}.`,
    "",
    `You are the author of the web design specification of project ${projectId}, started by run_web_design_spec_loop. Follow "When you are the author" in your instructions.`,
    ...sources(projectId),
    `- The approver requested a revision at the gate: "${String(reason).slice(0, 2000)}". The specification in the workspace is the version they saw. Apply the request; record each decision it makes as decided by the approver, quoting it.`,
    "",
    "Return what you changed (3 to 6 points, tied to the request) and every decision you marked Proposed.",
  ].join("\n");
}

// The author's message after a round of grading. The first one of a run
// introduces the role; later ones go to the same author.
export function authorRevisionMessage({ projectId, round, findings, first = false, workflow = "uiux" }) {
  checked(projectId);
  return [
    ...(first
      ? [
          `Project ${projectId}. Workflow ${workflowKey(workflow)}.`,
          "",
          `You are the author of the web design specification of project ${projectId}, started by run_web_design_spec_loop. Follow "When you are the author" in your instructions.`,
          ...sources(projectId),
          "",
        ]
      : []),
    `Round ${round} of grading is done: three independent web design specification graders scored the specification. Revise it as the "Revise" step of your grade-refine-loop skill says, from these merged findings, in this order:`,
    "",
    findings,
    "",
    "Return what this revision changed (3 to 6 points, each tied to the findings) and every decision you marked Proposed.",
  ].join("\n");
}

// What one grader of a round is sent. Every grader of a round gets the same
// message. requirements: the company standard's requirements for the
// specification, when the step's harness tells its graders them
// (lib/harness.mjs toldDocument; only once the standard is approved).
export function specGraderMessage({ projectId, round, commit, requirements = null, workflow = "uiux" }) {
  checked(projectId);
  return [
    `Project ${projectId}. Workflow ${workflowKey(workflow)}.`,
    "",
    `Grade the web design specification of project ${projectId}. Round ${round}.`,
    `- Artifact: projects/${projectId}/docs/srs.md (commit ${commit}).`,
    `- Approved source: projects/${projectId}/docs/brief.md, the person's brief, unchanged since it was given. In the specification's decision register, a decision marked Proposed is the author's default, not the person's; one recorded as decided by the approver or the person is theirs.`,
    "- The company design system, for checking the names the specification uses: /workspace/knowledge/design-systems/DS-company.md and design-system.json; the UX baseline: /workspace/knowledge/design-systems/DS-ux-baseline.md.",
    "- The company's completeness checks and traceability rules, which apply within the specification's own structure: /workspace/knowledge/guidelines/srs-completeness.md and /workspace/knowledge/guidelines/traceability.md.",
    "- Read only: change no file.",
    "",
    ...(requirements ? [String(requirements).trim(), ""] : []),
    "Return the verdict, every metric's score with its evidence, the required revisions (mark each product choice as a decision for the owner), and the next-level items: what each 8 or 9 needs to reach the next score. metric is the metric's number in your METRICS list; applicable is always true. Verify every worked example and number arithmetically, and check that every acceptance check agrees with what it verifies and can run in the order written.",
  ].join("\n");
}
