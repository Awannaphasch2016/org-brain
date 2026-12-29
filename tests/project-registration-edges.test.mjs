// What the platform records, on bad input and failures: a new project
// (lib/project-registration.mjs), a run event (lib/obs.mjs) and the SQL of a
// grader calibration (lib/calibration-sql.mjs). Fakes only, no database.
import assert from "node:assert/strict";
import test from "node:test";
import { calibrationSql, labelSql, literal, ROLE_SWITCH, verdictRow } from "../lib/calibration-sql.mjs";
import { defaultEventSink, emit, errorFields, redactSecrets, runEvent, setEventSink } from "../lib/obs.mjs";
import { organisationAt, projectHome } from "../lib/project-registration.mjs";

const ORG = { id: "org-1", name: "Example" };
const GITHUB = { account: "example-gh", installation_ref: "42" };
const PLACE = { kind: "slack", workspaceId: "T1", channelId: "C1" };

// A store that keeps every write, in order. claimSetup finds no team.
function fakeStore({ organization = ORG, inWorkspace = [], github = GITHUB, projects = [], project = {} } = {}) {
  const writes = [];
  return {
    writes,
    organizationForPlace: async () => organization,
    organizationsInWorkspace: async () => inWorkspace,
    integration: async () => github,
    projectsByKey: async (key) => projects.filter((entry) => entry.key === key),
    claimSetup: async () => null,
    createProject: async (row) => {
      writes.push(["createProject", row.key, row.repository]);
      return { id: "p-1", key: row.key, repository: row.repository, created_by: row.createdBy, ...project };
    },
    assignRole: async (row) => void writes.push(["assignRole", row]),
    audit: async (row) => void writes.push(["audit", row.action, row.target, row.detail]),
  };
}

test("without a channel, a workspace answers only when it has exactly one organisation", async () => {
  const place = { kind: "slack", workspaceId: "T1" };
  assert.deepEqual(await organisationAt(fakeStore({ organization: null, inWorkspace: [ORG] }), place), { organization: ORG, github: GITHUB });
  await assert.rejects(organisationAt(fakeStore({ organization: null, inWorkspace: [ORG, { id: "org-2" }] }), place), /^Error: This workspace has more than one organisation/);
  await assert.rejects(organisationAt(fakeStore({ organization: null }), place), /^Error: This place is not connected to an organisation/);
  // An unknown channel is refused, never answered by its workspace.
  await assert.rejects(organisationAt(fakeStore({ organization: null, inWorkspace: [ORG] }), PLACE), /^Error: This place is not connected to an organisation/);
  await assert.rejects(organisationAt(fakeStore({ organization: null, inWorkspace: [ORG] }), undefined), /^Error: This place is not connected to an organisation/);
});

test("a GitHub connection without its account or its installation makes no project", async () => {
  for (const github of [null, { account: "example-gh" }, { installation_ref: "42" }]) {
    await assert.rejects(organisationAt(fakeStore({ github }), PLACE), /^Error: Example has no GitHub organisation connected/);
  }
});

test("a repository that could not be made records nothing", async () => {
  const store = fakeStore();
  const create = async () => {
    throw new Error("GitHub said no");
  };
  const home = await projectHome({}, store, { place: PLACE, definition: "iso", actorUserId: "u-1", create });
  await assert.rejects(home.create("demo"), { message: "GitHub said no" });
  assert.deepEqual(store.writes, []);
});

test("a project already recorded in another repository is refused before any role or audit entry", async () => {
  const store = fakeStore({ project: { repository: "example-gh/older" } });
  const home = await projectHome({}, store, { place: PLACE, definition: "iso", actorUserId: "u-1" });
  await assert.rejects(home.record("demo", "example-gh/demo"), { message: "demo is already recorded in example-gh/older" });
  assert.deepEqual(store.writes, [["createProject", "demo", "example-gh/demo"]]);
  // GitHub names ignore case, so another spelling is the same repository.
  const same = await projectHome({}, fakeStore({ project: { repository: "Example-GH/Demo" } }), { place: PLACE, definition: "iso" });
  assert.equal((await same.record("demo", "example-gh/demo")).repository, "Example-GH/Demo");
});

test("only the person who started the project becomes its first member", async () => {
  const recorded = async (actorUserId, project) => {
    const store = fakeStore({ project });
    await (await projectHome({}, store, { place: PLACE, definition: "iso", actorUserId })).record("demo", "example-gh/demo");
    return store.writes.slice(1);
  };
  const audit = ["audit", "project.create", "demo", "iso in example-gh/demo"];
  assert.deepEqual(await recorded("u-1"), [["assignRole", { userId: "u-1", role: "project_member", orgId: "org-1", projectId: "p-1" }], audit]);
  assert.deepEqual(await recorded("u-2", { created_by: "u-1" }), [audit]);
  assert.deepEqual(await recorded(null), [audit]);
});

test("a project id is free only when no organisation has it and GitHub has no such repository", async () => {
  const store = fakeStore({ projects: [{ key: "mine", org_id: "org-1" }, { key: "theirs", org_id: "org-2" }] });
  const asked = [];
  const state = async (_origin, id) => {
    asked.push(id);
    return id === "taken" ? "used" : "none";
  };
  const home = await projectHome({}, store, { place: PLACE, definition: "iso", state });
  assert.deepEqual(await home.available("theirs"), { ok: false, reason: "project id already exists" });
  assert.deepEqual(asked, [], "GitHub is not asked about an id that is recorded");
  assert.deepEqual(await home.available("taken"), { ok: false, reason: "example-gh already has a repository named taken" });
  assert.deepEqual(await home.available("fresh"), { ok: true });
  assert.deepEqual([await home.owns("mine"), await home.owns("theirs"), await home.owns("fresh")], [true, false, false]);
  assert.deepEqual([await home.unrecorded("theirs"), await home.unrecorded("fresh")], [false, true]);
});

// --- run events ---------------------------------------------------------------

test("every known secret shape is removed, and ordinary text is left alone", () => {
  const tail = "a1B2c3D4e5F6g7H8";
  for (const secret of [`ghs_${tail}`, `ghp_${tail}`, `github_pat_${tail}`, `xoxb-${tail}`, `sk-or-v1-${tail}`, `Bearer ${tail}`]) {
    assert.equal(redactSecrets(`before ${secret} after ${secret}`), "before [redacted] after [redacted]", secret.slice(0, 6));
  }
  assert.equal(redactSecrets("the task-list of sk-1 and the Bearer role"), "the task-list of sk-1 and the Bearer role");
});

test("a number that is missing or not a number is stored as null, and zero stays zero", () => {
  const { inputTokens, outputTokens, costUsd, durationMs, round } = runEvent({ inputTokens: 0, outputTokens: "", costUsd: "0.25", durationMs: NaN, round: "two" });
  assert.deepEqual({ inputTokens, outputTokens, costUsd, durationMs, round }, { inputTokens: 0, outputTokens: null, costUsd: 0.25, durationMs: null, round: null });
});

test("an error in any shape gives a type and a message, with secrets removed", () => {
  assert.deepEqual(errorFields(null), { errorType: "", errorMessage: "" });
  assert.deepEqual(errorFields(new TypeError("bad ghs_abcdefghijklmnop")), { errorType: "TypeError", errorMessage: "bad [redacted]" });
  assert.deepEqual(errorFields({ type: "refused", detail: { status: 403 } }), { errorType: "refused", errorMessage: '{"status":403}' });
  const circular = {};
  circular.self = circular;
  assert.deepEqual(errorFields(circular), { errorType: "", errorMessage: "[object Object]" });
  const { errorType, errorMessage } = runEvent({ errorType: "timeout", errorMessage: "no answer" });
  assert.deepEqual({ errorType, errorMessage }, { errorType: "timeout", errorMessage: "no answer" });
});

test("a store that fails is reported in the log with the event's name, and the caller goes on", async () => {
  const { log, error } = console;
  const lines = [];
  const errors = [];
  console.log = (line) => lines.push(line);
  console.error = (line) => errors.push(line);
  const recordRunEvent = async () => {
    throw new Error("database down");
  };
  setEventSink(defaultEventSink({ store: { recordRunEvent } }));
  try {
    assert.equal(await emit({ kind: "turn", name: "turn.settled" }), undefined);
  } finally {
    setEventSink(null);
    Object.assign(console, { log, error });
  }
  assert.deepEqual(errors, ["[run-event] not stored: turn turn.settled: database down"]);
  assert.equal(lines.length, 1);
  assert.equal(JSON.parse(lines[0]).name, "turn.settled", "the log has the event although the database has not");
});

// --- calibration SQL ------------------------------------------------------------

test("values become SQL literals that cannot end their own quotes", () => {
  assert.equal(literal("it's'; drop table x; --"), "'it''s''; drop table x; --'");
  assert.equal(literal({ reason: "it's" }), `'{"reason":"it''s"}'::jsonb`);
  assert.equal(literal([]), "'[]'::jsonb");
  assert.equal(literal(new Date("2026-12-20T10:00:00Z")), "'2026-12-20T10:00:00.000Z'::timestamptz");
  assert.deepEqual([undefined, null, false, true, 0, -1.5, ""].map(literal), ["null", "null", "false", "true", "0", "-1.5", "''"]);
  for (const value of [NaN, Infinity]) assert.throws(() => literal(value), { message: `not a finite number: ${value}` });
  assert.throws(() => literal("a\u0000b"), { message: "text with a NUL character cannot be recorded" });
});

test("a verdict row keeps only its table's columns and its own id", () => {
  const row = verdictRow({ id: "v-1", item_id: "i-1", verdict: "pass", repeat: 0, extra: "dropped" });
  assert.equal(row.id, "v-1");
  assert.equal(row.repeat, 0);
  assert.equal(row.model, null);
  assert.deepEqual(row.detail, {});
  assert.equal(Object.hasOwn(row, "extra"), false);
  const [first, second] = [verdictRow({}), verdictRow({})];
  assert.match(first.id, /^[0-9a-f-]{36}$/);
  assert.notEqual(first.id, second.id);
});

test("a file starts with the role switch, then only comments and inserts, whatever a comment holds", () => {
  const statements = (sql) => sql.split("\n").filter((line) => line && !line.startsWith("-- "));
  assert.deepEqual(statements(labelSql([])), [ROLE_SWITCH]);
  // A line break would end the comment and run what follows it.
  assert.deepEqual(statements(labelSql([], { comments: ["note\nreset role;\r\ndrop table x;"] })), [ROLE_SWITCH]);
  const sql = calibrationSql({ calibration: { id: "c-1", grader: "srs-verifier\nreset role;", fingerprint: "f" }, verdicts: [verdictRow({ id: "v-1", calibration_run_id: "c-1" })] });
  assert.equal(sql.split("\n")[0], ROLE_SWITCH);
  assert.ok(sql.split("\n")[1].startsWith("-- Calibration of srs-verifier reset role; at fingerprint f "));
  // The run's row comes first: its verdicts name it.
  assert.deepEqual([...sql.matchAll(/^insert into (\w+)/gm)].map((match) => match[1]), ["grader_calibrations", "calibration_verdicts"]);
});
