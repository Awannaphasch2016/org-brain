// Plan #347 (owner, 2026-12-06): a project is set up in its own thread:
// connections first, then the workflow, the terms of reference, and the
// team, one card per person, with every step of the workflow ticked, open, or
// out of reach of the person's role. The project takes the team over when it
// is made, and the same card edits a project's approvals afterwards.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { authorizer } from "../lib/authorize.mjs";
import { setupRequestFrom } from "../lib/onboarding.mjs";
import { choiceCard, readMessage } from "../lib/onboarding-slack.mjs";
import { projectHome } from "../lib/project-registration.mjs";
import { SETUP, SETUP_STEPS, approvalsRecord, cancelledLine, connectionProblems, connectionsStepCard, createCard, createFailedCard, inputStepCard, memberCard, projectCreatedRecord, projectLine, projectMenuCard, projectNamedLine, renameCard, requestPointer, setupAction, setupState, stepHead, stepRecord, teamCard, teamSummary } from "../lib/project-setup-slack.mjs";
import { startingInput } from "../lib/project-start.mjs";
import { memberSteps, openSetup, projectTeamView, removeSetupMember, setMemberApprovals, setSetupMember, setupBlocker, setupView, workflowSteps } from "../lib/project-team.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const CHANNEL = "C0CG6SG8PNW";
const OWNER = "U0CFRUV378D";
const THREAD = "1796500000.000100";
const place = { kind: "slack", workspaceId: WORKSPACE, channelId: CHANNEL };
const at = { place, threadTs: THREAD };
const elements = (card, blockId) => card.blocks.find((block) => block.block_id === blockId)?.elements ?? [];
const labels = (card, blockId) => elements(card, blockId).map((element) => element.text?.text ?? element.placeholder?.text);
const click = (element, extra = {}) => ({ actionId: element.action_id, value: element.value, ...extra });
const text = (card) => JSON.stringify(card.blocks);

// The starting data, plus a Dev, an AE, an SA and a member without a role.
async function world() {
  const fixture = await platformFixture();
  const { store, client } = fixture;
  const person = async (name, externalId, jobRole) => {
    const user = await store.createUser({ displayName: name });
    await store.linkIdentity({ userId: user.id, provider: "slack", tenant: WORKSPACE, externalId });
    await store.addMember({ orgId: client.id, userId: user.id });
    await store.assignRole({ userId: user.id, role: "org_member", orgId: client.id });
    if (jobRole) await store.setJobRole({ orgId: client.id, userId: user.id, role: jobRole });
    return user;
  };
  const people = { dev: await person("Krit Dev", "U0DEV", "dev"), ae: await person("Ploy AE", "U0AE", "ae"), sa: await person("Fah SA", "U0SA", "sa"), none: await person("New Person", "U0NONE", null) };
  return { ...fixture, people };
}

// A setup with the ISO workflow chosen and a team of three.
async function teamOfThree(store) {
  let view = await openSetup(store, { ...at, slackId: OWNER });
  await store.updateSetup(view.setup.id, { workflow: "iso", step: "team" });
  await setSetupMember(store, { ...at, slackId: OWNER, stages: ["tor", "project-plan", "srs", "architecture", "release", "closure"] });
  await setSetupMember(store, { ...at, slackId: "U0DEV", stages: ["planning", "implementation", "testing"] });
  view = await setSetupMember(store, { ...at, slackId: "U0AE", stages: ["uat"] });
  return view;
}

test("the project's message in the channel says the step and who it waits for", () => {
  const line = projectLine({ starter: "U1", step: 3, what: "terms of reference" });
  assert.match(text(line), /:file_folder: \*New project\* · started by <@U1> · being set up/);
  assert.match(text(line), /Setup step 3 of 5: terms of reference\. Waiting for <@U1>, in the thread under this message\./);
  assert.match(text(projectLine({ starter: "U1", step: 5, what: "the project is being created", waiting: false })), /Nobody needs to act; progress is in the thread under this message\./);
  assert.match(text(projectNamedLine({ starter: "U1", projectId: "example-project", workflow: "ISO" })), /:file_folder: \*example-project\* · ISO · started by <@U1>/);
  assert.match(text(cancelledLine({ by: "U1" })), /A project setup was cancelled by <@U1>\. Nothing was created\./);
  assert.equal(stepHead(4, "Team and approvals"), "*Setup · step 4 of 5 · Team and approvals*");
  assert.match(text(stepRecord(2, "Workflow: *ISO*.")), /:white_check_mark: Step 2 · Workflow: \*ISO\*\./);
  // The workflow card of a setup carries its step heading.
  assert.match(JSON.stringify(choiceCard({ chosen: "iso", head: stepHead(2, "Workflow") }).blocks), /\*Setup · step 2 of 5 · Workflow\*\\n\*Which workflow should this follow\?\*/);
});

test("step 1: a failed connection is named with how to fix it, and Slack, GitHub and the knowledge base must all work", () => {
  assert.equal(SETUP_STEPS, 5);
  const ok = [{ label: "Slack", ok: true, detail: "answers" }, { label: "GitHub (example-org)", ok: true, detail: "works" }];
  const knowledge = { label: "Knowledge (example-knowledge)", ok: false, detail: "Google Drive GET /files failed (403)", advice: "Google Drive refused the request." };
  // Owner, 2026-12-06: a project is not created while its knowledge base cannot be read.
  assert.deepEqual(connectionProblems([...ok, knowledge]), { blocked: [knowledge], optional: [] });
  assert.deepEqual(connectionProblems([...ok, { label: "Knowledge", ok: false, detail: "no knowledge source is registered" }]).blocked.length, 1, "no knowledge base at all stops it too");
  assert.deepEqual(connectionProblems([...ok, { ...knowledge, ok: true }]), { blocked: [], optional: [] });
  const stopped = connectionsStepCard({ asker: "U1", key: THREAD, organization: { name: "Example Org" }, lines: [...ok, knowledge] });
  assert.match(text(stopped), /\*Setup · step 1 of 5 · Connections\*\\n:white_check_mark: Slack: answers/);
  assert.match(text(stopped), /\*Needs attention: Knowledge \(example-knowledge\)\.\* Google Drive refused the request\./);
  assert.deepEqual(labels(stopped, "setup_connections"), ["Check again", "Cancel setup"], "there is no way on without it");
  assert.match(text(stopped), /A project cannot be created until Knowledge \(example-knowledge\) works\. Waiting for an organization admin of Example Org\./);
  assert.match(stopped.text, /^Setup step 1 of 5: 1 connection needs attention\.$/);
  const github = { label: "GitHub (example-org)", ok: false, detail: "401", advice: null };
  assert.deepEqual(connectionProblems([ok[0], github, knowledge]).blocked, [github, knowledge]);
  const blocked = connectionsStepCard({ asker: "U1", key: THREAD, organization: { name: "Example Org" }, lines: [ok[0], github, knowledge] });
  assert.deepEqual(labels(blocked, "setup_connections"), ["Check again", "Cancel setup"]);
  assert.match(text(blocked), /A project cannot be created until GitHub \(example-org\) and Knowledge \(example-knowledge\) work\. Waiting for an organization admin of Example Org\./);
  assert.match(text(blocked), /\*Needs attention: GitHub \(example-org\)\.\* An organization admin checks this connection, then presses Check again\./);
  for (const element of elements(blocked, "setup_connections")) assert.deepEqual([setupAction(click(element)).asker, setupAction(click(element)).key, setupAction(click(element)).mode], ["U1", THREAD, "setup"]);
});

test("step 3: only what the starter sent counts, the card shows it, and it can be cleared", () => {
  const messages = [
    { ts: "1.0", user: "U0APP", text: "the project line", isBot: true, files: [] },
    { ts: "2.0", user: "U2", text: "Use the scope we agreed.", isBot: false, files: [] },
    { ts: "3.0", user: "U1", text: "<@U0APP> back in ten minutes", isBot: false, files: [] },
    { ts: "4.0", user: "U1", text: "", isBot: false, files: [{ id: "F1", name: "tor.md" }] },
  ];
  assert.deepEqual(setupRequestFrom(messages, { user: "U1" }), { text: "back in ten minutes", files: [{ id: "F1", name: "tor.md" }], firstTs: "3.0", count: 1 });
  // After "Clear what I received" at 3.0, only what came later is used.
  assert.deepEqual(setupRequestFrom(messages, { user: "U1", after: "3.0" }), { text: "", files: [{ id: "F1", name: "tor.md" }], firstTs: "4.0", count: 0 });
  assert.deepEqual(setupRequestFrom(messages, { user: "U9" }), { text: "", files: [], firstTs: null, count: 0 });
  // #379: the messages of everyone allowed to continue the setup count, in thread order.
  assert.deepEqual(setupRequestFrom(messages, { user: ["U1", "U2"] }).text, "Use the scope we agreed.\n\nback in ten minutes");
  // Pasted terms of reference keep their lines: they are saved as they were written.
  const pasted = "<@U0APP> # Task Tracker Lite\n\n## 1. Purpose\n- Record tasks.  \n- Track progress.\n";
  assert.equal(setupRequestFrom([{ ts: "5.0", user: "U1", text: pasted, isBot: false, files: [] }], { user: "U1" }).text, "# Task Tracker Lite\n\n## 1. Purpose\n- Record tasks.\n- Track progress.");

  const tor = startingInput("iso");
  const waiting = inputStepCard({ asker: "U1", key: THREAD, input: tor });
  assert.match(text(waiting), /\*Setup · step 3 of 5 · Terms of reference\*\\nReply in this thread with the terms of reference \(TOR\), as a \.md or \.txt file or as text\./);
  assert.match(text(waiting), /Waiting for <@U1>: reply in this thread\. Replies from anyone here whose role allows starting a project count\./);
  assert.deepEqual(labels(waiting, "setup_tor"), ["Cancel setup"]);
  const file = inputStepCard({ asker: "U1", key: THREAD, input: tor, received: { file: "tor.md", messages: 0 } });
  assert.match(text(file), /Received from <@U1>: 1 file, \*tor\.md\*\./);
  assert.deepEqual(labels(file, "setup_tor"), ["Use this file", "Clear what I received", "Cancel setup"]);
  // A request that came with a file and some words: the file is the terms of reference.
  const both = inputStepCard({ asker: "U1", key: THREAD, input: tor, received: { file: "tor.md", messages: 1 } });
  assert.match(text(both), /1 file, \*tor\.md\*, and 1 message of text\. The file is saved as the terms of reference; the text beside it is not part of them\./);
  const words = inputStepCard({ asker: "U1", key: THREAD, input: tor, received: { file: null, messages: 1, preview: "back in ten minutes" } });
  assert.match(text(words), /Received from <@U1>: 1 message of text \(“back in ten minutes”\)\. If those are not the terms of reference, press Clear what I received and send the right text or file\./);
  assert.deepEqual(labels(words, "setup_tor"), ["Use this text", "Clear what I received", "Cancel setup"]);
  const refused = inputStepCard({ asker: "U1", key: THREAD, input: tor, received: { file: null, messages: 0, problem: "Attach one TOR file per new project." } });
  assert.deepEqual(labels(refused, "setup_tor"), ["Clear what I received", "Cancel setup"], "a file that cannot be used has no Use button");
  // The UI/UX workflow asks for a brief in the same step.
  const brief = startingInput("uiux");
  const asks = inputStepCard({ asker: "U1", key: THREAD, input: brief });
  assert.match(text(asks), /\*Setup · step 3 of 5 · Brief\*\\nReply in this thread with the brief: what the screens and flows are for, as a \.md or \.txt file or as text\./);
  assert.equal(asks.text, "Setup step 3 of 5: reply in this thread with the brief.");
  const briefBoth = inputStepCard({ asker: "U1", key: THREAD, input: brief, received: { file: "brief.md", messages: 2, preview: "x" } });
  assert.match(text(briefBoth), /1 file, \*brief\.md\*, and 2 messages of text\. The text is kept above the file's\./);
  assert.match(text(inputStepCard({ asker: "U1", key: THREAD, input: brief, received: { file: null, messages: 1, preview: "a page" } })), /If that is not the brief, press Clear what I received/);
});

test("a setup starts with its starter allowed nothing, and a person is allowed only what their role reaches", async () => {
  const { store, client, anak } = await world();
  let view = await openSetup(store, { ...at, slackId: OWNER });
  assert.deepEqual({ mode: view.mode, key: view.key, starter: view.starter, workflow: view.workflow, steps: view.steps.length }, { mode: "setup", key: THREAD, starter: OWNER, workflow: null, steps: 0 });
  assert.deepEqual(view.team.map((member) => [member.slackId, member.role, member.starter, member.stages]), [[OWNER, "pm", true, []]]);
  assert.deepEqual(view.candidates.map((person) => person.slackId).sort(), ["U0AE", "U0DEV", "U0NONE", "U0SA"]);
  assert.equal(setupBlocker(view), "Choose a workflow first.");
  // Opening it again changes nothing.
  assert.equal((await openSetup(store, { ...at, slackId: OWNER })).setup.id, view.setup.id);

  await store.updateSetup(view.setup.id, { workflow: "iso", step: "team" });
  view = await setupView(store, at);
  // Setup is not a step to approve: the workflow's own steps are, from the first.
  assert.equal(view.steps.length, 10);
  assert.deepEqual(view.steps.slice(0, 2), [{ stage: "tor", title: "TOR", group: "Initiation" }, { stage: "project-plan", title: "Project plan", group: "Initiation" }]);
  assert.equal(setupBlocker(view), "Nobody is allowed to approve TOR, the first step. Allow it for someone on the team first: without it the project stops at its first approval.");
  assert.deepEqual((await setSetupMember(store, { ...at, slackId: OWNER, stages: ["setup"] })).team[0].stages, [], "Setup cannot be ticked: it is not a step");

  // The role is the limit, for the PM too: nothing is allowed until ticked.
  await assert.rejects(() => setSetupMember(store, { ...at, slackId: "U0DEV", stages: ["srs"] }), /<@U0DEV> is Dev, and that role is not eligible to approve Requirements \(SRS\)/);
  await assert.rejects(() => setSetupMember(store, { ...at, slackId: "U0SA", stages: ["closure"] }), /only the PM can approve Closure, and <@U0SA> is SA/);
  await assert.rejects(() => setSetupMember(store, { ...at, slackId: "U0NONE", stages: ["uat"] }), /<@U0NONE> has no role in .+ yet/);
  await assert.rejects(() => setSetupMember(store, { ...at, slackId: "U0STRANGER", stages: [] }), /is not a member of/);
  view = await teamOfThree(store);
  assert.deepEqual(view.team.map((member) => [member.slackId, member.stages]), [
    [OWNER, ["tor", "project-plan", "srs", "architecture", "release", "closure"]],
    ["U0DEV", ["planning", "implementation", "testing"]],
    ["U0AE", ["uat"]],
  ]);
  assert.deepEqual(view.uncovered, []);
  assert.equal(setupBlocker(view), null);
  // A person without a role can be on the team, allowed nothing.
  view = await setSetupMember(store, { ...at, slackId: "U0NONE", stages: [] });
  assert.deepEqual(view.team.at(-1).stages, []);
  // The starter stays; anyone else can be taken off, and their steps become uncovered.
  await assert.rejects(() => removeSetupMember(store, { ...at, slackId: OWNER }), /started this project and stays on its team/);
  view = await removeSetupMember(store, { ...at, slackId: "U0AE" });
  assert.deepEqual(view.uncovered, ["User acceptance (UAT)"]);
  assert.equal(teamSummary(view), "Team: 3 people. 9 of 10 steps have an approver; no approver yet for User acceptance (UAT).");
  // A role that changed since: what it no longer reaches is not shown as allowed.
  await store.setJobRole({ orgId: client.id, userId: (await store.userByIdentity({ provider: "slack", tenant: WORKSPACE, externalId: "U0DEV" })).id, role: "ae" });
  assert.deepEqual((await setupView(store, at)).team.find((member) => member.slackId === "U0DEV").stages, []);
  assert.equal(anak.id, view.setup.started_by);
  assert.equal(await setupView(store, { place, threadTs: "no-such-thread" }), null);
});

test("the member card lists every step under its phase, with a tick or a lock in the same place, for every role", async () => {
  const { store } = await world();
  const view = await teamOfThree(store);
  const stepsOf = (card) => card.blocks.filter((block) => String(block.block_id).startsWith("setup_step_"));
  const shown = (card) => Object.fromEntries(stepsOf(card).map((block) => [block.block_id.replace("setup_step_", ""), block.accessory?.text.text ?? block.fields[1].text]));
  const order = ["tor", "project-plan", "srs", "architecture", "planning", "implementation", "testing", "uat", "release", "closure"];
  const dev = view.team.find((member) => member.slackId === "U0DEV");
  const card = memberCard(view, { asker: OWNER, member: dev });
  assert.match(text(card), /\*Setup · step 4 of 5 · Team and approvals\*\\n\*<@U0DEV> · Dev\* on this project/);
  assert.deepEqual(stepsOf(card).map((block) => block.block_id.replace("setup_step_", "")), order, "the same steps, in the same order, for every role");
  assert.deepEqual(shown(card), {
    tor: ":lock: Not eligible for this role", "project-plan": ":lock: Not eligible for this role", srs: ":lock: Not eligible for this role", architecture: ":lock: Not eligible for this role",
    planning: "☑ Allow approval", implementation: "☑ Allow approval", testing: "☑ Allow approval", uat: "☐ Allow approval", release: "☐ Allow approval", closure: ":lock: PM only",
  });
  assert.deepEqual(card.blocks.filter((block) => block.type === "context").map((block) => block.elements[0].text).filter((line) => /^\*[A-Z]+\*$/.test(line)), ["*INITIATION*", "*REQUIREMENTS*", "*DESIGN*", "*IMPLEMENTATION*", "*TESTING*", "*ACCEPTANCE*", "*RELEASE*", "*CLOSURE*"]);
  assert.ok(card.blocks.length <= 50);
  // The PM's card has a tick everywhere and nothing ticked that was not chosen; the AE's is locked where the Dev's is open.
  const pm = shown(memberCard(view, { asker: OWNER, member: view.team[0] }));
  assert.deepEqual([pm.tor, pm.uat, pm.closure, pm.implementation], ["☑ Allow approval", "☐ Allow approval", "☑ Allow approval", "☐ Allow approval"]);
  const ae = shown(memberCard(view, { asker: OWNER, member: view.team.find((member) => member.slackId === "U0AE") }));
  assert.deepEqual([ae.architecture, ae.implementation, ae.uat, ae.release, ae.closure], [":lock: Not eligible for this role", ":lock: Not eligible for this role", "☑ Allow approval", "☐ Allow approval", ":lock: PM only"]);
  // Someone without a role: every step is locked.
  const none = shown(memberCard(view, { asker: OWNER, member: view.candidates.find((person) => person.slackId === "U0NONE") }));
  assert.ok(Object.values(none).every((value) => value === ":lock: No role yet"));

  // A tick is a click that carries the steps ticked so far with this one added or taken out.
  const tick = setupAction(click(stepsOf(card).find((block) => block.block_id === "setup_step_uat").accessory));
  assert.deepEqual({ kind: tick.kind, mode: tick.mode, key: tick.key, member: tick.member, stages: tick.stages }, { kind: SETUP.toggle, mode: "setup", key: THREAD, member: "U0DEV", stages: ["planning", "implementation", "testing", "uat"] });
  const ticked = memberCard(view, { asker: OWNER, member: dev, ticked: tick.stages });
  assert.equal(shown(ticked).uat, "☑ Allow approval");
  // A step the role does not reach is never carried, even when asked for.
  assert.deepEqual(setupState(memberCard(view, { asker: OWNER, member: dev, ticked: ["srs", "closure", "uat"] }).blocks).stages, ["uat"]);
  assert.deepEqual(labels(card, "setup_member"), ["Save", "Remove from team", "Back"]);
  assert.deepEqual(labels(memberCard(view, { asker: OWNER, member: view.candidates.find((person) => person.slackId === "U0SA") }), "setup_member"), ["Add to project", "Back"]);
  assert.deepEqual(labels(memberCard(view, { asker: OWNER, member: view.team[0] }), "setup_member"), ["Save", "Back"], "the starter cannot be taken off");
  assert.deepEqual(memberSteps(view, dev).filter((step) => step.state === "allowed").map((step) => step.stage), ["planning", "implementation", "testing"]);
});

test("the team card lists everyone with what they approve, what nobody approves, and whom to add or change", async () => {
  const { store } = await world();
  let view = await teamOfThree(store);
  const names = { [OWNER]: "Anak", U0DEV: "Krit", U0AE: "Ploy", U0SA: "Fah", U0NONE: "New" };
  let card = teamCard(view, { asker: OWNER, names });
  assert.match(text(card), new RegExp(`• <@${OWNER}> · PM · started it · approves TOR, Project plan, Requirements \\(SRS\\), Architecture, Release, Closure`));
  assert.match(text(card), /• <@U0DEV> · Dev · approves Feature-issue plan, Build, Testing\\n• <@U0AE> · AE · approves User acceptance \(UAT\)/);
  assert.match(text(card), /:white_check_mark: Every step has an approver\./);
  const [select, done, cancel] = elements(card, "setup_team");
  // The team first, in its order, then the people who can be added.
  assert.deepEqual(select.options.slice(0, 3).map((option) => option.text.text), ["Anak · PM", "Krit · Dev", "Ploy · AE"]);
  assert.deepEqual(select.options.slice(3).map((option) => option.text.text).sort(), ["Fah · SA (add)", "New · no role yet (add)"]);
  assert.deepEqual([done.text.text, cancel.text.text], ["Done", "Cancel setup"]);
  assert.deepEqual(setupAction({ actionId: SETUP.pickPerson, selectedOptionValue: "U0SA" }), { kind: SETUP.pickPerson, selected: "U0SA", fromCard: true });
  assert.deepEqual(setupState(card.blocks), { asker: OWNER, mode: "setup", key: THREAD });
  view = await removeSetupMember(store, { ...at, slackId: "U0DEV" });
  card = teamCard(view, { asker: OWNER, names });
  assert.match(text(card), /:warning: \*No approver yet:\* Feature-issue plan, Build, Testing\. They can be allowed later; until then those steps cannot be approved\./);
});

test("step 5 shows the project's name, lets it be changed, and says what Create project does", async () => {
  const { store } = await world();
  const view = await teamOfThree(store);
  const tor = startingInput("iso");
  const plan = { name: "task-tracker-lite", wanted: "task-tracker-lite", taken: false, title: "Task Tracker Lite", owner: "example-org", workflow: "ISO", input: tor, first: "TOR" };
  const create = createCard(view, { asker: OWNER, plan });
  assert.deepEqual(labels(create, "setup_create"), ["Create project", "Change name", "Back to the team", "Cancel setup"]);
  assert.match(text(create), /\*Setup · step 5 of 5 · Create the project\*\\n\*Name:\* `task-tracker-lite` · from “Task Tracker Lite”/);
  assert.match(text(create), /\*Create project\* makes the repository `example-org\/task-tracker-lite` and saves the terms of reference in it, unchanged\. That ends Setup: nobody approves it\./);
  assert.match(text(create), /Then the first step of the ISO workflow, \*TOR\*, starts at once\.\\nNothing exists until you press it\./);
  assert.doesNotMatch(text(create), /already taken/);
  // Create project and Change name carry the name the card shows.
  const [press, change, back] = elements(create, "setup_create").map((element) => setupAction(click(element)));
  assert.deepEqual({ kind: press.kind, name: press.name, key: press.key, asker: press.asker }, { kind: SETUP.create, name: "task-tracker-lite", key: THREAD, asker: OWNER });
  assert.deepEqual({ kind: change.kind, name: change.name }, { kind: SETUP.rename, name: "task-tracker-lite" });
  assert.deepEqual({ kind: back.kind, name: back.name }, { kind: SETUP.team, name: null });
  // A taken name: the number is already added, and the card says why.
  const taken = createCard(view, { asker: OWNER, plan: { ...plan, name: "task-tracker-lite-4821", taken: true } });
  assert.match(text(taken), /\*Name:\* `task-tracker-lite-4821` · from “Task Tracker Lite”\\n:information_source: `task-tracker-lite` is already taken, so a number was added\. Press Create project to use `task-tracker-lite-4821`, or Change name\./);
  assert.equal(setupAction(click(elements(taken, "setup_create")[0])).name, "task-tracker-lite-4821");
  // A workflow whose first step is not built yet says that nothing starts.
  const uiux = createCard(view, { asker: OWNER, plan: { ...plan, workflow: "UI/UX", input: startingInput("uiux"), first: null } });
  assert.match(text(uiux), /saves the brief in it, unchanged\./);
  assert.match(text(uiux), /Nothing starts after that yet: how the UI\/UX workflow goes on from a brief is not built\./);

  // Change name: a field that is sent with Enter, and Back to the card.
  const rename = renameCard(view, { asker: OWNER, current: "task-tracker-lite" });
  const field = rename.blocks.find((block) => block.type === "input");
  assert.deepEqual({ dispatch: field.dispatch_action, id: field.element.action_id, type: field.element.type, placeholder: field.element.placeholder.text }, { dispatch: true, id: SETUP.name, type: "plain_text_input", placeholder: "task-tracker-lite" });
  assert.deepEqual(labels(rename, "setup_rename"), ["Back"]);
  assert.equal(setupAction(click(elements(rename, "setup_rename")[0])).kind, SETUP.review);
  assert.match(text(rename), /If it is taken, a number is added for you\./);
  // What was typed arrives as the field's value; who asked and where is on the card.
  assert.deepEqual(setupAction({ actionId: SETUP.name, value: "Booking Page 2" }), { kind: SETUP.name, typed: "Booking Page 2", fromCard: true });
  assert.deepEqual(setupState(rename.blocks), { asker: OWNER, mode: "setup", key: THREAD });
  assert.match(text(renameCard(view, { asker: OWNER, current: "x", problem: "That cannot be a name." })), /:warning: That cannot be a name\./);

  // A creation that did not finish can be tried again under the same name.
  const failed = createFailedCard(view, { asker: OWNER, name: "task-tracker-lite", reason: "GitHub did not answer." });
  assert.match(text(failed), /:warning: \*The project `task-tracker-lite` was not created\.\* GitHub did not answer\.\\nNothing has started\. Try again finishes what was begun, under the same name\./);
  assert.deepEqual(labels(failed, "setup_create"), ["Try again"]);
  assert.deepEqual({ kind: setupAction(click(elements(failed, "setup_create")[0])).kind, name: setupAction(click(elements(failed, "setup_create")[0])).name }, { kind: SETUP.create, name: "task-tracker-lite" });

  // What the thread says once the project exists: Setup is complete, and the first step starts.
  const made = projectCreatedRecord({ projectId: "task-tracker-lite", title: "Task Tracker Lite", workflow: "ISO", repo: "example-org/task-tracker-lite", url: "https://github.com/example-org/task-tracker-lite", userId: OWNER, input: { ...tor, path: "projects/task-tracker-lite/intake/tor-source.md" }, first: "TOR" });
  assert.match(text(made), new RegExp(`:white_check_mark: \\*Task Tracker Lite\\* · \`task-tracker-lite\` · ISO workflow · created by <@${OWNER}>\\.`));
  assert.match(text(made), /The terms of reference are saved there, unchanged, as `projects\/task-tracker-lite\/intake\/tor-source\.md`\./);
  assert.match(text(made), /Setup is complete\. The first step, \*TOR\*, starts now\./);

  // The setup keeps the title read from the starting input and the name the person typed.
  assert.deepEqual([view.setup.project_title, view.setup.project_name], ["", ""]);
  await store.updateSetup(view.setup.id, { projectTitle: "Task Tracker Lite", projectName: "ttl-2" });
  const kept = (await setupView(store, at)).setup;
  assert.deepEqual([kept.project_title, kept.project_name, kept.workflow, kept.step], ["Task Tracker Lite", "ttl-2", "iso", "team"], "and nothing else is changed by it");

  // Create project moves the setup on once: a second click on the same button gets nothing to act on.
  await store.updateSetup(view.setup.id, { step: "create" });
  const firstClick = await store.moveSetup(view.setup.id, { from: "create", to: "creating", status: "creating", projectName: "task-tracker-lite" });
  assert.deepEqual([firstClick.step, firstClick.status, firstClick.project_name], ["creating", "creating", "task-tracker-lite"]);
  assert.equal(await store.moveSetup(view.setup.id, { from: "create", to: "creating", status: "creating", projectName: "other" }), null);
  assert.equal((await setupView(store, at)).setup.project_name, "task-tracker-lite", "the second click changed nothing");
  // A creation that failed can be tried again once, from its own card.
  assert.equal(await store.moveSetup(view.setup.id, { from: "failed", to: "creating" }), null, "not while it is being created");
  await store.updateSetup(view.setup.id, { step: "failed" });
  assert.equal((await store.moveSetup(view.setup.id, { from: "failed", to: "creating" })).step, "creating");
  assert.equal(await store.moveSetup(view.setup.id, { from: "failed", to: "creating" }), null);
  await store.updateSetup(view.setup.id, { status: "open", step: "team" });

  // The UI/UX workflow has four approval steps (owner, 2026-12-08); its first,
  // the SRS, must have an approver. The approvals ticked above include it.
  await store.updateSetup(view.setup.id, { workflow: "uiux" });
  const uiuxView = await setupView(store, at);
  assert.deepEqual(uiuxView.steps.map((step) => step.stage), ["srs", "uiux", "release", "closure"]);
  assert.equal(setupBlocker(uiuxView), null);
  const noSrs = { ...uiuxView, team: uiuxView.team.map((member) => ({ ...member, stages: member.stages.filter((stage) => stage !== "srs") })) };
  assert.match(setupBlocker(noSrs), /^Nobody is allowed to approve Requirements \(SRS\), the first step\./);
  // A workflow with no approval step at all: the team step says so instead of counting steps.
  const none = { ...uiuxView, steps: [], uncovered: [] };
  assert.equal(setupBlocker(none), null);
  assert.equal(teamSummary(none), "Team: 3 people. This workflow has no approval step yet.");
  assert.match(text(teamCard(none, { asker: OWNER })), /This workflow has no approval step yet, so there is nothing to allow\./);
});

test("when the project is made it takes the team over, and nothing is allowed that was not ticked", async () => {
  const { store, client, anak } = await world();
  const view = await teamOfThree(store);
  await setSetupMember(store, { ...at, slackId: "U0SA", stages: [] });
  const made = [];
  const home = await projectHome({}, store, { place, definition: "iso", actorUserId: anak.id, create: async (_origin, { projectId }) => { made.push(projectId); return { client: {}, repo: `example-org/${projectId}`, url: "", branch: "main", created: true }; }, state: async () => "none" });
  // A project made before Create project was pressed does not take a setup that is still open.
  await home.create("made-too-early");
  assert.equal((await setupView(store, at)).setup.status, "open");
  await store.updateSetup(view.setup.id, { status: "creating" });
  await home.create("guided-project");
  const project = await store.projectByKey(client.id, "guided-project");
  const team = await projectTeamView(store, { place, projectKey: "guided-project" });
  assert.deepEqual({ mode: team.mode, key: team.key, starter: team.starter }, { mode: "project", key: "guided-project", starter: OWNER });
  assert.deepEqual(team.team.map((member) => [member.slackId, member.stages]).sort(), [
    [OWNER, ["tor", "project-plan", "srs", "architecture", "release", "closure"]],
    ["U0AE", ["uat"]],
    ["U0DEV", ["planning", "implementation", "testing"]],
    ["U0SA", []],
  ].sort());
  assert.deepEqual(team.uncovered, []);
  const setup = await store.setupOfProject(project.id);
  assert.deepEqual({ status: setup.status, thread: setup.thread_ts }, { status: "done", thread: THREAD });
  // The click is decided by the same rows.
  const authorize = authorizer(store);
  const approve = async (externalId, phase) => (await authorize({ place, identity: { provider: "slack", tenant: WORKSPACE, externalId }, action: "phase.approve", projectKey: "guided-project", phase })).allowed;
  assert.deepEqual([await approve(OWNER, "tor"), await approve(OWNER, "uat"), await approve("U0AE", "uat"), await approve("U0DEV", "implementation"), await approve("U0SA", "architecture")], [true, false, true, true, false]);
  assert.equal(await approve(OWNER, "setup"), false, "Setup has no approver: nobody approves it");
  // A setup card from before Setup stopped needing approval is still decided by whoever was named for it then.
  await store.setPhaseApprovers({ orgId: client.id, projectId: project.id, phase: "setup", userIds: [anak.id, (await store.userByIdentity({ provider: "slack", tenant: WORKSPACE, externalId: "U0DEV" })).id], rule: "any" });
  assert.deepEqual([await approve(OWNER, "setup"), await approve("U0DEV", "setup")], [true, false], "and the role must reach the first step");
  // A tool that was not told the channel still finds the setup, by its workspace.
  const second = await openSetup(store, { place, threadTs: "1796500001.000200", slackId: OWNER });
  await store.updateSetup(second.setup.id, { workflow: "iso", status: "creating" });
  const claimed = await store.claimSetup({ orgId: client.id, workspaceId: WORKSPACE, channelId: "", userId: anak.id, projectId: project.id });
  assert.equal(claimed.id, second.setup.id);
  assert.equal(await store.claimSetup({ orgId: client.id, workspaceId: WORKSPACE, channelId: CHANNEL, userId: anak.id, projectId: project.id }), null, "nothing is left to claim");
  // Without a setup, the earlier rule: the starter is the member, allowed nothing yet.
  const early = await projectTeamView(store, { place, projectKey: "made-too-early" });
  assert.deepEqual(early.team.map((member) => [member.slackId, member.stages]), [[OWNER, []]]);
  assert.ok((await store.auditTrail(client.id)).some((event) => event.action === "project.setup" && event.target === "guided-project" && event.detail === "team of 4; 10 of 10 steps have an approver"));
});

test("on a project that exists, one person's steps are changed and everyone else's are left alone", async () => {
  const { store, client, anak } = await world();
  const key = "task-tracker-lite-1675";
  let done = await setMemberApprovals(store, { place, projectKey: key, slackId: "U0DEV", stages: ["implementation", "testing"], actorUserId: anak.id });
  assert.deepEqual({ added: done.added, removed: done.removed, joined: done.joined }, { added: ["Build", "Testing"], removed: [], joined: true });
  let team = done.view;
  assert.deepEqual(team.team.find((member) => member.slackId === "U0DEV").stages, ["implementation", "testing"]);
  assert.equal(team.team.find((member) => member.slackId === OWNER).stages.length, 10, "the owner keeps every step");
  // Unticking one step takes only that step away.
  done = await setMemberApprovals(store, { place, projectKey: key, slackId: "U0DEV", stages: ["implementation"], actorUserId: anak.id });
  assert.deepEqual({ added: done.added, removed: done.removed, joined: done.joined }, { added: [], removed: ["Testing"], joined: false });
  // The role is the limit here as well, and a refusal changes nothing, not even the membership.
  await assert.rejects(() => setMemberApprovals(store, { place, projectKey: key, slackId: "U0AE", stages: ["implementation"], actorUserId: anak.id }), /<@U0AE> is AE, and that role is not eligible to approve Build/);
  assert.equal((await projectTeamView(store, { place, projectKey: key })).team.some((member) => member.slackId === "U0AE"), false);
  // Taking the owner off a step leaves the other approver, and the last tick can be taken away too.
  done = await setMemberApprovals(store, { place, projectKey: key, slackId: OWNER, stages: (await projectTeamView(store, { place, projectKey: key })).team.find((member) => member.slackId === OWNER).stages.filter((stage) => stage !== "implementation" && stage !== "uat"), actorUserId: anak.id });
  assert.deepEqual(done.removed, ["Build", "User acceptance (UAT)"]);
  assert.deepEqual(done.view.uncovered, ["User acceptance (UAT)"]);
  const record = approvalsRecord({ by: OWNER, slackId: "U0DEV", role: "dev", projectId: key, added: ["Build"], removed: [], joined: false });
  assert.match(record.text, new RegExp(`^:white_check_mark: <@${OWNER}> allowed <@U0DEV> to approve Build on \`${key}\`\\. <@U0DEV> is still Dev, and their approvals on other projects are unchanged\\.$`));
  assert.match(approvalsRecord({ by: OWNER, slackId: "U0DEV", role: "dev", projectId: key, added: ["Build"], removed: [], joined: true }).text, /put <@U0DEV> on `task-tracker-lite-1675`, and allowed <@U0DEV> to approve Build\./);
  assert.equal(approvalsRecord({ by: OWNER, slackId: "U0DEV", role: "dev", projectId: key, added: [], removed: [], joined: false }), null);
  assert.ok((await store.auditTrail(client.id)).some((event) => event.action === "project.approvals" && event.target === key && event.detail === "U0DEV: allowed Build, Testing"));

  // Project approvals: the same cards, under the project's name.
  const view = await projectTeamView(store, { place, projectKey: key });
  const card = teamCard(view, { asker: OWNER });
  assert.match(text(card), new RegExp(`\\*Project approvals · ${key}\\*`));
  assert.deepEqual(labels(card, "setup_team").slice(1), ["Close"]);
  assert.match(text(card), /Until someone is allowed, those steps cannot be approved\./);
  const member = memberCard(view, { asker: OWNER, member: view.team.find((entry) => entry.slackId === "U0DEV") });
  assert.deepEqual(labels(member, "setup_member"), ["Save", "Back"]);
  assert.deepEqual(setupState(member.blocks), { asker: OWNER, mode: "project", key, member: "U0DEV", stages: ["implementation"] });
  const menu = projectMenuCard({ asker: OWNER, projectId: key, canApprovals: true });
  assert.deepEqual(labels(menu, "setup_project_menu"), ["Project approvals", "Cancel"]);
  assert.match(text(menu), new RegExp(`You are in the thread of \\*${key}\\*, so this applies to this project only\\. Only <@${OWNER}> can choose\\.`));
  assert.equal(projectMenuCard({ asker: OWNER, projectId: key }), null);
  assert.equal(workflowSteps("debug").length, 1);
});

test("a project asked for in a channel message is set up under the app's own message, and the message is its starting input", async () => {
  const { store, client } = await world();
  const ROOT = "1796600000.000900";
  const ASKED = "1796599990.000100";
  const view = await openSetup(store, { place, threadTs: ROOT, slackId: OWNER });
  assert.equal(view.setup.request_ts, "", "a setup from the menu has no request");
  assert.equal(await store.setupByRequest({ workspaceId: WORKSPACE, channelId: CHANNEL, requestTs: ASKED }), null);
  await store.updateSetup(view.setup.id, { requestTs: ASKED, workflow: "uiux" });
  // The same message arriving again finds the setup it already started.
  assert.equal((await store.setupByRequest({ workspaceId: WORKSPACE, channelId: CHANNEL, requestTs: ASKED })).id, view.setup.id);
  assert.equal(await store.setupByRequest({ workspaceId: WORKSPACE, channelId: "C0OTHER", requestTs: ASKED }), null);
  assert.equal(await store.setupByRequest({ workspaceId: WORKSPACE, channelId: CHANNEL, requestTs: "" }), null);
  assert.equal(client.id, view.organization.id);

  // The message that asked is read by itself: it is not in the setup's thread.
  const calls = [];
  const slack = async (method, body) => {
    calls.push({ method, body });
    return { ok: true, messages: [{ ts: ASKED, user: OWNER, text: "<@U0APP> New UI/UX project. Brief: Booking page for a barber.", files: [{ id: "F1", name: "brief.md", size: 10, url_private_download: "https://files.slack.com/x" }] }, { ts: "1796599995.000000", user: "U2", text: "a reply" }] };
  };
  const asked = await readMessage(slack, { channelId: CHANNEL, ts: ASKED });
  assert.deepEqual(asked, { ts: ASKED, user: OWNER, text: "<@U0APP> New UI/UX project. Brief: Booking page for a barber.", isBot: false, files: [{ id: "F1", name: "brief.md", size: 10, url: "https://files.slack.com/x" }] });
  assert.deepEqual(calls[0], { method: "conversations.replies", body: { channel: CHANNEL, ts: ASKED, limit: 1, inclusive: true } });
  assert.equal(await readMessage(slack, { channelId: CHANNEL, ts: "" }), null);
  assert.equal(await readMessage(async () => ({ ok: false }), { channelId: CHANNEL, ts: ASKED }), null);
  assert.equal(await readMessage(async () => { throw new Error("down"); }, { channelId: CHANNEL, ts: ASKED }), null);
  // It counts as the first thing the starter sent, until it is cleared.
  const thread = [{ ts: ROOT, user: "U0APP", text: "the project line", isBot: true, files: [] }];
  assert.deepEqual(setupRequestFrom([asked, ...thread], { user: OWNER }), { text: "New UI/UX project. Brief: Booking page for a barber.", files: asked.files, firstTs: ASKED, count: 1 });
  assert.equal(setupRequestFrom([asked, ...thread], { user: OWNER, after: ROOT }).count, 0, "Clear what I received drops it, because it is older than the thread");

  // The step's card says where the brief came from, and the person's message says where the setup went.
  const brief = startingInput("uiux");
  const card = inputStepCard({ asker: OWNER, key: ROOT, input: brief, received: { file: null, messages: 1, preview: "New UI/UX project. Brief: Booking page…", fromRequest: true } });
  assert.match(text(card), new RegExp(`Received from <@${OWNER}>: the message that started this project \\(“New UI/UX project\\. Brief: Booking page…”\\)\\.`));
  assert.match(text(inputStepCard({ asker: OWNER, key: ROOT, input: brief, received: { file: null, messages: 2, preview: "x", fromRequest: true } })), /2 messages of text/);
  assert.equal(requestPointer({ link: "https://example.slack.com/archives/C1/p1" }).text, "This request became a project. Its setup continues under <https://example.slack.com/archives/C1/p1|the project message>. Nothing is created yet.");
  assert.equal(requestPointer({}).text, "This request became a project. Its setup continues under the project message below. Nothing is created yet.");
});

test("in Slack, anyone whose role allows starting a project can continue a setup (#379), and the permission is asked at every click", async () => {
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const handler = source.slice(source.indexOf("async function handleSetup"), source.indexOf("// A message that is only a mention of the app"));
  assert.ok(handler.indexOf('if (mode === "project" && asker !== me) return void (await tell(notYours(asker)));') > 0, "a project's own cards still answer only who asked");
  assert.ok(handler.indexOf("notYours(asker)") < handler.indexOf('mayAct(where, "project.manage_access", key)'));
  assert.ok(handler.indexOf('mayAct(where, "project.manage_access", key)') < handler.indexOf("projectSetup.team(where, key)"), "nothing is read before the permission is asked");
  assert.match(handler, /if \(view\.starter !== me && !\(await mayAct\(where, "project\.create"\)\)\.allowed\) return void \(await tell\(SETUP_REFUSED\)\);/);
  // Replies in the thread, and the starting input, count from anyone allowed to continue.
  assert.match(source, /if \(author !== setup\.starter && !\(await mayAct\(\{ \.\.\.place, userId: author \}, "project\.create"\)\)\.allowed\) \{/);
  assert.match(source, /user: \[view\.starter, \.\.\.allowed\]\.filter\(Boolean\)/);
  assert.match(handler, /const may = await mayAct\(where, "project\.create"\);/);
  // Create project marks the setup first, so the project that is made takes its team over,
  // and the first step is started only after the project exists and the thread is tied to it.
  const create = source.slice(source.indexOf("async function createFromSetup"), source.indexOf("// Plan #347: a click on a setup card"));
  assert.ok(create.indexOf('projectSetup.move(view.setup.id, { from: "create", to: "creating", status: "creating", projectName: at.name })') < create.indexOf("await setupProject("));
  assert.ok(create.indexOf("if (!moved) return") < create.indexOf("await setupProject("), "a second click stops before anything is made");
  assert.ok(create.indexOf("await setupProject(") < create.indexOf("projectCreatedRecord("));
  assert.ok(create.indexOf("projectCreatedRecord(") < create.indexOf("await startFirstStep("));
  assert.ok(create.indexOf("createFailedCard(") < create.indexOf("projectCreatedRecord("), "a creation that failed stops before anything is said to exist");
  // A retry is only taken from the card of the creation that did not finish, under the same name.
  assert.match(handler, /step\.kind === SETUP\.create && view\.setup\.status !== "open" && view\.setup\.status !== "cancelled" && step\.name && step\.name === view\.setup\.project_name/);
  // Mentioning the app with a request leads into the same setup, and creates nothing.
  const request = source.slice(source.indexOf("if (isNewProjectRequest("), source.indexOf("const boundSetup = phaseSessionFromThread(threadMessages);"));
  // The app posts the project's own message first, and the setup runs under that one (owner, 2026-12-07).
  assert.ok(request.indexOf("projectSetup.byRequest(asker, message.ts)") < request.indexOf("postRecord(request, { channelId: ctx.slack.channelId, threadTs: null }, projectLine("), "a message delivered twice starts one setup");
  assert.ok(request.indexOf("threadTs: null }, projectLine(") < request.indexOf("await projectSetup.open(asker, posted.ts);"));
  assert.match(request, /requestTs: message\.ts/);
  assert.match(request, /await postInThread\(requestPointer\(/);
  assert.match(request, /await checkSetupConnections\(\{ slack: ctx\.slack \}, \{ asker: asker\.userId, threadTs: posted\.ts, cardTs: null, reason: proposal\.reason \}\);/);
  assert.equal(/setupProject\(|startPhaseAgent\(|runPhaseWork\(/.test(request), false);
  // The menu's Start a project opens the setup under the menu message itself.
  assert.match(source, /await projectSetup\.open\(where, card\);\s+await show\(projectLine\(\{ starter: me, step: 1, what: "connections", waiting: false \}\)\);/);
  // A reply in a setup thread starts no agent, and someone who did not start it is told so.
  const replies = source.slice(source.indexOf("// Plan #347: a reply in the thread of a project that is being set up."), source.indexOf("// Plan #347: a mention with nothing else inside a project's thread"));
  assert.match(replies, /if \(author !== setup\.starter && !\(await mayAct\(\{ \.\.\.place, userId: author \}, "project\.create"\)\)\.allowed\) \{/);
  assert.equal((replies.match(/return null;/g) ?? []).length, 3);
  assert.equal(/inBackground|runPhaseWork|startFirstStep|setupProject/.test(replies), false);
});

test("issues #373 and #379: a setup's cards say up front who may continue them", async () => {
  const { notYours } = await import("../lib/org-settings-slack.mjs");
  const only = "Anyone here whose role allows starting a project can continue this setup.";
  const card = choiceCard({ chosen: "uiux", reason: "your message asks for screens or flows", head: stepHead(2, "Workflow"), asker: "U1" });
  assert.equal(card.blocks.at(-1).elements[0].text, `Waiting for <@U1>. ${only}`);
  assert.equal(choiceCard({ chosen: "uiux" }).blocks.some((block) => JSON.stringify(block).includes("who started this setup")), false, "a card outside a setup says nothing about a starter");
  const text = (built) => JSON.stringify(built.blocks);
  const view = { workflow: "uiux", setup: { project_title: "Booking", project_name: "" }, team: [], candidates: [] };
  assert.ok(text(createCard(view, { asker: "U1", plan: { name: "booking", workflow: "UI/UX", input: startingInput("uiux"), first: "UI/UX design" } })).includes(only));
  assert.ok(text(renameCard(view, { asker: "U1", current: "booking" })).includes(only));
  assert.ok(text(teamCard({ ...view, steps: [] }, { asker: "U1" })).includes(only));
  assert.equal(
    notYours("U1", { setup: true }),
    "Only <@U1> can answer this card: <@U1> started this project's setup, and a setup is answered by the person who started it. Nothing was changed. To start a project of your own, mention the app in a new message in the channel; that starts a separate setup.",
  );
  assert.match(notYours("U1"), /because <@U1> asked for it\. Nothing was changed\. To do something yourself, mention the app\.$/, "other cards keep their wording");
});

// Since #383 anyone allowed to start a project may press Create project. The
// setup is found by its thread, so its team is applied whoever pressed it
// (before: only a setup the presser had started was found, and a project
// created by someone else got no approvers at all).
test("Create project pressed by someone other than the starter takes the setup's team over", async () => {
  const { store, client, people } = await world();
  const view = await teamOfThree(store);
  await store.updateSetup(view.setup.id, { status: "creating" });
  // Another setup by the same starter, also being created, in another thread: not this one.
  const other = await openSetup(store, { place, threadTs: "1796500002.000300", slackId: OWNER });
  await store.updateSetup(other.setup.id, { workflow: "iso", status: "creating" });
  const dev = people.dev;
  const home = await projectHome({}, store, { place: { ...place, threadTs: THREAD }, definition: "iso", actorUserId: dev.id, create: async (_origin, { projectId }) => ({ client: {}, repo: `example-org/${projectId}`, url: "", branch: "main", created: true }), state: async () => "none" });
  await home.create("made-by-another");
  const project = await store.projectByKey(client.id, "made-by-another");
  const setup = await store.setupOfProject(project.id);
  assert.deepEqual({ id: setup.id, status: setup.status }, { id: view.setup.id, status: "done" }, "the setup of this thread, and only it");
  assert.equal((await setupView(store, { place, threadTs: "1796500002.000300" })).setup.status, "creating", "the starter's other setup is untouched");
  const team = await projectTeamView(store, { place, projectKey: "made-by-another" });
  assert.deepEqual(team.team.map((member) => [member.slackId, member.stages]).sort(), [
    [OWNER, ["tor", "project-plan", "srs", "architecture", "release", "closure"]],
    ["U0AE", ["uat"]],
    ["U0DEV", ["planning", "implementation", "testing"]],
  ].sort());
  assert.deepEqual(team.uncovered, []);
  // The Create handler finds the setup by its thread and keeps naming its starter.
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.match(source, /projectHomeFor\(origin, \{ teamId: ctx\.slack\.teamId, channelId: ctx\.slack\.channelId, userId: at\.me, definition, threadTs: at\.key \}\)/);
  assert.match(source, /const starter = view\.starter \?\? at\.me;/);
  assert.doesNotMatch(source, /projectNamedLine\(\{ starter: at\.me,/);
});

test("the team summary agrees in number: 1 of 3 steps has an approver (live 9 Dec, #381)", async () => {
  const { teamSummary } = await import("../lib/project-setup-slack.mjs");
  const steps = [{ title: "UI/UX design" }, { title: "Release" }, { title: "Closure" }];
  assert.match(teamSummary({ team: [{}], steps, uncovered: ["Release", "Closure"] }), /1 of 3 steps has an approver; no approver yet for Release, Closure\./);
  assert.match(teamSummary({ team: [{}], steps, uncovered: ["Closure"] }), /2 of 3 steps have an approver/);
});
