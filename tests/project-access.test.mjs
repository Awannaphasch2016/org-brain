// CD-045 (owner, 2026-12-05): a project's members and the approvers of each
// phase are set from Slack cards by an organisation admin or the project
// manager who started the project; an organisation admin can switch the
// approval rules off and on.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { authorizer } from "../lib/authorize.mjs";
import { accessView, addProjectMember, nameApprovers, removeProjectMember, rulesView, switchApprovalRules } from "../lib/project-access.mjs";
import { ACCESS, RULES, accessAction, accessCard, addMemberCard, approverState, approversCard, cardProject, isAccessCommand, isRulesCommand, phaseCard, removeMemberCard, rulesCard, rulesConfirmCard, rulesNotice } from "../lib/project-access-slack.mjs";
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
  const single = await nameApprovers(store, { ...on, actorUserId: anak.id, stage: "uat", slackIds: ["U0LEE"], rule: "all" });
  assert.equal(single.stages.find((stage) => stage.stage === "uat").rule, "any");
  // Not a project member, no approver at all, or no such phase: refused, nothing changes.
  await removeProjectMember(store, { ...on, actorUserId: anak.id, slackId: "U0SAM" });
  await assert.rejects(() => nameApprovers(store, { ...on, actorUserId: anak.id, stage: "uat", slackIds: ["U0SAM"] }), /is not a member of task-tracker-lite-1675\. Add them to the project first/);
  await assert.rejects(() => nameApprovers(store, { ...on, actorUserId: anak.id, stage: "uat", slackIds: [] }), /name at least one approver for User acceptance \(UAT\)/);
  await assert.rejects(() => nameApprovers(store, { ...on, actorUserId: anak.id, stage: "marketing", slackIds: ["U0LEE"] }), /has no phase "marketing"/);
  assert.deepEqual((await accessView(store, on)).stages.find((stage) => stage.stage === "uat").approvers, ["U0LEE"]);
  assert.ok((await store.auditTrail(client.id)).some((event) => event.action === "project.approvers" && event.detail === "uat: U0SAM, U0LEE (all)"));
});

test("a member who is the only approver of a phase cannot be removed; one of several stops being an approver", async () => {
  const { store, on, anak } = await world();
  await addProjectMember(store, { ...on, slackId: "U0SAM" });
  await addProjectMember(store, { ...on, slackId: "U0LEE" });
  await nameApprovers(store, { ...on, actorUserId: anak.id, stage: "implementation", slackIds: ["U0LEE"] });
  await nameApprovers(store, { ...on, actorUserId: anak.id, stage: "uat", slackIds: ["U0SAM", "U0LEE"], rule: "all" });
  await assert.rejects(() => removeProjectMember(store, { ...on, actorUserId: anak.id, slackId: "U0LEE" }), /<@U0LEE> is the only approver of Build\. Name another approver there first/);
  assert.equal((await accessView(store, on)).members.length, 3);
  const view = await removeProjectMember(store, { ...on, actorUserId: anak.id, slackId: "U0SAM" });
  assert.deepEqual(view.members.map((member) => member.slackId).sort(), [OWNER, "U0LEE"].sort());
  assert.deepEqual(view.stages.find((stage) => stage.stage === "uat"), { stage: "uat", title: "User acceptance (UAT)", approvers: ["U0LEE"], userIds: view.stages.find((stage) => stage.stage === "uat").userIds, rule: "any", stopped: [] });
  await assert.rejects(() => removeProjectMember(store, { ...on, actorUserId: anak.id, slackId: "U0SAM" }), /is not a member of/);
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

test("an organisation's approval rules are switched off and on, and nothing named is lost", async () => {
  const { store, on, client, anak } = await world();
  const before = await rulesView(store, { place });
  assert.deepEqual({ state: before.state, projects: before.projects }, { state: "on", projects: 5 });
  const off = await switchApprovalRules(store, { place, state: "off", actorUserId: anak.id });
  assert.deepEqual({ state: off.state, changed: off.changed, setBy: off.setBy }, { state: "off", changed: true, setBy: OWNER });
  // Switching to the state it is in changes and records nothing.
  assert.equal((await switchApprovalRules(store, { place, state: "off", actorUserId: anak.id })).changed, false);
  assert.equal((await accessView(store, on)).rules, "off");
  assert.equal((await accessView(store, on)).stages.every((stage) => stage.approvers.length === 1), true, "the named approvers are still there");
  const back = await switchApprovalRules(store, { place, state: "on", actorUserId: anak.id });
  assert.equal(back.state, "on");
  assert.deepEqual((await store.auditTrail(client.id)).filter((event) => event.action === "organisation.approval-rules").map((event) => event.detail).sort(), ["off", "on"]);
});

test("the approval rules cards: status, confirmation before turning off, and a notice for everyone", async () => {
  const { store, client, anak } = await world();
  const on = await rulesView(store, { place });
  const card = rulesCard(on, { manage: true });
  assert.match(text(card), new RegExp(`Approval rules for ${client.name}:\\* :large_green_circle: ON`));
  assert.deepEqual(elements(card, "rules_home").map((element) => [element.text.text, accessAction(click(element)).kind]), [["Turn off", RULES.off], ["Done", RULES.done]]);
  assert.equal(elements(rulesCard(on, { manage: false }), "rules_home").length, 0);
  const confirm = rulesConfirmCard(on);
  assert.match(text(confirm), /any organisation admin decides any phase with one click/);
  assert.match(text(confirm), /ignored, not deleted/);
  assert.match(text(confirm), /This affects all 5 projects/);
  assert.deepEqual(elements(confirm, "rules_confirm").map((element) => [element.text.text, accessAction(click(element)).kind]), [["Yes, turn off", RULES.confirmOff], ["Cancel", RULES.done]]);
  const off = await switchApprovalRules(store, { place, state: "off", actorUserId: anak.id });
  assert.match(rulesNotice(off, { userId: OWNER }).text, new RegExp(`Approval rules are OFF for ${client.name}\\.\\* Turned off by <@${OWNER}>`));
  assert.deepEqual(elements(rulesCard(off, { manage: true }), "rules_home").map((element) => element.text.text), ["Turn on", "Done"]);
  assert.match(text(rulesCard(off, { manage: true })), /Set by <@U0CFRUV378D>/);
});

test("the two commands are whole messages, and other clicks are not access clicks", () => {
  assert.equal(isAccessCommand("<@U0BOT> access"), true);
  assert.equal(isAccessCommand("<@U0BOT> Access "), true);
  assert.equal(isAccessCommand("<@U0BOT> who has access to this?"), false);
  assert.equal(isRulesCommand("<@U0BOT> approval rules"), true);
  assert.equal(isRulesCommand("<@U0BOT> change the approval rules of the SRS"), false);
  assert.equal(accessAction({ actionId: "gate:approve", value: "{}" }), null);
  assert.equal(accessAction({ actionId: "onboard_start", value: "{}" }), null);
  assert.equal(accessAction({ actionId: "access_made_up", value: "{}" }), null);
  assert.equal(accessAction(null), null);
});

test("in Slack, the permission is asked at every click, and the two commands start no agent", async () => {
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const clicks = source.slice(source.indexOf("async function handleAccess("), source.indexOf("// The bot token is resolved only"));
  assert.ok(clicks.indexOf('mayAct(where, "org.manage_approval_rules")') > 0 && clicks.indexOf('mayAct(where, "org.manage_approval_rules")') < clicks.indexOf("projectAccess.switchRules("));
  assert.ok(clicks.indexOf('mayAct(where, "project.manage_access", projectId)') < clicks.indexOf("projectAccess.addMember("));
  assert.ok(clicks.indexOf('mayAct(where, "project.manage_access", projectId)') < clicks.indexOf("projectAccess.nameApprovers("));
  // The notice of a switch goes to the top level of the channel.
  assert.match(clicks, /postRecord\(request, \{ channelId: ctx\.slack\.channelId, threadTs: null \}, rulesNotice\(/);
  const message = source.slice(source.indexOf("async onMessage("), source.indexOf("onMessageEdited()"));
  assert.ok(message.indexOf("isRulesCommand(message.text)") < message.indexOf("parseAdminCommand(message.text)"));
  assert.match(message, /Write this at the top level of the channel/);
});
