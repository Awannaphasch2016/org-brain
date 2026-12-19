// Owner, 19 Dec 2026 (pilot): control records (lib/control-records.mjs).
// One record per controlled action, in four parts that only make sense
// together: authority, responsibility, access, execution. These rules join
// the parts and run against every record, as the vocabulary drift tests do,
// so a new record that leaves one part out, or contradicts another, fails.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { DELEGABLE_ACTIONS as GIVEN, GATE_DECISION_ACTIONS, SETUP_ACTION } from "../lib/agent-delegation.mjs";
import { CONTROL_RECORDS, DELEGABLE_ACTIONS, EXECUTED_BY, PERSON_OF_RECORD, holdersOf, isNamedForStep, isNewProjectsOnly, isPersonOnlyLimited, recordOf } from "../lib/control-records.mjs";
import { PERSON_ONLY, agentAuthority } from "../lib/delegation-controls.mjs";
import { GATE_ACTIONS, PERMISSIONS } from "../lib/permissions.mjs";
import { continuePhaseSession, startPhaseAgent } from "../lib/phase-hop.mjs";
import { CLOSED_NETWORK } from "../lib/run-config.mjs";
import { VOCABULARY, UNKNOWN } from "../lib/vocabulary.mjs";
import { missingValues } from "../lib/acted-for.mjs";
import { OCCURRENCE_CARRIES } from "../lib/control-records.mjs";
import { delegate, inputOfRow, take, world } from "./acted-for-harness.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const records = Object.entries(CONTROL_RECORDS);
const read = (path) => readFileSync(join(ROOT, path), "utf8");

function filesUnder(dir, keep = () => true) {
  const out = [];
  for (const name of readdirSync(join(ROOT, dir))) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const path = join(dir, name);
    if (statSync(join(ROOT, path)).isDirectory()) out.push(...filesUnder(path, keep));
    else if (keep(path)) out.push(path);
  }
  return out;
}

test("the pilot holds a record for every action a delegate agent can be given, and only those", () => {
  assert.ok(records.length > 0);
  for (const [action, record] of records) assert.equal(record.authority.delegable, true, `${action}: the pilot covers delegable actions only`);
  assert.deepEqual([...GIVEN], [...DELEGABLE_ACTIONS], "lib/agent-delegation.mjs takes DELEGABLE_ACTIONS from the records");
  assert.deepEqual([...DELEGABLE_ACTIONS], records.filter(([, record]) => record.authority.delegable === true).map(([action]) => action));
});

test("every record has the four parts, each with its fields", () => {
  for (const [action, record] of records) {
    // The four parts, and what each occurrence (an acted-for record, W1-3) carries.
    assert.deepEqual(Object.keys(record).sort(), ["access", "authority", "execution", "occurrence", "responsibility"], action);
    assert.deepEqual(Object.keys(record.occurrence).sort(), ["carries", "reasonRequiredFor", "subject"], action);
    // Who holds the permission is read from the catalogue, never copied.
    assert.deepEqual(Object.keys(record.authority).sort(), ["delegable", "limits", "permission"], `${action}: authority names no holders of its own`);
    assert.deepEqual(Object.keys(record.authority.limits).sort(), ["onlyNewProjects", "personOnlySteps"], action);
    assert.deepEqual(Object.keys(record.responsibility).sort(), ["deciderIsNotProducer", "personOfRecord", "producedBy"], action);
    assert.deepEqual(Object.keys(record.access).sort(), ["effectTools", "needs", "routes"], action);
    assert.deepEqual(Object.keys(record.execution).sort(), ["by", "code", "effect", "guard", "precondition"], action);
    assert.ok(Object.isFrozen(record) && Object.isFrozen(record.authority.limits) && Object.isFrozen(record.access.routes), `${action}: frozen`);
  }
});

test("authority: every record's permission exists in the catalogue, and its holders come from there", () => {
  for (const [action, record] of records) {
    assert.ok(Object.hasOwn(PERMISSIONS, record.authority.permission), `${action}: ${record.authority.permission} is not in lib/permissions.mjs`);
    assert.equal(record.authority.permission, action, `${action}: a record is keyed by its permission`);
    const holders = holdersOf(action);
    const permission = PERMISSIONS[action];
    assert.equal(holders.scope, permission.scope);
    assert.equal(holders.roleAction, permission.roleAction === true);
    if (Object.values(GATE_ACTIONS).includes(action)) assert.deepEqual(holders, { scope: permission.scope, roles: [], roleAction: false, namedForStep: true }, `${action}: decided by the people named for the step`);
    else assert.deepEqual(holders.roles, [...permission.roles]);
  }
  assert.equal(holdersOf("no.such"), null);
  assert.equal(recordOf("no.such"), null);
});

test("authority: every delegable permission's scope fits what a grant can name", () => {
  // A grant names one project of the organisation (with steps) or every new
  // project. A project action fits the first; an organisation action fits
  // only as an action on a project that does not exist yet; a platform
  // action fits neither.
  for (const [action, record] of records.filter(([, entry]) => entry.authority.delegable)) {
    const scope = PERMISSIONS[record.authority.permission].scope;
    assert.notEqual(scope, "platform", `${action}: a platform action cannot be delegated`);
    if (scope === "organization") assert.equal(record.authority.limits.onlyNewProjects, true, `${action}: an organisation action is delegable only for new projects`);
    if (scope === "project") assert.equal(record.authority.limits.onlyNewProjects, false, `${action}: a project action is granted on a project`);
    // Only a step can be decided by a person only, so only an action taken on a step is limited by it.
    if (record.authority.limits.personOnlySteps) assert.equal(holdersOf(action).namedForStep, true, `${action}: person-only steps limit gate decisions`);
  }
});

test("authority: the code reads the limits from the records", () => {
  assert.equal(SETUP_ACTION, "project.create");
  assert.deepEqual(DELEGABLE_ACTIONS.filter(isNewProjectsOnly), [SETUP_ACTION]);
  assert.deepEqual([...GATE_DECISION_ACTIONS], DELEGABLE_ACTIONS.filter(isNamedForStep));
  assert.deepEqual([...GATE_DECISION_ACTIONS].sort(), [...new Set(Object.values(GATE_ACTIONS))].sort());
  assert.deepEqual(DELEGABLE_ACTIONS.filter(isPersonOnlyLimited).sort(), [...GATE_DECISION_ACTIONS].sort());
});

test("authority: the check at each use refuses a person-only step exactly for the records limited by it", async () => {
  // A store where every step is marked "decided by a person only" and no
  // organisation is known: an action not limited by it falls through to the
  // grant check, which refuses it for another reason.
  const store = {
    delegationPause: async () => ({ paused: false }),
    delegationPausesOf: async () => [],
    projectByKey: async () => ({ id: "p1", key: "demo" }),
    isPersonOnly: async () => true,
    organizationById: async () => null,
  };
  const agent = { id: "a1", org_id: "o1" };
  for (const [action, record] of records) {
    const decided = await agentAuthority(store, agent, { action, projectKey: "demo", phase: "architecture", identity: { provider: "agent", externalId: "a1" } });
    assert.equal(decided.allowed, false, action);
    assert.equal(decided.code === PERSON_ONLY, record.authority.limits.personOnlySteps, `${action}: person_only ${record.authority.limits.personOnlySteps ? "expected" : "not expected"}`);
  }
});

test("records, DELEGABLE_ACTIONS and the vocabulary's grant actions agree", () => {
  assert.deepEqual(VOCABULARY.grantAction.values.filter((value) => value !== UNKNOWN), [...DELEGABLE_ACTIONS]);
});

test("responsibility: every delegable record names its person of record", () => {
  for (const [action, record] of records.filter(([, entry]) => entry.authority.delegable)) {
    assert.equal(record.responsibility.personOfRecord, PERSON_OF_RECORD, `${action}: the person who gave the grant answers for it`);
    if (record.responsibility.deciderIsNotProducer) assert.match(String(record.responsibility.producedBy), /phase agent/, `${action}: the producer it is kept apart from is named`);
  }
  // Every gate decision is about work a phase agent produced, which it may not decide.
  for (const action of GATE_DECISION_ACTIONS) assert.equal(CONTROL_RECORDS[action].responsibility.deciderIsNotProducer, true, action);
});

test("access: the actor sends every action through a karant.ai route a delegate agent may call", () => {
  const web = read("agents/specification/agent/channels/web.ts");
  const agentRunKinds = web.match(/\(\["check", "retry", "answer"\] as const\)\.map\(\(kind\) =>\s*POST\(`\/eve\/v1\/web\/agent\/projects\/:id\/runs\/\$\{kind\}`/);
  for (const [action, record] of records) {
    assert.ok(record.access.needs.length > 0, `${action}: says what the actor needs`);
    assert.ok(record.access.routes.length > 0, `${action}: names its route`);
    for (const route of record.access.routes) {
      const [method, path] = route.split(" ");
      assert.match(path, /^\/web\/agent\//, `${action}: ${route} is a delegate agent route`);
      const served = `/eve/v1${path.replace(":project", ":id")}`;
      const kind = served.match(/\/runs\/(check|retry|answer)$/)?.[1];
      if (kind) assert.ok(agentRunKinds, `${action}: the delegate agent's run routes are served`);
      else assert.ok(web.includes(`${method}("${served}"`), `${action}: ${route} is served in agents/specification/agent/channels/web.ts`);
    }
  }
});

test("execution: every effect is carried out by karant.ai, and the decider holds no tool that has it", () => {
  for (const [action, record] of records) {
    assert.ok(record.execution.effect, `${action}: names its effect`);
    assert.equal(record.execution.by, EXECUTED_BY, `${action}: karant.ai carries out the effect`);
    assert.deepEqual([...record.access.effectTools], [], `${action}: the actor needs no tool of its own to have the effect`);
    assert.ok(record.execution.precondition, `${action}: names the precondition its code checks`);
  }
});

test("execution: every record's code and named guard exist, and the guard is exported", async () => {
  for (const [action, record] of records) {
    for (const part of record.execution.code.split(", ")) {
      const [file, name] = part.split(" ");
      assert.ok(existsSync(join(ROOT, file)), `${action}: ${file} exists`);
      assert.ok(read(file).includes(name.split(".")[0]), `${action}: ${name} is in ${file}`);
    }
    const { module, name } = record.execution.guard;
    const loaded = await import(new URL(`../lib/${module.replace(/^\.\//, "")}`, import.meta.url));
    assert.equal(typeof loaded[name], "function", `${action}: the guard ${name} is exported by lib/${module.slice(2)}`);
  }
  assert.equal(CONTROL_RECORDS["phase.approve"].execution.guard.name, "assertMergeAuthorized");
});

// Responsibility rule: a phase agent never decides its own gate. A delegate
// agent's request names no run, and a key is not linked to any run, so the
// check cannot be made per request. What holds instead: no phase agent run
// can hold or use a delegate agent key.
test("responsibility: no phase agent run is given a delegate agent key", async () => {
  assert.ok(records.some(([, record]) => record.responsibility.deciderIsNotProducer), "the rule applies to some record");
  // 1. Nothing a phase agent is built from or started by names a key.
  const marker = /kag_|KARANT_AGENT_KEY|x-agent-key|X-Agent-Key|x-agent-scope/i;
  const code = (path) => /\.(m?[jt]s|json|md|ya?ml)$/.test(path);
  const sources = [...filesUnder("agents", code), ...filesUnder("harness", code), "lib/phase-hop.mjs", "lib/phase-actor.mjs", "lib/orchestrator.mjs", "lib/gate-chain.mjs", "lib/run-config.mjs"];
  for (const path of sources) assert.doesNotMatch(read(path), marker, `${path} must not hold or pass a delegate agent key`);
  // 2. Every phase agent sandbox is closed to the network, so a session
  //    cannot reach karant.ai's API, key or not.
  assert.equal(CLOSED_NETWORK, "deny-all");
  const sandboxes = filesUnder("agents", (path) => path.endsWith("/sandbox/sandbox.ts"));
  assert.ok(sandboxes.length > 0);
  for (const path of sandboxes) assert.match(read(path), /networkPolicy: "deny-all"|networkPolicy: CLOSED_NETWORK|defineParentSandbox\(\)/, `${path}: a closed network`);
  // 3. Starting or continuing a phase agent session sends only its message
  //    and the person it acts for, even when the platform's environment holds a key.
  const key = `kag_00000000-0000-0000-0000-000000000000_${"k".repeat(43)}`;
  const env = { VERCEL_URL: "example.test", KARANT_AGENT_KEY: key };
  const sent = [];
  const fetchImpl = async (url, init) => {
    sent.push(JSON.stringify({ url, headers: init.headers, body: init.body }));
    return { ok: true, json: async () => ({ sessionId: "s1" }) };
  };
  const auth = { authorization: "Bearer platform-oidc" };
  await startPhaseAgent({ agent: "architecture", message: "Project demo.", actor: null, env, fetchImpl, auth });
  await continuePhaseSession({ agent: "architecture", sessionId: "s1", message: "go on", actor: null, env, fetchImpl, auth });
  assert.equal(sent.length, 2);
  for (const request of sent) assert.ok(!request.includes(key) && !/kag_|x-agent-key/i.test(request), "a phase agent session never receives a delegate agent key");
  assert.deepEqual(Object.keys(JSON.parse(JSON.parse(sent[0]).body)), ["message"]);
});

// W1-3 (owner, 19 Dec 2026): the cross-dimension rule. Each record says what
// every occurrence carries; for every record, the code that carries the
// action out writes an acted-for record with all of it, by a person and by a
// delegate agent (each action here can be taken by both).
test("occurrence: every record asks for the same values, and a delegate agent's reason on every gate decision", () => {
  for (const [action, record] of records) {
    assert.deepEqual(record.occurrence.carries, [...OCCURRENCE_CARRIES], action);
    assert.ok(record.occurrence.subject.length > 0, `${action}: names its subject`);
    for (const kind of record.occurrence.reasonRequiredFor) assert.ok(VOCABULARY.actorKind.values.includes(kind) && kind !== UNKNOWN, `${action}: ${kind}`);
    assert.equal(record.occurrence.reasonRequiredFor.includes("delegate_agent"), Object.values(GATE_ACTIONS).includes(action), `${action}: a reason exactly for the gate decisions`);
  }
});

test("occurrence: for every record, the code carrying it out writes an acted-for record with every value it asks for", async () => {
  const w = await world();
  const d = await delegate(w);
  for (const [action, record] of records) {
    for (const by of ["person", "delegate_agent"]) {
      const before = Number((await w.db.query("select coalesce(max(seq), 0) as n from acted_for_records", [])).rows[0].n);
      const { answer } = await take({ w, d }, action, by);
      assert.ok(answer.status < 300, `${action} by ${by}: ${JSON.stringify(answer.body)}`);
      const rows = (await w.db.query("select * from acted_for_records where seq > $1 and kind = 'decision' order by seq", [before])).rows;
      assert.equal(rows.length, 1, `${action} by ${by}: one record`);
      assert.equal(rows[0].action, action);
      assert.equal(rows[0].actor_kind, by);
      assert.deepEqual(missingValues(record, inputOfRow(rows[0])), [], `${action} by ${by}`);
    }
  }
});
