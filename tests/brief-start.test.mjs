// Owner, 2026-12-06 (plan #347): a project of the UI/UX or the Prototype
// workflow starts from a brief. This file checks what is particular to a
// brief: its title, its project file, and which agent is started for it.
// Making the project (the Setup step) is checked in tests/project-start.test.mjs.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { BRIEF_WORKFLOWS, briefProjectYaml, briefTitle, projectIdFrom, startsFromBrief } from "../lib/brief-start.mjs";
import { dispatchSpecificationInbound, projectIdFromThread, renderThreadProjectBinding, routeFor } from "../lib/orchestrator.mjs";
import { projectCreatedRecord } from "../lib/project-setup-slack.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";
import { approvableStages, definitionOf, startsWithDesigner, WORKFLOW_DEFINITIONS } from "../lib/workflows.mjs";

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
  // Owner, 2026-12-10: the UI/UX model test's workflows start from a brief too.
  assert.deepEqual([...BRIEF_WORKFLOWS], ["uiux-v1", "uiux", "prototype", "uiux-test-deepseek", "uiux-test-muse-spark", "uiux-test-muse-ember", "uiux-test-haiku"]);
  assert.deepEqual([startsFromBrief("uiux-v1"), startsFromBrief("uiux"), startsFromBrief("prototype"), startsFromBrief("iso"), startsFromBrief("debug")], [true, true, true, false, false]);
});

const BRIEF_RECORD = { sha256: "a".repeat(64), receivedAt: "2026-12-06T10:00:00.000Z", receivedFrom: "slack:T:U", source: "Slack message" };

test("a project that starts from a brief starts its first step only when that step reads the brief", () => {
  // Prototype's build does not start from a brief yet: no agent takes it.
  const prototype = parseSimpleYaml(briefProjectYaml({ projectId: "demo", title: "Demo", definition: "prototype", brief: BRIEF_RECORD }));
  assert.equal(definitionOf(prototype).key, "prototype");
  assert.equal(routeFor(prototype)?.agent ?? null, null);
  assert.deepEqual({ agent: dispatchSpecificationInbound({ projectState: prototype, text: "go" }).agent, prompt: dispatchSpecificationInbound({ projectState: prototype, text: "go" }).prompt }, { agent: null, prompt: null });
  // Without the marker, a Prototype project would be sent to its first step.
  assert.equal(routeFor(parseSimpleYaml("id: demo\nworkflowDefinition: prototype\n")).agent, "implementation");
  assert.deepEqual(approvableStages("prototype"), ["implementation", "testing"]);

  // Owner, 2026-12-08: the UI/UX workflow is Setup, SRS, UI/UX design,
  // Release, Closure. Its SRS (the web design specification) reads the brief,
  // so it starts at once; a new project records the revision it follows.
  const yaml = briefProjectYaml({ projectId: "demo", title: "Demo", definition: "uiux", brief: BRIEF_RECORD });
  assert.match(yaml, /^workflowDefinition: uiux\nworkflowRevision: 2\nstartsFrom: brief$/m);
  assert.doesNotMatch(briefProjectYaml({ projectId: "demo", title: "Demo", definition: "prototype", brief: BRIEF_RECORD }), /workflowRevision/);
  const uiux = parseSimpleYaml(yaml);
  assert.deepEqual({ key: definitionOf(uiux).key, revision: definitionOf(uiux).revision, briefFirst: definitionOf(uiux).briefFirst }, { key: "uiux", revision: 2, briefFirst: true });
  assert.deepEqual(routeFor(uiux), { phase: "setup", step: "specification", agent: "specification", stage: "srs" });
  assert.equal(dispatchSpecificationInbound({ projectState: uiux, text: "go" }).agent, "specification", "a message in its thread reaches its step");
  assert.deepEqual(routeFor({ ...uiux, srs: { status: "approved" } }), { phase: "specification", step: "uiux", agent: "uiux", stage: "uiux" }, "after the SRS is approved, the uiux agent builds the screens");
  assert.equal(routeFor({ ...uiux, srs: { status: "approved" }, uiux: { status: "approved" } }).agent, "release");
  assert.equal(routeFor({ ...uiux, srs: { status: "approved" }, uiux: { status: "approved" }, release: { status: "approved" } }).agent, "closure");
  assert.deepEqual(WORKFLOW_DEFINITIONS.uiux.phases, ["srs", "uiux", "release", "closure"]);
  assert.deepEqual(approvableStages("uiux"), ["srs", "uiux", "release", "closure"]);
  assert.deepEqual(definitionOf(uiux).phases.map((phase) => phase.agent), ["specification", "uiux", "release", "closure"]);

  // A UI/UX project made before revision 2 records no revision: it keeps the
  // first revision, which waits at UI/UX design, drawn in Figma by the
  // designer (lib/design-runs.mjs), which no agent runs.
  const earlier = parseSimpleYaml(yaml.replace("workflowRevision: 2\n", ""));
  assert.deepEqual({ revision: definitionOf(earlier).revision, briefFirst: definitionOf(earlier).briefFirst }, { revision: 1, briefFirst: false });
  assert.deepEqual(definitionOf(earlier).phases.map((phase) => [phase.id, phase.agent]), [["uiux", null], ["release", "release"], ["closure", "closure"]]);
  assert.deepEqual(routeFor(earlier), { phase: "setup", step: "uiux", agent: null, stage: "uiux" });
  assert.equal(dispatchSpecificationInbound({ projectState: earlier, text: "go" }).agent, null);
  assert.equal(routeFor({ ...earlier, uiux: { status: "approved" } }).agent, "release", "after the design is approved, Release starts");

  // Owner, 2026-12-09: UI/UX v1 is that first revision, offered beside v2 as
  // a workflow of its own. Its project records no revision, and Setup starts
  // the designer instead of an agent (lib/workflows.mjs startsWithDesigner).
  const v1Yaml = briefProjectYaml({ projectId: "demo", title: "Demo", definition: "uiux-v1", brief: BRIEF_RECORD });
  assert.match(v1Yaml, /^workflowDefinition: uiux-v1\nstartsFrom: brief$/m);
  const v1 = parseSimpleYaml(v1Yaml);
  assert.deepEqual({ key: definitionOf(v1).key, title: definitionOf(v1).title, revision: definitionOf(v1).revision, briefFirst: definitionOf(v1).briefFirst }, { key: "uiux-v1", title: "UI/UX v1 (Claude routine)", revision: 1, briefFirst: false });
  assert.deepEqual(definitionOf(v1).phases.map((phase) => [phase.id, phase.agent]), [["uiux", null], ["release", "release"], ["closure", "closure"]]);
  assert.deepEqual(routeFor(v1), { phase: "setup", step: "uiux", agent: null, stage: "uiux" });
  assert.equal(dispatchSpecificationInbound({ projectState: v1, text: "go" }).agent, null, "the designer, not an agent, works on it");
  assert.equal(routeFor({ ...v1, uiux: { status: "approved" } }).agent, "release");
  assert.deepEqual(approvableStages("uiux-v1"), ["uiux", "release", "closure"]);
  assert.deepEqual(["uiux-v1", "uiux", "prototype", "iso", "debug", "nothing"].map(startsWithDesigner), [true, false, false, false, false, false]);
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

test("in Slack, Start for these workflows saves the brief and starts the first step only when it reads the brief", async () => {
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const start = source.slice(source.indexOf("if (startsFromBrief(step.definition) && about) {"), source.indexOf("// A definition with no Start yet never gets here"));
  assert.match(start, /await setupProject\(\{ origin, home, definition: step\.definition, projectId: name\.projectId, title, input: \{ text, source, ref \}, by:/);
  assert.match(start, /await suggestProjectId\(\{ origin, home, wanted: projectIdFrom\(title\) \}\)/, "a taken name gets a number added");
  assert.match(start, /const designFirst = startsWithDesigner\(step\.definition\);/);
  assert.match(start, /const firstStep = !designFirst && WORKFLOW_DEFINITIONS\[step\.definition\]\.briefFirst === true \? stepById\(done\.first \?\? ""\) : null;/, "only a first step that reads the brief is started");
  // Owner, 2026-12-09: UI/UX v1 starts the designer instead of a first step.
  assert.match(start, /if \(designFirst\) await startDesigner\(\{ teamId: ctx\.slack\.teamId, channelId: ctx\.slack\.channelId, threadTs, userId: action\.user\.id, post \}, done\.projectId\);/);
  assert.match(start, /if \(first\) \{\s*await startFirstStep\(/);
  assert.equal(/launchDebug|startPhaseAgent|startDesignRun/.test(start), false, "nothing else is started");
  assert.match(start, /Press Start to try again\./);
  // Who may start is asked before, as for every onboarding click.
  const handler = source.slice(source.indexOf("async function handleOnboarding"), source.indexOf("if (startsFromBrief(step.definition) && about) {"));
  assert.match(handler, /const mayCreate = await mayAct\(where, "project\.create"\);/);
  // Owner, 2026-12-08 (D-01): a typed message goes on to the step that runs
  // (on the UI/UX workflow: SRS, UI/UX design, Release, Closure); on a step no
  // agent runs it gets the project's help instead of "still to be decided".
  const branch = source.slice(source.indexOf('if (projectState?.startsFrom === "brief" && projectId && !routeFor(projectState)?.agent) {'));
  assert.ok(branch.length > 0, "the brief branch stops only where no agent runs");
  assert.match(branch, /^[^]{0,900}await answerHelp\(ctx, message\);[^]{0,600}return null;/);
  assert.doesNotMatch(source, /is still to be decided, so nothing starts from a message here yet/);
});
