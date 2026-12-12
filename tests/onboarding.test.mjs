// CD-043 (owner, 2026-12-05): a request becomes a project through its
// workflow definition's onboarding: a proposal in a dropdown with Continue,
// then the definition's own step, ending at Start. Nothing exists before Start.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { definitionsFor, isDefinitionAvailable, isDefinitionOffered, namedDefinition, ONBOARDING, proposeDefinition, requestFrom } from "../lib/onboarding.mjs";
import { ACTIONS, choiceCard, chosenRecord, onboardingAction, pendingOnboarding, readThread, startedRecord, stepCard } from "../lib/onboarding-slack.mjs";
import { WORKFLOW_DEFINITIONS } from "../lib/workflows.mjs";

function elements(card, blockId) {
  return card.blocks.find((block) => block.block_id === blockId)?.elements ?? [];
}
function click(element, extra = {}) {
  return { actionId: element.action_id, value: element.value, ...extra };
}

test("every workflow definition has an onboarding, and Debug is offered to admins only", () => {
  assert.deepEqual(Object.keys(ONBOARDING).sort(), Object.keys(WORKFLOW_DEFINITIONS).sort());
  // Owner, 2026-12-09: both UI/UX workflows are offered, v1 first.
  assert.deepEqual(definitionsFor().map((definition) => definition.key), ["iso", "uiux-v1", "uiux", "prototype"]);
  assert.deepEqual(definitionsFor().map((definition) => definition.title), ["ISO", "UI/UX v1 (Claude routine)", "UI/UX v2 (Eve)", "Prototype"]);
  // Owner, 2026-12-10: the UI/UX model test's workflows are offered to admins only.
  assert.deepEqual(definitionsFor({ admin: true }).map((definition) => definition.key), ["iso", "uiux-v1", "uiux", "prototype", "uiux-test-deepseek", "uiux-test-muse-spark", "uiux-test-muse-ember", "uiux-test-haiku", "debug"]);
  assert.equal(isDefinitionOffered("debug"), false);
  assert.equal(isDefinitionOffered("debug", { admin: true }), true);
  assert.equal(isDefinitionOffered("nothing", { admin: true }), false);
  for (const about of Object.values(ONBOARDING)) assert.match(about.start, /^Start /);
});

test("naming the workflow in the message skips the proposal; a passing mention of one does not", () => {
  assert.equal(namedDefinition("<@U0BOT> Prototype: a booking page for a barber"), "prototype");
  assert.equal(namedDefinition("<@U0BOT> ISO workflow - new project, TOR attached"), "iso");
  assert.equal(namedDefinition("<@U0BOT> please use the prototype workflow for this"), "prototype");
  assert.equal(namedDefinition("<@U0BOT> new project, workflow: iso"), "iso");
  assert.equal(namedDefinition("<@U0BOT> debug workflow"), "debug");
  assert.equal(namedDefinition("<@U0BOT> uiux-v1: a booking page for a barber"), "uiux-v1", "the longer key is matched first");
  assert.equal(namedDefinition("<@U0BOT> new project, workflow: uiux-v1"), "uiux-v1");
  assert.equal(namedDefinition("<@U0BOT> use the uiux workflow"), "uiux");
  assert.equal(namedDefinition("<@U0BOT> build a prototype of a booking page"), null);
  assert.equal(namedDefinition("<@U0BOT> our ISO certificate needs a tracker"), null);
  assert.equal(namedDefinition("<@U0BOT> new project"), null);
  assert.equal(namedDefinition(""), null);
});

test("the proposal follows what the message carries, says why, and is empty when nothing points anywhere", () => {
  assert.deepEqual(proposeDefinition({ text: "<@U0BOT> new project", hasFile: true }), { key: "iso", reason: "your message has a file attached, which looks like terms of reference" });
  assert.equal(proposeDefinition({ text: "New project. The TOR is below." }).key, "iso");
  // Owner, 2026-12-10: words that point to a workflow win over an attached
  // file, which may be a UI/UX or Prototype brief. A file with no other hint
  // still proposes ISO.
  assert.deepEqual(proposeDefinition({ text: "<@U0BOT> new UI/UX project", hasFile: true }), { key: "uiux-v1", reason: "your message asks for screens or flows" });
  assert.deepEqual(proposeDefinition({ text: "<@U0BOT> new UI/UX project with Eve", hasFile: true }), { key: "uiux", reason: "your message asks for screens or flows, designed by Eve agents" });
  assert.deepEqual(proposeDefinition({ text: "<@U0BOT> a quick demo of a booking page", hasFile: true }), { key: "prototype", reason: "your message asks for something quick to try" });
  assert.equal(proposeDefinition({ text: "<@U0BOT> debug the build", hasFile: true, admin: true }).key, "debug");
  assert.deepEqual(proposeDefinition({ text: "<@U0BOT>", hasFile: true }), { key: "iso", reason: "your message has a file attached, which looks like terms of reference" });
  assert.deepEqual(proposeDefinition({ text: "<@U0BOT> here is our TOR", hasFile: true }), { key: "iso", reason: "your message mentions terms of reference" });
  // Owner, 2026-12-06: Prototype and UI/UX start from a brief, so both are proposed.
  assert.deepEqual(proposeDefinition({ text: "a quick demo of a booking page" }), { key: "prototype", reason: "your message asks for something quick to try" });
  // Owner, 2026-12-09: screens are offered UI/UX v1, unless the message names
  // Eve or v2; the person may choose the other in the dropdown.
  assert.deepEqual(proposeDefinition({ text: "we need UI/UX for the booking flow" }), { key: "uiux-v1", reason: "your message asks for screens or flows" });
  assert.equal(proposeDefinition({ text: "wireframes for a prototype" }).key, "uiux-v1");
  assert.deepEqual(proposeDefinition({ text: "UI/UX v2 for the booking flow" }), { key: "uiux", reason: "your message asks for screens or flows, designed by Eve agents" });
  assert.equal(proposeDefinition({ text: "screen designs by Eve, please" }).key, "uiux");
  // Debug is proposed to an admin only; anyone else gets the next best match or nothing.
  assert.equal(proposeDefinition({ text: "debug the build", admin: true }).key, "debug");
  assert.deepEqual(proposeDefinition({ text: "debug the build" }), { key: null, reason: null });
  assert.deepEqual(proposeDefinition({ text: "we need an inventory system" }), { key: null, reason: null });
});

test("the choice card is a dropdown that can be typed in, with Continue carrying what is selected", () => {
  const proposed = choiceCard({ chosen: "iso", reason: "your message mentions terms of reference", admin: false });
  const [select, proceed] = elements(proposed, "onboard_choice");
  assert.equal(select.type, "static_select", "Slack filters a static select as the person types");
  assert.deepEqual(select.options.map((option) => option.value), ["iso", "uiux-v1", "uiux", "prototype"]);
  assert.equal(select.initial_option.value, "iso");
  assert.equal(proceed.text.text, "Continue");
  assert.deepEqual(onboardingAction(click(proceed)), { kind: "continue", definition: "iso" });
  assert.match(proposed.text, /I suggest \*ISO\*, because your message mentions terms of reference/);

  // Nothing proposed: nothing is selected, and Continue carries no choice.
  const open = choiceCard({ admin: true });
  const [openSelect, openProceed] = elements(open, "onboard_choice");
  assert.equal(openSelect.initial_option, undefined);
  assert.deepEqual(openSelect.options.map((option) => option.value), ["iso", "uiux-v1", "uiux", "prototype", "uiux-test-deepseek", "uiux-test-muse-spark", "uiux-test-muse-ember", "uiux-test-haiku", "debug"]);
  assert.deepEqual(onboardingAction(click(openProceed)), { kind: "continue", definition: null });

  // Picking an option rewrites the card, so Continue then carries it.
  assert.deepEqual(onboardingAction({ actionId: ACTIONS.pick, selectedOptionValue: "prototype" }), { kind: "pick", definition: "prototype" });
  const picked = choiceCard({ chosen: "prototype", admin: true });
  assert.deepEqual(onboardingAction(click(elements(picked, "onboard_choice")[1])), { kind: "continue", definition: "prototype" });
  // A definition the person may not choose is never shown as selected.
  assert.equal(elements(choiceCard({ chosen: "debug", admin: false }), "onboard_choice")[0].initial_option, undefined);
  // Slack allows 75 characters in an option; nothing is cut off.
  for (const option of openSelect.options) assert.equal(option.description.text, ONBOARDING[option.value].short);
  for (const about of Object.values(ONBOARDING)) assert.ok(about.short.length <= 75);
});

test("the UI/UX and Prototype workflows start from a brief; each UI/UX version says how it starts, Prototype that nothing is built yet", () => {
  // Owner, 2026-12-06: the brief is the starting input. Owner, 2026-12-08:
  // a UI/UX project starts with its SRS, the web design specification.
  // Owner, 2026-12-09: UI/UX v1 starts the designer instead.
  const starts = {
    "uiux-v1": /Start creates the project's repository, saves the brief in it, and starts the designer, which draws the screens in Figma from the brief\. The approval card, with the Figma link, is posted in this thread when the design is ready\. Nothing exists until then\./,
    uiux: /Start creates the project's repository, saves the brief in it, and starts the SRS: the agent writes the web design specification from the brief, has independent graders score it, and sends it to this thread for your approval\. Once you approve it, the screens are designed and graded the same way, then imported into Figma, and their approval card comes with the Figma link\. Nothing exists until then\./,
    prototype: /Start creates the project's repository and saves the brief in it\. Nothing is built yet: how this workflow goes on from a brief is still to be decided\. Nothing exists until then\./,
  };
  for (const definition of ["uiux-v1", "uiux", "prototype"]) {
    assert.equal(isDefinitionAvailable(definition), true);
    assert.doesNotMatch(definitionsFor().find((entry) => entry.key === definition).title, /not available/);
    const card = stepCard({ definition });
    const [start] = elements(card, "onboard_step");
    assert.equal(start.text.text, "Start");
    assert.deepEqual(onboardingAction(click(start)), { kind: "start", definition, source: null });
    assert.match(card.blocks[0].text.text, /A brief: .+ as text in this thread or as a \.md or \.txt file\./);
    assert.match(card.blocks[0].text.text, starts[definition]);
    assert.equal(pendingOnboarding([card]), true);
  }
  assert.equal(isDefinitionAvailable("iso"), true);
});

test("each definition's step says what it needs and ends at Start", () => {
  for (const definition of ["iso"]) {
    const card = stepCard({ definition });
    const [start] = elements(card, "onboard_step");
    assert.equal(start.text.text, "Start");
    assert.deepEqual(onboardingAction(click(start)), { kind: "start", definition, source: null });
    assert.ok(card.text.includes(ONBOARDING[definition].needs));
    assert.match(JSON.stringify(card.blocks), /Nothing exists until then/);
  }
  // Debug asks for the project to copy; Start carries it once it is picked.
  const sources = [{ key: "alpha" }, { key: "beta" }];
  const [select, start] = elements(stepCard({ definition: "debug", sources }), "onboard_step");
  assert.deepEqual(select.options.map((option) => option.value), ["alpha", "beta"]);
  assert.deepEqual(onboardingAction(click(start)), { kind: "start", definition: "debug", source: null });
  assert.deepEqual(onboardingAction({ actionId: ACTIONS.source, selectedOptionValue: "beta" }), { kind: "source", source: "beta" });
  const chosen = stepCard({ definition: "debug", sources, source: "beta" });
  assert.deepEqual(onboardingAction(click(elements(chosen, "onboard_step")[1])), { kind: "start", definition: "debug", source: "beta" });
  // A source that is not on the list is not carried.
  assert.deepEqual(onboardingAction(click(elements(stepCard({ definition: "debug", sources, source: "gamma" }), "onboard_step")[1])), { kind: "start", definition: "debug", source: null });
  const none = stepCard({ definition: "debug", sources: [] });
  assert.equal(elements(none, "onboard_step").length, 0);
  assert.match(none.text, /no project to copy yet/);
});

test("an answered card becomes one line with nothing to click, and other clicks are not onboarding", () => {
  for (const record of [chosenRecord({ definition: "iso", userId: "U1" }), startedRecord({ definition: "debug", userId: "U1", source: "alpha" })]) {
    assert.ok(record.blocks.every((block) => block.type === "context"));
    assert.equal(pendingOnboarding([record]), false);
    assert.match(record.text, /<@U1>/);
  }
  assert.match(startedRecord({ definition: "debug", userId: "U1", source: "alpha" }).text, /from `alpha`/);
  assert.equal(pendingOnboarding([choiceCard({})]), true);
  assert.equal(pendingOnboarding([stepCard({ definition: "iso" })]), true);
  assert.equal(onboardingAction({ actionId: "gate_approve", value: "{}" }), null);
  assert.equal(onboardingAction({ actionId: ACTIONS.start, value: "not json" }), null);
  assert.equal(onboardingAction({ actionId: ACTIONS.start, value: JSON.stringify({ definition: "made-up" }) }), null);
  assert.equal(onboardingAction(null), null);
});

test("the request is what people wrote in the thread before Start, without the app's own messages", async () => {
  const pages = [
    { ok: true, messages: [{ ts: "1.0", text: "<@U0BOT> new project", files: [{ id: "F1", name: "tor.md", size: 10, url_private_download: "https://files.slack.com/a" }] }, { ts: "1.1", text: "Which workflow?", bot_id: "B1" }], response_metadata: { next_cursor: "next" } },
    { ok: true, messages: [{ ts: "1.2", text: "It must work on phones." }, { ts: "1.3", text: "card", subtype: "bot_message" }] },
  ];
  const asked = [];
  const thread = await readThread(async (method, body) => (asked.push([method, body.cursor ?? null]), pages.shift()), { channelId: "C1", threadTs: "1.0" });
  assert.deepEqual(asked, [["conversations.replies", null], ["conversations.replies", "next"]]);
  assert.deepEqual(thread.map((message) => message.isBot), [false, true, false, true]);
  const request = requestFrom(thread);
  assert.equal(request.text, "new project\n\nIt must work on phones.");
  assert.deepEqual(request.files, [{ id: "F1", name: "tor.md", size: 10, url: "https://files.slack.com/a" }]);
  assert.deepEqual(requestFrom([]), { text: "", files: [] });
  assert.deepEqual(await readThread(async () => ({ ok: false }), { channelId: "C1", threadTs: "1.0" }), []);
});

test("the Slack entry point creates nothing before Start", async () => {
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const message = source.slice(source.indexOf("async onMessage("), source.indexOf("onMessageEdited()"));
  // A new request only opens the setup's cards; the project is made by a click on Create project.
  assert.ok(!message.includes("setupProject("), "a message does not create a project");
  assert.ok(!message.includes("startPhaseAgent("), "a message for a new project starts no agent");
  assert.match(message, /projectSetup\.open\(/);
  assert.match(message, /choiceCard\(/);
  assert.match(message, /stepCard\(/);
  const clicks = source.slice(source.indexOf("async function handleOnboarding("), source.indexOf("// The bot token is resolved only"));
  // The person's permission is asked before anything, and each launch follows the card's replacement.
  assert.ok(clicks.indexOf('mayAct(where, "project.create")') < clicks.indexOf("reviseRecord("));
  // The project is made only by createFromSetup, which Create project calls after the name is checked again.
  const create = source.slice(source.indexOf("case SETUP.create: {"), source.indexOf("default:", source.indexOf("case SETUP.create: {")));
  assert.ok(create.indexOf("setupBlocker(view)") < create.indexOf("createFromSetup("));
  assert.ok(create.indexOf("createPlan(ctx, view, me, step.name)") < create.indexOf("createFromSetup("));
  assert.ok(clicks.indexOf('startedRecord({ definition: "debug"') < clicks.indexOf("launchDebug(at"));
});
