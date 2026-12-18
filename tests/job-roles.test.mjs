// Plan #347 (owner, 2026-12-06): every member has one role (PM, SA, AE or
// Dev). The organisation says which steps a role is eligible for; on a
// project a person approves a step only when their role is eligible for it
// and the step was allowed for them there. The role is the limit, also for
// the PM, and Closure is the PM's alone.
import assert from "node:assert/strict";
import test from "node:test";
import { allowedIdentities, approvalPlanner, authorizer, refusalWords, slackPolicy } from "../lib/authorize.mjs";
import { cleanDefinition, definitionOf, eligibleFor, ineligibility, JOB_ROLE_KEYS, jobRoleFrom, PM_ONLY_STAGES, roleCan, startingDefinition } from "../lib/job-roles.mjs";
import { groupedStages, groupOf, PHASE_GROUPS, stepTitle } from "../lib/phases.mjs";
import { accessView, addProjectMember, defineRole, nameApprovers, rolesOverview, setMemberRole } from "../lib/project-access.mjs";
import { accessCard, approversCard } from "../lib/project-access-slack.mjs";
import { runAdminCommand } from "../lib/slack-admin.mjs";
import { parseAdminCommand, withoutMentions } from "../lib/slack-install.mjs";
import { approvableStages } from "../lib/workflows.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const OWNER = "U0CFRUV378D";
const PROJECT = "task-tracker-lite-1675";
const place = { kind: "slack", workspaceId: WORKSPACE, channelId: "C0CG6SG8PNW" };
const on = { place, projectKey: PROJECT };

// The starting data, plus one member of each role on the project, and one
// member nobody gave a role.
async function world() {
  const fixture = await platformFixture();
  const { store, client } = fixture;
  const person = async (name, externalId, jobRole) => {
    const user = await store.createUser({ displayName: name });
    await store.linkIdentity({ userId: user.id, provider: "slack", tenant: WORKSPACE, externalId });
    await store.addMember({ orgId: client.id, userId: user.id });
    await store.assignRole({ userId: user.id, role: "org_member", orgId: client.id });
    if (jobRole) await store.setJobRole({ orgId: client.id, userId: user.id, role: jobRole });
    await addProjectMember(store, { ...on, slackId: externalId });
    return user;
  };
  const people = { pm: await person("Mai PM", "U0PM", "pm"), sa: await person("Fah SA", "U0SA", "sa"), ae: await person("Ploy AE", "U0AE", "ae"), dev: await person("Krit Dev", "U0DEV", "dev"), none: await person("New Person", "U0NONE", null) };
  const project = await store.projectByKey(client.id, PROJECT);
  const authorize = authorizer(store);
  const decide = (externalId, phase, action = "phase.approve") => authorize({ place, identity: { provider: "slack", tenant: WORKSPACE, externalId }, action, projectKey: PROJECT, phase });
  // Names people for a step without asking whether their role allows it, as
  // a row written before a role changed would be.
  const named = (phase, ...users) => store.setPhaseApprovers({ orgId: client.id, projectId: project.id, phase, userIds: users.map((user) => user.id) });
  return { ...fixture, people, project, authorize, decide, named };
}

test("the steps are listed under eight phase names, in the workflow's order", () => {
  assert.deepEqual(PHASE_GROUPS, ["Initiation", "Requirements", "Design", "Implementation", "Testing", "Acceptance", "Release", "Closure"]);
  assert.deepEqual(groupedStages(approvableStages("iso")), [
    { group: "Initiation", stages: ["tor", "project-plan"] },
    { group: "Requirements", stages: ["srs"] },
    { group: "Design", stages: ["architecture"] },
    { group: "Implementation", stages: ["planning", "implementation"] },
    { group: "Testing", stages: ["testing"] },
    { group: "Acceptance", stages: ["uat"] },
    { group: "Release", stages: ["release"] },
    { group: "Closure", stages: ["closure"] },
  ]);
  // The Feature-issue plan is listed under Implementation, with Build.
  assert.equal(groupOf("planning"), "Implementation");
  assert.equal(stepTitle({ stage: "planning" }), "Feature-issue plan");
  assert.equal(groupOf("no-such-step"), null);
  assert.deepEqual(groupedStages(approvableStages("debug")), [{ group: "Implementation", stages: ["implementation"] }]);
});

test("the starting definitions are the ones the owner gave", () => {
  const stages = (role) => startingDefinition(role).stages;
  assert.deepEqual(stages("pm"), ["tor", "project-plan", "srs", "uiux", "architecture", "planning", "implementation", "testing", "uat", "release", "closure"]);
  assert.deepEqual(stages("sa"), ["tor", "project-plan", "srs", "uiux", "architecture", "uat", "release"]);
  assert.deepEqual(stages("ae"), ["tor", "project-plan", "srs", "uiux", "uat", "release"], "as SA, without Architecture");
  assert.deepEqual(stages("dev"), ["uiux", "planning", "implementation", "testing", "uat", "release"]);
  // Every role can be allowed Release; only the PM can be allowed Closure.
  for (const role of JOB_ROLE_KEYS) assert.equal(eligibleFor(null, role, "release"), true, role);
  assert.deepEqual(JOB_ROLE_KEYS.filter((role) => eligibleFor(null, role, "closure")), ["pm"]);
  assert.deepEqual(PM_ONLY_STAGES, ["closure"]);
  // Starting a project and editing a project's approvals are the PM's.
  assert.deepEqual(JOB_ROLE_KEYS.filter((role) => roleCan(null, role, "project.create")), ["pm"]);
  assert.deepEqual(JOB_ROLE_KEYS.filter((role) => roleCan(null, role, "project.manage_access")), ["pm"]);
  assert.equal(jobRoleFrom(" Dev "), "dev");
  assert.equal(jobRoleFrom("designer"), null);
  assert.equal(startingDefinition("designer"), null);
  // CD-047: Setup is not a step, so no definition names it. A setup card
  // posted before that follows the first step, so it can still be decided.
  assert.equal(JOB_ROLE_KEYS.some((role) => startingDefinition(role).stages.includes("setup")), false);
  assert.deepEqual(cleanDefinition("pm", { stages: ["setup", "tor"], actions: [] }).stages, ["tor"]);
  assert.deepEqual(JOB_ROLE_KEYS.filter((role) => eligibleFor(null, role, "setup")), ["pm", "sa", "ae"]);
  assert.equal(eligibleFor({ sa: { stages: ["srs"], actions: [] } }, "sa", "setup"), false, "a role that lost the first step lost the old setup card with it");
});

test("a definition an organisation changed is the limit from then on, and Closure stays the PM's", () => {
  const changed = { dev: { stages: ["srs", "closure", "no-such-step"], actions: ["project.create", "org.manage_members"] } };
  assert.deepEqual(definitionOf(changed, "dev"), { role: "dev", stages: ["srs"], actions: ["project.create"] });
  assert.equal(eligibleFor(changed, "dev", "implementation"), false, "what was unticked is gone");
  assert.equal(ineligibility(changed, "dev", "closure"), "pm-only");
  assert.equal(ineligibility(changed, "dev", "testing"), "not-eligible");
  assert.equal(ineligibility(changed, null, "testing"), "no-role");
  assert.equal(ineligibility(changed, "dev", "srs"), null);
  assert.deepEqual(definitionOf(changed, "ae"), startingDefinition("ae"), "a role that was not changed keeps its starting definition");
  assert.deepEqual(cleanDefinition("pm", { stages: ["closure"], actions: [] }).stages, ["closure"]);
  assert.throws(() => cleanDefinition("designer", {}), /is not a role/);
});

test("a step is decided only by someone whose role is eligible and who was allowed it on the project", async () => {
  const { decide, named, people } = await world();
  // The Dev is eligible for Build and was not allowed it: no. Allowed: yes.
  const before = await decide("U0DEV", "implementation");
  assert.deepEqual({ allowed: before.allowed, code: before.code, jobRole: before.jobRole }, { allowed: false, code: "not-allowed", jobRole: "dev" });
  await named("implementation", people.dev);
  for (const action of ["phase.approve", "phase.reject", "phase.request_revision"]) assert.equal((await decide("U0DEV", "implementation", action)).allowed, true, action);
  // The AE is not eligible for Build, whoever named them.
  await named("implementation", people.dev, people.ae);
  const ae = await decide("U0AE", "implementation");
  assert.deepEqual({ allowed: ae.allowed, code: ae.code, approvers: ae.approvers }, { allowed: false, code: "not-eligible", approvers: ["U0DEV"] });
  // The limit applies to the PM as well: eligible for everything, allowed nothing until named.
  assert.equal((await decide("U0PM", "implementation")).code, "not-allowed");
  // Closure: only a PM, even when someone else was named.
  await named("closure", people.sa, people.pm);
  assert.equal((await decide("U0PM", "closure")).allowed, true);
  const sa = await decide("U0SA", "closure");
  assert.deepEqual({ allowed: sa.allowed, code: sa.code, approvers: sa.approvers }, { allowed: false, code: "pm-only", approvers: ["U0PM"] });
  // A member nobody gave a role cannot be allowed anything.
  await named("uat", people.none);
  assert.equal((await decide("U0NONE", "uat")).code, "no-role");
});

test("a change of role, or of what a role is eligible for, applies at once to what was allowed before", async () => {
  const { store, decide, named, people, client, anak } = await world();
  await named("srs", people.ae);
  assert.equal((await decide("U0AE", "srs")).allowed, true);
  // The AE becomes a Dev: Requirements is no longer theirs, though still named.
  const moved = await setMemberRole(store, { place, slackId: "U0AE", role: "dev", actorUserId: anak.id });
  assert.deepEqual({ role: moved.role, before: moved.before, changed: moved.changed }, { role: "dev", before: "ae", changed: true });
  assert.equal((await decide("U0AE", "srs")).code, "not-eligible");
  assert.equal((await setMemberRole(store, { place, slackId: "U0AE", role: "dev" })).changed, false);
  // The organisation makes Dev eligible for Requirements: the same row counts again.
  const defined = await defineRole(store, { place, role: "dev", stages: [...startingDefinition("dev").stages, "srs", "closure"], actions: [], actorUserId: anak.id });
  assert.equal(defined.definition.stages.includes("srs"), true);
  assert.equal(defined.definition.stages.includes("closure"), false, "Closure cannot be given to another role");
  assert.equal((await decide("U0AE", "srs")).allowed, true);
  // Both changes are in the audit trail.
  const trail = await store.auditTrail(client.id);
  assert.ok(trail.some((event) => event.action === "member.role" && event.target === "U0AE" && event.detail === "ae -> dev" && event.actor_user_id === anak.id));
  assert.ok(trail.some((event) => event.action === "organisation.role-definition" && event.target === "dev"));
  await assert.rejects(() => setMemberRole(store, { place, slackId: "U0AE", role: "designer" }), /is not a role\. The roles are: PM, SA, AE, Dev/);
  await assert.rejects(() => setMemberRole(store, { place, slackId: "U0STRANGER", role: "dev" }), /is not a member of/);
});

test("the card, the merge step's list and the click all read the same rule", async () => {
  const { store, named, people } = await world();
  await named("architecture", people.sa, people.ae, people.dev);
  const plan = await approvalPlanner(store)({ place, projectKey: PROJECT, phase: "architecture" });
  assert.deepEqual({ mode: plan.mode, approvers: plan.approvers }, { mode: "named", approvers: ["U0SA"] }, "only the SA is eligible for Architecture");
  assert.deepEqual(await allowedIdentities(store)({ place, action: "phase.approve", projectKey: PROJECT, phase: "architecture" }), ["U0SA"]);
  const view = await accessView(store, on);
  const architecture = view.stages.find((stage) => stage.stage === "architecture");
  assert.deepEqual({ approvers: architecture.approvers, stopped: [...architecture.stopped].sort() }, { approvers: ["U0SA"], stopped: ["U0AE", "U0DEV"] });
  assert.match(JSON.stringify(accessCard(view, { manage: true }).blocks), /No longer counted, because the person's role is not eligible for the step: Architecture \((<@U0AE>, <@U0DEV>|<@U0DEV>, <@U0AE>)\)/);
});

test("nobody can be allowed a step their role is not eligible for, the PM included", async () => {
  const { store, decide, anak } = await world();
  await assert.rejects(() => nameApprovers(store, { ...on, actorUserId: anak.id, stage: "implementation", slackIds: ["U0AE"] }), /<@U0AE> is AE, and that role is not eligible to approve Build/);
  await assert.rejects(() => nameApprovers(store, { ...on, actorUserId: anak.id, stage: "closure", slackIds: ["U0SA"] }), /only the PM can approve Closure, and <@U0SA> is SA/);
  await assert.rejects(() => nameApprovers(store, { ...on, actorUserId: anak.id, stage: "uat", slackIds: ["U0NONE"] }), /<@U0NONE> has no role in .+ yet\. An organization admin gives them one first/);
  const view = await nameApprovers(store, { ...on, actorUserId: anak.id, stage: "implementation", slackIds: ["U0DEV", "U0PM"], rule: "all" });
  assert.deepEqual([...view.stages.find((stage) => stage.stage === "implementation").approvers].sort(), ["U0DEV", "U0PM"]);
  assert.equal((await decide("U0PM", "implementation")).allowed, true);
  // The approver card offers only the eligible, and says who is left out and why.
  const names = { U0PM: "Mai", U0SA: "Fah", U0AE: "Ploy", U0DEV: "Krit", U0NONE: "New", [OWNER]: "Anak" };
  const card = approversCard(view, { stage: "closure", names });
  const offered = card.blocks.filter((block) => String(block.block_id).startsWith("access_people_")).flatMap((block) => block.elements.map((element) => element.text.text.replace(/^[☑☐] /, "")));
  assert.deepEqual(offered.sort(), ["Anak · PM", "Mai · PM"]);
  assert.match(JSON.stringify(card.blocks), /Not offered: .*<@U0SA> \(PM only\).*<@U0NONE> \(no role yet\)/);
  const build = JSON.stringify(approversCard(view, { stage: "implementation", names }).blocks);
  assert.match(build, /<@U0AE> \(AE is not eligible\)/);
});

test("a refused click is answered in words that say why and what to do", async () => {
  const { authorize, named, people } = await world();
  const policy = slackPolicy(authorize, () => undefined);
  const click = (userId, stage, action = "phase.approve") => policy({ teamId: WORKSPACE, channelId: place.channelId, userId, action, projectId: PROJECT, stage });
  await named("implementation", people.dev);
  await named("closure", people.pm);
  // Eligible by role, not allowed on this project. The owner is the PM on it.
  const notAllowed = await click("U0PM", "implementation");
  assert.equal(notAllowed.say, `You are not allowed to approve Build on \`${PROJECT}\`. Your role (PM) is eligible: ask a PM on this project (<@${OWNER}>, <@U0PM>) to allow it. Nothing was changed.`);
  // One PM on the project: named as the PM.
  assert.equal(refusalWords({ allowed: false, code: "not-allowed", stage: "testing", jobRole: "dev", pms: ["U0ONE"] }, { action: "phase.approve", projectId: "p" }), "You are not allowed to approve Testing on `p`. Your role (Dev) is eligible: ask the PM, <@U0ONE>, to allow it. Nothing was changed.");
  // Not eligible by role.
  assert.equal((await click("U0AE", "implementation")).say, "Your role (AE) is not eligible to approve Build. On this project it is approved by <@U0DEV>. Nothing was changed.");
  assert.equal((await click("U0AE", "implementation", "phase.request_revision")).say, "Your role (AE) is not eligible to send back Build. On this project it is approved by <@U0DEV>. Nothing was changed.");
  // Closure.
  assert.equal((await click("U0DEV", "closure")).say, "Only the PM can approve Closure. On this project that is <@U0PM>. Nothing was changed.");
  // No role yet.
  assert.match((await click("U0NONE", "uat")).say, /^You have no role in .+ yet, so you cannot approve User acceptance \(UAT\)\. Ask an organization admin to give you one\. Nothing was changed\.$/);
  // An allowed click has no words, and other refusals keep their reason.
  assert.equal((await click("U0DEV", "implementation")).say, undefined);
  assert.equal(refusalWords({ allowed: false, reason: "this person is not a member" }, { action: "phase.approve" }), null);
});

test("an organisation admin gives a member their role by a command, and anyone in the organisation can list the roles", async () => {
  const { store, authorize, client, people } = await world();
  const run = (text, externalId = OWNER) => runAdminCommand(parseAdminCommand(text), { store, authorize, place, identity: { provider: "slack", tenant: WORKSPACE, externalId }, checks: {} });
  assert.deepEqual(parseAdminCommand("<@U0BOT> set role <@U0NONE> dev"), { kind: "set-role", slackUserId: "U0NONE", jobRole: "dev" });
  assert.deepEqual(parseAdminCommand("set role <@U0NONE|new> to PM"), { kind: "set-role", slackUserId: "U0NONE", jobRole: "pm" });
  assert.equal(parseAdminCommand("set role <@U0NONE> designer"), null);
  assert.equal(parseAdminCommand("please set role <@U0NONE> dev"), null);
  assert.deepEqual(parseAdminCommand("roles"), { kind: "roles" });

  assert.equal(await run("set role <@U0NONE> dev"), `<@U0NONE> is now Dev in ${client.name}.\nNothing is granted by this. On each project, whoever edits its approvals decides which steps they may approve. Anything allowed before that the new role is not eligible for stops at once.`);
  assert.equal(await store.jobRole(client.id, people.none.id), "dev");
  assert.match(await run("set role <@U0NONE> ae"), new RegExp(`^<@U0NONE> is now AE in ${client.name} \\(was Dev\\)\\.`));
  assert.match(await run("set role <@U0NONE> ae"), /is already AE in .+\. Nothing was changed\./);
  // Only an organisation admin: a PM is not one.
  assert.equal(await run("set role <@U0NONE> pm", "U0PM"), "Only an organization admin can change a member's role. Nothing was changed.");
  assert.equal(await store.jobRole(client.id, people.none.id), "ae");
  assert.match(await run("set role <@U0STRANGER> dev"), /That did not work: <@U0STRANGER> is not a member of/);

  const listed = await run("roles", "U0DEV");
  assert.match(listed, new RegExp(`^\\*Roles in ${client.name}\\*`));
  assert.match(listed, new RegExp(`• <@${OWNER}> · PM · organization admin`));
  assert.match(listed, /• <@U0DEV> · Dev\n/);
  assert.match(listed, /• \*Dev\* can be allowed to approve: UI\/UX design, Feature-issue plan, Build, Testing, User acceptance \(UAT\), Release\./);
  assert.match(listed, /• \*PM\* can be allowed to approve: TOR, .*Closure\. Can also: Start a project; Edit the approvals of projects they are on\./);
  const overview = await rolesOverview(store, { place });
  assert.deepEqual(overview.definitions.map((definition) => [definition.role, definition.changed]), [["pm", false], ["sa", false], ["ae", false], ["dev", false]]);
});

test("the starting data gives the owner the PM role, and an existing database is brought along", async () => {
  const { store, client, internal, anak, db } = await world();
  assert.equal(await store.jobRole(client.id, anak.id), "pm");
  assert.equal(await store.jobRole(internal.id, anak.id), "pm");
  // A database from before roles: its admins and project managers become PM,
  // other members keep no role until an admin gives them one.
  const { MIGRATIONS } = await import("../lib/platform-schema.mjs");
  const bring = MIGRATIONS.find((migration) => migration.id === "003-job-roles").statements.at(-1);
  const old = async (name, externalId, role) => {
    const user = await store.createUser({ displayName: name });
    await store.linkIdentity({ userId: user.id, provider: "slack", tenant: WORKSPACE, externalId });
    await store.addMember({ orgId: client.id, userId: user.id });
    await store.assignRole({ userId: user.id, role, orgId: client.id });
    return user;
  };
  const admin = await old("Old admin", "U0OLDADMIN", "org_admin");
  const manager = await old("Old manager", "U0OLDPM", "org_pm");
  const member = await old("Old member", "U0OLDMEMBER", "org_member");
  await db.query(bring, []);
  assert.deepEqual([await store.jobRole(client.id, admin.id), await store.jobRole(client.id, manager.id), await store.jobRole(client.id, member.id)], ["pm", "pm", null]);
});

// Live 2026-12-07: "@karant.ai add pm @User" reached the app as
// "<@BOT> ai add pm <@U…>" and started a project instead of adding a PM.
test("a leftover of the app's name after the mention does not hide a command", () => {
  const want = { kind: "add-member", role: "org_member", slackUserId: "U0CPTB230RZ", jobRole: "pm" };
  assert.deepEqual(parseAdminCommand("<@U0BOT> ai add pm <@U0CPTB230RZ|User>"), want);
  assert.deepEqual(parseAdminCommand("<@U0BOT> .ai add pm <@U0CPTB230RZ>"), want);
  assert.deepEqual(parseAdminCommand("<@U0BOT> add pm <@U0CPTB230RZ>"), want);
  assert.equal(parseAdminCommand("<@U0BOT> aide add pm <@U0CPTB230RZ>"), null);
  assert.equal(withoutMentions("<@U0BOT> .ai"), "");
  assert.equal(withoutMentions("<@U0BOT> AI chatbot for support"), "chatbot for support");
});
