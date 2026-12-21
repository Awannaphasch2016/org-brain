// The step runner's platform side (lib/step-runs.mjs,
// docs/agent-architecture/iso-step-runner.md): for each step it can do, the
// step's Eve agent's harness and its adapter, wired to the platform's
// database, GitHub and Slack. Used by the step runs' routes
// (agents/specification/agent/channels/steps.ts), the Slack channel and the
// phase watch.
import { HARNESS as CLOSURE_HARNESS } from "../generated/harness/closure.js";
import { HARNESS as PLANNING_HARNESS } from "../generated/harness/planning.js";
import { HARNESS as PLAN_HARNESS } from "../generated/harness/project-planner.js";
import { HARNESS as TOR_HARNESS } from "../generated/harness/tor.js";
import { phaseDeciders, projectActors } from "./authorize.mjs";
import { platformActors } from "./authz.mjs";
import { documentAttacher } from "./document-delivery.mjs";
import { createGateGithubClient } from "./github-token.js";
import { variantIndex, variantKnown } from "./harness.mjs";
import type { AgentHarness } from "./harness-runtime.js";
import { deliverPhaseOutput, notesRecorder, registerReader } from "./orchestrator.mjs";
import { LOAD_KNOWLEDGE, loadKnowledgeSkill, phaseForKnowledge } from "./skills/load-knowledge.mjs";
import { slackWebApi } from "./slack-token.js";
import { closureStep, documentStepAdapter, planningStep, planStep } from "./step-documents.mjs";
import { stepKnowledge } from "./step-knowledge.mjs";
import { handOverStepRun, projectScopeOf, stepRunnerSettings, stepTeam, stepTitle, type StepAdapter, type StepPayload, type StepResult, type StepRun } from "./step-runs.mjs";
import { torStepAdapter } from "./step-tor.mjs";
import { followProjectLine, postRecord, reviseRecord } from "./thread-messages.mjs";

// The harness of each agent whose step the step runner can do. A step moves
// to the step runner only when its harness's execution setting says so
// (harness/bindings.mjs); until then its adapter is never reached.
const HARNESSES: Record<string, AgentHarness> = { tor: TOR_HARNESS, "project-planner": PLAN_HARNESS, planning: PLANNING_HARNESS, closure: CLOSURE_HARNESS };

type Store = any;

export function stepPlatform(store: Store) {
  const workersOf = async (run: StepRun) => platformActors(await projectActors(store)({ projectKey: run.project_key, tenant: run.workspace_id || "" }));
  // The step's company knowledge: the packaged files, with the decisions
  // from the database in place of their packaged copies (CD-071 step 2). A
  // database that cannot be read, or holds no decisions, throws: the run
  // gets no inputs rather than decisions that may be out of date.
  const knowledgeFor = async (agent: string): Promise<{ files: { path: string; content: string }[]; decisions: { id: string; version: number }[] } | null> => {
    const packaged = await stepKnowledge(agent);
    if (!packaged) return null;
    return store.knowledgeWithDecisions(packaged, phaseForKnowledge(agent));
  };
  const readKnowledge = async (agent: string) => (await knowledgeFor(agent))?.files ?? null;
  const knowledgeOf = (agent: string) => async (path: string) => (await readKnowledge(agent))?.find((file) => file.path === path)?.content ?? null;
  // Who may approve a project plan's final durations: the people named for
  // its project-plan phase whose role is eligible (owner, 2026-12-18:
  // members approve within their role; no fixed approver).
  const planApprovers = async ({ run, projectId }: { run?: StepRun; projectId: string }) => platformActors(await phaseDeciders(store)({ projectKey: projectId, phase: "project-plan", tenant: run?.workspace_id || "" }));
  const deps = { createClient: createGateGithubClient, workersOf };
  const adapters: Record<string, StepAdapter> = {
    tor: torStepAdapter({ ...deps, knowledgeText: knowledgeOf("tor") }),
    "project-plan": documentStepAdapter(planStep({ approvers: planApprovers }), deps),
    planning: documentStepAdapter(planningStep(), deps),
    // CD-063: the closure checks cite the project's findings from the database.
    closure: documentStepAdapter(closureStep({ findingsOf: (projectId: string) => store.projectFindings(projectId) }), deps),
  };
  const notBuilt = (run: StepRun) => `the step runner cannot do the ${stepTitle(run.stage)} step yet`;
  const pick = (run: StepRun) => {
    const adapter = adapters[run.stage];
    if (!adapter) throw new Error(notBuilt(run));
    return adapter;
  };
  // One adapter for every step: each call goes to the run's step's own.
  const adapter: StepAdapter = {
    writable: (run) => adapters[run.stage]?.writable(run) ?? [],
    inputs: async (run) => (adapters[run.stage] ? adapters[run.stage].inputs(run) : { stop: notBuilt(run) }),
    check: (run, files) => pick(run).check(run, files),
    open: (run, result, extra) => pick(run).open(run, result, extra),
  };
  // What the run is told to do: what the step's Eve agent gets for the
  // project's workflow and organisation, never a default in their place.
  async function team(run: StepRun) {
    const harness = HARNESSES[run.agent];
    if (!harness) return { stop: `the step runner has no instructions for the ${run.agent} agent` };
    const scope = await projectScopeOf(store, run.project_key, { workflow: run.workflow || null });
    if (!variantKnown(harness.table, scope)) return { stop: `karant.ai cannot tell which workflow project ${run.project_key} uses, so it does not know the ${stepTitle(run.stage)} step's instructions` };
    const variant = harness.variants[variantIndex(harness.table, scope)];
    const agentSkills: Record<string, { description: string; content: string }> = (LOAD_KNOWLEDGE as Record<string, unknown>)[run.agent] ? { "load-knowledge": loadKnowledgeSkill(run.agent) } : {};
    const knowledge = await knowledgeFor(run.agent);
    if (knowledge) await store.recordRunDecisions(run.id, knowledge.decisions);
    return { ...stepTeam({ harness, variant, stage: run.stage, agentSkills }), knowledge: knowledge?.files.map((file) => file.path) ?? [] };
  }
  return { adapter, team, workersOf, readKnowledge };
}

// Posts and edits in a run's thread, as the app.
const slackFor = (run: StepRun) => slackWebApi(fetch, run.workspace_id || null);
export const postToRun = (run: StepRun, payload: StepPayload) => postRecord(slackFor(run), { channelId: run.channel_id, threadTs: run.thread_ts }, payload);
export const editInRun = (run: StepRun, ts: string, payload: StepPayload) => reviseRecord(slackFor(run), { channelId: run.channel_id }, ts, payload);

// The step's approval card, posted as every step's card is posted.
function delivererFor(run: StepRun) {
  const slack = slackFor(run);
  const place = { channelId: run.channel_id, threadTs: run.thread_ts };
  return ({ cards }: { cards: StepPayload[] }) =>
    deliverPhaseOutput({
      cards,
      threadTs: run.thread_ts,
      post: (payload: StepPayload) => postRecord(slack, place, payload),
      actor: run.started_by && run.workspace_id ? { userId: run.started_by, teamId: run.workspace_id, channelId: run.channel_id, threadTs: run.thread_ts } : null,
      readRegister: registerReader(createGateGithubClient),
      recordNotes: notesRecorder(createGateGithubClient),
      attachDocument: documentAttacher({ createClient: createGateGithubClient, slack, channelId: run.channel_id, threadTs: run.thread_ts }),
      followLine: (line: Parameters<typeof followProjectLine>[2]) => followProjectLine(slack, place, line),
    } as Parameters<typeof deliverPhaseOutput>[0]);
}

// What karant.ai does with a stored report (handOverStepRun), in the run's
// thread. A failure that escapes it is said there too.
export async function handOverStep(store: Store, run: StepRun, result: StepResult) {
  const { adapter } = stepPlatform(store);
  try {
    return await handOverStepRun({ store, settings: stepRunnerSettings(), run, result, adapter, post: postToRun, edit: editInRun, deliver: delivererFor(run) });
  } catch (error) {
    const reason = error instanceof Error ? error.message.slice(0, 300) : "it failed";
    console.error(`[steps] hand-over of run ${run.id}: ${reason}`);
    await postToRun(run, { text: `The step runner reported, but karant.ai could not finish the ${stepTitle(run.stage)} step's hand-over: ${reason}. Tell the platform team.` }).catch(() => undefined);
    return { status: "failed", reason };
  }
}
