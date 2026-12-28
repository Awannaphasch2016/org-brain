// A project's team and its first and last documents, where something is
// refused or has changed in between: a closed setup, another organisation's
// place, a person who left, and a TOR or UAT report that may not be opened.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { applySetup, memberSteps, openSetup, projectTeamView, removeSetupMember, setMemberApprovals, setSetupMember, setupView } from "../lib/project-team.mjs";
import { openTorDraft } from "../lib/tor-draft.mjs";
import { openUatPullRequest, parseUatResults, reportSummary, validateUat } from "../lib/uat.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const OWNER = "U0CFRUV378D";
const THREAD = "1796500000.000100";
const place = { kind: "slack", workspaceId: WORKSPACE, channelId: "C0CG6SG8PNW" };
const at = { place, threadTs: THREAD };

// The starting data plus one Dev, and a setup of the ISO workflow with both on its team.
async function world() {
  const fixture = await platformFixture();
  const { store, client } = fixture;
  const dev = await store.createUser({ displayName: "Krit Dev" });
  await store.linkIdentity({ userId: dev.id, provider: "slack", tenant: WORKSPACE, externalId: "U0DEV" });
  await store.addMember({ orgId: client.id, userId: dev.id });
  await store.assignRole({ userId: dev.id, role: "org_member", orgId: client.id });
  await store.setJobRole({ orgId: client.id, userId: dev.id, role: "dev" });
  const { setup } = await openSetup(store, { ...at, slackId: OWNER });
  await store.updateSetup(setup.id, { workflow: "iso", step: "team" });
  await setSetupMember(store, { ...at, slackId: OWNER, stages: ["tor"] });
  await setSetupMember(store, { ...at, slackId: "U0DEV", stages: ["implementation"] });
  const project = async (key) => store.createProject({ orgId: client.id, key, workflowDefinition: "iso", repository: `example-org/${key}` });
  return { ...fixture, dev, setup, project };
}

const teamOf = (view) => view.team.map((member) => [member.slackId, member.stages]);

test("a setup that is closed keeps its team as it is", async () => {
  const { store, setup } = await world();
  for (const status of ["creating", "done", "cancelled"]) {
    await store.updateSetup(setup.id, { status });
    await assert.rejects(() => setSetupMember(store, { ...at, slackId: "U0DEV", stages: [] }), /^Error: this setup is closed/, status);
    await assert.rejects(() => removeSetupMember(store, { ...at, slackId: "U0DEV" }), /^Error: this setup is closed/, status);
    assert.deepEqual(teamOf(await setupView(store, at)), [[OWNER, ["tor"]], ["U0DEV", ["implementation"]]], status);
  }
  await assert.rejects(() => setSetupMember(store, { place, threadTs: "no-such-thread", slackId: "U0DEV", stages: [] }), { message: "no project is being set up in this thread" });
});

test("opening a setup again keeps the team that was chosen, and a stranger cannot open one", async () => {
  const { store } = await world();
  assert.deepEqual(teamOf(await openSetup(store, { ...at, slackId: OWNER })), [[OWNER, ["tor"]], ["U0DEV", ["implementation"]]]);
  await assert.rejects(() => openSetup(store, { place, threadTs: "1796500009.000900", slackId: "U0STRANGER" }), { message: "<@U0STRANGER> is not known here" });
  assert.equal(await setupView(store, { place, threadTs: "1796500009.000900" }), null, "nothing was opened");
  await assert.rejects(() => openSetup(store, { place: { ...place, workspaceId: "T0UNKNOWN", channelId: "C0UNKNOWN" }, threadTs: THREAD, slackId: OWNER }), { message: "this place is not connected to an organisation" });
});

test("a setup is not shown to another organisation", async () => {
  const { store, internal } = await world();
  // The same thread, asked for as if its place belonged to the other organisation.
  const elsewhere = new Proxy(store, { get: (target, name) => (name === "organizationForPlace" ? async () => internal : target[name]) });
  assert.equal(await setupView(elsewhere, at), null);
  await assert.rejects(() => setSetupMember(elsewhere, { ...at, slackId: OWNER, stages: [] }), { message: "no project is being set up in this thread" });
});

test("a stored team that cannot be read counts as empty, and broken entries are dropped", async () => {
  const { store, setup, anak } = await world();
  for (const team of ["not json", "{}", "null"]) {
    await store.updateSetup(setup.id, { team });
    assert.deepEqual((await setupView(store, at)).team, [], team);
  }
  await store.updateSetup(setup.id, { team: JSON.stringify([null, { stages: ["tor"] }, { userId: anak.id, stages: ["tor", 7, "no-such-step"] }]) });
  assert.deepEqual(teamOf(await setupView(store, at)), [[OWNER, ["tor"]]]);
});

test("a person who left, or whose role changed, gets no approvals when the project is made", async () => {
  const { store, client, anak, dev, setup, project } = await world();
  await store.updateSetup(setup.id, { status: "creating" });
  await store.revokeMember({ orgId: client.id, userId: dev.id });
  const left = await project("dev-left");
  await applySetup(store, { organization: client, project: left, place: at.place, actorUserId: anak.id });
  assert.deepEqual(teamOf(await projectTeamView(store, { place, projectKey: "dev-left" })), [[OWNER, ["tor"]]]);

  const second = { place, threadTs: "1796500001.000200" };
  const opened = await openSetup(store, { ...second, slackId: OWNER });
  await store.updateSetup(opened.setup.id, { workflow: "iso", status: "creating", team: JSON.stringify([{ userId: anak.id, stages: ["tor", "implementation"] }]) });
  await store.setJobRole({ orgId: client.id, userId: anak.id, role: "sa" });
  const changed = await project("role-changed");
  await applySetup(store, { organization: client, project: changed, place, actorUserId: anak.id });
  assert.deepEqual(teamOf(await projectTeamView(store, { place, projectKey: "role-changed" })), [[OWNER, ["tor"]]]);
});

test("a project made without an actor, a place or a setup takes no team", async () => {
  const { store, client, anak, project } = await world();
  const made = await project("no-setup");
  assert.equal(await applySetup(store, { organization: client, project: made, place, actorUserId: null }), null);
  assert.equal(await applySetup(store, { organization: client, project: made, place: null, actorUserId: anak.id }), null);
  assert.equal(await applySetup(store, { organization: client, project: made, place, actorUserId: anak.id }), null, "the only setup is still open");
  assert.equal((await setupView(store, at)).setup.status, "open");
});

test("saving the same approvals again changes and records nothing", async () => {
  const { store, client, anak } = await world();
  const change = { place, projectKey: "task-tracker-lite-1675", slackId: "U0DEV", stages: ["testing"], actorUserId: anak.id };
  await setMemberApprovals(store, change);
  const approvals = async () => (await store.auditTrail(client.id)).filter((event) => event.action === "project.approvals").length;
  const before = await approvals();
  const again = await setMemberApprovals(store, change);
  assert.deepEqual([again.added, again.removed, again.joined], [[], [], false]);
  assert.equal(await approvals(), before);
  await assert.rejects(() => setMemberApprovals(store, { ...change, slackId: "U0STRANGER" }), /^Error: <@U0STRANGER> is not a member of /);
});

test("a step ticked on a card but beyond the person's role is shown locked, not allowed", async () => {
  const { store } = await world();
  const view = await setupView(store, at);
  const states = (member, ticked) => Object.fromEntries(memberSteps(view, member, ticked).map((step) => [step.stage, step.state]));
  const dev = view.team.find((member) => member.slackId === "U0DEV");
  const shown = states(dev, ["tor", "closure", "testing"]);
  assert.deepEqual([shown.tor, shown.closure, shown.testing, shown.implementation], ["not-eligible", "pm-only", "allowed", "open"], "what is ticked replaces what is stored");
  assert.equal(states({ role: null, stages: ["tor"] }).tor, "no-role");
});

// --- the documents ---------------------------------------------------------------

// A repository client that fails the test's expectation if anything is asked of it.
const untouched = () => {
  const requests = [];
  return { requests, client: { owner: "o", repo: "r", request: async (method, path) => { requests.push(`${method} ${path}`); throw new Error("no request was expected"); } } };
};
const RUN = { ok: true, command: "node --test", stdout: "# tests 1\n# pass 1\n# fail 0\n", stderr: "" };
const UAT = { tor: "## Scope\n\n- IS-001 Create tasks\n", srs: "", testCases: "### TC-001 Create\n\nRequirements: FR-001\nTest: a.test.mjs\n", defects: "", run: RUN };
const row = (text) => `| Item | Result | Evidence | Note |\n| --- | --- | --- | --- |\n${text}\n`;

test("an item with two results, or one nobody asked for, stops the UAT report", () => {
  assert.deepEqual(validateUat({ ...UAT, report: row("| IS-001 | met | TC-001 | |") }).errors, []);
  assert.deepEqual(validateUat({ ...UAT, report: row("| IS-001 | met | TC-001 | |\n| IS-001 | not met | | Broken. |") }).errors, ["IS-001 has more than one result"]);
  assert.deepEqual(validateUat({ ...UAT, report: row("| IS-001 | met | TC-001 | |\n| AC-009 | met | TC-001 | |") }).errors, ["AC-009 is not an in-scope TOR item or an SRS acceptance criterion"]);
});

test("a missing test run blocks UAT, and only an open Critical defect does", () => {
  const report = row("| IS-001 | met | TC-001 | |");
  assert.deepEqual(validateUat({ ...UAT, report, run: undefined }).errors, ["the approved tests do not pass at UAT"]);
  const defect = (severity, status) => validateUat({ ...UAT, report, defects: `### D-001 Lost task\n\nSeverity: ${severity}\nStatus: ${status}\n` }).errors;
  assert.deepEqual(defect("critical", "closed"), []);
  assert.deepEqual(defect("major", "open"), []);
  assert.deepEqual(defect("critical", "open"), ["D-001 is an open Critical defect; it blocks UAT"]);
});

test("result rows are read with or without outer bars, and other tables are left out", () => {
  assert.deepEqual(parseUatResults("IS-001 | Met | TC-001, TC-002\n| FB-001 | met | TC-001 | |\n| IS-002 | met |\n"), [{ item: "IS-001", result: "met", evidence: ["TC-001", "TC-002"], note: "" }]);
  assert.deepEqual(parseUatResults(null), []);
});

test("the report's summary is cut at a sentence, and an empty one stays empty", () => {
  const report = (summary) => `# UAT report\n\n## Summary\n\n${summary}\n\n## Results\n`;
  const sentence = `${"a".repeat(98)}.`;
  assert.equal(reportSummary(report(`${sentence} ${"b".repeat(100)}`), 150), sentence);
  assert.equal(reportSummary(report("c".repeat(200)), 150), `${"c".repeat(149)}…`);
  assert.equal(reportSummary(report("d".repeat(150)), 150), "d".repeat(150));
  assert.equal(reportSummary("# UAT report\n\n## Summary\n\n## Results\n\nrows\n"), "");
});

test("a UAT report that fails its checks sends nothing to GitHub", async () => {
  const { client, requests } = untouched();
  await assert.rejects(() => openUatPullRequest(client, { projectId: "demo", baseBranch: "main", stamp: "s", ...UAT, report: "" }), { message: "Refusing to open the UAT pull request: no UAT result for IS-001" });
  assert.deepEqual(requests, []);
});

test("a TOR draft is refused while the project's own TOR is not open for drafting", async () => {
  const requests = [];
  const yaml = "id: demo\nstatus: active\ntor:\n  path: docs/tor.md\n  status: approved\n";
  const client = {
    owner: "o",
    repo: "r",
    async request(method, path) {
      requests.push(method);
      if (path === "/repos/o/r") return { default_branch: "main" };
      return { type: "file", encoding: "base64", content: Buffer.from(yaml).toString("base64") };
    },
  };
  await assert.rejects(() => openTorDraft(client, { projectId: "demo", stamp: "s", baseBranch: "main", tor: "", analysis: "", elicitationLog: "" }), { message: "TOR is not open for drafting" });
  assert.deepEqual([...new Set(requests)], ["GET"], "nothing is written");
});

test("a grant for another project does not open this project's TOR", async () => {
  const fixture = (name) => readFile(new URL(`../fixtures/test/p1-intake-complete/${name}`, import.meta.url), "utf8");
  const writes = [];
  const client = { owner: "o", repo: "r", async request(method) { if (method !== "GET") writes.push(method); return []; } };
  const input = { projectId: "demo", stamp: "s", baseBranch: "main", tor: await fixture("tor.md"), analysis: await fixture("tor-analysis.md"), elicitationLog: await fixture("tor-elicitation-log.md") };
  await assert.rejects(() => openTorDraft(client, { ...input, grant: { agent: "tor", projectId: "other", branchPrefix: "tor/other/" } }), /the frozen TOR must not be modified/);
  assert.deepEqual(writes, []);
});
