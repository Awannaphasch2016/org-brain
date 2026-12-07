// Plan #347 (owner, 2026-12-06): the top-level menu shows a person only what
// they may do, and Organization settings is the one entry point for what
// applies across projects. Only an organisation admin uses it, and only the
// person a card was posted for can answer it.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { authorizer } from "../lib/authorize.mjs";
import { startingDefinition } from "../lib/job-roles.mjs";
import { MENU, NOTHING_TO_START, SETTINGS, addPersonCard, checkingCard, connectionsCard, definitionCard, definitionWords, definitionsCard, memberCard, membersCard, menuCard, notYours, removeConfirmCard, settingsAction, settingsCard, settingsRecord, settingsState } from "../lib/org-settings-slack.mjs";
import { rolesOverview, setMemberAdmin } from "../lib/project-access.mjs";
import { addPerson, organizationConnections, removePerson } from "../lib/slack-admin.mjs";
import { connectionAdvice } from "../lib/slack-install.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const OWNER = "U0CFRUV378D";
const place = { kind: "slack", workspaceId: WORKSPACE, channelId: "C0CG6SG8PNW" };
const organization = { name: "Example Org" };
const elements = (card, blockId) => card.blocks.find((block) => block.block_id === blockId)?.elements ?? [];
const labels = (card, blockId) => elements(card, blockId).map((element) => element.text?.text ?? element.placeholder?.text);
const click = (element, extra = {}) => ({ actionId: element.action_id, value: element.value, ...extra });
const text = (card) => JSON.stringify(card.blocks);

test("the menu holds only what the person may do, and says who it is for", () => {
  const admin = menuCard({ asker: "U1", organization, canStart: true, canSettings: true });
  assert.deepEqual(labels(admin, "menu_home"), ["Start a project", "Organization settings", "Cancel"]);
  assert.match(text(admin), /Asked by <@U1>\. You are in the channel of \*Example Org\*\. Only <@U1> can choose\./);
  // A PM who is not an admin, and an admin who cannot start a project.
  assert.deepEqual(labels(menuCard({ asker: "U1", organization, canStart: true }), "menu_home"), ["Start a project", "Cancel"]);
  assert.deepEqual(labels(menuCard({ asker: "U1", organization, canSettings: true }), "menu_home"), ["Organization settings", "Cancel"]);
  // Nothing to offer: no card, and the person is told privately.
  assert.equal(menuCard({ asker: "U1", organization }), null);
  assert.match(NOTHING_TO_START, /^There is nothing for you to start in this channel\./);
  // Every button carries who asked.
  for (const element of elements(admin, "menu_home")) assert.equal(settingsAction(click(element)).asker, "U1");
  assert.deepEqual(elements(admin, "menu_home").map((element) => settingsAction(click(element)).kind), [MENU.start, MENU.settings, MENU.cancel]);
  assert.equal(notYours("U1"), "Only <@U1> can answer this card, because <@U1> asked for it. Nothing was changed. To do something yourself, mention the app.");
  assert.equal(settingsAction({ actionId: "gate:approve", value: "{}" }), null);
});

test("Organization settings is one card with everything that applies across projects", () => {
  const card = settingsCard({ asker: "U1", organization });
  assert.deepEqual(labels(card, "settings_home"), ["Members and roles", "Role definitions", "Connections", "Approval rules", "Close"]);
  assert.match(text(card), /\*Organization settings · Example Org\*\\nThese apply to every project\./);
  assert.match(text(card), /Only an organization admin can open or use this\. Opened by <@U1>\./);
  assert.deepEqual(settingsRecord("Done.", "A note.").blocks.map((block) => block.type), ["section", "context"]);
});

test("members and roles: choose a member, change the role, and Save carries who and what", () => {
  const members = [{ slackId: "U1", role: "pm", admin: true }, { slackId: "U2", role: "dev", admin: false }, { slackId: "U3", role: null, admin: false }];
  const list = membersCard({ asker: "U1", organization, members, names: { U1: "Anak", U2: "Mai" } });
  assert.match(text(list), /• <@U1> · PM · organization admin\\n• <@U2> · Dev\\n• <@U3> · no role yet/);
  const [select, add, back] = elements(list, "settings_members");
  assert.deepEqual(select.options.map((option) => [option.text.text, option.value]), [["Anak", "U1"], ["Mai", "U2"], ["@U3", "U3"]]);
  assert.deepEqual([settingsAction(click(add)).kind, settingsAction(click(back)).kind], [SETTINGS.add, SETTINGS.home]);
  // A dropdown click says only what was chosen: who asked is read from the card.
  assert.deepEqual(settingsAction({ actionId: SETTINGS.pickMember, selectedOptionValue: "U2" }), { kind: SETTINGS.pickMember, selected: "U2", fromCard: true });
  assert.deepEqual(settingsState(list.blocks), { asker: "U1" });

  const one = memberCard({ asker: "U1", organization, member: members[1] });
  assert.match(text(one), /\*<@U2> in Example Org\*\\nNow: Dev\\nRole:/);
  assert.deepEqual(labels(one, "settings_member"), ["Choose a role", "Save", "Make organization admin", "Remove from Example Org", "Back"]);
  assert.equal(elements(one, "settings_member")[0].initial_option.value, "dev");
  assert.deepEqual(elements(one, "settings_member")[0].options.map((option) => option.text.text), ["PM", "SA", "AE", "Dev"]);
  assert.deepEqual(settingsState(one.blocks), { asker: "U1", member: "U2", role: "dev" });
  // After choosing PM in the dropdown, Save carries it.
  const picked = memberCard({ asker: "U1", organization, member: members[1], picked: "pm" });
  const save = settingsAction(click(elements(picked, "settings_member")[1]));
  assert.deepEqual({ kind: save.kind, asker: save.asker, member: save.member, role: save.role }, { kind: SETTINGS.saveRole, asker: "U1", member: "U2", role: "pm" });
  const admin = settingsAction(click(elements(picked, "settings_member")[2]));
  assert.deepEqual({ kind: admin.kind, member: admin.member, admin: admin.admin }, { kind: SETTINGS.admin, member: "U2", admin: true });
  assert.equal(labels(memberCard({ asker: "U1", organization, member: members[0] }), "settings_member")[2], "Remove as organization admin");
  // Removing asks first.
  const confirm = removeConfirmCard({ asker: "U1", organization, member: members[1] });
  assert.deepEqual(labels(confirm, "settings_remove"), ["Yes, remove", "Back"]);
  assert.deepEqual(elements(confirm, "settings_remove").map((element) => [settingsAction(click(element)).kind, settingsAction(click(element)).member]), [[SETTINGS.removeYes, "U2"], [SETTINGS.pickMember, "U2"]]);
});

test("adding a person: who and with which role, both kept across the two dropdowns", () => {
  const candidates = [{ slackId: "U8", name: "New Person" }, { slackId: "U9", name: null }];
  const first = addPersonCard({ asker: "U1", organization, candidates });
  assert.deepEqual(labels(first, "settings_add"), ["Choose a person, or type to filter", "Choose a role", "Add", "Back"]);
  assert.deepEqual(settingsState(first.blocks), { asker: "U1", person: null, role: null });
  const person = addPersonCard({ asker: "U1", organization, candidates, picked: "U8" });
  assert.deepEqual(settingsState(person.blocks), { asker: "U1", person: "U8", role: null });
  const both = addPersonCard({ asker: "U1", organization, candidates, picked: "U8", role: "dev" });
  const add = settingsAction(click(elements(both, "settings_add")[2]));
  assert.deepEqual({ kind: add.kind, person: add.person, role: add.role }, { kind: SETTINGS.saveAdd, person: "U8", role: "dev" });
  // Someone who is not offered is never carried.
  assert.equal(settingsState(addPersonCard({ asker: "U1", organization, candidates, picked: "U0STRANGER", role: "dev" }).blocks).person, null);
  assert.match(text(addPersonCard({ asker: "U1", organization, candidates: [] })), /Everyone in this Slack workspace is already a member/);
});

test("a role definition lists every step under its phase, with a tick or a lock in the same place", () => {
  assert.deepEqual(labels(definitionsCard({ asker: "U1", organization }), "settings_definitions"), ["Choose a role", "Back"]);
  const dev = startingDefinition("dev");
  const card = definitionCard({ asker: "U1", organization, ...dev });
  const steps = card.blocks.filter((block) => String(block.block_id).startsWith("settings_step_"));
  assert.deepEqual(steps.map((block) => block.block_id.replace("settings_step_", "")), ["tor", "project-plan", "srs", "uiux", "architecture", "planning", "implementation", "testing", "uat", "release", "closure"]);
  const shown = Object.fromEntries(steps.map((block) => [block.block_id.replace("settings_step_", ""), block.accessory?.text.text ?? block.fields[1].text]));
  assert.equal(shown.implementation, "☑ Eligible");
  assert.equal(shown.srs, "☐ Eligible");
  assert.equal(shown.closure, ":lock: PM only", "locked for every role but the PM");
  assert.equal(steps.find((block) => block.block_id === "settings_step_closure").accessory, undefined);
  // The phase names, in order, above their steps.
  assert.deepEqual(card.blocks.filter((block) => block.type === "context").map((block) => block.elements[0].text).filter((line) => /^\*[A-Z]+\*$/.test(line)), ["*INITIATION*", "*REQUIREMENTS*", "*DESIGN*", "*IMPLEMENTATION*", "*TESTING*", "*ACCEPTANCE*", "*RELEASE*", "*CLOSURE*"]);
  assert.ok(card.blocks.length <= 50, "Slack allows 50 blocks in a message");
  // A tick is a click that carries the whole definition with the step added or taken out.
  const tickSrs = settingsAction(click(steps.find((block) => block.block_id === "settings_step_srs").accessory));
  assert.deepEqual({ kind: tickSrs.kind, role: tickSrs.role, stages: tickSrs.stages }, { kind: SETTINGS.toggleStage, role: "dev", stages: [...dev.stages, "srs"] });
  const untick = settingsAction(click(steps.find((block) => block.block_id === "settings_step_testing").accessory));
  assert.deepEqual(untick.stages, dev.stages.filter((stage) => stage !== "testing"));
  assert.deepEqual(labels(card, "settings_actions"), ["☐ Start a project", "☐ Edit the approvals of projects they are on"]);
  const allow = settingsAction(click(elements(card, "settings_actions")[0]));
  assert.deepEqual({ kind: allow.kind, actions: allow.actions, stages: allow.stages }, { kind: SETTINGS.toggleAction, actions: ["project.create"], stages: dev.stages });
  const save = settingsAction(click(elements(card, "settings_save")[0]));
  assert.deepEqual({ kind: save.kind, role: save.role, stages: save.stages, actions: save.actions }, { kind: SETTINGS.saveDefinition, role: "dev", stages: dev.stages, actions: [] });
  // The PM's card has a tick for Closure too.
  const pm = definitionCard({ asker: "U1", organization, ...startingDefinition("pm") });
  assert.equal(pm.blocks.find((block) => block.block_id === "settings_step_closure").accessory.text.text, "☑ Eligible");
  assert.equal(definitionWords(dev), "Can be allowed: UI/UX design, Feature-issue plan, Build, Testing, User acceptance (UAT), Release.");
  assert.equal(definitionWords({ stages: [], actions: ["project.create"] }), "Can be allowed: nothing. Can also: Start a project.");
});

test("the connections card says what is being checked, then which connection needs attention and how to fix it", () => {
  assert.match(text(checkingCard({ organization })), /\*Checking Example Org connections\* · Slack, GitHub, knowledge\\nNobody needs to act\. The result replaces this message\./);
  const lines = [
    { label: "Slack", ok: true, detail: "answers as the app" },
    { label: "GitHub (example-org)", ok: true, detail: "the platform's GitHub App can work there" },
    { label: "Knowledge (example-knowledge)", ok: false, detail: "Google Drive GET /files failed (403)" },
  ].map((line) => ({ ...line, advice: connectionAdvice(line) }));
  const card = connectionsCard({ asker: "U1", organization, lines });
  assert.match(text(card), /\*Connections of Example Org\* · checked by <@U1>/);
  assert.match(text(card), /:x: Knowledge \(example-knowledge\): Google Drive GET \/files failed \(403\)/);
  assert.match(text(card), /\*Needs attention: Knowledge \(example-knowledge\)\.\* Google Drive refused the request\. Usual causes: the Google Drive API is not switched on for the service account's Google Cloud project, or the folder is not shared with the service account\./);
  assert.deepEqual(labels(card, "settings_connections"), ["Check again", "Back", "Close"]);
  assert.match(card.text, /1 need attention/);
  const fine = connectionsCard({ asker: "U1", organization, lines: lines.slice(0, 2) });
  assert.match(text(fine), /Every connection works/);
  assert.equal(fine.blocks.some((block) => /Needs attention/.test(JSON.stringify(block))), false);
  // The advice names the usual causes for each kind of connection, and nothing for one that works.
  assert.equal(connectionAdvice(lines[0]), null);
  assert.match(connectionAdvice({ label: "GitHub (x)", ok: false, detail: "401" }), /GitHub App could not work/);
  assert.match(connectionAdvice({ label: "GitHub", ok: false, detail: "no GitHub organisation is connected" }), /No GitHub organization is connected/);
  assert.match(connectionAdvice({ label: "Knowledge", ok: false, detail: "no knowledge source is registered" }), /No knowledge folder is registered/);
  assert.match(connectionAdvice({ label: "Knowledge (x)", ok: false, detail: "Google Drive GET /files failed (404)" }), /did not find the folder/);
  assert.match(connectionAdvice({ label: "Slack", ok: false, detail: "invalid_auth" }), /installs it again/);
});

test("people are added with a role and removed, admins are made and unmade, and the last admin stays", async () => {
  const { store, client, anak } = await platformFixture();
  const added = await addPerson(store, { place, slackId: "U0NEW", role: "dev", actorUserId: anak.id });
  assert.deepEqual({ org: added.organization.id, role: added.role }, { org: client.id, role: "dev" });
  let view = await rolesOverview(store, { place });
  assert.deepEqual(view.members.map((member) => [member.slackId, member.role, member.admin]).sort(), [[OWNER, "pm", true], ["U0NEW", "dev", false]].sort());
  await assert.rejects(() => addPerson(store, { place, slackId: "U0OTHER", role: "designer" }), /is not a role/);

  // An admin is made and unmade; the only admin cannot be unmade.
  assert.deepEqual(await setMemberAdmin(store, { place, slackId: "U0NEW", admin: true, actorUserId: anak.id }).then((done) => [done.admin, done.changed]), [true, true]);
  const authorize = authorizer(store);
  const can = async (externalId, action) => (await authorize({ place, identity: { provider: "slack", tenant: WORKSPACE, externalId }, action })).allowed;
  assert.equal(await can("U0NEW", "org.manage_roles"), true);
  assert.equal(await can("U0NEW", "project.create"), false, "an admin who is a Dev starts no project");
  assert.equal((await setMemberAdmin(store, { place, slackId: "U0NEW", admin: true })).changed, false);
  await setMemberAdmin(store, { place, slackId: "U0NEW", admin: false });
  assert.equal(await can("U0NEW", "org.manage_roles"), false);
  assert.equal((await authorize.member({ place, identity: { provider: "slack", tenant: WORKSPACE, externalId: "U0NEW" } })).allowed, true, "still a member");
  await assert.rejects(() => setMemberAdmin(store, { place, slackId: OWNER, admin: false }), /is the only admin of .+\. Make someone else an admin first/);
  await assert.rejects(() => setMemberAdmin(store, { place, slackId: "U0STRANGER", admin: true }), /is not a member of/);

  await removePerson(store, { place, slackId: "U0NEW", actorUserId: anak.id });
  view = await rolesOverview(store, { place });
  assert.deepEqual(view.members.map((member) => member.slackId), [OWNER]);
  await assert.rejects(() => removePerson(store, { place, slackId: OWNER }), /only admin/);
  const trail = (await store.auditTrail(client.id)).map((event) => `${event.action} ${event.target} ${event.detail}`);
  for (const entry of ["member.add U0NEW org_member", "member.role U0NEW none -> dev", "member.admin U0NEW made admin", "member.admin U0NEW no longer admin", "member.remove U0NEW "]) assert.ok(trail.includes(entry), entry);

  const checked = await organizationConnections(store, { place, checks: { slack: async () => "answers", github: async () => { throw new Error("401"); }, knowledge: async () => "readable" } });
  assert.deepEqual(checked.lines.map((line) => [line.ok, Boolean(line.advice)]), [[true, false], [false, true], [true, false]]);
});

test("in Slack, a card answers only the person it was posted for, and the permission is asked at every click", async () => {
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const handler = source.slice(source.indexOf("async function handleSettings"), source.indexOf("async function handleAccess"));
  // Who asked is checked before anything is read or changed.
  assert.ok(handler.indexOf("if (asker !== action.user.id) return void (await tell(notYours(asker)));") > 0);
  assert.ok(handler.indexOf("notYours(asker)") < handler.indexOf("mayAct(where, settingsPermission(step.kind))"));
  assert.ok(handler.indexOf("mayAct(where, settingsPermission(step.kind))") < handler.indexOf("orgSettings.overview(where)"), "nothing is read before the permission is asked");
  assert.match(handler, /"Only an organization admin can add people\. Ask an admin to invite this person\."/);
  // The menu is posted for a mention with nothing else, at the top level of the channel, not in a thread.
  assert.match(source, /isBareMention\(message\.text\)/);
  assert.match(source, /if \(menu\) await postRecord\(request, \{ channelId: ctx\.slack\.channelId, threadTs: null \}, menu\);/);
  assert.match(source, /const settings = settingsAction\(action\);\s+if \(settings\) return handleSettings\(settings, action, ctx\);/);
});
