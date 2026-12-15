// Owner, 2026-12-07 (plan #347): help by place. The app has no reliable way
// to work out from free text which mode, tool or agent a person wants, so
// help is a command with fixed answers. A message that addresses the app and
// contains "/help" is answered from where it was written: the top level of
// the channel, the thread of a project being set up, or a project's thread
// at its current step. Only the person who asked sees the answer.
//
// The command is written "@karant.ai /help". A real Slack slash command
// cannot be aimed at one app and does not work inside a thread (Slack's
// developer documentation), so the mention is what addresses it.
//
// This file only writes the words. It starts small on purpose: one block per
// place and one line per step, to be improved a step at a time.
import { jobRoleTitle } from "./job-roles.mjs";
import { phaseForStage } from "./phases.mjs";

const HELP = /(?:^|\s)\/help(?=$|[\s.,!?])/i;
const PLAIN_MENTION = /(?:^|\s)@karant(?:\.ai)?\b/i;

// Whether a message asks for help. mentioned: Slack says the app was
// mentioned. A mention typed as plain text ("@karant.ai" that was not picked
// from Slack's list) counts too, so the command works either way.
export function isHelpRequest(text, { mentioned = false } = {}) {
  const given = String(text ?? "");
  return HELP.test(given) && (mentioned || PLAIN_MENTION.test(given));
}

// Owner, 2026-12-09 (#362, option 1): a top-level message starts a project
// setup only when it asks for one: it names a workflow (named), carries a
// file (hasFile), says project, brief or terms of reference, or asks for
// something to be built. A question ("what can you do?") or anything else
// gets the top-level help instead (live 9 Dec, #381 W1).
const ASKS_TO_BUILD = /\b(?:project|brief|terms of reference|tor|build|make|create|design|develop|start|set up|(?:i|we) (?:want|need))\b/i;
const THING_TO_BUILD = /\b(?:pages?|screens?|apps?|applications?|websites?|sites?|forms?|dashboards?|prototypes?|systems?|tools?|portals?|flows?)\b/i;

export function isProjectRequest(text, { hasFile = false, named = false } = {}) {
  if (hasFile || named) return true;
  const body = String(text ?? "").replace(/<@[A-Z0-9]+(?:\|[^>]*)?>/g, " ").replace(/(?:^|\s)@karant(?:\.ai)?\b/gi, " ").trim();
  if (!body || /\?\s*$/.test(body)) return false;
  return ASKS_TO_BUILD.test(body) || THING_TO_BUILD.test(body);
}

// What each step produces, in one line. Keyed by the step's gate stage.
export const STEP_HELP = Object.freeze({
  tor: "the terms of reference, completed with your answers to the agent's questions",
  uiux: "the UI/UX design: the screens in Figma, with a design document. On UI/UX v1 the designer draws them from the brief; on UI/UX v2 eve agents design them from the approved web design specification, graders score them, and they are imported into Figma unchanged",
  "project-plan": "the project plan: scope, milestones and risks",
  srs: "the requirements (SRS): what the product must do, each with its own id",
  architecture: "the architecture: how the product is built and where it runs",
  planning: "the feature-issue plan: the build, split into issues",
  implementation: "the build: the code on a branch, reviewed and checked",
  testing: "the test report: what was tested and which defects were found",
  uat: "the acceptance report: each requirement checked on the running product",
  release: "the delivery: release notes and a record of what is handed over",
  closure: "the closure report: the outcome, open items with their owners, and lessons",
});

const people = (ids) => (ids ?? []).filter(Boolean).map((id) => `<@${id}>`).join(", ");
const lines = (list) => list.filter(Boolean).join("\n");

// At the top level of the channel.
//   organization  its name
//   role, admin   the asker's role key and whether they are an organization admin
//   canStart      whether they may start a project
//   workflows     [{ title, summary }] they can choose
export function topLevelHelp({ organization, role = null, admin = false, canStart = false, workflows = [] }) {
  const who = [jobRoleTitle(role) ?? "a member without a role yet", admin ? "organization admin" : null].filter(Boolean).join(" and ");
  return lines([
    `*karant.ai help · top level of this channel*`,
    `You are ${who} of ${organization}.`,
    canStart
      ? "• *Start a project:* mention me with what you want built, for example `@karant.ai new project: a booking page for a salon`, or attach a brief. Mention me alone for the menu. A question starts nothing."
      : "• *Start a project:* your role does not include that. Ask an organization admin.",
    ...(workflows.length ? [`• *Workflows:* ${workflows.map((workflow) => `${workflow.title}: ${workflow.summary}`).join(" ")}`] : []),
    "• *Find a project:* each has its own message in this channel, and everything about it is in the thread under that message.",
    admin
      ? "• *Organization:* mention me alone, then Organization settings: members and roles, connections, approval rules. `roles` lists everyone's role."
      : "• *Organization:* `roles` lists everyone's role. Changes are made by an organization admin.",
    "• *Inside a project's thread,* `@karant.ai /help` explains that project's current step.",
  ]);
}

const SETUP_STEPS = Object.freeze({
  connections: "step 1 of 5, Connections. It waits for every connection to work. Press Check again on the card once an organization admin has fixed what it names.",
  workflow: "step 2 of 5, Workflow. Choose the workflow on the card and press Continue.",
  input: "step 3 of 5, the starting input. Reply in this thread with the terms of reference or the brief, as text or as a .md or .txt file, then press Use this on the card.",
  tor: "step 3 of 5, the starting input. Reply in this thread with the terms of reference, as text or as a .md or .txt file, then press Use this on the card.",
  team: "step 4 of 5, Team and approvals. Choose a person to put them on the project and tick the steps they may approve, then press Done.",
  create: "step 5 of 5, Create the project. Check the name, change it if you want, and press Create project. Nothing exists until then.",
  creating: "being created. Nothing to do until the thread says the project exists.",
  failed: "stopped while the project was being created. Press Try again on the card that says so.",
});

// In the thread of a project that is being set up.
//   step     the setup's stored step
//   status   open | creating | done | cancelled
//   starter  Slack id of who started it; asker: who asked for help
export function setupHelp({ step, status = "open", starter = null, asker = null }) {
  if (status === "cancelled") return lines(["*karant.ai help · project setup*", "This setup was cancelled. Nothing was created. Mention me at the top level of the channel to start again."]);
  const mine = starter && starter === asker;
  return lines([
    "*karant.ai help · project setup*",
    `This setup is at ${SETUP_STEPS[step] ?? "a step of its own card. Use the buttons on the newest card in this thread."}`,
    mine ? "• Only you can answer its cards, because you started it." : `• Only ${starter ? `<@${starter}>` : "the person who started it"} can answer its cards. Your messages here are not used until the project exists.`,
    mine && status === "open" ? "• *Stop:* press Cancel setup on the card. Nothing is created until Create project." : null,
    "• *Who approves what* is set in step 4 and can be changed later in the project's thread.",
  ]);
}

// In a project's thread.
//   projectId, workflow  the project and its workflow's title
//   steps      the workflow's step stages, in order
//   stage      the current step's stage, or null when every step is approved
//   state      "decision" | "running" | "stalled" | "idle"
//   approvers  Slack ids allowed to approve the current step; rulesOff: the
//              organization switched approval rules off
//   asker      who asked
export function projectHelp({ projectId, workflow = null, steps = [], stage = null, state = "idle", approvers = [], rulesOff = false, asker = null }) {
  const head = `*karant.ai help · ${projectId}*`;
  if (!stage) {
    return lines([head, `${workflow ? `${workflow} workflow. ` : ""}${steps.length ? "Every step is approved; the project is complete." : "This project has no step to run."} Nothing waits for anyone.`, "• *See who is on it:* write `access` here, mentioning me."]);
  }
  const title = phaseForStage(stage)?.title ?? stage;
  const at = steps.indexOf(stage);
  const next = at >= 0 && steps[at + 1] ? phaseForStage(steps[at + 1])?.title ?? steps[at + 1] : null;
  const where = `${workflow ? `${workflow} workflow · ` : ""}step ${at >= 0 ? `${at + 1} of ${steps.length}` : ""}: ${title}`.replace("step :", "step:");
  const may = rulesOff || approvers.includes(asker);
  const others = approvers.filter((id) => id !== asker);
  const now = {
    decision: "waiting for approval",
    running: "karant.ai is working",
    stalled: "the run may have stopped",
    idle: "nothing is running",
    designing: "the designer is drawing in Figma",
    "design-stopped": "the design stopped",
  }[state] ?? "nothing is running";
  const act = {
    decision: may
      ? `• *You can:* open what the card links to, then press Approve, Request revision (write one note on the card), or Reject.${!rulesOff && asker ? ` You are an approver of this step (${people([asker])}).` : ""}`
      : `• *You cannot approve this step.* ${approvers.length ? `Who can: ${people(approvers)}.` : "Nobody is allowed yet."} A PM on the project changes that: mention me alone in this thread, then Project approvals.`,
    running: "• *Nothing to do yet.* The result is posted here when it is ready. Reply `continue` to check now.",
    stalled: "• *Press Check now* on the status message, or reply `continue`. If nothing follows, ask me in this thread to start this step again.",
    idle: "• *To go on,* reply in this thread and mention me. If the agent asked a question above, answer it with its buttons.",
    designing: "• *Nothing to do yet.* The design's status message above shows how it is going; its approval card is posted here when it is ready.",
    "design-stopped": "• *Press Start the design again* on the design's notice above; it says why it stopped. If it says the designer never started twice, an admin has to fix the Karant designer task first, or it fails the same way.",
  }[state];
  return lines([
    head,
    `${where} · ${now}.`,
    STEP_HELP[stage] ? `• *What this step makes:* ${STEP_HELP[stage]}.` : null,
    act,
    state === "decision" && may && others.length ? `• *Who else can approve:* ${people(others)}.` : null,
    state === "decision" ? `• *After Approve:* ${next ? `${next} starts by itself.` : "the project's last step is done."}` : null,
    "• *Change who approves:* mention me alone in this thread, then Project approvals.",
  ]);
}

// The facts a top-level question is answered from (lib/top-router.mjs,
// answerQuestion; owner, 2026-12-15): the top-level help as the asker sees
// it, what each step produces, and the organization's member list as every
// member can already read it with `roles` (Slack id, role, admin).
//   help     the asker's topLevelHelp text
//   asker    their Slack id
//   members  [{ slackId, role, admin }]
export function helpFacts({ help, asker = null, members = [] }) {
  return [
    ...String(help ?? "").split("\n").filter(Boolean),
    asker ? `The person asking is <@${asker}>.` : null,
    "What each step of a project produces, in order:",
    ...Object.values(STEP_HELP).map((line, index) => `${index + 1}. ${line}`),
    "Each step ends with a card in the project's thread. A person who may approve that step presses Approve, Request revision or Reject on it; nothing moves on without that.",
    "A question the agent asks in a project's thread is answered by replying in that thread or pressing one of its buttons.",
    `Members of the organization and their roles (${members.length}):`,
    ...members.slice(0, 50).map((member) => `<@${member.slackId}>: ${jobRoleTitle(member.role) ?? "no role yet"}${member.admin ? ", organization admin" : ""}`),
    "To change a member's role, an organization admin mentions karant.ai alone and opens Organization settings.",
  ].filter(Boolean);
}
