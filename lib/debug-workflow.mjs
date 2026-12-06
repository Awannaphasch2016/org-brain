// CD-037 (owner, 2026-12-04): the Debug workflow runs selected phases on
// their own, from the state an existing project had when those phases began,
// without running the phases before them. First scope: Implementation only.
//
// A run is started by the approver with a top-level message:
//   debug implementation from <project id>
// ISO Workflows makes a new project in its own repository, seeded with the
// source project's files exactly as they were when its feature plan was
// approved, and starts the phase the way the ISO workflow does.
import { assessDocumentApproval } from "./baseline.mjs";
import { startBuildRun } from "./build.mjs";
import { parseFencedRecord } from "./gate-decision.mjs";
import { listIssueComments, readRepoTextFile } from "./github.mjs";
import { phaseForAgent, PHASES } from "./phases.mjs";
import { repositoryState, seededProjectYaml, seedProjectRepository } from "./project-home.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { RECORDING_POINTER_KIND } from "./recording-pr.mjs";
import { definitionYaml, PHASE_INPUTS, WORKFLOW_DEFINITIONS } from "./workflows.mjs";

const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;

// { phases, source } from "debug <phase> from <project id>", or null when the
// message is not a debug command. A leading mention of the app is allowed.
// The phase may be given by its id or its title ("build").
export function parseDebugCommand(text) {
  const match = String(text ?? "").trim().replace(/^(?:<@[A-Z0-9]+>\s*)+/, "").match(/^debug\s+([a-z-]+)\s+from\s+`?([a-z0-9][a-z0-9-]*)`?\s*\.?$/i);
  if (!match) return null;
  const word = match[1].toLowerCase();
  const phase = PHASES.find((entry) => entry.id === word || entry.stage === word || entry.title.toLowerCase() === word);
  return { phases: [phase?.id ?? word], source: match[2] };
}

// How to write the command, for a refusal.
export const DEBUG_USAGE = `Write it as: debug implementation from <project id>. Phases a debug run can start: ${WORKFLOW_DEFINITIONS.debug.phases.join(", ")}.`;

// The origin commit that holds the source project as it was when the approval
// its phase needs was recorded: the merge commit of that approval's recording
// pull request.
async function seedCommit(origin, { source, project, block }) {
  const pullNumber = Number(project?.[block]?.pullRequest);
  if (!Number.isInteger(pullNumber) || pullNumber < 1) throw new Error(`${source} does not say which pull request its ${block} approval came from`);
  const pointer = (await listIssueComments(origin, pullNumber))
    .map((comment) => parseFencedRecord(comment.body, RECORDING_POINTER_KIND))
    .find((record) => Number.isInteger(record?.recordingPr));
  if (!pointer) throw new Error(`the record of ${source}'s ${block} approval was not found on pull request #${pullNumber}`);
  const recording = await origin.request("GET", `/repos/${origin.owner}/${origin.repo}/pulls/${pointer.recordingPr}`);
  const commit = String(recording?.merge_commit_sha ?? "");
  if (recording?.merged !== true || !/^[0-9a-f]{40}$/.test(commit)) throw new Error(`the record of ${source}'s ${block} approval (pull request #${pointer.recordingPr}) is not merged`);
  return commit;
}

// The first free name: <source>-debug-1, -2, ... A repository that an earlier
// attempt created but did not fill is used again.
async function debugProjectId(origin, source, { env, mint, now, state = repositoryState, home = null }) {
  for (let n = 1; n <= 50; n += 1) {
    const id = `${source}-debug-${n}`;
    // CD-041: an id that another project already has is not free either.
    if (home && !(await home.unrecorded(id))) continue;
    if ((await state(origin, id, { github: home?.github ?? null, env, mint, now })) !== "seeded") return id;
  }
  throw new Error(`${source} already has 50 debug projects; delete some first`);
}

// Makes the debug project. origin: a client for the platform's repository.
// home (CD-041, lib/project-registration.mjs): the organisation the run was
// asked for in. The source must be that organisation's project, the
// repository is made in its GitHub organisation, and the project is recorded.
// Returns { projectId, source, commit, phases, client, repo, url, files, checked }.
export async function prepareDebugProject(origin, { source, phases, home = null, env = process.env, mint, now, sleep, seed = seedProjectRepository, state = repositoryState } = {}) {
  if (!PROJECT_ID.test(String(source ?? ""))) throw new Error("the source project id is not valid");
  if (home && !(await home.owns(source))) throw new Error(`${home.organization.name} has no project ${source}`);
  // The Debug definition owns its phase order; a run names the phase it
  // expects, and is refused when the definition does not start there.
  const chosen = [...WORKFLOW_DEFINITIONS.debug.phases];
  for (const id of phases ?? []) {
    if (!chosen.includes(id)) throw new Error(`the Debug workflow cannot run ${id} yet`);
  }
  if (!PHASE_INPUTS[chosen[0]]) throw new Error(`the inputs of ${chosen[0]} are not described yet`);
  const repository = await origin.request("GET", `/repos/${origin.owner}/${origin.repo}`);
  const current = await readRepoTextFile(origin, `projects/${source}/project.yaml`, repository.default_branch);
  if (current == null) throw new Error(`there is no project ${source} in ${origin.owner}/${origin.repo}`);
  const project = parseSimpleYaml(current);
  // The run starts at its first phase, so that phase's inputs must be approved.
  const needs = PHASE_INPUTS[chosen[0]].approved;
  for (const block of needs) {
    const approval = assessDocumentApproval(project, block);
    if (!approval.ok) throw new Error(`${source} cannot seed ${chosen[0]}: its ${block} step is not approved (${approval.reason})`);
  }
  const commit = await seedCommit(origin, { source, project, block: needs.at(-1) });
  const then = await readRepoTextFile(origin, `projects/${source}/project.yaml`, commit);
  if (then == null) throw new Error(`projects/${source}/project.yaml was not found at ${commit}`);
  for (const block of needs) {
    if (!assessDocumentApproval(parseSimpleYaml(then), block).ok) throw new Error(`${source} did not have its ${block} step approved at ${commit}`);
  }
  const projectId = await debugProjectId(origin, source, { env, mint, now, state, home });
  const projectYaml = seededProjectYaml(then, { projectId, definition: definitionYaml({ key: "debug", seed: { project: source, commit } }) });
  const made = await seed(origin, { projectId, from: source, sourceSha: commit, projectYaml, github: home?.github ?? null, env, mint, now, sleep });
  if (home) await home.record(projectId, made.repo);
  return { projectId, source, commit, phases: chosen, ...made };
}

// The state record a debug run opens its thread with.
export function debugRunNotice(run) {
  const titles = run.phases.map((id) => PHASES.find((phase) => phase.id === id)?.title ?? id).join(", then ");
  return {
    text: [
      `Debug run \`${run.projectId}\`: ${titles} only.`,
      `Seeded from \`${run.source}\` as it was when its feature plan was approved (commit \`${run.commit.slice(0, 7)}\`): ${run.files} file${run.files === 1 ? "" : "s"} copied; every approved document matches its recorded fingerprint. No earlier step is run again.`,
      `Repository ${run.created ? "created" : "ready"}: <${run.url}|${run.repo}>. This run's code, issues, pull requests, and approvals are there. Nothing is written to \`${run.source}\`.`,
    ].join("\n"),
    blocks: [],
  };
}

// Prepares the project and starts its first phase, as the gate chain does
// for an ISO project. Returns the run and what to deliver in the thread.
export async function startDebugRun({ origin, source, phases, home = null, actor = null, threadTs = null, env = process.env, prepare = prepareDebugProject, startBuild = startBuildRun, afterSeed = null, startAgent, taskMessage }) {
  const run = await prepare(origin, { source, phases, home, env });
  const notices = [debugRunNotice(run)];
  const first = PHASES.find((phase) => phase.id === run.phases[0]);
  if (first.id === "implementation") {
    try {
      await startBuild(run.client, { projectId: run.projectId, planPullRequest: null, baseBranch: run.branch ?? null });
    } catch (error) {
      notices.push({ text: `The build's GitHub issues were not created: ${error instanceof Error ? error.message : "failed"}`, blocks: [] });
    }
  }
  // Hosting and database, as after an ISO project's plan approval.
  if (typeof afterSeed === "function") {
    try {
      const line = await afterSeed(run);
      if (line) notices.push({ text: line, blocks: [] });
    } catch (error) {
      notices.push({ text: `The hosting step for this debug run did not finish: ${error instanceof Error ? error.message : "failed"}. Nothing else is affected.`, blocks: [] });
    }
  }
  const agent = phaseForAgent(first.agent)?.agent ?? first.agent;
  const invoked = await startAgent({ agent, message: taskMessage({ agent, projectId: run.projectId, threadTs }), actor });
  return { run, notices, agent, invoked };
}
