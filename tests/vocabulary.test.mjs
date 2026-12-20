import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { UNKNOWN, VOCABULARY, isWord, parseWord, valuesOf, vocabularyTypeScript } from "../lib/vocabulary.mjs";
import { VOCABULARY_FILE, vocabularyFile, vocabularyFileIntact } from "../lib/vocabulary-file.mjs";
import { evidenceState } from "../lib/web-goals.mjs";
import { GATE_ACTIONS as PERMISSION_GATE_ACTIONS } from "../lib/permissions.mjs";
import { COMMAND_ACTIONS, RETIREMENT_KINDS } from "../lib/platform-schema.mjs";

const schema = readFileSync(new URL("../lib/platform-schema.mjs", import.meta.url), "utf8");

// The last CHECK list the schema gives a column: migrations append newer lists,
// so the last one is the one in force.
function lastList(pattern) {
  const matches = [...schema.matchAll(pattern)];
  assert.ok(matches.length > 0, `no CHECK list matches ${pattern}`);
  return [...matches.at(-1)[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
}

const known = (name) => valuesOf(name).filter((value) => value !== UNKNOWN);

test("every set is closed, frozen and ends with unknown exactly once", () => {
  for (const [name, set] of Object.entries(VOCABULARY)) {
    assert.ok(Object.isFrozen(set.values), name);
    assert.equal(set.values.at(-1), UNKNOWN, name);
    assert.equal(set.values.filter((value) => value === UNKNOWN).length, 1, name);
    assert.equal(new Set(set.values).size, set.values.length, `${name} has a duplicate`);
    assert.ok(set.description.length > 0, `${name} has no description`);
  }
});

test("a word nobody recognises parses as unknown, never as a guess", () => {
  assert.equal(parseWord("gateCardState", "decided"), "decided");
  assert.equal(parseWord("gateCardState", "decidedish"), UNKNOWN);
  assert.equal(parseWord("gateDecision", ""), UNKNOWN);
  assert.equal(parseWord("gateDecision", null), UNKNOWN);
  assert.equal(parseWord("stopReason", undefined), UNKNOWN);
  assert.equal(isWord("judgment", "cannot_judge"), true);
  assert.equal(isWord("judgment", "ok"), false);
  assert.throws(() => valuesOf("noSuchSet"));
});

// Drift: the database's CHECK lists and the vocabulary must name the same words.
test("gate card states match the schema", () => {
  assert.deepEqual(known("gateCardState"), lastList(/state text not null default 'open' check \(state in \(([^)]*)\)\)/g));
});

test("phase agent run statuses match the schema", () => {
  assert.deepEqual(known("stepRunStatus"), lastList(/(?:status text not null default 'started'|step_runs_status_check) check \(status in \(('started', 'inputs-read', 'questions'[^)]*)\)\)/g));
});

test("design run statuses match the schema", () => {
  assert.deepEqual(known("designRunStatus"), lastList(/design_runs_status_check check \(status in \(([^)]*)\)\)/g));
});

test("job roles match the schema", () => {
  assert.deepEqual(known("jobRole"), lastList(/role text not null check \(role in \(([^)]*)\)\)/g));
});

test("delegable actions match the schema", () => {
  assert.deepEqual(known("grantAction"), lastList(/agent_grants_actions_check check \(cardinality\(actions\) > 0 and actions <@ array\[([^\]]*)\]/g));
});

// W1-3 (owner, 19 Dec 2026): the acted-for record's closed sets.
test("acted-for record kinds, actors, channels, authorities, outcomes and effect states match the schema", () => {
  assert.deepEqual(known("actedForKind"), lastList(/kind text not null check \(kind in \(('decision'[^)]*)\)\)/g));
  assert.deepEqual(known("actorKind"), lastList(/(?:actor_kind text not null|acted_for_records_actor_kind_check) check \(actor_kind in \(([^)]*)\)\)/g));
  assert.deepEqual(known("actedForChannel"), lastList(/(?:channel text not null|acted_for_records_channel_check) check \(channel in \(('web'[^)]*)\)\)/g));
  assert.deepEqual(known("actedForAuthority"), lastList(/authority text not null check \(authority in \(([^)]*)\)\)/g));
  assert.deepEqual(known("actedForOutcome"), lastList(/outcome text not null check \(outcome in \(([^)]*)\)\)/g));
  assert.deepEqual(known("effectState"), lastList(/effect_state text check \(effect_state in \(([^)]*)\)\)/g));
  // Every control record's action and every command's action may be stored
  // (plan W2-5, migration 051), and nothing else.
  assert.deepEqual(lastList(/(?:action text not null|acted_for_records_action_check) check \(action in \(([^)]*)\)\)/g), [...known("grantAction"), ...COMMAND_ACTIONS]);
  assert.deepEqual(lastList(/retirements_kind_check check \(kind in \(([^)]*)\)\)/g), [...RETIREMENT_KINDS]);
});

// W1-4 (owner-approved plan, 19 Dec 2026): the obligation's closed sets.
test("obligation kinds, discharger kinds and states match the schema", () => {
  assert.deepEqual(known("obligationKind"), lastList(/obligations_kind_check check \(kind in \(([^)]*)\)\)/g));
  assert.deepEqual(known("dischargerKind"), lastList(/discharger_kind text not null check \(discharger_kind in \(([^)]*)\)\)/g));
  assert.deepEqual(known("obligationState"), lastList(/obligations_state_check check \(state in \(([^)]*)\)\)/g));
  assert.deepEqual(known("obligationState"), lastList(/obligation_events_state_check check \(state in \(([^)]*)\)\)/g));
});

test("gate actions match the permission table", () => {
  assert.deepEqual([...known("gateAction")].sort(), Object.keys(PERMISSION_GATE_ACTIONS).sort());
});

test("the generated TypeScript declares one union per set, unknown included", () => {
  const ts = vocabularyTypeScript();
  for (const name of Object.keys(VOCABULARY)) {
    const type = name[0].toUpperCase() + name.slice(1);
    assert.match(ts, new RegExp(`export type ${type} = [^;]*"unknown";`), name);
  }
  assert.match(ts, /export const GATE_CARD_STATE_VALUES = \["open","decided","replaced","unknown"\] as const;/);
});

// W1-1: the sets Org Brain UI hand-wrote before it imported the generated file.
test("goal kinds and evidence types match the schema", () => {
  assert.deepEqual(known("goalKind"), lastList(/kind text not null check \(kind in \(('capability'[^)]*)\)\)/g));
  assert.deepEqual(known("evidenceType"), lastList(/type text not null check \(type in \(('run_result'[^)]*)\)\)/g));
});

test("every evidence state the goals view gives is declared", () => {
  const at = (minute) => `2026-12-20T00:0${minute}:00Z`;
  const states = [
    evidenceState(null, null),
    evidenceState({ at: at(2) }, { verdict: "verified", at: at(1) }),
    evidenceState(null, { verdict: "verified", at: at(1) }),
    evidenceState(null, { verdict: "rejected", at: at(1) }),
  ];
  assert.deepEqual(states, known("evidenceState"));
});

test("every step state the web API assigns is declared", () => {
  const source = readFileSync(new URL("../lib/web-api.mjs", import.meta.url), "utf8");
  const assigned = [...source.matchAll(/step\??\.state = "([a-z_]+)"/g)].map((match) => match[1]);
  assert.ok(assigned.includes("recording_blocked"));
  for (const state of assigned) assert.ok(isWord("webStepState", state), state);
});

test("the generated file is committed as generated, and catches a hand edit", () => {
  const committed = readFileSync(new URL(`../${VOCABULARY_FILE}`, import.meta.url), "utf8");
  assert.equal(committed, vocabularyFile());
  assert.equal(vocabularyFileIntact(committed), true);
  assert.equal(vocabularyFileIntact(committed.replace('"decided"', '"done"')), false);
  assert.equal(vocabularyFileIntact(committed.replace(/sha256 of everything below this line: [0-9a-f]+/, "")), false);
  assert.match(committed, /export function parseWord<N extends VocabularyName>/);
});
