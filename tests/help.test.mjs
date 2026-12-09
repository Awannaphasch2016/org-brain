// Owner, 2026-12-07 (plan #347): "@karant.ai /help" is answered with fixed
// text chosen by where it was written. No agent decides what the person
// meant, and only the person who asked sees the answer.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { isHelpRequest, projectHelp, setupHelp, STEP_HELP, topLevelHelp } from "../lib/help.mjs";
import { PHASES } from "../lib/phases.mjs";

test("a message asks for help only when it addresses the app and contains /help", () => {
  assert.equal(isHelpRequest("<@U0APP> /help", { mentioned: true }), true);
  assert.equal(isHelpRequest("<@U0APP>  /HELP please", { mentioned: true }), true);
  assert.equal(isHelpRequest("<@U0APP> /help.", { mentioned: true }), true);
  // A mention typed as plain text, not picked from Slack's list, still counts.
  assert.equal(isHelpRequest("@karant.ai /help"), true);
  assert.equal(isHelpRequest("@karant /help"), true);
  // Not addressed to the app, or not the command.
  assert.equal(isHelpRequest("/help"), false);
  assert.equal(isHelpRequest("can someone /help me"), false);
  assert.equal(isHelpRequest("<@U0APP> help", { mentioned: true }), false, "the word alone goes on to the step's agent, as before");
  assert.equal(isHelpRequest("<@U0APP> see https://example.com/help", { mentioned: true }), false);
  assert.equal(isHelpRequest("<@U0APP> /helpful", { mentioned: true }), false);
  assert.equal(isHelpRequest("", { mentioned: true }), false);
  assert.equal(isHelpRequest(null), false);
});

test("at the top level, help says what this person can do here", () => {
  const workflows = [{ title: "ISO", summary: "Every phase, each with your approval." }, { title: "UI/UX", summary: "Only the UI/UX design, from a brief." }];
  const pm = topLevelHelp({ organization: "Example Org", role: "pm", admin: true, canStart: true, workflows });
  assert.match(pm, /^\*karant\.ai help · top level of this channel\*\nYou are PM and organization admin of Example Org\./);
  assert.match(pm, /• \*Start a project:\* mention me with what you want built, .*Mention me alone for the menu\. A question starts nothing\./);
  assert.match(pm, /• \*Workflows:\* ISO: Every phase, each with your approval\. UI\/UX: Only the UI\/UX design, from a brief\./);
  assert.match(pm, /Organization settings/);
  assert.match(pm, /• \*Inside a project's thread,\* `@karant\.ai \/help` explains that project's current step\.$/);
  const dev = topLevelHelp({ organization: "Example Org", role: "dev", admin: false, canStart: false });
  assert.match(dev, /You are Dev of Example Org\./);
  assert.match(dev, /your role does not include that\. Ask an organization admin\./);
  assert.doesNotMatch(dev, /Organization settings/);
  assert.match(topLevelHelp({ organization: "Example Org" }), /You are a member without a role yet of Example Org\./);
});

test("in a setup's thread, help names the step and who may answer it", () => {
  const mine = setupHelp({ step: "team", starter: "U1", asker: "U1" });
  assert.match(mine, /This setup is at step 4 of 5, Team and approvals\./);
  assert.match(mine, /Only you can answer its cards, because you started it\./);
  assert.match(mine, /press Cancel setup on the card\. Nothing is created until Create project\./);
  const theirs = setupHelp({ step: "create", starter: "U1", asker: "U2" });
  assert.match(theirs, /step 5 of 5, Create the project\./);
  assert.match(theirs, /Only <@U1> can answer its cards\. Your messages here are not used until the project exists\./);
  assert.doesNotMatch(theirs, /Cancel setup/);
  for (const step of ["connections", "workflow", "input", "tor", "creating", "failed"]) assert.match(setupHelp({ step, starter: "U1", asker: "U1" }), /This setup is at (step \d of 5|being created|stopped)/, step);
  assert.match(setupHelp({ step: "own-card", starter: "U1", asker: "U1" }), /Use the buttons on the newest card in this thread\./);
  assert.match(setupHelp({ step: "team", status: "cancelled" }), /This setup was cancelled\. Nothing was created\./);
});

test("in a project's thread, help names the step, its state, and what this person can do", () => {
  const steps = PHASES.map((phase) => phase.stage);
  const base = { projectId: "example-project", workflow: "ISO", steps, stage: "srs" };
  const approver = projectHelp({ ...base, state: "decision", approvers: ["U1", "U2"], asker: "U1" });
  assert.match(approver, /^\*karant\.ai help · example-project\*\nISO workflow · step 3 of 10: Requirements \(SRS\) · waiting for approval\./);
  assert.match(approver, /• \*What this step makes:\* the requirements \(SRS\): what the product must do, each with its own id\./);
  assert.match(approver, /• \*You can:\* open what the card links to, then press Approve, Request revision \(write one note on the card\), or Reject\./);
  assert.match(approver, /• \*Who else can approve:\* <@U2>\./);
  assert.match(approver, /• \*After Approve:\* Architecture starts by itself\./);
  // Someone who is not allowed is told who is, and how that is changed.
  const other = projectHelp({ ...base, state: "decision", approvers: ["U1"], asker: "U9" });
  assert.match(other, /• \*You cannot approve this step\.\* Who can: <@U1>\. A PM on the project changes that: mention me alone in this thread, then Project approvals\./);
  assert.doesNotMatch(other, /You can:/);
  // Live 9 Dec (#386 Part F): help names the approver, not only "You can".
  assert.match(approver, /You are an approver of this step \(<@U[A-Z0-9]+>\)\./);
  assert.match(projectHelp({ ...base, state: "decision", approvers: [], asker: "U9" }), /Nobody is allowed yet\./);
  // With the organization's approval rules off, anyone on the project decides.
  assert.match(projectHelp({ ...base, state: "decision", approvers: [], rulesOff: true, asker: "U9" }), /• \*You can:\*/);
  // A run in progress, a run that may have stopped, and nothing running.
  assert.match(projectHelp({ ...base, state: "running", asker: "U1" }), /karant\.ai is working\.\n[\s\S]*• \*Nothing to do yet\.\* The result is posted here when it is ready\. Reply `continue` to check now\./);
  assert.match(projectHelp({ ...base, state: "stalled", asker: "U1" }), /the run may have stopped\.\n[\s\S]*• \*Press Check now\* on the status message, or reply `continue`\./);
  assert.match(projectHelp({ ...base, state: "idle", asker: "U1" }), /nothing is running\.\n[\s\S]*• \*To go on,\* reply in this thread and mention me\./);
  assert.doesNotMatch(projectHelp({ ...base, state: "running", asker: "U1" }), /After Approve/);
  // The last step, and a project with nothing left.
  assert.match(projectHelp({ ...base, stage: "closure", state: "decision", approvers: ["U1"], asker: "U1" }), /step 10 of 10: Closure[\s\S]*• \*After Approve:\* the project's last step is done\./);
  assert.match(projectHelp({ projectId: "example-project", workflow: "ISO", steps, stage: null, asker: "U1" }), /Every step is approved; the project is complete\. Nothing waits for anyone\./);
  // Every step has its one line.
  for (const phase of PHASES) assert.ok(STEP_HELP[phase.stage], phase.stage);
});

test("in Slack, help is answered before anything else reads the message, and only to the person who asked", async () => {
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const onMessage = source.slice(source.indexOf("async onMessage(ctx, message) {"));
  const help = onMessage.indexOf("isHelpRequest(message.text, { mentioned: ctx.isBotMentioned() })");
  assert.ok(help > 0);
  assert.ok(onMessage.indexOf('"member")') < help, "someone who is not a member gets the membership notice, not help");
  assert.ok(help < onMessage.indexOf("gate.consumeReasonReply(ctx, message)"), "help is never taken as a reason on a card");
  assert.ok(help < onMessage.indexOf("isNewProjectRequest("), "help never starts a project");
  const answer = source.slice(source.indexOf("async function answerHelp"), source.indexOf("// A message that is only a mention of the app"));
  assert.match(answer, /await tellOnePerson\(request, \{ channelId: ctx\.slack\.channelId, threadTs, replyTs: message\.ts \}, me, text\);/);
  assert.equal(/startPhaseAgent|runPhaseWork|postRecord\(|setupProject\(/.test(answer), false, "no agent runs and nothing is posted for everyone");
});

test("issue #376: on the UI/UX step, help says whether the designer is drawing or stopped, and what to do", async () => {
  const base = { projectId: "clinic-booking-uiux", workflow: "UI/UX", steps: ["uiux", "release", "closure"], stage: "uiux", approvers: ["U1"], asker: "U2" };
  const drawing = projectHelp({ ...base, state: "designing" });
  assert.match(drawing, /step 1 of 3: UI\/UX design · the designer is drawing in Figma\./);
  assert.match(drawing, /Nothing to do yet\.\* The design's status message above shows how it is going/);
  const stopped = projectHelp({ ...base, state: "design-stopped" });
  assert.match(stopped, /UI\/UX design · the design stopped\./);
  assert.match(stopped, /Press Start the design again\* on the design's notice above; it says why it stopped\. If it says the designer never started twice, an admin has to fix the Karant designer task first, or it fails the same way\./);
  const slack = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.match(slack, /state: waiting \? "decision" : designState \?\? \(run \?/);
});

test("the step-2 workflow card of a setup can be cancelled (live 9 Dec, #381 W1)", async () => {
  const { choiceCard } = await import("../lib/onboarding-slack.mjs");
  const { cancelSetupButton, setupAction, SETUP } = await import("../lib/project-setup-slack.mjs");
  const card = choiceCard({ chosen: "iso", head: "*Setup · step 2 of 5 · Workflow*", asker: "U1", cancel: cancelSetupButton({ asker: "U1", key: "10.1" }) });
  const button = card.blocks.find((block) => block.type === "actions").elements.find((element) => element.action_id === SETUP.cancel);
  assert.equal(button.text.text, "Cancel setup");
  const step = setupAction({ actionId: button.action_id, value: button.value });
  assert.equal(step.kind, SETUP.cancel);
  assert.equal(step.key, "10.1");
  assert.equal(step.mode, "setup");
  // Outside a setup the card has no Cancel.
  assert.equal(choiceCard({ chosen: "iso" }).blocks.find((block) => block.type === "actions").elements.length, 2);
});

test("only a request for a project starts a setup; a question gets help (owner, 9 Dec, #362)", async () => {
  const { isProjectRequest } = await import("../lib/help.mjs");
  for (const text of ["<@U0BOT> what can you do?", "@karant.ai what can you do?", "<@U0BOT> hello", "<@U0BOT> status", "<@U0BOT> help", "<@U0BOT> can you build a booking page?", "<@U0BOT>"]) assert.equal(isProjectRequest(text), false, text);
  for (const text of ["<@U0BOT> a page that lists today's clinic appointments", "<@U0BOT> new project: a booking page for a salon", "<@U0BOT> Brief: salon booking", "<@U0BOT> build me a dashboard for sales", "<@U0BOT> I want a tool that tracks orders"]) assert.equal(isProjectRequest(text), true, text);
  assert.equal(isProjectRequest("<@U0BOT> see attached", { hasFile: true }), true);
  assert.equal(isProjectRequest("<@U0BOT> UI/UX please", { named: true }), true);
});
