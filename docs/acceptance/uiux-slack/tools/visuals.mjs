// The Slack messages each state shows, as built: produced by calling the
// app's own message builders (lib/*.mjs) with the data of the live
// clinic-booking-uiux project, so the walkthrough shows what the code posts
// today. A few messages are written inline in agents/specification/agent/
// channels/*.ts; those are copied word for word, with their source named.
// Nothing here talks to Slack, GitHub or the database: the setup cards use an
// in-memory database (PGlite) from the test harness.
import { choiceCard } from "../../../../lib/onboarding-slack.mjs";
import { menuCard, checkingCard } from "../../../../lib/org-settings-slack.mjs";
import { cancelledLine, connectionsStepCard, createCard, createFailedCard, inputStepCard, memberCard, projectCreatedRecord, projectLine, projectNamedLine, renameCard, requestPointer, stepHead, stepRecord, teamCard } from "../../../../lib/project-setup-slack.mjs";
import { startingInput } from "../../../../lib/project-start.mjs";
import { openSetup, setSetupMember, setupView } from "../../../../lib/project-team.mjs";
import { designStatusText, stoppedRunNotice, designGateSummary, FIGMA_LINK_LABEL } from "../../../../lib/design-runs.mjs";
import { closedCard, decisionNotice, reasonEntryBlocks, renderGateCard, swapDecisionBlocks, withApprovers, withCardLink } from "../../../../lib/slack-gate.mjs";
import { withReadiness } from "../../../../lib/readiness.mjs";
import { nextStepLine } from "../../../../lib/next-step.mjs";
import { finalNotice, startedNotice, unfinishedNotice } from "../../../../lib/thread-messages.mjs";
import { projectHelp, setupHelp, topLevelHelp } from "../../../../lib/help.mjs";
import { platformFixture } from "../../../../tests/platform-harness.mjs";

export const NAMES = { U0CFRUV378D: "Anak", U0GROK: "Grokbot", U0DEV: "Krit (Dev)", U0AE: "Ploy (AE)", U0SA: "Fah (SA)", U0APP: "karant.ai" };
const OWNER = "U0CFRUV378D";
const WORKSPACE = "T0CFZ4ZT20Z";
const CHANNEL = "C0CG6SG8PNW";
const THREAD = "1796687223.788509";
const place = { kind: "slack", workspaceId: WORKSPACE, channelId: CHANNEL };
const at = { place, threadTs: THREAD };
const PROJECT = "clinic-booking-uiux";
const REPO = `wewebplus-ai/${PROJECT}`;
const PR = 1;
const HEAD = "a77bef6c1e0d4b2f9a8e7d6c5b4a39281706f5e4";
const FIGMA = "https://www.figma.com/design/I5laWGRJFUE24v0ov0hMzM";
const T0 = Date.parse("2026-12-08T00:20:00Z");
const min = 60 * 1000;

// The design run as stored (E-04, E-05), and its report.
const run = { id: "a18f1526", project_key: PROJECT, kind: "first", status: "inputs-read", auto_restart: false, started_at: new Date(T0).toISOString(), last_signal_at: new Date(T0 + 9 * min).toISOString(), last_signal_kind: "check-in", progress_note: "drew screen 1 of 5" };
const result = { fileUrl: FIGMA, figma: { version: "2430404646822382481", lastModified: "2026-12-08T00:34:44Z", pages: [{ name: "Screens" }] }, scripts: [1, 2, 3, 4, 5] };

const app = (payload, note = null, extra = {}) => ({ who: "karant.ai", bot: true, ...payload, note, ...extra });
const person = (id, text) => ({ who: NAMES[id] ?? id, bot: false, text });
const whisper = (payload, note = null) => app(payload, note, { ephemeral: true });
const ctxMsg = (text, note = null) => app({ text, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text }] }] }, note);
const plainMsg = (text, note = null) => app({ text, blocks: [{ type: "section", text: { type: "mrkdwn", text } }] }, note);

// The design card as posted (lib/design-runs.mjs openDesignPullRequest), with
// the approvers line (CD-045) and the readiness line (CD-034).
function designCard(readiness, { stale = false, note = null } = {}) {
  let card = renderGateCard({ projectId: PROJECT, stage: "uiux", repo: REPO, pr: PR, headSha: HEAD, stale, note: designGateSummary({ run, result }), summary: "The designer drew the screens in Figma. Open them in Figma and read the design document, then decide below. Request revision sends your note to the designer, who edits the same file." });
  card = withCardLink(card, { label: FIGMA_LINK_LABEL, url: FIGMA });
  card = { ...card, blocks: withApprovers(card.blocks, { plan: { mode: "named", rule: "any", approvers: [OWNER] }, projectId: PROJECT, stage: "uiux" }) };
  return withReadiness(card, readiness, { note });
}
const check = (state) => ({ state, passed: state === "passed" ? 1 : 0, total: 1, items: [{ name: "check", label: "Repository layout", state }] });

function phaseCard(stage, title, facts, readiness = check("passed")) {
  let card = renderGateCard({ projectId: PROJECT, stage, repo: REPO, pr: stage === "release" ? 3 : 5, headSha: HEAD, note: facts, summary: `${title}. Open the document, then decide below.` });
  card = { ...card, blocks: withApprovers(card.blocks, { plan: { mode: "named", rule: "any", approvers: [OWNER] }, projectId: PROJECT, stage }) };
  return withReadiness(card, readiness);
}

async function setupViews() {
  const fixture = await platformFixture();
  const { store, client } = fixture;
  const add = async (name, externalId, jobRole) => {
    const user = await store.createUser({ displayName: name });
    await store.linkIdentity({ userId: user.id, provider: "slack", tenant: WORKSPACE, externalId });
    await store.addMember({ orgId: client.id, userId: user.id });
    await store.assignRole({ userId: user.id, role: "org_member", orgId: client.id });
    if (jobRole) await store.setJobRole({ orgId: client.id, userId: user.id, role: jobRole });
  };
  await add("Krit Dev", "U0DEV", "dev");
  await add("Ploy AE", "U0AE", "ae");
  await add("Fah SA", "U0SA", "sa");
  let view = await openSetup(store, { ...at, slackId: OWNER });
  await store.updateSetup(view.setup.id, { workflow: "uiux", step: "team" });
  const empty = await setupView(store, at);
  await setSetupMember(store, { ...at, slackId: OWNER, stages: ["uiux", "release", "closure"] });
  view = await setSetupMember(store, { ...at, slackId: "U0DEV", stages: ["uiux"] });
  await fixture.close?.();
  return { empty, view };
}

export async function asBuilt() {
  const { empty, view } = await setupViews();
  const brief = startingInput("uiux");
  const plan = { name: PROJECT, wanted: PROJECT, taken: false, title: "Clinic Booking", owner: "wewebplus-ai", workflow: "UI/UX", input: brief, first: "UI/UX design" };
  const dev = view.team.find((member) => member.slackId === "U0DEV");
  const sa = view.candidates.find((member) => member.slackId === "U0SA");
  const request = person(OWNER, "@karant.ai New UI/UX project. Brief: a booking page for a small clinic: patients pick a service, a doctor and a time, then confirm.");
  const line = (step, what, waiting = true) => app(projectLine({ starter: OWNER, step, what, waiting }), "The project's message in the channel (edited at each step).");
  const v = {};

  // --- No project, menu, setup ----------------------------------------------
  v["V-PH-0"] = [request];
  v["V-SU-00"] = [person(OWNER, "@karant.ai"), app(menuCard({ asker: OWNER, organization: { name: "WeWebPlus" }, canStart: true, canSettings: true }))];
  v["V-SU-01"] = [line(1, "checking the connections", false), app(requestPointer({ link: null }), "Under the request message."), app(checkingCard({ organization: { name: "WeWebPlus" }, what: "the connections" }), "In the thread.")];
  v["V-SU-02"] = [app(connectionsStepCard({ asker: OWNER, key: THREAD, organization: { name: "WeWebPlus" }, lines: [{ label: "Slack", ok: true, detail: "answers" }, { label: "GitHub (wewebplus-ai)", ok: false, detail: "401", advice: null }, { label: "Knowledge (org-brain)", ok: true, detail: "readable" }] }))];
  v["V-SU-03"] = [app(stepRecord(1, "Connections: Slack, GitHub and the knowledge base work.")), app(choiceCard({ chosen: "uiux", reason: "the request asks for screens and flows", head: stepHead(2, "Workflow"), asker: OWNER }))];
  v["V-SU-04"] = [app(stepRecord(2, "Workflow: *UI/UX*. 3 approval steps: UI/UX design, Release, Closure.")), app(inputStepCard({ asker: OWNER, key: THREAD, input: brief }))];
  v["V-SU-05"] = [app(inputStepCard({ asker: OWNER, key: THREAD, input: brief, received: { file: null, messages: 1, preview: "a booking page for a small clinic: patients pick…" } }))];
  v["V-SU-06"] = [person(OWNER, "(attaches brief.pdf)"), app(inputStepCard({ asker: OWNER, key: THREAD, input: brief, received: { file: null, messages: 0, problem: "Only a .md or .txt file can be used as the brief." } }))];
  v["V-SU-07"] = [app(stepRecord(3, "Brief: the message that started this project.")), app(teamCard(empty, { asker: OWNER, names: NAMES }), "Before anyone is allowed an approval."), app(teamCard(view, { asker: OWNER, names: NAMES }), "After Anak and Krit were saved.")];
  v["V-SU-08"] = [app(memberCard(view, { asker: OWNER, member: dev }), "A Dev: UI/UX design and Release can be allowed; Closure is PM only."), app(memberCard(view, { asker: OWNER, member: sa }), "An SA who is not on the team yet.")];
  v["V-SU-09"] = [app(stepRecord(4, "Team: 2 people. All 3 steps have an approver.")), app(createCard(view, { asker: OWNER, plan }))];
  v["V-SU-10"] = [app(renameCard(view, { asker: OWNER, current: PROJECT }))];
  v["V-SU-11"] = [app(stepRecord(5, `Create the project: \`${PROJECT}\`, started by <@${OWNER}>.`)), line(5, "the project is being created", false)];
  v["V-SU-12"] = [app(createFailedCard(view, { asker: OWNER, name: PROJECT, reason: "GitHub did not answer." }))];
  v["V-SU-13"] = [app(projectCreatedRecord({ projectId: PROJECT, title: "Clinic Booking", workflow: "UI/UX", repo: REPO, url: `https://github.com/${REPO}`, userId: OWNER, input: { ...brief, path: `projects/${PROJECT}/docs/brief.md` }, first: "UI/UX design" })), app(projectNamedLine({ starter: OWNER, projectId: PROJECT, workflow: "UI/UX" }), "The channel message once the project exists.")];
  v["V-PH-1"] = [...v["V-SU-03"]];
  v["V-PH-X"] = [app(cancelledLine({ by: OWNER }), "The channel message; the card in the thread says the same.")];

  // --- UI/UX design -----------------------------------------------------------
  const startMsg = "UI/UX design: starting the designer, which draws the screens in Figma from the brief. This message shows how it goes; the approval card is posted in this thread when it is ready.";
  v["V-DS-01"] = [plainMsg(startMsg, "Written in agents/specification/agent/channels/slack.ts (start after Create project).")];
  v["V-DS-02"] = [app(stoppedRunNotice({ ...run, id: "af122e46" }, "the designer could not be started: Claude Code answered 401", { started: false }))];
  v["V-DS-03"] = [plainMsg(designStatusText({ ...run, status: "started", last_signal_at: null, progress_note: null }, { state: "starting", started: T0, last: T0 }), null)];
  v["V-DS-04"] = [plainMsg(designStatusText({ ...run, status: "started", auto_restart: true }, { state: "starting", started: T0 + 5 * min, last: T0 + 5 * min }), "The same message, edited (since #378).")];
  v["V-DS-05"] = [app(stoppedRunNotice(run, "not-started-again"), "The status message becomes this notice.")];
  v["V-DS-06"] = [plainMsg(designStatusText(run, { state: "active", started: T0, last: T0 + 9 * min }))];
  v["V-DS-07"] = [plainMsg(designStatusText(run, { state: "quiet", started: T0, last: T0 + 9 * min }))];
  v["V-DS-08"] = [app(stoppedRunNotice(run, "disconnected"))];
  v["V-DS-09"] = [app(stoppedRunNotice(run, "over-time"))];
  v["V-DS-10"] = [plainMsg(":white_check_mark: UI/UX design: the designer finished. karant.ai is putting the design in the project's repository; the approval card follows.", "Text from lib/design-runs.mjs (report accepted).")];
  v["V-DS-11"] = [plainMsg("The designer finished, but karant.ai could not put the design in the project's repository: GitHub refused the commit. The design is kept in Figma; tell the platform team so they can hand it over.", "Written in agents/specification/agent/channels/design.ts.")];
  const running = designCard(check("running"));
  v["V-DS-12"] = [app(running), ctxMsg(nextStepLine({ cards: [{ target: { stage: "uiux", pr: PR }, shown: { state: "running", passed: 0, total: 1 } }], deciders: [OWNER] }), "Next-step line under the card (#382 names who decides).")];
  v["V-DS-13"] = [app(designCard(check("running"), { note: ":warning: The checks have not started after 10 minutes. karant.ai asked for them again; this card updates when they finish." }))];
  v["V-DS-14"] = [app(designCard(check("failed"), { note: "Sent back to the agent automatically (attempt 1 of 2)." }))];
  const ready = designCard(check("passed"));
  v["V-DS-15"] = [app(ready)];
  const reviseButton = { projectId: PROJECT, stage: "uiux", pr: PR, headSha: HEAD, action: "revise", repo: REPO };
  v["V-DS-16"] = [app({ ...ready, blocks: swapDecisionBlocks(ready.blocks, reasonEntryBlocks(reviseButton)) }, "After Request revision.")];
  v["V-DS-17"] = [app({ ...ready, blocks: withApprovers(ready.blocks, { plan: { mode: "named", rule: "all", approvers: [OWNER, "U0DEV"] }, approvals: [{ userId: OWNER, at: "2026-12-08T15:40:00Z" }], projectId: PROJECT, stage: "uiux" }) }, "When every named approver must approve.")];
  v["V-DS-18"] = [app(closedCard(ready, { status: "revise", userId: OWNER, reason: "Make the time slots larger and add a cancel link." })), plainMsg(`The revision went to the designer, who edits the same <${FIGMA}|Figma file>. A new approval card follows when it reports.`, "lib/design-runs.mjs reviseDesignRun; this message becomes the revision run's status.")];
  v["V-DS-19"] = [app(closedCard(ready, { status: "approved", userId: OWNER })), plainMsg(decisionNotice("approved", { stage: "uiux", pr: PR }, { next: "release" }).text)];
  v["V-DS-20"] = [plainMsg("recording PR #2 not merged: CI pending", "The gate chain's message when the recording PR's check does not pass (lib/gate-chain.mjs).")];
  v["V-DS-21"] = [app(closedCard(ready, { status: "rejected", userId: OWNER, reason: "Not what the clinic asked for." })), plainMsg(decisionNotice("rejected", { stage: "uiux", pr: PR }).text)];
  v["V-PH-2"] = [...v["V-DS-15"]];
  v["V-PH-R"] = [...v["V-DS-21"]];

  // --- Agent runs, Release, Closure ------------------------------------------
  const now = T0 + 120 * min;
  v["V-AR-01"] = [app(startedNotice({ agent: "release", projectId: PROJECT }))];
  v["V-AR-02"] = [app(unfinishedNotice({ agent: "release", sessionId: "s", nextIndex: 3, lastActivity: now - min, startedAt: now - 4 * min, now, stage: 2 }))];
  v["V-AR-03"] = [app({ text: "Which screens are in this release?", blocks: [{ type: "section", text: { type: "mrkdwn", text: "*Question:* Which screens are in this release?" } }, { type: "actions", elements: [{ type: "button", text: { type: "plain_text", text: "All 5 screens" } }, { type: "button", text: { type: "plain_text", text: "Booking flow only" } }] }] }, "Illustration: a question card's shape (the agent writes the question)."), person(OWNER, "@karant.ai all five, and mention the cancel link"), plainMsg("`clinic-booking-uiux` was started from a brief, which is saved in its repository. How the UI/UX workflow goes on from a brief is still to be decided, so nothing starts from a message here yet.", "What a typed answer gets today on a project started from a brief (T-BR-02).")];
  v["V-AR-04"] = [app(unfinishedNotice({ agent: "release", sessionId: "s", nextIndex: 3, lastActivity: now - 12 * min, startedAt: now - 20 * min, now, stalled: true, stage: 2 }))];
  v["V-AR-05"] = [app(finalNotice({ agent: "release", state: "failed", failed: "the model stopped with an error", startedAt: now - 6 * min, now }))];
  v["V-AR-06"] = [app(finalNotice({ agent: "release", state: "done", startedAt: now - 6 * min, now })), ctxMsg(nextStepLine({}))];
  v["V-AR-07"] = [app(finalNotice({ agent: "release", state: "decision", startedAt: now - 6 * min, now, waitingFor: [OWNER] }))];
  v["V-RL-01"] = [...v["V-AR-02"]];
  v["V-RL-02"] = [plainMsg("The Release cannot be prepared: the approved design changed in Figma since it was approved. Changed pages: Screens. Approve the design again first.", "Illustration of the agent's reply (wording is the agent's own).")];
  const release = phaseCard("release", "The release of the approved UI/UX design", "Delivery: the approved UI/UX design\nFigma pages unchanged since approval: 1 of 1\nNo tests or hosting: a UI/UX project delivers a design");
  v["V-RL-03"] = [app(release)];
  v["V-RL-04"] = [app(closedCard(release, { status: "revise", userId: OWNER, reason: "Name the screens in the notes." })), plainMsg(decisionNotice("revise", { stage: "release", pr: 3 }).text)];
  v["V-RL-05"] = [app(closedCard(release, { status: "approved", userId: OWNER })), plainMsg(decisionNotice("approved", { stage: "release", pr: 3 }, { next: "closure" }).text)];
  v["V-RL-06"] = [plainMsg(decisionNotice("rejected", { stage: "release", pr: 3 }).text)];
  v["V-PH-3"] = [...v["V-RL-03"]];
  v["V-CL-01"] = [app(unfinishedNotice({ agent: "closure", sessionId: "s", nextIndex: 2, lastActivity: now - min, startedAt: now - 3 * min, now, stage: 1 }))];
  v["V-CL-02"] = [plainMsg("The closure report was refused: it has no Acceptance section.", "Illustration of the agent's reply.")];
  const closure = phaseCard("closure", "The closure report of the project", "Baselines verified: UI/UX design and Release (2 of 2)\nApprove closes the project");
  v["V-CL-03"] = [app(closure)];
  v["V-CL-04"] = [plainMsg(decisionNotice("revise", { stage: "closure", pr: 5 }).text)];
  v["V-CL-05"] = [app(closedCard(closure, { status: "approved", userId: OWNER })), plainMsg(decisionNotice("approved", { stage: "closure", pr: 5 }, { next: null }).text)];
  v["V-CL-06"] = [plainMsg(decisionNotice("rejected", { stage: "closure", pr: 5 }).text)];
  v["V-PH-4"] = [...v["V-CL-03"]];
  v["V-PH-5"] = [...v["V-CL-05"], app(projectNamedLine({ starter: OWNER, projectId: PROJECT, workflow: "UI/UX" }), "The channel line: no completion wording exists today (T-ER-06).")];

  // --- Shared approval card -----------------------------------------------------
  v["V-GT-01"] = [...v["V-DS-12"].slice(0, 1)];
  v["V-GT-02"] = [...v["V-DS-15"]];
  v["V-GT-03"] = [...v["V-DS-14"]];
  v["V-GT-04"] = [...v["V-DS-16"]];
  v["V-GT-05"] = [...v["V-DS-17"]];
  v["V-GT-06"] = [app(closedCard(ready, { status: "approved", userId: OWNER }))];
  v["V-GT-07"] = [app(closedCard(ready, { status: "revise", userId: OWNER, reason: "Larger time slots." }))];
  v["V-GT-08"] = [app(closedCard(ready, { status: "rejected", userId: OWNER, reason: "Wrong scope." }))];
  // A stale card is rebuilt by the gate (lib/slack-gate.mjs), without the Figma link.
  v["V-GT-09"] = [ app(withReadiness({ ...renderGateCard({ projectId: PROJECT, stage: "uiux", repo: REPO, pr: PR, headSha: HEAD, stale: true, note: designGateSummary({ run, result }) }) }, check("running")), "The replacement card, as the gate rebuilds it: no Open in Figma link (T-UX-11).")];

  // --- Help ---------------------------------------------------------------------
  v["V-HP-top"] = [whisper(topLevelHelp({ organization: { name: "WeWebPlus" }, role: "pm", admin: true, canStart: true, workflows: [{ title: "ISO" }, { title: "UI/UX" }, { title: "Prototype" }] }))];
  v["V-HP-setup"] = [whisper(setupHelp({ step: "team", starter: OWNER, asker: "U0DEV" }), "Asked by someone who did not start the setup: it says only Anak can answer (contradicts #383, T-UX-02).")];
  v["V-HP-design"] = [whisper(projectHelp({ projectId: PROJECT, workflow: "UI/UX", steps: ["uiux", "release", "closure"], stage: "uiux", state: "designing", approvers: [OWNER], asker: OWNER }))];
  v["V-HP-decision"] = [whisper(projectHelp({ projectId: PROJECT, workflow: "UI/UX", steps: ["uiux", "release", "closure"], stage: "uiux", state: "decision", approvers: [OWNER], asker: "U0DEV" }))];
  v["V-HP-done"] = [whisper(projectHelp({ projectId: PROJECT, workflow: "UI/UX", steps: ["uiux", "release", "closure"], stage: null }))];
  v["V-TM"] = [person(OWNER, "@karant.ai what happens next?"), plainMsg("`clinic-booking-uiux` was started from a brief, which is saved in its repository. How the UI/UX workflow goes on from a brief is still to be decided, so nothing starts from a message here yet.", "Written in agents/specification/agent/channels/slack.ts: every typed mention in a brief project's thread gets this (T-BR-02).")];
  return v;
}
