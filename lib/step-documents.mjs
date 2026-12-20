// Document steps on the step runner (lib/step-runs.mjs,
// docs/agent-architecture/iso-step-runner.md, section 8): for each, what its
// Eve agent's tools do, with the same library functions.
//   load tool       inputs(): the loader the tool calls (its access and
//                   approved-baseline checks included), at the step's open
//                   pull request's head, else at the default branch, with the
//                   files earlier runs of the step reported over them
//   validate tool   check(): the step's validator, on those files with the
//                   run's over them, loaded again so the checks see what the
//                   pull request will hold
//   open_items      the register in inputs(), and the report's add and
//                   resolve operations (applyRegisterOps)
//   pull request    open(): the step's opener, which validates again,
//                   commits the files and the register, and returns the card
// A step whose load tool returns more than files (the items a report must
// cover, say) puts that in karant/<load tool>.json among the files, and its
// tool table says so. Everything that reaches GitHub is given, so tests run
// without it.
import { closureInputs, openClosurePullRequest, validateClosure } from "./closure.mjs";
import { gateApproverIds } from "./gate-actions.mjs";
import { findOpenStepRun, readRepoTextFile } from "./github.mjs";
import { validateFeatureIssues } from "./issues-validate.mjs";
import { parseOpenItems, REGISTER_FILE } from "./open-items.mjs";
import { openPlanDraft } from "./plan-draft.mjs";
import { issuePlanWriteGrant } from "./plan-guard.mjs";
import { openIssuePlanDraft } from "./planning-draft.mjs";
import { loadApprovedArchitecture, loadApprovedDocument, loadApprovedTor } from "./project-files.mjs";
import { validateProjectPlan } from "./project-plan-validate.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { checkBaselines } from "./release.mjs";
import { applyRegisterOps, draftFilesOf, mergeFiles } from "./step-runs.mjs";

const textOf = (files, path) => files.find((file) => file.path === path)?.content ?? "";
const stampOf = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
const asFiles = (record) => Object.entries(record ?? {}).map(([path, content]) => ({ path, content: String(content) }));
const asRecord = (files) => Object.fromEntries(files.map((file) => [file.path, file.content]));

// The approved documents a loader checks, by their project.yaml block.
const DOCUMENTS = Object.freeze({ tor: "TOR", projectPlan: "project plan", srs: "SRS", architecture: "architecture", planning: "feature-issue plan", implementation: "build", testing: "test baseline", uat: "UAT report", release: "release", uiux: "UI/UX design" });

// Why a loader stopped, in words for the step's thread.
export function loadStopText(reason) {
  const said = String(reason ?? "").trim() || "refused";
  const match = said.match(/^([A-Za-z]+)-(not-approved|rejected|hash-mismatch)$/);
  if (!match) return `the project's files were not loaded (${said})`;
  const name = DOCUMENTS[match[1]] ?? match[1];
  if (match[2] === "not-approved") return `the ${name} this step starts from is not approved yet (${said})`;
  if (match[2] === "rejected") return `the ${name} this step starts from was rejected (${said})`;
  return `the approved ${name} no longer matches the hash recorded when it was approved (${said}): revert it on the default branch, or start a new project`;
}

// A document step's adapter. step:
//   stage        the step's id (lib/phases.mjs)
//   prefix       its pull requests' branches: <prefix><project>/<stamp>
//   writes       the files a run writes, under projects/<project>/
//   load         (client, actor) -> the loader its load tool calls
//   loadTool     its load tool's name, when the tool returns more than files
//   loaded       ({ projectId, project, files }) -> what that tool returns
//   check        ({ projectId, project, files }) -> problems
//   grant        (client, projectId) -> { ok, grant } | { ok: false, reason }
//   open         (client, { projectId, project, files, openItems, stamp,
//                baseBranch, grant, summary }) -> { card, number, url }
// deps:
//   createClient(projectKey) -> the project's GitHub client
//   workersOf(run)           -> who may work in the project (a platform list)
export function documentStepAdapter(step, { createClient, workersOf, now = () => new Date(), findOpen = findOpenStepRun, readText = readRepoTextFile }) {
  const register = (projectId) => `projects/${projectId}/${REGISTER_FILE}`;
  const defaultBranch = async (client) => {
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    if (typeof repository?.default_branch !== "string" || !repository.default_branch) throw new Error("the project's repository has no default branch");
    return repository.default_branch;
  };
  // The project as the step's load tool sees it, or { stop }.
  async function load(run) {
    const projectId = run.project_key;
    const client = await createClient(projectId);
    const base = await defaultBranch(client);
    const pull = await findOpen(client, { branchPrefix: `${step.prefix}${projectId}/` });
    const loaded = await step.load(client, { projectId, headRef: pull?.branch ?? base, userId: run.started_by || null, allowedUserIds: await workersOf(run) });
    if (loaded.denied) return { stop: `the project's files were not loaded: the person who started this run (${run.started_by || "nobody"}) may not work in project ${projectId} (${loaded.reason ?? "refused"})` };
    if (loaded.stop) return { stop: loadStopText(loaded.reason) };
    return { client, base, pull, sha: loaded.sha ?? null, project: loaded.project ?? null, files: asFiles(loaded.files), context: loaded.context ?? null };
  }
  // The files the step's checks and opener see: the repository's, with the
  // run's over them.
  async function current(run, files) {
    const got = await load(run);
    if (got.stop) throw new Error(got.stop);
    return { ...got, files: mergeFiles(got.files, files) };
  }
  return {
    writable: (run) => step.writes.map((name) => `projects/${run.project_key}/${name}`),

    async inputs(run) {
      const got = await load(run);
      if (got.stop) return { stop: got.stop };
      const files = mergeFiles(got.files, draftFilesOf(run));
      const told = step.loadTool && step.loaded ? [{ path: `karant/${step.loadTool}.json`, content: `${JSON.stringify(step.loaded({ projectId: run.project_key, project: got.project, files: asRecord(files), context: got.context }), null, 2)}\n` }] : [];
      return { files: [...files, ...told], register: parseOpenItems(textOf(files, register(run.project_key))), ref: got.sha, pr: got.pull?.number ?? null };
    },

    async check(run, files) {
      const got = await current(run, files);
      return step.check({ run, projectId: run.project_key, project: got.project, files: asRecord(got.files), context: got.context });
    },

    async open(run, result, { answered }) {
      const projectId = run.project_key;
      const got = await current(run, result.files);
      const issued = step.grant ? await step.grant(got.client, projectId) : { ok: true, grant: null };
      if (!issued.ok) throw new Error(issued.reason);
      // The register the pull request starts from: its own branch's, when
      // the step has an open pull request, else the default branch's.
      let openItems = "";
      if (result.register?.length) {
        const text = (await readText(got.client, register(projectId), got.pull?.branch ?? got.base)) ?? "";
        openItems = applyRegisterOps(text, { projectId, stage: run.stage, ops: result.register, answered, workers: await workersOf(run) });
      }
      const opened = await step.open(got.client, { run, projectId, project: got.project, files: asRecord(got.files), openItems, stamp: stampOf(now()), baseBranch: got.base, grant: issued.grant, summary: result.summary ?? "", context: got.context });
      return { card: opened.card, number: opened.number, url: opened.url ?? null };
    },
  };
}

// --- the steps ------------------------------------------------------------------------

const docs = (projectId, name) => `projects/${projectId}/docs/${name}`;

// Project plan (project-planner): load_plan_workspace, validate_project_plan,
// create_project_plan_pull_request. Starts from the approved TOR. The people
// who may approve a final duration are the project-plan phase's deciders
// (lib/authorize.mjs phaseDeciders), as for the Eve tools (lib/actors.ts
// decidersOf). approvers({ run, projectId }): without the platform's database,
// the owner alone (gateApproverIds).
export function planStep({ approvers = () => gateApproverIds(), load = loadApprovedTor, grant = issuePlanWriteGrant, open = openPlanDraft } = {}) {
  const texts = (projectId, files) => ({
    plan: files[docs(projectId, "project-plan.md")] ?? "",
    tor: files[docs(projectId, "tor.md")] ?? "",
    elicitationLog: files[docs(projectId, "plan-elicitation-log.md")] ?? "",
  });
  return {
    stage: "project-plan",
    prefix: "project-plan/",
    writes: ["docs/project-plan.md", "docs/plan-elicitation-log.md", "docs/plan-feedback.md"],
    load,
    async check({ run, projectId, files }) {
      const result = validateProjectPlan({ ...texts(projectId, files), approverIds: [...(await approvers({ run, projectId }))] });
      return result.ok ? [] : [...result.errors, ...result.details];
    },
    grant,
    open: async (client, { run, projectId, files, openItems, stamp, baseBranch, grant: given }) =>
      open(client, { projectId, openItems, stamp, branch: `project-plan/${projectId}/${stamp}`, grant: given, baseBranch, approverIds: [...(await approvers({ run, projectId }))], ...texts(projectId, files), feedback: files[docs(projectId, "plan-feedback.md")] ?? "", projectYaml: files[`projects/${projectId}/project.yaml`] ?? "" }),
  };
}

// Feature-issue plan (planning): load_approved_architecture,
// validate_feature_issues, create_issue_plan_pull_request. It creates no
// GitHub issues: create_github_issues runs after the plan is merged.
export function planningStep({ load = loadApprovedArchitecture, open = openIssuePlanDraft } = {}) {
  const texts = (projectId, files) => ({ architecture: files[docs(projectId, "architecture.md")] ?? "", srs: files[docs(projectId, "srs.md")] ?? "", issues: files[docs(projectId, "feature-issues.md")] ?? "" });
  return {
    stage: "planning",
    prefix: "plan/",
    writes: ["docs/feature-issues.md"],
    load,
    check({ projectId, files }) {
      const { architecture, srs, issues } = texts(projectId, files);
      if (!architecture || !issues) return ["Architecture and feature-issues drafts must both be present."];
      const result = validateFeatureIssues({ issuesMarkdown: issues, architecture, srs });
      return result.ok ? [] : [...result.errors];
    },
    open: (client, { projectId, files, openItems, stamp, baseBranch }) => open(client, { projectId, openItems, stamp, baseBranch, ...texts(projectId, files) }),
  };
}

// Closure (closure): load_closure_workspace, create_closure_pull_request.
// Starts from the approved release. Its checks read every file of the
// project but the report, as the Eve tool's do. findingsOf(projectId): the
// project's findings from the platform's database (CD-063), read once per
// load and carried to the checks and the opener as the load's context.
export function closureStep({ load = (client, input) => loadApprovedDocument(client, { ...input, block: "release" }), open = openClosurePullRequest, findingsOf = null } = {}) {
  const report = (projectId) => docs(projectId, "closure-report.md");
  const others = (projectId, files) => Object.fromEntries(Object.entries(files).filter(([path]) => path !== report(projectId)));
  const projectOf = (projectId, files, project) => project ?? parseSimpleYaml(files[`projects/${projectId}/project.yaml`] ?? "");
  const findingsIn = (context) => (Array.isArray(context?.findings) ? context.findings : undefined);
  return {
    stage: "closure",
    prefix: "closure/",
    writes: ["docs/closure-report.md"],
    async load(client, input) {
      const loaded = await load(client, input);
      if (!findingsOf || loaded?.denied || loaded?.stop) return loaded;
      return { ...loaded, context: { findings: await findingsOf(input.projectId) } };
    },
    loadTool: "load_closure_workspace",
    loaded({ projectId, project, files, context }) {
      const inputs = closureInputs({ projectId, project, files, findings: findingsIn(context) });
      return { baselines: checkBaselines(project, files, projectId, "closure"), handover: inputs.handover, findings: inputs.findings, reportPath: report(projectId) };
    },
    check({ projectId, project, files, context }) {
      const result = validateClosure({ projectId, project: projectOf(projectId, files, project), files: others(projectId, files), report: files[report(projectId)] ?? "", findings: findingsIn(context) });
      return result.ok ? [] : [...result.errors];
    },
    open: (client, { projectId, project, files, openItems, stamp, baseBranch, context }) =>
      open(client, { projectId, openItems, baseBranch, stamp, project: projectOf(projectId, files, project), files: others(projectId, files), report: files[report(projectId)] ?? "", findings: findingsIn(context) }),
  };
}
