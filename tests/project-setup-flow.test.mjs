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
import { choiceCard } from "../lib/onboarding-slack.mjs";
import { projectHome } from "../lib/project-registration.mjs";
import { SETUP, approvalsRecord, cancelledLine, connectionProblems, connectionsStepCard, createCard, memberCard, projectLine, projectMenuCard, projectNamedLine, setupAction, setupState, stepHead, stepRecord, teamBlockText, teamCard, teamSummary, torStepCard, withTeamBlock } from "../lib/project-setup-slack.mjs";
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
  await setSetupMember(store, { ...at, slackId: OWNER, stages: ["setup", "tor", "project-plan", "srs", "architecture", "release", "closure"] });
  await setSetupMember(store, { ...at, slackId: "U0DEV", stages: ["planning", "implementation", "testing"] });
  view = await setSetupMember(store, { ...at, slackId: "U0AE", stages: ["uat"] });
  return view;
}

test("the project's message in the channel says the step and who it waits for", () => {
  const line = projectLine({ starter: "U1", step: 3, what: "terms of reference" });
  assert.match(text(line), /:file_folder: \*New project\* · started by <@U1> · being set up/);
  assert.match(text(line), /Setup step 3 of 6: terms of reference\. Waiting for <@U1>, in the thread under this message\./);
  assert.match(text(projectLine({ starter: "U1", step: 5, what: "the project is being created", waiting: false })), /Nobody needs to act; progress is in the thread under this message\./);
  assert.match(text(projectNamedLine({ starter: "U1", projectId: "example-project", workflow: "ISO" })), /:file_folder: \*example-project\* · ISO · started by <@U1>/);
  assert.match(text(cancelledLine({ by: "U1" })), /A project setup was cancelled by <@U1>\. Nothing was created\./);
  assert.equal(stepHead(4, "Team and approvals"), "*Setup · step 4 of 6 · Team and approvals*");
  assert.match(text(stepRecord(2, "Workflow: *ISO*.")), /:white_check_mark: Step 2 · Workflow: \*ISO\*\./);
  // The workflow card of a setup carries its step heading.
  assert.match(JSON.stringify(choiceCard({ chosen: "iso", head: stepHead(2, "Workflow") }).blocks), /\*Setup · step 2 of 6 · Workflow\*\\n\*Which workflow should this follow\?\*/);
});

test("step 1: a failed connection is named with how to fix it; Slack and GitHub stop the setup, knowledge does not", () => {
  const ok = [{ label: "Slack", ok: true, detail: "answers" }, { label: "GitHub (example-org)", ok: true, detail: "works" }];
  const knowledge = { label: "Knowledge (example-knowledge)", ok: false, detail: "Google Drive GET /files failed (403)", advice: "Google Drive refused the request." };
  assert.deepEqual(connectionProblems([...ok, knowledge]), { blocked: [], optional: [knowledge] });
  const optional = connectionsStepCard({ asker: "U1", key: THREAD, organization: { name: "Example Org" }, lines: [...ok, knowledge] });
  assert.match(text(optional), /\*Setup · step 1 of 6 · Connections\*\\n:white_check_mark: Slack: answers/);
  assert.match(text(optional), /\*Needs attention: Knowledge \(example-knowledge\)\.\* Google Drive refused the request\./);
  assert.deepEqual(labels(optional, "setup_connections"), ["Check again", "Continue without it", "Cancel setup"]);
  assert.match(text(optional), /The project can be created without Knowledge \(example-knowledge\); until it works, what it holds cannot be read\. Waiting for <@U1>\./);
  // GitHub: nothing can be created, so there is no way on.
  const github = { label: "GitHub (example-org)", ok: false, detail: "401", advice: null };
  assert.deepEqual(connectionProblems([ok[0], github, knowledge]).blocked, [github]);
  const blocked = connectionsStepCard({ asker: "U1", key: THREAD, organization: { name: "Example Org" }, lines: [ok[0], github, knowledge] });
  assert.deepEqual(labels(blocked, "setup_connections"), ["Check again", "Cancel setup"]);
  assert.match(text(blocked), /A project cannot be created until GitHub \(example-org\) works\. Waiting for an organization admin of Example Org\./);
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

  const waiting = torStepCard({ asker: "U1", key: THREAD });
  assert.match(text(waiting), /Reply in this thread with the terms of reference \(TOR\), as a \.md or \.txt file or as text\./);
  assert.match(text(waiting), /Waiting for <@U1>: reply in this thread\. Only <@U1>'s replies are used\./);
  assert.deepEqual(labels(waiting, "setup_tor"), ["Cancel setup"]);
  const file = torStepCard({ asker: "U1", key: THREAD, received: { file: "tor.md", messages: 0 } });
  assert.match(text(file), /Received from <@U1>: 1 file, \*tor\.md\*\./);
  assert.deepEqual(labels(file, "setup_tor"), ["Use this file", "Clear what I received", "Cancel setup"]);
  const words = torStepCard({ asker: "U1", key: THREAD, received: { file: null, messages: 1, preview: "back in ten minutes" } });
  assert.match(text(words), /Received from <@U1>: 1 message of text \(“back in ten minutes”\)\. If that is not the terms of reference, press Clear what I received and send the right text or file\./);
  assert.deepEqual(labels(words, "setup_tor"), ["Use this text", "Clear what I received", "Cancel setup"]);
  const refused = torStepCard({ asker: "U1", key: THREAD, received: { file: null, messages: 0, problem: "Attach one TOR file per new project." } });
  assert.deepEqual(labels(refused, "setup_tor"), ["Clear what I received", "Cancel setup"], "a file that cannot be used has no Use button");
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
  assert.equal(view.steps.length, 11);
  assert.deepEqual(view.steps.slice(0, 2), [{ stage: "setup", title: "Project setup", group: "Initiation" }, { stage: "tor", title: "TOR", group: "Initiation" }]);
  assert.match(setupBlocker(view), /^Nobody is allowed to approve Project setup\./);

  // The role is the limit, for the PM too: nothing is allowed until ticked.
  await assert.rejects(() => setSetupMember(store, { ...at, slackId: "U0DEV", stages: ["srs"] }), /<@U0DEV> is Dev, and that role is not eligible to approve Requirements \(SRS\)/);
  await assert.rejects(() => setSetupMember(store, { ...at, slackId: "U0SA", stages: ["closure"] }), /only the PM can approve Closure, and <@U0SA> is SA/);
  await assert.rejects(() => setSetupMember(store, { ...at, slackId: "U0NONE", stages: ["uat"] }), /<@U0NONE> has no role in .+ yet/);
  await assert.rejects(() => setSetupMember(store, { ...at, slackId: "U0STRANGER", stages: [] }), /is not a member of/);
  view = await teamOfThree(store);
  assert.deepEqual(view.team.map((member) => [member.slackId, member.stages]), [
    [OWNER, ["setup", "tor", "project-plan", "srs", "architecture", "release", "closure"]],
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
  assert.equal(teamSummary(view), "Team: 3 people. 10 of 11 steps have an approver; no approver yet for User acceptance (UAT).");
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
  const order = ["setup", "tor", "project-plan", "srs", "architecture", "planning", "implementation", "testing", "uat", "release", "closure"];
  const dev = view.team.find((member) => member.slackId === "U0DEV");
  const card = memberCard(view, { asker: OWNER, member: dev });
  assert.match(text(card), /\*Setup · step 4 of 6 · Team and approvals\*\\n\*<@U0DEV> · Dev\* on this project/);
  assert.deepEqual(stepsOf(card).map((block) => block.block_id.replace("setup_step_", "")), order, "the same steps, in the same order, for every role");
  assert.deepEqual(shown(card), {
    setup: ":lock: Not eligible for this role", tor: ":lock: Not eligible for this role", "project-plan": ":lock: Not eligible for this role", srs: ":lock: Not eligible for this role", architecture: ":lock: Not eligible for this role",
    planning: "☑ Allow approval", implementation: "☑ Allow approval", testing: "☑ Allow approval", uat: "☐ Allow approval", release: "☐ Allow approval", closure: ":lock: PM only",
  });
  assert.deepEqual(card.blocks.filter((block) => block.type === "context").map((block) => block.elements[0].text).filter((line) => /^\*[A-Z]+\*$/.test(line)), ["*INITIATION*", "*REQUIREMENTS*", "*DESIGN*", "*IMPLEMENTATION*", "*TESTING*", "*ACCEPTANCE*", "*RELEASE*", "*CLOSURE*"]);
  assert.ok(card.blocks.length <= 50);
  // The PM's card has a tick everywhere and nothing ticked that was not chosen; the AE's is locked where the Dev's is open.
  const pm = shown(memberCard(view, { asker: OWNER, member: view.team[0] }));
  assert.deepEqual([pm.setup, pm.uat, pm.closure, pm.implementation], ["☑ Allow approval", "☐ Allow approval", "☑ Allow approval", "☐ Allow approval"]);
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
  assert.match(text(card), new RegExp(`• <@${OWNER}> · PM · started it · approves Project setup, TOR, Project plan, Requirements \\(SRS\\), Architecture, Release, Closure`));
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
  const create = createCard(view, { asker: OWNER });
  assert.deepEqual(labels(create, "setup_create"), ["Create project", "Back to the team", "Cancel setup"]);
  assert.match(text(create), /\*Create project\* makes the project's repository and opens its setup for approval\. Nothing exists until then\./);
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
    [OWNER, ["setup", "tor", "project-plan", "srs", "architecture", "release", "closure"]],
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
  assert.deepEqual([await approve(OWNER, "setup"), await approve(OWNER, "uat"), await approve("U0AE", "uat"), await approve("U0DEV", "implementation"), await approve("U0SA", "architecture")], [true, false, true, true, false]);
  // A tool that was not told the channel still finds the setup, by its workspace.
  const second = await openSetup(store, { place, threadTs: "1796500001.000200", slackId: OWNER });
  await store.updateSetup(second.setup.id, { workflow: "iso", status: "creating" });
  const claimed = await store.claimSetup({ orgId: client.id, workspaceId: WORKSPACE, channelId: "", userId: anak.id, projectId: project.id });
  assert.equal(claimed.id, second.setup.id);
  assert.equal(await store.claimSetup({ orgId: client.id, workspaceId: WORKSPACE, channelId: CHANNEL, userId: anak.id, projectId: project.id }), null, "nothing is left to claim");
  // Without a setup, the earlier rule: the starter is the member and decides the setup card.
  const early = await projectTeamView(store, { place, projectKey: "made-too-early" });
  assert.deepEqual(early.team.map((member) => [member.slackId, member.stages]), [[OWNER, ["setup"]]]);
  assert.ok((await store.auditTrail(client.id)).some((event) => event.action === "project.setup" && event.target === "guided-project" && event.detail === "team of 4; 11 of 11 steps have an approver"));
});

test("on a project that exists, one person's steps are changed and everyone else's are left alone", async () => {
  const { store, client, anak } = await world();
  const key = "task-tracker-lite-1675";
  let done = await setMemberApprovals(store, { place, projectKey: key, slackId: "U0DEV", stages: ["implementation", "testing"], actorUserId: anak.id });
  assert.deepEqual({ added: done.added, removed: done.removed, joined: done.joined }, { added: ["Build", "Testing"], removed: [], joined: true });
  let team = done.view;
  assert.deepEqual(team.team.find((member) => member.slackId === "U0DEV").stages, ["implementation", "testing"]);
  assert.equal(team.team.find((member) => member.slackId === OWNER).stages.length, 11, "the owner keeps every step");
  // Unticking one step takes only that step away.
  done = await setMemberApprovals(store, { place, projectKey: key, slackId: "U0DEV", stages: ["implementation"], actorUserId: anak.id });
  assert.deepEqual({ added: done.added, removed: done.removed, joined: done.joined }, { added: [], removed: ["Testing"], joined: false });
  // The role is the limit here as well, and a refusal changes nothing, not even the membership.
  await assert.rejects(() => setMemberApprovals(store, { place, projectKey: key, slackId: "U0AE", stages: ["implementation"] }), /<@U0AE> is AE, and that role is not eligible to approve Build/);
  assert.equal((await projectTeamView(store, { place, projectKey: key })).team.some((member) => member.slackId === "U0AE"), false);
  // Taking the owner off a step leaves the other approver, and the last tick can be taken away too.
  done = await setMemberApprovals(store, { place, projectKey: key, slackId: OWNER, stages: (await projectTeamView(store, { place, projectKey: key })).team.find((member) => member.slackId === OWNER).stages.filter((stage) => stage !== "implementation" && stage !== "uat") });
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
  // The setup card of a project shows its team above its buttons, once.
  const gate = { text: "x", blocks: [{ type: "header" }, { type: "actions", elements: [] }] };
  const withTeam = withTeamBlock(gate, view);
  assert.deepEqual(withTeam.blocks.map((block) => block.block_id ?? block.type), ["header", "setup_team_summary", "actions"]);
  assert.equal(withTeamBlock(withTeam, view).blocks.length, 3);
  assert.match(teamBlockText(view), /\*Team \(2\), all can reply in this thread:\*/);
  assert.match(teamBlockText(view), /:warning: \*No approver yet:\* User acceptance \(UAT\)/);
  assert.equal(workflowSteps("debug").length, 1);
});

test("in Slack, a setup answers only its starter, and the permission is asked at every click", async () => {
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const handler = source.slice(source.indexOf("async function handleSetup"), source.indexOf("// A message that is only a mention of the app"));
  assert.ok(handler.indexOf("if (asker !== me) return void (await tell(notYours(asker)));") > 0);
  assert.ok(handler.indexOf("notYours(asker)") < handler.indexOf('mayAct(where, "project.manage_access", key)'));
  assert.ok(handler.indexOf('mayAct(where, "project.manage_access", key)') < handler.indexOf("projectSetup.team(where, key)"), "nothing is read before the permission is asked");
  assert.match(handler, /if \(view\.starter !== me\) return void \(await tell\(notYours\(view\.starter \?\? asker\)\)\);/);
  assert.match(handler, /const may = await mayAct\(where, "project\.create"\);/);
  // Create project marks the setup first, so the project that is made takes its team over.
  assert.ok(handler.indexOf('status: "creating"') < handler.indexOf("await launchSetup("));
  // The menu's Start a project opens the setup under the menu message itself.
  assert.match(source, /await projectSetup\.open\(where, card\);\s+await show\(projectLine\(\{ starter: me, step: 1, what: "connections", waiting: false \}\)\);/);
  // A reply in a setup thread starts no agent, and someone who did not start it is told so.
  const replies = source.slice(source.indexOf("// Plan #347: a reply in the thread of a project that is being set up."), source.indexOf("// Plan #347: a mention with nothing else inside a project's thread"));
  assert.match(replies, /if \(author !== setup\.starter\) \{/);
  assert.equal((replies.match(/return null;/g) ?? []).length, 3);
  assert.equal(/inBackground|runPhaseWork|launchSetup/.test(replies), false);
});
