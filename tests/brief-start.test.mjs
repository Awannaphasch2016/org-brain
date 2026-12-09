// Owner, 2026-12-06 (plan #347): a project of the UI/UX or the Prototype
// workflow starts from a brief. This file checks what is particular to a
// brief: its title, its project file, and that no agent is started for it.
// Making the project (the Setup step) is checked in tests/project-start.test.mjs.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { BRIEF_WORKFLOWS, briefProjectYaml, briefTitle, projectIdFrom, startsFromBrief } from "../lib/brief-start.mjs";
import { dispatchSpecificationInbound, projectIdFromThread, renderThreadProjectBinding, routeFor } from "../lib/orchestrator.mjs";
import { projectCreatedRecord } from "../lib/project-setup-slack.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";
import { approvableStages, definitionOf, WORKFLOW_DEFINITIONS } from "../lib/workflows.mjs";

const OWNER = "U0CFRUV378D";
const BRIEF = "# Booking page for a barber\n\nCustomers pick a time. The barber sees the day's list.\n";

test("the brief's title names the project, and the id is made from it", () => {
  assert.equal(briefTitle(BRIEF), "Booking page for a barber");
  assert.equal(briefTitle("Some words first.\n\n## The **real** title\nMore."), "The real title", "the first heading wins over the first line");
  assert.equal(briefTitle("  A plain first line  \nsecond"), "A plain first line");
  assert.equal(briefTitle(""), "");
  assert.equal(briefTitle(`# ${"x".repeat(200)}`).length, 80);
  assert.equal(projectIdFrom("Booking page for a barber"), "booking-page-for-a-barber");
  assert.equal(projectIdFrom("  Café & Bar: v2!  "), "cafe-bar-v2");
  assert.equal(projectIdFrom("ระบบจองคิว"), "project", "a title with nothing usable still gives an id");
  assert.equal(projectIdFrom(""), "project");
  // Cut between words, not inside one (live 9 Dec, #381 W5).
  assert.equal(projectIdFrom("a page that lists today's clinic appointments"), "a-page-that-lists-today-s-clinic");
  assert.ok(projectIdFrom("x".repeat(60)).length === 40, "one long word is still cut at 40");
  assert.ok(/^[a-z0-9][a-z0-9-]*$/.test(projectIdFrom("-- 9 lives --")));
  assert.ok(projectIdFrom("a very long title ".repeat(10)).length <= 40);
  assert.doesNotMatch(projectIdFrom("a very long title ".repeat(10)), /-$/);
  assert.deepEqual([...BRIEF_WORKFLOWS], ["uiux", "prototype"]);
  assert.deepEqual([startsFromBrief("uiux"), startsFromBrief("prototype"), startsFromBrief("iso"), startsFromBrief("debug")], [true, true, false, false]);
});

test("no agent is started for a project that starts from a brief", () => {
  for (const definition of ["uiux", "prototype"]) {
    const project = parseSimpleYaml(briefProjectYaml({ projectId: "demo", title: "Demo", definition, brief: { sha256: "a".repeat(64), receivedAt: "2026-12-06T10:00:00.000Z", receivedFrom: "slack:T:U", source: "Slack message" } }));
    assert.equal(definitionOf(project).key, definition);
    assert.equal(routeFor(project)?.agent ?? null, null, definition);
    assert.deepEqual({ agent: dispatchSpecificationInbound({ projectState: project, text: "go" }).agent, prompt: dispatchSpecificationInbound({ projectState: project, text: "go" }).prompt }, { agent: null, prompt: null });
  }
  // A UI/UX project waits at its first step, UI/UX design, which no agent runs:
  // the designer draws it (lib/design-runs.mjs). Prototype's build does not start from a brief yet.
  const uiux = parseSimpleYaml(briefProjectYaml({ projectId: "demo", title: "Demo", definition: "uiux", brief: { sha256: "a".repeat(64), receivedAt: "2026-12-06T10:00:00.000Z", receivedFrom: "slack:T:U", source: "Slack message" } }));
  assert.deepEqual(routeFor(uiux), { phase: "setup", step: "uiux", agent: null, stage: "uiux" });
  assert.equal(routeFor({ ...uiux, uiux: { status: "approved" } }).agent, "release", "after the design is approved, Release starts");
  // Without the marker, a Prototype project would be sent to its first step.
  assert.equal(routeFor(parseSimpleYaml("id: demo\nworkflowDefinition: prototype\n")).agent, "implementation");
  // The UI/UX workflow: design, hand-over, closure.
  assert.deepEqual(WORKFLOW_DEFINITIONS.uiux.phases, ["uiux", "release", "closure"]);
  assert.deepEqual(approvableStages("uiux"), ["uiux", "release", "closure"]);
  assert.deepEqual(approvableStages("prototype"), ["implementation", "testing"]);
});

test("the thread says what was made and that nothing else started, and stays tied to the project", () => {
  const binding = renderThreadProjectBinding({ projectId: "booking-page-for-a-barber", threadTs: "1.0", agent: null, sessionId: null });
  const record = projectCreatedRecord({ projectId: "booking-page-for-a-barber", title: "Booking page for a barber", workflow: "Prototype", repo: "example-org/booking-page-for-a-barber", url: "https://github.com/example-org/booking-page-for-a-barber", userId: OWNER, input: { kind: "brief", label: "brief", path: "projects/booking-page-for-a-barber/docs/brief.md" }, first: null, binding });
  const shown = record.blocks[0].text.text;
  assert.match(shown, new RegExp(`^:white_check_mark: \\*Booking page for a barber\\* · \`booking-page-for-a-barber\` · Prototype workflow · created by <@${OWNER}>\\.`));
  assert.match(shown, /Repository: <https:\/\/github\.com\/example-org\/booking-page-for-a-barber\|example-org\/booking-page-for-a-barber>\. The brief is saved there, unchanged, as `projects\/booking-page-for-a-barber\/docs\/brief\.md`\./);
  assert.match(shown, /Setup is complete\. Nothing else has started: how the Prototype workflow goes on from a brief is not built yet\.$/);
  assert.doesNotMatch(shown, /```/, "the record that ties the thread to the project is not shown");
  assert.equal(projectIdFromThread([{ text: record.text }]), "booking-page-for-a-barber");
});

test("in Slack, Start for these workflows saves the brief and starts no agent, and a later message starts none either", async () => {
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const start = source.slice(source.indexOf("if (startsFromBrief(step.definition) && about) {"), source.indexOf("// A definition with no Start yet never gets here"));
  assert.match(start, /await setupProject\(\{ origin, home, definition: step\.definition, projectId: name\.projectId, title, input: \{ text, source, ref \}, by:/);
  assert.match(start, /await suggestProjectId\(\{ origin, home, wanted: projectIdFrom\(title\) \}\)/, "a taken name gets a number added");
  assert.equal(/startFirstStep|launchDebug|startPhaseAgent|runPhaseWork/.test(start), false, "no agent is started");
  assert.match(start, /Press Start to try again\./);
  // Who may start is asked before, as for every onboarding click.
  const handler = source.slice(source.indexOf("async function handleOnboarding"), source.indexOf("if (startsFromBrief(step.definition) && about) {"));
  assert.match(handler, /const mayCreate = await mayAct\(where, "project\.create"\);/);
  // Owner, 2026-12-08 (D-01): a typed message goes on to Release or Closure
  // when one runs; on the design step it gets the project's help instead of
  // "still to be decided".
  const branch = source.slice(source.indexOf('if (projectState?.startsFrom === "brief" && projectId && !routeFor(projectState)?.agent) {'));
  assert.ok(branch.length > 0, "the brief branch stops only where no agent runs");
  assert.match(branch, /^[^]{0,900}await answerHelp\(ctx, message\);[^]{0,600}return null;/);
  assert.doesNotMatch(source, /is still to be decided, so nothing starts from a message here yet/);
});
