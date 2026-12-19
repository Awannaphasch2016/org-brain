// CD-045 (owner, 2026-12-05): a project's members and the approvers of each
// phase are set from Slack cards by an organisation admin or the project
// manager who started the project. CD-049 (owner, 19 Dec 2026): there is no
// organisation switch; an absent approver is replaced for one step.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { authorizer } from "../lib/authorize.mjs";
import { accessView, addProjectMember, nameApprovers, removeProjectMember } from "../lib/project-access.mjs";
import { ACCESS, RULES_GONE, RULES_RETIRED, accessAction, accessCard, addMemberCard, approverState, approversCard, cardProject, isAccessCommand, isRulesCommand, phaseCard, removeMemberCard } from "../lib/project-access-slack.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const OWNER = "U0CFRUV378D";
const PROJECT = "task-tracker-lite-1675";
const place = { kind: "slack", workspaceId: WORKSPACE, channelId: "C0CG6SG8PNW" };

// The starting data, plus two members of the client organisation and one
// person who is not in it.
async function world() {
  const fixture = await platformFixture();
  const { store, client } = fixture;
  // Plan #347: every member has one role. Sam is a Dev, Lee a PM.
  const person = async (name, externalId, jobRole = null, member = true) => {
    const user = await store.createUser({ displayName: name });
    await store.linkIdentity({ userId: user.id, provider: "slack", tenant: WORKSPACE, externalId });
    if (member) {
      await store.addMember({ orgId: client.id, userId: user.id });
      await store.assignRole({ userId: user.id, role: "org_member", orgId: client.id });
      if (jobRole) await store.setJobRole({ orgId: client.id, userId: user.id, role: jobRole });
    }
    return user;
  };
  const sam = await person("Sam Dev", "U0SAM", "dev");
  const lee = await person("Lee Lead", "U0LEE", "pm");
  await person("Kim Guest", "U0KIM", null, false);
  return { ...fixture, sam, lee, on: { place, projectKey: PROJECT } };
}

const elements = (card, blockId) => card.blocks.find((block) => block.block_id === blockId)?.elements ?? [];
const click = (element, extra = {}) => ({ actionId: element.action_id, value: element.value, ...extra });
const text = (card) => JSON.stringify(card.blocks);

test("the access card shows a project's members and the approvers of every phase", async () => {
  const { store, on, client } = await world();
  const view = await accessView(store, on);
  assert.deepEqual(view.members.map((member) => [member.slackId, member.starter]), [[OWNER, true]]);
  assert.deepEqual(view.candidates.map((person) => person.slackId).sort(), ["U0LEE", "U0SAM"], "organisation members who are not on the project");
  assert.equal(view.stages.length, 10);
  assert.ok(view.stages.every((stage) => stage.approvers.length === 1 && stage.approvers[0] === OWNER && stage.rule === "any"));
  assert.deepEqual(view.stages.slice(0, 3).map((stage) => stage.title), ["TOR", "Project plan", "Requirements (SRS)"]);

  const managed = accessCard(view, { manage: true });
  assert.match(text(managed), new RegExp(`Access to ${PROJECT}\\* · ${client.name}`));
  assert.match(text(managed), /<@U0CFRUV378D> · PM \(started it\)/);
  assert.deepEqual(elements(managed, "access_home").map((element) => element.text.text), ["Add member", "Remove member", "Set approvers", "Done"]);
  // Someone who may not change it sees the same facts and no buttons.
  const readOnly = accessCard(view, { manage: false });
  assert.equal(elements(readOnly, "access_home").length, 0);
  assert.match(text(readOnly), /Only a member of this project whose role includes editing approvals, or an organization admin, can change this/);
  await assert.rejects(() => accessView(store, { place, projectKey: "no-such-project" }), /is not recorded/);
});

test("only a member of the organisation can be put on a project, and then they can work in its thread", async () => {
  const { store, on, client, anak } = await world();
  const authorize = authorizer(store);
  const reply = async (externalId) => (await authorize({ place, identity: { provider: "slack", tenant: WORKSPACE, externalId }, action: "thread.reply", projectKey: PROJECT })).allowed;
  assert.equal(await reply("U0SAM"), false);
  const view = await addProjectMember(store, { ...on, slackId: "U0SAM", actorUserId: anak.id });
  assert.deepEqual(view.members.map((member) => member.slackId).sort(), [OWNER, "U0SAM"].sort());
  assert.equal(await reply("U0SAM"), true);
  await assert.rejects(() => addProjectMember(store, { ...on, slackId: "U0SAM" }), /already a member/);
  // A client, or anyone outside the organisation, cannot be added.
  await assert.rejects(() => addProjectMember(store, { ...on, slackId: "U0KIM" }), new RegExp(`<@U0KIM> is not a member of ${client.name}\\. An organisation admin adds them first`));
  await assert.rejects(() => addProjectMember(store, { ...on, slackId: "U0UNKNOWN" }), /is not a member of/);
  assert.equal(await reply("U0KIM"), false);
  const trail = await store.auditTrail(client.id);
  assert.ok(trail.some((event) => event.action === "project.member" && event.target === PROJECT && event.detail === "added U0SAM" && event.actor_user_id === anak.id));
});

test("approvers are named per phase from the project's members, with all or any one", async () => {
  const { store, on, anak, client } = await world();
  await addProjectMember(store, { ...on, slackId: "U0SAM" });
  await addProjectMember(store, { ...on, slackId: "U0LEE" });
  const authorize = authorizer(store);
  const approve = async (externalId, phase) => (await authorize({ place, identity: { provider: "slack", tenant: WORKSPACE, externalId }, action: "phase.approve", projectKey: PROJECT, phase })).allowed;

  const view = await nameApprovers(store, { ...on, stage: "uat", slackIds: ["U0SAM", "U0LEE"], rule: "all", actorUserId: anak.id });
  const uat = view.stages.find((stage) => stage.stage === "uat");
  assert.deepEqual({ approvers: [...uat.approvers].sort(), rule: uat.rule }, { approvers: ["U0LEE", "U0SAM"], rule: "all" });
  assert.equal(await approve("U0SAM", "uat"), true);
  assert.equal(await approve(OWNER, "uat"), false, "the admin is no longer named for UAT");
  assert.equal(await approve(OWNER, "release"), true, "other phases are unchanged");
  // One approver has no rule to choose.
  const single = await nameApprovers(store, { ...on, stage: "uat", slackIds: ["U0LEE"], rule: "all", actorUserId: anak.id });
  assert.equal(single.stages.find((stage) => stage.stage === "uat").rule, "any");
  // Not a project member, no approver at all, or no such phase: refused, nothing changes.
  await removeProjectMember(store, { ...on, slackId: "U0SAM", actorUserId: anak.id });
  await assert.rejects(() => nameApprovers(store, { ...on, stage: "uat", slackIds: ["U0SAM"] }), /is not a member of task-tracker-lite-1675\. Add them to the project first/);
  await assert.rejects(() => nameApprovers(store, { ...on, stage: "uat", slackIds: [] }), /name at least one approver for User acceptance \(UAT\)/);
  await assert.rejects(() => nameApprovers(store, { ...on, stage: "marketing", slackIds: ["U0LEE"] }), /has no phase "marketing"/);
  assert.deepEqual((await accessView(store, on)).stages.find((stage) => stage.stage === "uat").approvers, ["U0LEE"]);
  assert.ok((await store.auditTrail(client.id)).some((event) => event.action === "project.approvers" && event.detail === `uat: was ${OWNER}; now U0LEE, U0SAM (all)` && event.actor_user_id === anak.id));
});

test("a member who is the only approver of a phase cannot be removed; one of several stops being an approver", async () => {
  const { store, on, anak, client } = await world();
  await addProjectMember(store, { ...on, slackId: "U0SAM" });
  await addProjectMember(store, { ...on, slackId: "U0LEE" });
  await nameApprovers(store, { ...on, stage: "implementation", slackIds: ["U0LEE"], actorUserId: anak.id });
  await nameApprovers(store, { ...on, stage: "uat", slackIds: ["U0SAM", "U0LEE"], rule: "all", actorUserId: anak.id });
  await assert.rejects(() => removeProjectMember(store, { ...on, slackId: "U0LEE", actorUserId: anak.id }), /<@U0LEE> is the only approver of Build\. Name another approver there first/);
  assert.equal((await accessView(store, on)).members.length, 3);
  const view = await removeProjectMember(store, { ...on, slackId: "U0SAM", actorUserId: anak.id });
  // CD-049 (owner, 19 Dec 2026): taking an approver off is recorded and they are told.
  assert.ok((await store.auditTrail(client.id)).some((event) => event.action === "project.approvers" && event.detail === "uat: was U0LEE, U0SAM; now U0LEE"));
  assert.ok((await notices(store, client)).some((row) => row.structured.phase === "uat" && row.structured.removed.join() === "U0SAM"));
  assert.deepEqual(view.members.map((member) => member.slackId).sort(), [OWNER, "U0LEE"].sort());
  assert.deepEqual(view.stages.find((stage) => stage.stage === "uat"), { stage: "uat", title: "User acceptance (UAT)", approvers: ["U0LEE"], userIds: view.stages.find((stage) => stage.stage === "uat").userIds, rule: "any", stopped: [] });
  await assert.rejects(() => removeProjectMember(store, { ...on, slackId: "U0SAM" }), /is not a member of/);
});

test("the member cards offer only the right people, and Save carries the choice", async () => {
  const { store, on } = await world();
  let view = await accessView(store, on);
  const names = { U0SAM: "Sam Dev", U0LEE: "Lee Lead", [OWNER]: "Anak" };
  const add = addMemberCard(view, { names });
  const [select, save] = elements(add, "access_add");
  assert.equal(select.type, "static_select");
  assert.deepEqual(select.options.map((option) => [option.text.text, option.value]).sort(), [["Lee Lead", "U0LEE"], ["Sam Dev", "U0SAM"]]);
  assert.deepEqual(accessAction(click(save)), { kind: ACCESS.saveAdd, projectId: PROJECT, pick: null });
  // Choosing in the dropdown says only who; the project is read from the card.
  assert.deepEqual(accessAction({ actionId: ACCESS.pickAdd, selectedOptionValue: "U0SAM" }), { kind: ACCESS.pickAdd, projectId: null, selected: "U0SAM" });
  assert.equal(cardProject(add.blocks), PROJECT);
  const picked = addMemberCard(view, { picked: "U0SAM", names });
  assert.deepEqual(accessAction(click(elements(picked, "access_add")[1])), { kind: ACCESS.saveAdd, projectId: PROJECT, pick: "U0SAM" });
  // Someone who is not offered is never carried.
  assert.equal(accessAction(click(elements(addMemberCard(view, { picked: "U0KIM", names }), "access_add")[1])).pick, null);

  view = await addProjectMember(store, { ...on, slackId: "U0SAM" });
  view = await addProjectMember(store, { ...on, slackId: "U0LEE" });
  assert.match(text(addMemberCard(view)), /Everyone in .+ is already on this project/);
  const remove = removeMemberCard(view, { picked: "U0SAM", names });
  assert.deepEqual(elements(remove, "access_remove")[0].options.map((option) => option.value).sort(), [OWNER, "U0LEE", "U0SAM"].sort());
  assert.deepEqual(accessAction(click(elements(remove, "access_remove")[1])), { kind: ACCESS.saveRemove, projectId: PROJECT, pick: "U0SAM" });
});

test("the approver cards: pick the phase, tick people, choose all or any, and Save carries all three", async () => {
  const { store, on } = await world();
  await addProjectMember(store, { ...on, slackId: "U0SAM" });
  const view = await addProjectMember(store, { ...on, slackId: "U0LEE" });
  const phases = phaseCard(view);
  const select = elements(phases, "access_phase")[0];
  assert.equal(select.options.length, 10);
  assert.deepEqual(select.options.find((option) => option.value === "uat").description.text, "1 approver");
  assert.deepEqual(accessAction({ actionId: ACCESS.pickPhase, selectedOptionValue: "uat" }), { kind: ACCESS.pickPhase, projectId: null, selected: "uat" });

  // It opens with who is named now; pressing a name ticks or unticks it.
  const names = { U0SAM: "Sam Dev", U0LEE: "Lee Lead", [OWNER]: "Anak" };
  const first = approversCard(view, { stage: "uat", names });
  const people = (card) => card.blocks.filter((block) => String(block.block_id).startsWith("access_people_")).flatMap((block) => block.elements);
  assert.deepEqual(people(first).map((element) => element.text.text).sort(), ["☐ Lee Lead · PM", "☐ Sam Dev · Dev", "☑ Anak · PM"].sort());
  assert.deepEqual(approverState(first.blocks), { projectId: PROJECT, stage: "uat", rule: "any", picked: [OWNER] });
  const tickSam = accessAction(click(people(first).find((element) => element.text.text.includes("Sam Dev"))));
  assert.deepEqual({ kind: tickSam.kind, stage: tickSam.stage, picked: tickSam.picked }, { kind: ACCESS.toggle, stage: "uat", picked: [OWNER, "U0SAM"] });
  const untick = accessAction(click(people(first).find((element) => element.text.text.includes("Anak"))));
  assert.deepEqual(untick.picked, []);

  // One person: no rule to choose. Two: the rule appears, and its choice is kept.
  assert.equal(first.blocks.some((block) => block.accessory?.action_id === ACCESS.rule), false);
  const two = approversCard(view, { stage: "uat", picked: tickSam.picked, rule: tickSam.rule, names });
  const rule = two.blocks.find((block) => block.accessory?.action_id === ACCESS.rule).accessory;
  assert.deepEqual(rule.options.map((option) => option.value), ["all", "any"]);
  assert.equal(rule.initial_option.value, "any");
  assert.deepEqual(accessAction({ actionId: ACCESS.rule, selectedOptionValue: "all" }), { kind: ACCESS.rule, projectId: null, selected: "all" });
  const all = approversCard(view, { stage: "uat", picked: approverState(two.blocks).picked, rule: "all", names });
  assert.deepEqual(accessAction(click(elements(all, "access_save")[0])), { kind: ACCESS.saveApprovers, projectId: PROJECT, stage: "uat", rule: "all", picked: [OWNER, "U0SAM"] });
  assert.match(all.text, /all must approve/);
  // Someone who is not on the project is never carried.
  assert.deepEqual(approverState(approversCard(view, { stage: "uat", picked: ["U0KIM", "U0LEE"] }).blocks).picked, ["U0LEE"]);
});

// CD-049 (owner, 19 Dec 2026): one authorisation model. The way through an absent
// approver is to replace the approvers of one step of one project.
const card = (store, client, project, stage, messageTs) => store.recordGateCard({ projectKey: PROJECT, stage, pr: 7, headSha: "abc123", channelId: "C0CG6SG8PNW", threadTs: "1700000000.000100", messageTs, orgId: client.id, projectId: project.id });
const notices = async (store, client) => (await store.runMessages(PROJECT, { orgId: client.id })).filter((row) => row.kind === "reply" && row.structured?.type === "approvers_changed");

test("an admin replaces the approvers of one step: recorded before and after, and the person taken off is told", async () => {
  const { store, on, client, anak } = await world();
  await addProjectMember(store, { ...on, slackId: "U0LEE", actorUserId: anak.id });
  const view = await nameApprovers(store, { ...on, stage: "uat", slackIds: ["U0LEE"], actorUserId: anak.id });
  assert.deepEqual(view.removed, [OWNER]);
  assert.deepEqual(view.stages.find((stage) => stage.stage === "uat").approvers, ["U0LEE"]);
  const row = (await store.auditTrail(client.id)).find((event) => event.action === "project.approvers" && event.target === PROJECT);
  assert.deepEqual({ actor: row.actor_user_id, detail: row.detail }, { actor: anak.id, detail: `uat: was ${OWNER}; now U0LEE` });
  const [notice] = await notices(store, client);
  assert.deepEqual({ removed: notice.structured.removed, added: notice.structured.added, stage: notice.structured.phase }, { removed: [OWNER], added: ["U0LEE"], stage: "uat" });
  assert.match(notice.body, new RegExp(`<@${OWNER}>: you no longer approve User acceptance \\(UAT\\) of ${PROJECT}\\. <@${OWNER}> changed its approvers to <@U0LEE>\\.`));
  // The new approver decides; the one taken off no longer does.
  const authorize = authorizer(store);
  const approve = async (externalId) => (await authorize({ place, identity: { provider: "slack", tenant: WORKSPACE, externalId }, action: "phase.approve", projectKey: PROJECT, phase: "uat" })).allowed;
  assert.equal(await approve("U0LEE"), true);
  assert.equal(await approve(OWNER), false);
});

test("a step's approvers cannot change while its card waits; another step's can, and so can this one once the card is decided", async () => {
  const { store, on, client, anak } = await world();
  const project = await store.projectByKey(client.id, PROJECT);
  await addProjectMember(store, { ...on, slackId: "U0LEE", actorUserId: anak.id });
  await card(store, client, project, "uat", "1700000000.000200");
  await assert.rejects(() => nameApprovers(store, { ...on, stage: "uat", slackIds: ["U0LEE"], actorUserId: anak.id }), /User acceptance \(UAT\) of task-tracker-lite-1675 has a card waiting for a decision, so its approvers can't change until that card is decided or replaced\. Nothing was changed/);
  assert.deepEqual((await accessView(store, on)).stages.find((stage) => stage.stage === "uat").approvers, [OWNER], "nothing was written");
  assert.equal((await notices(store, client)).length, 0);
  // Taking an approver of that step off the project is the same change.
  await nameApprovers(store, { ...on, stage: "release", slackIds: [OWNER, "U0LEE"], actorUserId: anak.id });
  await assert.doesNotReject(() => nameApprovers(store, { ...on, stage: "release", slackIds: ["U0LEE"], actorUserId: anak.id }), "another step's card is not in the way");
  await nameApprovers(store, { ...on, stage: "release", slackIds: [OWNER, "U0LEE"], actorUserId: anak.id });
  await card(store, client, project, "release", "1700000000.000300");
  await assert.rejects(() => removeProjectMember(store, { ...on, slackId: "U0LEE", actorUserId: anak.id }), /Release of task-tracker-lite-1675 has a card waiting/);
  // Decided: the step can change again.
  await store.decideGateCard({ channelId: "C0CG6SG8PNW", messageTs: "1700000000.000200", decision: "approved" });
  const after = await nameApprovers(store, { ...on, stage: "uat", slackIds: ["U0LEE"], actorUserId: anak.id });
  assert.deepEqual(after.stages.find((stage) => stage.stage === "uat").approvers, ["U0LEE"]);
});

test("a card of another organisation's project with the same key does not block the step", async () => {
  const { store, on, client, internal, anak } = await world();
  await addProjectMember(store, { ...on, slackId: "U0LEE", actorUserId: anak.id });
  const twin = await store.createProject({ orgId: internal.id, key: PROJECT, workflowDefinition: "iso", repository: "internal-org/twin", createdBy: anak.id });
  await store.recordGateCard({ projectKey: PROJECT, stage: "uat", pr: 9, headSha: "def456", channelId: "C0OTHER", threadTs: "1700000000.000900", messageTs: "1700000000.000901", orgId: internal.id, projectId: twin.id });
  const view = await nameApprovers(store, { ...on, stage: "uat", slackIds: ["U0LEE"], actorUserId: anak.id });
  assert.deepEqual(view.stages.find((stage) => stage.stage === "uat").approvers, ["U0LEE"]);
});

test("a change of approvers with no known person making it is refused", async () => {
  const { store, on, client, anak } = await world();
  await addProjectMember(store, { ...on, slackId: "U0LEE", actorUserId: anak.id });
  await assert.rejects(() => nameApprovers(store, { ...on, stage: "uat", slackIds: ["U0LEE"] }), /nobody known is making this change, so it is refused/);
  await nameApprovers(store, { ...on, stage: "uat", slackIds: [OWNER, "U0LEE"], actorUserId: anak.id });
  await assert.rejects(() => removeProjectMember(store, { ...on, slackId: "U0LEE" }), /nobody known is making this change/);
  assert.equal((await accessView(store, on)).members.length, 2, "nothing was written");
  assert.equal((await store.auditTrail(client.id)).filter((event) => event.action === "project.approvers").length, 1);
});

test("the two commands are whole messages, and other clicks are not access clicks", () => {
  assert.equal(isAccessCommand("<@U0BOT> access"), true);
  assert.equal(isAccessCommand("<@U0BOT> Access "), true);
  assert.equal(isAccessCommand("<@U0BOT> who has access to this?"), false);
  assert.equal(isRulesCommand("<@U0BOT> approval rules"), true);
  assert.equal(isRulesCommand("<@U0BOT> change the approval rules of the SRS"), false);
  // CD-049 (owner, 19 Dec 2026): a click on an old switch card changes nothing and says so.
  for (const id of ["rules_off", "rules_off_yes", "rules_on", "rules_done"]) assert.deepEqual(accessAction({ actionId: id, value: "{}" }), { kind: RULES_RETIRED });
  assert.match(RULES_GONE, /no organisation switch for approvals/);
  assert.match(RULES_GONE, /Nothing was changed\./);
  assert.equal(accessAction({ actionId: "gate:approve", value: "{}" }), null);
  assert.equal(accessAction({ actionId: "onboard_start", value: "{}" }), null);
  assert.equal(accessAction({ actionId: "access_made_up", value: "{}" }), null);
  assert.equal(accessAction(null), null);
});

test("in Slack, the permission is asked at every click, and the two commands start no agent", async () => {
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const clicks = source.slice(source.indexOf("async function handleAccess("), source.indexOf("// The bot token is resolved only"));
  assert.equal(clicks.includes("manage_approval_rules"), false, "no switch is left to permit");
  assert.equal(clicks.includes("switchRules"), false);
  assert.ok(clicks.indexOf('mayAct(where, "project.manage_access", projectId)') < clicks.indexOf("projectAccess.addMember("));
  assert.ok(clicks.indexOf('mayAct(where, "project.manage_access", projectId)') < clicks.indexOf("projectAccess.nameApprovers("));
  // The people taken off a step are named in the thread's record.
  assert.match(clicks, /you no longer approve/);
  const message = source.slice(source.indexOf("async onMessage("), source.indexOf("onMessageEdited()"));
  assert.ok(message.indexOf("isRulesCommand(message.text)") < message.indexOf("parseAdminCommand(message.text)"));
  assert.match(message, /RULES_GONE/);
});

// CD-050 (owner, 19 Dec 2026): an organisation admin replaces an approver of
// a step whose card waits, with a reason (on the web). Slack has no place
// for the reason, so Slack keeps refusing and says where to do it.
test("Slack keeps refusing a change of a step whose card waits, and points an organisation admin to the web", async () => {
  const { store, on, client, anak } = await world();
  const project = await store.projectByKey(client.id, PROJECT);
  await addProjectMember(store, { ...on, slackId: "U0LEE", actorUserId: anak.id });
  await card(store, client, project, "uat", "1700000000.000200");
  await assert.rejects(() => nameApprovers(store, { ...on, stage: "uat", slackIds: ["U0LEE"], actorUserId: anak.id }), /Nothing was changed\. An organisation admin can replace them on the web, in Settings → Approvals, with a written reason/);
});

test("rule \"all\": after an admin replaces an approver on a waiting card, the approval the person taken off gave stops counting; the new approver is needed", async () => {
  const { store, on, client, anak, sam } = await world();
  const { approvalPlanner, slackPolicy } = await import("../lib/authorize.mjs");
  const { APPROVAL_KIND, handleGateClick } = await import("../lib/slack-gate.mjs");
  const { signSlackRequest } = await import("../lib/slack-signature.mjs");
  const { putApprovals } = await import("../lib/web-approvals.mjs");
  const { gateGithub, pullFixture } = await import("./gate-harness.mjs");
  const project = await store.projectByKey(client.id, PROJECT);
  // TOR is approved by all of Lee (PM) and Sam (an SA here); Anak, the admin, is on the project.
  await store.setJobRole({ orgId: client.id, userId: sam.id, role: "sa" });
  for (const slackId of ["U0LEE", "U0SAM"]) await addProjectMember(store, { ...on, slackId, actorUserId: anak.id });
  await nameApprovers(store, { ...on, stage: "tor", slackIds: ["U0LEE", "U0SAM"], rule: "all", actorUserId: anak.id });
  const HEAD = "a".repeat(40);
  const github = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: "b".repeat(40) }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }] },
  });
  const repo = `${github.client.owner}/${github.client.repo}`;
  const SECRET = "test-signing-secret";
  const authorize = authorizer(store);
  const policy = slackPolicy(authorize, () => undefined);
  const plan = ({ projectId, stage }) => approvalPlanner(store)({ place, projectKey: projectId, phase: stage });
  const click = async (userId, at) => {
    const now = Date.parse(at);
    const value = JSON.stringify({ projectId: PROJECT, stage: "tor", pr: 12, headSha: HEAD, action: "approve", repo });
    const timestamp = String(Math.floor(now / 1000));
    const current = await plan({ projectId: PROJECT, stage: "tor" });
    return handleGateClick({ actionId: "gate:approve", value, actor: { id: userId, isBot: false, teamId: WORKSPACE }, channelId: place.channelId, messageTs: "1700000000.000200", threadTs: "1700000000.000100", ciWait: { timeoutMs: 0 }, rawBody: value, requestTimestamp: timestamp, signature: signSlackRequest({ signingSecret: SECRET, timestamp, rawBody: value }), now, env: { SLACK_SIGNING_SECRET: SECRET }, client: github.client, allowedUserIds: current.approvers, allowedChannelIds: [], policy, approvalPlan: plan });
  };
  await card(store, client, project, "tor", "1700000000.000200");
  // Lee approves first: recorded, waiting for Sam.
  const first = await click("U0LEE", "2026-12-19T03:00:00.000Z");
  assert.deepEqual({ status: first.status, waiting: first.waiting }, { status: "approval-recorded", waiting: ["U0SAM"] });
  // Lee is away from then on; Anak, an organisation admin, replaces Lee with himself on the web, with a reason.
  const person = { identity: { provider: "slack", tenant: WORKSPACE, externalId: OWNER } };
  const saved = await putApprovals(store, person, { orgId: client.id, projectKey: PROJECT, body: { approvers: (await accessView(store, on)).members.map((member) => ({ userId: member.userId, approverFor: member.userId === anak.id ? ["tor", "plan", "srs", "arc", "iss", "bld", "tst", "uat", "rel", "cls"] : member.userId === sam.id ? ["tor"] : [] })), policies: { tor: "all" }, reason: "Lee is on leave; Anak signs off the TOR." } });
  assert.equal(saved.answer, null, JSON.stringify(saved.answer));
  assert.deepEqual(saved.changed, ["tor"]);
  const now = await plan({ projectId: PROJECT, stage: "tor" });
  assert.deepEqual({ rule: now.rule, approvers: [...now.approvers].sort() }, { rule: "all", approvers: [OWNER, "U0SAM"].sort() });
  // Sam approves: Lee's earlier approval no longer counts, so the card waits for Anak.
  const second = await click("U0SAM", "2026-12-19T04:00:00.000Z");
  assert.deepEqual({ status: second.status, waiting: second.waiting, given: second.approvals.map((entry) => entry.userId) }, { status: "approval-recorded", waiting: [OWNER], given: ["U0SAM"] });
  assert.equal(github.state.merges.length, 0);
  // Lee, taken off, is refused at the click.
  const late = await click("U0LEE", "2026-12-19T04:30:00.000Z");
  assert.equal(late.status, "ignored");
  assert.match(late.reason, /decided by the approvers named for it/);
  // Lee's approval record stays on the pull request (the audit trail): two approval records, Lee's and Sam's.
  assert.equal((github.state.comments[12] ?? []).filter((comment) => comment.body.includes(APPROVAL_KIND)).length, 2);
  // Anak's approval completes it.
  const last = await click(OWNER, "2026-12-19T05:00:00.000Z");
  assert.equal(last.status, "approved");
  assert.deepEqual(last.approvals.map((entry) => entry.userId), ["U0SAM", OWNER]);
  assert.equal(github.state.merges.length, 1);
});
