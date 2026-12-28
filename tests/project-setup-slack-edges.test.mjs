// What a click on a setup card is read as when its value is missing, broken
// or forged, and the setup records' edges (lib/project-setup-slack.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { SETUP, approvalsRecord, connectionProblems, memberCard, projectMenuCard, setupAction, setupState, teamCard } from "../lib/project-setup-slack.mjs";

const EMPTY = { asker: null, mode: "setup", key: null, member: null, name: null, stages: [], fromCard: false };
const view = (extra = {}) => ({ mode: "setup", key: "1.0", team: [], candidates: [], steps: [], uncovered: [], ...extra });
const button = (value, actionId = SETUP.create) => ({ action_id: actionId, value: typeof value === "string" ? value : JSON.stringify(value) });

test("a click on another card is not a setup click", () => {
  for (const action of [null, undefined, {}, { actionId: "gate_approve", value: "{}" }, { actionId: "check" }]) assert.equal(setupAction(action), null);
});

test("a button whose value is missing or broken names nobody and no project", () => {
  for (const value of [undefined, null, "", "{", "null", "7", '"text"']) assert.deepEqual(setupAction({ actionId: SETUP.create, value }), { kind: SETUP.create, ...EMPTY }, String(value));
});

test("fields of the wrong type are dropped, and an unknown mode is a setup", () => {
  const value = JSON.stringify({ asker: 7, mode: "admin", key: "", member: {}, name: ["x"], stages: ["srs", 3, null, "uat"] });
  assert.deepEqual(setupAction({ actionId: SETUP.saveMember, value }), { kind: SETUP.saveMember, ...EMPTY, stages: ["srs", "uat"] });
  assert.deepEqual(setupAction({ actionId: SETUP.saveMember, value: JSON.stringify({ stages: "srs" }) }).stages, []);
});

test("a tick is put on, taken off again, and only by the tick button", () => {
  const press = (actionId, stages, toggle) => setupAction({ actionId, value: JSON.stringify({ stages, toggle }) }).stages;
  assert.deepEqual(press(SETUP.toggle, ["srs"], "uat"), ["srs", "uat"]);
  assert.deepEqual(press(SETUP.toggle, ["srs", "uat"], "srs"), ["uat"]);
  assert.deepEqual(press(SETUP.toggle, ["srs"], undefined), ["srs"]);
  assert.deepEqual(press(SETUP.saveMember, ["srs"], "uat"), ["srs"]);
});

test("a card's state is its fullest setup button, without the tick, and never another card's button", () => {
  const blocks = [
    null,
    { elements: [button({ asker: "U1", mode: "setup", key: "1.0" }), button("{"), button({ asker: 5, a: 1, b: 2, c: 3, d: 4 })] },
    { accessory: button({ asker: "U1", mode: "setup", key: "1.0", member: "U2", stages: ["srs"], toggle: "srs" }, SETUP.toggle) },
    { elements: [button({ asker: "U9", a: 1, b: 2, c: 3, d: 4, e: 5, f: 6 }, "gate_approve")] },
  ];
  assert.deepEqual(setupState(blocks), { asker: "U1", mode: "setup", key: "1.0", member: "U2", stages: ["srs"] });
  assert.equal(setupState([]), null);
  assert.equal(setupState(undefined), null);
});

test("a team with nobody to choose has no dropdown, and a large one stays within Slack's 100 options", () => {
  const controls = (card) => card.blocks.find((block) => block.block_id === "setup_team").elements;
  assert.deepEqual(controls(teamCard(view(), { asker: "U1" })).map((element) => element.action_id), [SETUP.done, SETUP.cancel]);
  const candidates = Array.from({ length: 130 }, (_, i) => ({ slackId: `U${i}`, role: null }));
  const member = { slackId: "UTEAM", role: null, starter: false, stages: [] };
  const [select] = controls(teamCard(view({ team: [member], candidates }), { asker: "U1", names: { UTEAM: "n".repeat(200) } }));
  assert.equal(select.options.length, 100);
  assert.equal(select.options[0].value, "UTEAM", "people on the team come first");
  assert.equal(select.options[0].text.text.length, 75, "Slack refuses a longer option");
});

test("Remove from team is offered only in a setup, for someone on the team who did not start it", () => {
  const offered = (mode, member, team) => memberCard(view({ mode, team }), { asker: "U1", member }).blocks.find((block) => block.block_id === "setup_member").elements.some((element) => element.action_id === SETUP.removeMember);
  const member = { slackId: "U2", role: null, stages: [] };
  const starter = { ...member, starter: true };
  assert.equal(offered("setup", member, [member]), true);
  assert.equal(offered("setup", starter, [starter]), false);
  assert.equal(offered("setup", member, []), false);
  assert.equal(offered("project", member, [member]), false);
});

test("the project menu is shown only to someone who may change approvals", () => {
  assert.equal(projectMenuCard({ asker: "U1", projectId: "demo" }), null);
  const card = projectMenuCard({ asker: "U1", projectId: "demo", canApprovals: true });
  assert.deepEqual(setupState(card.blocks), { asker: "U1", mode: "project", key: "demo" });
});

test("a save that changed nothing leaves no record", () => {
  const change = { by: "U1", slackId: "U2", role: null, projectId: "demo", added: [], removed: [], joined: false };
  assert.equal(approvalsRecord(change), null);
  assert.match(approvalsRecord({ ...change, removed: ["SRS"] }).text, /took SRS away from <@U2> on `demo`\. <@U2> is without a role/);
});

test("a failed connection that is not required does not stop the setup", () => {
  const other = { label: "Figma", ok: false };
  assert.deepEqual(connectionProblems([other, { label: "Slack", ok: true }]), { blocked: [], optional: [other] });
  assert.deepEqual(connectionProblems(undefined), { blocked: [], optional: [] });
});
