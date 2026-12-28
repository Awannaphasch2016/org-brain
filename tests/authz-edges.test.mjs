// The edges of who is let in: allowlists and session identities
// (lib/authz.mjs), clicks on settings cards (lib/org-settings-slack.mjs) and
// the ob command line (scripts/ob.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { actorIdFromAuth, authorizeChannel, authorizeProject, authorizeSlackActor, orgBrainUserFromAuth, planLoadProject, slackUserIdFromAuth } from "../lib/authz.mjs";
import { MENU, SETTINGS, addPersonCard, definitionCard, membersCard, settingsAction, settingsState } from "../lib/org-settings-slack.mjs";
import { parseArgv, runOb } from "../scripts/ob.mjs";

const ORG = "11111111-1111-4111-8111-111111111111";
const USER = "22222222-2222-4222-8222-222222222222";
const organization = { name: "Example Org" };

test("a channel is let in only by name, and an empty or missing list lets nobody in", () => {
  assert.deepEqual(authorizeChannel({ channelId: "C1", allowedChannelIds: ["C1"] }), { allowed: true });
  assert.deepEqual(authorizeChannel({ channelId: "C2", allowedChannelIds: ["C1"] }), { allowed: false, reason: "channel is not on the allowlist" });
  assert.equal(authorizeChannel({ channelId: undefined, allowedChannelIds: [undefined] }).allowed, false);
  // A string holds "C1" too, but it is not a list.
  for (const allowedChannelIds of [[], undefined, null, "C1"]) assert.deepEqual(authorizeChannel({ channelId: "C1", allowedChannelIds }), { allowed: false, reason: "fail-closed: allowedChannelIds is empty, so nobody is authorized" });
});

test("an id that is not a person's is refused even when it is on the list", () => {
  for (const userId of ["B0BOT", "u0lower", "U0GOOD ", "", null, 7]) {
    assert.equal(authorizeSlackActor({ userId, allowedUserIds: [userId] }).allowed, false, String(userId));
    assert.equal(authorizeProject({ userId, projectAllowedUserIds: [userId] }).allowed, false, String(userId));
  }
  assert.equal(authorizeSlackActor({ userId: "U0GOOD", allowedUserIds: "U0GOOD" }).allowed, false, "a string is not a list");
});

test("the platform's list is asked before the project's", () => {
  assert.deepEqual(planLoadProject({ userId: "U1", allowedUserIds: [], projectAllowedUserIds: [] }), { denied: true, fetch: false, reason: "fail-closed: allowedUserIds is empty, so nobody is authorized" });
  assert.deepEqual(planLoadProject({ userId: "U1", allowedUserIds: ["U1"], projectAllowedUserIds: undefined }), { denied: true, fetch: false, reason: "fail-closed: project authorization.allowedSlackUserIds is empty" });
  assert.deepEqual(planLoadProject({ userId: "U1", allowedUserIds: ["U1"], projectAllowedUserIds: ["U1"] }), { denied: false, fetch: true });
});

test("a Slack person is read from the attribute or the principal, and from nothing else", () => {
  assert.equal(slackUserIdFromAuth({ attributes: { user_id: "U1" }, principalId: "slack:T1:U2" }), "U1");
  assert.equal(slackUserIdFromAuth({ attributes: { user_id: "not an id" }, principalId: "slack:T1:U2" }), "U2");
  assert.equal(slackUserIdFromAuth({ principalId: "slack:W3" }), "W3");
  for (const auth of [null, "slack:U1", {}, { principalId: 5 }, { principalId: "github:T1:U2" }, { principalId: "slack:T1:X:U2" }, { principalId: "slack:T1:U2 " }]) assert.equal(slackUserIdFromAuth(auth), null, JSON.stringify(auth));
});

test("an Org Brain person counts only from Org Brain's own sign-in, as a user", () => {
  const auth = { authenticator: "orgbrain", principalType: "user", principalId: `orgbrain:${ORG}:${USER}` };
  assert.equal(actorIdFromAuth(auth), `web:${ORG}:${USER}`);
  for (const change of [{ authenticator: "slack" }, { principalType: "service" }, { principalId: `orgbrain:${ORG}` }, { principalId: `${auth.principalId}:more` }, { principalId: undefined }]) {
    assert.equal(orgBrainUserFromAuth({ ...auth, ...change }), null, JSON.stringify(change));
    assert.equal(actorIdFromAuth({ ...auth, ...change }), null, JSON.stringify(change));
  }
});

test("a click with a damaged value names nobody, so no card takes it for its asker", () => {
  const empty = { kind: SETTINGS.saveRole, asker: null, member: null, person: null, role: null, stages: [], actions: [], fromCard: false };
  for (const value of [undefined, "", "{broken", "null", "7", JSON.stringify({ asker: 5, member: "", role: ["pm"], stages: "srs" })]) assert.deepEqual(settingsAction({ actionId: SETTINGS.saveRole, value }), empty, String(value));
  assert.equal(settingsAction(null), null);
  assert.deepEqual(settingsAction({ actionId: SETTINGS.toggleStage, value: JSON.stringify({ stages: ["srs", 4] }) }).stages, ["srs"], "a toggle that names no step changes none");
});

test("only the exact value true makes an admin", () => {
  const admin = (value) => settingsAction({ actionId: SETTINGS.admin, value: JSON.stringify({ asker: "U1", member: "U2", admin: value }) }).admin;
  assert.deepEqual([true, false, "true", 1, undefined].map(admin), [true, false, false, false, false]);
  assert.equal("admin" in settingsAction({ actionId: SETTINGS.saveRole, value: JSON.stringify({ admin: true }) }), false);
});

test("what a card holds is read only from its own buttons, without the click's own part", () => {
  const button = (action_id, value) => ({ type: "button", action_id, value: JSON.stringify(value) });
  assert.equal(settingsState(undefined), null);
  assert.equal(settingsState([null, { elements: [button("gate:approve", { asker: "U9", role: "pm" }), button(MENU.start, { member: "U2" })] }]), null);
  assert.deepEqual(settingsState([{ elements: [button("other", { asker: "U9", member: "U8", role: "pm" }), button(SETTINGS.home, { asker: "U1" })] }]), { asker: "U1" });
  // Every step's button also says which step it toggles; that is no choice made so far.
  const card = definitionCard({ asker: "U1", organization, role: "dev", stages: ["testing", "srs", "nonsense"], actions: ["project.create", "nonsense"] });
  assert.deepEqual(settingsState(card.blocks), { asker: "U1", role: "dev", stages: ["srs", "testing"], actions: ["project.create"] });
});

test("a dropdown offers at most the 100 people Slack accepts, and the card says so", () => {
  const people = (count) => Array.from({ length: count }, (_, i) => ({ slackId: `U${i}`, name: `Person ${i}`, role: "dev", admin: false }));
  const options = (card) => card.blocks.flatMap((block) => block.elements ?? []).find((element) => element.type === "static_select").options;
  const add = (count) => addPersonCard({ asker: "U1", organization, candidates: people(count) });
  assert.deepEqual([options(add(100)).length, options(add(101)).length, options(membersCard({ asker: "U1", organization, members: people(101) })).length], [100, 100, 100]);
  const cut = (count) => JSON.stringify(add(count)).includes("The first 100 people of the workspace are listed");
  assert.deepEqual([cut(100), cut(101)], [false, true]);
});

test("ob: who acts is kept apart from the command's own options, and an empty one is not taken as given", () => {
  assert.deepEqual(parseArgv(["prices", "list", "--for", "slack:T1:U1", "--request-trace", "cli:1"]), { name: "prices list", positional: [], options: {}, global: { for: "slack:T1:U1", "request-trace": "cli:1" } });
  // A value left out never swallows the next option.
  assert.deepEqual(parseArgv(["experiments", "record", "--file", "--dry-run"]).options, { file: "", "dry-run": true });
  assert.deepEqual(parseArgv(["prices", "list", "--agent"]), { name: "prices list", positional: [], options: { agent: "" }, global: {} });
  // A flag takes no value: the word after it is the command's.
  assert.deepEqual(parseArgv(["experiments", "record", "--dry-run", "word"]), { name: "experiments record", positional: ["word"], options: { "dry-run": true }, global: {} });
});

test("ob: an unknown option or a malformed person is refused before any database is opened", async () => {
  const connect = async () => assert.fail("a database was opened");
  const run = (argv, env = {}) => runOb(argv, { env, connect });
  assert.deepEqual(await run(["prices", "list", "--nope", "1"]), { ok: false, command: "prices list", error: { code: "invalid_input", message: "--nope is not an option of prices list" } });
  const refused = { ok: false, command: "prices list", error: { code: "unknown_actor", message: "--for is slack:<team>:<user> or orgbrain:<user id>" } };
  assert.deepEqual(await run(["prices", "list", "--for", "somebody"]), refused);
  assert.deepEqual(await run(["prices", "list"], { OB_FOR: "somebody" }), refused);
  const help = await run([]);
  assert.deepEqual([help.ok, help.command], [true, "help"]);
});
