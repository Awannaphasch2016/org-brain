import { test } from "node:test";
import assert from "node:assert/strict";
import { checkDerivatives, checkParameterText, exportedNames, findListCopies, numberOf, stepLists } from "./check-derivatives.mjs";
import { STEP_KEYS } from "../lib/phases.mjs";
import { AGENT_STAGE } from "../lib/agent-stage.mjs";

test("plan W2-4: the repository has no drift in its derived lists, declarations and skill parameters", async () => {
  const result = await checkDerivatives();
  assert.deepEqual(result, { lists: [], declarations: [], parameters: [] });
});

test("the web's step keys and the phase-agent-to-stage map are derived from lib/phases.mjs with their former values", () => {
  assert.deepEqual(STEP_KEYS, { tor: "tor", "project-plan": "plan", srs: "srs", architecture: "arc", planning: "iss", implementation: "bld", testing: "tst", uat: "uat", release: "rel", closure: "cls" });
  assert.equal(STEP_KEYS.uiux, undefined, "UI/UX design keeps its stage as its key");
  assert.deepEqual(AGENT_STAGE, { tor: "tor", "project-planner": "project-plan", specification: "srs", architecture: "architecture", planning: "planning", implementation: "implementation", tester: "testing", acceptance: "uat", release: "release", closure: "closure" });
});

test("a hand-copied step list is found, as an array, a key map or a title list; prose and per-step data are not", async () => {
  const lists = await stepLists();
  const copies = (text) => lists.flatMap((list) => findListCopies(text, list).map(({ line }) => `${list.name}:${line}`));
  assert.ok(copies('const A = ["tor", "project-plan", "srs", "architecture", "planning", "implementation", "testing", "uat", "release", "closure"];').length);
  assert.ok(copies('const K = Object.freeze({ tor: "tor", "project-plan": "plan", srs: "srs", architecture: "arc", planning: "iss", implementation: "bld", testing: "tst", uat: "uat", release: "rel", closure: "cls" });').includes("PHASES.id:1"));
  assert.ok(copies('const M = { tor: "tor", "project-planner": "project-plan", specification: "srs", architecture: "architecture", planning: "planning", implementation: "implementation", tester: "testing", acceptance: "uat", release: "release", closure: "closure" };').includes("PHASES.agent:1"));
  assert.ok(copies('{ "steps": [\n "TOR",\n "Project plan",\n "Requirements (SRS)",\n "Architecture",\n "Feature-issue plan",\n "Build",\n "Testing",\n "User acceptance (UAT)",\n "Release",\n "Closure"\n] }').includes("PHASES.title:2"));
  assert.deepEqual(copies("The tor step comes first; then project-plan, srs, architecture, planning, implementation, testing, uat, release and closure follow."), []);
  assert.deepEqual(copies('{ tor: 6, "project-planner": 6, specification: 15, architecture: 15, planning: 8, implementation: 18, tester: 20, acceptance: 8, release: 6, closure: 5 }'), []);
  assert.deepEqual(copies('["tor", "project-plan", "srs"]'), [], "a part of the list is not a copy of it");
});

test("exported names: declarations, export lists, re-exports and types", () => {
  const { names, star } = exportedNames(["export const A = 1;", "export async function b() {}", "export { c, d as e };", "export type T = string;", 'export * from "./x.mjs";', "// export const Z = 1;"].join("\n"));
  assert.deepEqual([...names].sort(), ["A", "b", "c", "e"]);
  assert.deepEqual(star, ["./x.mjs"]);
  assert.deepEqual([...exportedNames("export declare const A: number;\nexport function b(): void;\nexport interface I {}").names].sort(), ["A", "b"]);
});

test("a number in skill text that differs from the code's value is drift; reworded text is noticed", () => {
  const rule = { file: "SKILL.md", checks: [{ pattern: /for at most (\w+) rounds/g, equals: 3, source: "LOOP_DEFAULTS.maxRounds" }] };
  assert.deepEqual(checkParameterText("Revise for at most three rounds.", rule), []);
  assert.deepEqual(checkParameterText("Revise for at most 3 rounds.", rule), []);
  assert.match(checkParameterText("Revise for at most 5 rounds.", rule)[0], /says "for at most 5 rounds", but LOOP_DEFAULTS.maxRounds is 3/);
  assert.match(checkParameterText("Revise until done.", rule)[0], /no longer says/);
  assert.equal(numberOf("Three"), 3);
  assert.equal(numberOf("many"), null);
});
