// CD-047 (plan #347, owner, 2026-12-06): a project's setup in its own thread, and
// "Project approvals" in the thread of a project that exists, as Slack shows
// them (lib/project-team.mjs decides what is read and written).
//
// Setup is step 0 of every workflow (owner, 2026-12-06), and it has five
// steps of its own, all in one thread: the connections are checked first,
// then the workflow, the starting input (the terms of reference, or a
// brief), the team with one card per person, and the project's name with
// Create project. Creating the project ends Setup: nobody approves it, and
// the workflow's first step starts at once (lib/project-start.mjs).
//
// Starting from the menu turns the menu message into the project's first
// message in the channel; starting by mentioning the app with a request
// keeps that request as the first message.
//
// A card is one message, rewritten at each step. Every button carries who
// the card was posted for, whether it belongs to a setup or to a project, and
// which one; the member card also carries the steps ticked so far.
import { jobRoleTitle } from "./job-roles.mjs";
// Once the project exists, its message says where it is and whose turn it is.
export { projectNamedLine } from "./project-line.mjs";
import { memberSteps } from "./project-team.mjs";

export const SETUP = Object.freeze({
  check: "setup_check",
  cancel: "setup_cancel",
  useTor: "setup_use_tor",
  clearTor: "setup_clear_tor",
  team: "setup_team",
  pickPerson: "setup_pick_person",
  toggle: "setup_toggle",
  saveMember: "setup_save_member",
  removeMember: "setup_remove_member",
  done: "setup_done",
  create: "setup_create",
  review: "setup_review",
  rename: "setup_rename",
  name: "setup_name",
  approvals: "setup_approvals",
  close: "setup_close",
});
const IDS = new Set(Object.values(SETUP));
export const SETUP_STEPS = 5;

const plain = (text) => ({ type: "plain_text", text: String(text).slice(0, 75) });
const mrkdwn = (text) => ({ type: "section", text: { type: "mrkdwn", text: String(text).slice(0, 2900) } });
const context = (text) => ({ type: "context", elements: [{ type: "mrkdwn", text: String(text).slice(0, 2900) }] });
const button = (actionId, label, value, style = null) => ({ type: "button", action_id: actionId, text: plain(label), value: JSON.stringify(value), ...(style ? { style } : {}) });
const actions = (blockId, elements) => ({ type: "actions", block_id: blockId, elements });
export const stepHead = (step, title) => `*Setup · step ${step} of ${SETUP_STEPS} · ${title}*`;
// The Cancel setup button for a card made elsewhere (the step-2 workflow
// card, lib/onboarding-slack.mjs). key: the setup's thread.
export const cancelSetupButton = ({ asker, key }) => button(SETUP.cancel, "Cancel setup", { asker, mode: "setup", key });
// Issue #373: a setup card says up front who can use its buttons. Owner,
// 2026-12-08 (#379): anyone whose role allows starting a project.
export const starterOnly = () => "Anyone here whose role allows starting a project can continue this setup.";
const base = (asker, view) => ({ asker, mode: view.mode, key: view.key });

// --- the project's message in the channel -----------------------------------------

// While a project is set up: who started it, the step, and who it waits for.
export function projectLine({ starter, step = null, what = null, waiting = true }) {
  const lead = `:file_folder: *New project* · started by <@${starter}> · being set up`;
  const note = step ? `Setup step ${step} of ${SETUP_STEPS}: ${what}.${waiting ? ` Waiting for <@${starter}>, in the thread under this message.` : " Nobody needs to act; progress is in the thread under this message."}` : "The setup is in the thread under this message.";
  return { text: `New project, started by <@${starter}>, being set up.`, blocks: [mrkdwn(lead), context(note)] };
}

export function cancelledLine({ by }) {
  return { text: `A project setup was cancelled by <@${by}>. Nothing was created.`, blocks: [context(`A project setup was cancelled by <@${by}>. Nothing was created.`)] };
}

// A step that is done: one quiet line in the thread.
export function stepRecord(step, text) {
  return { text: `Step ${step}: ${text}`, blocks: [context(`:white_check_mark: Step ${step} · ${text}`)] };
}

export function setupRecord(text, note = null) {
  return { text, blocks: [mrkdwn(text), ...(note ? [context(note)] : [])] };
}

// Under the message that asked for a project: where its setup went. link: a
// link to the app's project message, or null when Slack gave none.
export function requestPointer({ link = null }) {
  const where = link ? `<${link}|the project message>` : "the project message below";
  const text = `This request became a project. Its setup continues under ${where}. Nothing is created yet.`;
  return { text, blocks: [context(text)] };
}

// --- step 1: connections -------------------------------------------------------

// Which connections a project cannot be created without. CD-047 (owner, 2026-12-06):
// the knowledge base is one of them, so every project can read it from its
// first step.
export const REQUIRED_CONNECTIONS = Object.freeze(["Slack", "GitHub", "Knowledge"]);
const isRequired = (line) => REQUIRED_CONNECTIONS.some((label) => String(line.label).startsWith(label));

// { blocked, optional }: the failed connections that stop the setup, and the
// ones it may go on without (none today).
export function connectionProblems(lines) {
  const failed = (lines ?? []).filter((line) => !line.ok);
  return { blocked: failed.filter(isRequired), optional: failed.filter((line) => !isRequired(line)) };
}

export function connectionsStepCard({ asker, key, organization, lines }) {
  const state = { asker, mode: "setup", key };
  const failed = (lines ?? []).filter((line) => !line.ok);
  const blocks = [mrkdwn([stepHead(1, "Connections"), ...lines.map((line) => `${line.ok ? ":white_check_mark:" : ":x:"} ${line.label}: ${line.detail}`)].join("\n"))];
  for (const line of failed) blocks.push(mrkdwn(`*Needs attention: ${line.label}.* ${line.advice ?? "An organization admin checks this connection, then presses Check again."}`));
  blocks.push(actions("setup_connections", [button(SETUP.check, "Check again", state), button(SETUP.cancel, "Cancel setup", state)]));
  blocks.push(context(`A project cannot be created until ${failed.map((line) => line.label).join(" and ")} work${failed.length === 1 ? "s" : ""}. Waiting for an organization admin of ${organization.name}.`));
  return { text: `Setup step 1 of ${SETUP_STEPS}: ${failed.length} connection${failed.length === 1 ? "" : "s"} need${failed.length === 1 ? "s" : ""} attention.`, blocks };
}

// --- step 3: the starting input ---------------------------------------------------

const TOR_INPUT = Object.freeze({ kind: "tor", label: "terms of reference", title: "Terms of reference" });
const named = (input) => (input.kind === "tor" ? "the terms of reference (TOR)" : "the brief: what the screens and flows are for");

// input: what the workflow starts from (lib/project-start.mjs startingInput).
// received: null, or { file: name | null, messages: n, preview: first words, problem: why a file cannot be used | null }.
export function inputStepCard({ asker, key, input = TOR_INPUT, received = null }) {
  const state = { asker, mode: "setup", key };
  const head = stepHead(3, input.title);
  if (!received || (!received.file && !received.messages && !received.problem)) {
    return {
      text: `Setup step 3 of ${SETUP_STEPS}: reply in this thread with the ${input.label}.`,
      blocks: [
        mrkdwn(`${head}\nReply in this thread with ${named(input)}, as a .md or .txt file or as text.`),
        actions("setup_tor", [button(SETUP.cancel, "Cancel setup", state)]),
        context(`Waiting for <@${asker}>: reply in this thread. Replies from anyone here whose role allows starting a project count.`),
      ],
    };
  }
  const beside = received.messages ? `, and ${received.messages} message${received.messages === 1 ? "" : "s"} of text` : "";
  const what = received.problem
    ? `:warning: ${received.problem}`
    : received.file
      ? `Received from <@${asker}>: 1 file, *${received.file}*${beside}.${received.messages ? (input.kind === "tor" ? " The file is saved as the terms of reference; the text beside it is not part of them." : " The text is kept above the file's.") : ""}`
      : `Received from <@${asker}>: ${received.fromRequest && received.messages === 1 ? "the message that started this project" : `${received.messages} message${received.messages === 1 ? "" : "s"} of text`}${received.preview ? ` (“${received.preview}”)` : ""}. ${input.kind === "tor" ? "If those are" : "If that is"} not the ${input.label}, press Clear what I received and send the right text or file.`;
  return {
    text: `Setup step 3 of ${SETUP_STEPS}: ${input.label} received.`,
    blocks: [
      mrkdwn(`${head}\n${what}`),
      actions("setup_tor", [
        ...(received.problem ? [] : [button(SETUP.useTor, received.file ? "Use this file" : "Use this text", state, "primary")]),
        button(SETUP.clearTor, "Clear what I received", state),
        button(SETUP.cancel, "Cancel setup", state),
      ]),
      context(received.problem ? `Waiting for <@${asker}>: clear it and send the ${input.label} again. ${starterOnly(asker)}` : `Waiting for <@${asker}>: press ${received.file ? "Use this file" : "Use this text"}, or clear it and send another. ${starterOnly(asker)}`),
    ],
  };
}

// --- step 4, and Project approvals: the team ---------------------------------------

function approvesWords(view, member) {
  const titles = view.steps.filter((step) => member.stages.includes(step.stage)).map((step) => step.title);
  return titles.length ? `approves ${titles.join(", ")}` : "approves nothing yet";
}

function teamHead(view) {
  return view.mode === "setup" ? stepHead(4, "Team and approvals") : `*Project approvals · ${view.key}*`;
}

// The team: every person with their role and what they approve, the steps
// nobody approves yet, and a dropdown to add a person or change one.
// names: { slackId: display name } for the dropdown, which cannot show a mention.
export function teamCard(view, { asker, names = {} }) {
  const state = base(asker, view);
  const listed = view.team.map((member) => `• <@${member.slackId}> · ${jobRoleTitle(member.role) ?? "no role yet"}${member.starter ? " · started it" : ""} · ${approvesWords(view, member)}`);
  const coverage = view.steps.length === 0
    ? "This workflow has no approval step yet, so there is nothing to allow. Everyone on the team can reply in the project's thread."
    : view.uncovered.length
      ? `:warning: *No approver yet:* ${view.uncovered.join(", ")}. ${view.mode === "setup" ? "They can be allowed later; until then those steps cannot be approved." : "Until someone is allowed, those steps cannot be approved."}`
      : ":white_check_mark: Every step has an approver.";
  const option = (person, on) => ({ text: plain(`${names[person.slackId] ?? `@${person.slackId}`} · ${jobRoleTitle(person.role) ?? "no role yet"}${on ? "" : " (add)"}`), value: person.slackId });
  const options = [...view.team.map((person) => option(person, true)), ...view.candidates.map((person) => option(person, false))].slice(0, 100);
  return {
    text: `${view.mode === "setup" ? `Setup step 4 of ${SETUP_STEPS}: team and approvals` : `Project approvals of ${view.key}`}: ${view.team.length} ${view.team.length === 1 ? "person" : "people"}.`,
    blocks: [
      mrkdwn(`${teamHead(view)}\nOn this project:\n${listed.join("\n") || "Nobody yet."}`),
      mrkdwn(coverage),
      actions("setup_team", [
        ...(options.length ? [{ type: "static_select", action_id: SETUP.pickPerson, placeholder: plain("Choose a person"), options }] : []),
        view.mode === "setup" ? button(SETUP.done, "Done", state, "primary") : button(SETUP.close, "Close", state),
        ...(view.mode === "setup" ? [button(SETUP.cancel, "Cancel setup", state)] : []),
      ]),
      context(`Choose a person to add them or to change what they approve. Everyone on the team can reply in this thread. Waiting for <@${asker}>. ${starterOnly(asker)}`),
    ],
  };
}

const LOCKS = Object.freeze({ "pm-only": ":lock: PM only", "not-eligible": ":lock: Not eligible for this role", "no-role": ":lock: No role yet" });

// One person: their role, and every step of the workflow, top to bottom,
// under its phase name. An eligible step has an "Allow approval" tick; a step
// the role does not reach has a locked label in the same place.
// ticked: the steps ticked on the card so far (null: what is stored).
export function memberCard(view, { asker, member, ticked = null }) {
  const onTeam = view.team.some((entry) => entry.slackId === member.slackId);
  const steps = memberSteps(view, member, ticked);
  const stages = steps.filter((step) => step.state === "allowed").map((step) => step.stage);
  const state = { ...base(asker, view), member: member.slackId, stages };
  const blocks = [mrkdwn(`${teamHead(view)}\n*<@${member.slackId}> · ${jobRoleTitle(member.role) ?? "no role yet"}* on this project`)];
  let group = null;
  for (const step of steps) {
    if (step.group !== group) {
      group = step.group;
      blocks.push(context(`*${String(group).toUpperCase()}*`));
    }
    if (LOCKS[step.state]) {
      blocks.push({ type: "section", block_id: `setup_step_${step.stage}`, fields: [{ type: "mrkdwn", text: step.title }, { type: "mrkdwn", text: LOCKS[step.state] }] });
      continue;
    }
    blocks.push({ type: "section", block_id: `setup_step_${step.stage}`, text: { type: "mrkdwn", text: step.title }, accessory: button(SETUP.toggle, `${step.state === "allowed" ? "☑" : "☐"} Allow approval`, { ...state, toggle: step.stage }) });
  }
  blocks.push(actions("setup_member", [
    button(SETUP.saveMember, onTeam ? "Save" : "Add to project", state, "primary"),
    ...(view.mode === "setup" && onTeam && !member.starter ? [button(SETUP.removeMember, "Remove from team", state)] : []),
    button(SETUP.team, "Back", base(asker, view)),
  ]));
  blocks.push(context(`${member.role ? "The role is set by an organization admin and is the limit of what can be allowed." : "An organization admin gives this person a role first."} Ticked means <@${member.slackId}> can approve that step on this project. Waiting for <@${asker}>. ${starterOnly(asker)}`));
  return { text: `<@${member.slackId}>, ${jobRoleTitle(member.role) ?? "no role yet"}, on this project: ${stages.length} step${stages.length === 1 ? "" : "s"} allowed.`, blocks };
}

// --- step 5: the name, and Create project ----------------------------------------

// plan: what Create project will do, as the caller worked it out:
//   name      the name the project is created under (its id and its repository's name)
//   wanted    the name asked for: from the title, or typed
//   taken     the wanted name is taken, and name is it with a number added
//   title     the project's title, read from the starting input
//   owner     the GitHub organisation the repository is made in
//   input     the starting input (lib/project-start.mjs startingInput)
//   first     the title of the workflow's first step, or null when it has none yet
export function createCard(view, { asker, plan }) {
  const state = { ...base(asker, view), name: plan.name };
  const workflow = plan.workflow ?? "the workflow";
  const lines = [
    stepHead(5, "Create the project"),
    `*Name:* \`${plan.name}\`${plan.title ? ` · from “${plan.title}”` : ""}`,
    ...(plan.taken ? [`:information_source: \`${plan.wanted}\` is already taken, so a number was added. Press Create project to use \`${plan.name}\`, or Change name.`] : []),
    `*Create project* makes the repository \`${plan.owner ? `${plan.owner}/` : ""}${plan.name}\` and saves the ${plan.input.label} in it, unchanged. That ends Setup: nobody approves it.`,
    plan.first ? `Then the first step of the ${workflow} workflow, *${plan.first}*, starts at once.` : `Nothing starts after that yet: how the ${workflow} workflow goes on from ${plan.input.kind === "tor" ? "here" : "a brief"} is not built.`,
    "Nothing exists until you press it.",
  ];
  return {
    text: `Setup step 5 of ${SETUP_STEPS}: create the project ${plan.name}.`,
    blocks: [
      mrkdwn(lines.join("\n")),
      actions("setup_create", [button(SETUP.create, "Create project", state, "primary"), button(SETUP.rename, "Change name", state), button(SETUP.team, "Back to the team", base(asker, view)), button(SETUP.cancel, "Cancel setup", base(asker, view))]),
      context(`Waiting for <@${asker}>. ${starterOnly(asker)}`),
    ],
  };
}

// The name field: typed, then sent with Enter. A Slack button cannot carry
// what was typed, so the field is its own control and Back returns to the card.
export function renameCard(view, { asker, current, problem = null }) {
  const state = base(asker, view);
  return {
    text: `Setup step 5 of ${SETUP_STEPS}: type the project's name.`,
    blocks: [
      mrkdwn(`${stepHead(5, "Create the project")}\n*Name:* \`${current}\`${problem ? `\n:warning: ${problem}` : ""}`),
      {
        type: "input",
        dispatch_action: true,
        block_id: "setup_name_field",
        label: plain("New name"),
        hint: plain("Press Enter to check it. Lowercase letters, digits, hyphens."),
        element: { type: "plain_text_input", action_id: SETUP.name, multiline: false, max_length: 48, placeholder: plain(current) },
      },
      actions("setup_rename", [button(SETUP.review, "Back", state)]),
      context(`The name is the project's id and its repository's name. If it is taken, a number is added for you. Waiting for <@${asker}>. ${starterOnly(asker)}`),
    ],
  };
}

// What stays when Create project did not finish: why, and a way to try again
// under the same name.
export function createFailedCard(view, { asker, name, reason }) {
  const state = { ...base(asker, view), name };
  return {
    text: `The project ${name} was not created: ${reason}`,
    blocks: [
      mrkdwn(`:warning: *The project \`${name}\` was not created.* ${reason}\nNothing has started. Try again finishes what was begun, under the same name.`),
      actions("setup_create", [button(SETUP.create, "Try again", state, "primary")]),
      context(`Waiting for <@${asker}>. ${starterOnly(asker)}`),
    ],
  };
}

// What the thread says when Setup made the project. binding: the record
// that ties the thread to the project (lib/orchestrator.mjs
// renderThreadProjectBinding), kept in the text.
export function projectCreatedRecord({ projectId, title, workflow, repo, url, userId, input, first = null, binding = null }) {
  const visible = [
    `:white_check_mark: *${title}* · \`${projectId}\` · ${workflow} workflow · created by <@${userId}>.`,
    `Repository: <${url}|${repo}>. The ${input.label} ${input.kind === "tor" ? "are" : "is"} saved there, unchanged, as \`${input.path}\`.`,
    first ? `Setup is complete. The first step, *${first}*, starts now.` : `Setup is complete. Nothing else has started: how the ${workflow} workflow goes on from ${input.kind === "tor" ? "here" : "a brief"} is not built yet.`,
  ].join("\n");
  return { text: binding ? `${visible}\n${binding}` : visible, blocks: [mrkdwn(visible)] };
}

// What the team step ends as.
export function teamSummary(view) {
  const people = `Team: ${view.team.length} ${view.team.length === 1 ? "person" : "people"}.`;
  if (view.steps.length === 0) return `${people} This workflow has no approval step yet.`;
  const covered = view.steps.length - view.uncovered.length;
  return `${people} ${view.uncovered.length ? `${covered} of ${view.steps.length} steps ${covered === 1 ? "has" : "have"} an approver; no approver yet for ${view.uncovered.join(", ")}.` : `All ${view.steps.length} steps have an approver.`}`;
}

// --- the menu in a project's thread --------------------------------------------

export function projectMenuCard({ asker, projectId, canApprovals = false }) {
  if (!canApprovals) return null;
  const state = { asker, mode: "project", key: projectId };
  return {
    text: `What would you like to do in ${projectId}?`,
    blocks: [
      mrkdwn("*What would you like to do in this project?*"),
      actions("setup_project_menu", [button(SETUP.approvals, "Project approvals", state), button(SETUP.close, "Cancel", state)]),
      context(`Asked by <@${asker}>. You are in the thread of *${projectId}*, so this applies to this project only. Only <@${asker}> can choose.`),
    ],
  };
}

// The line that stays in a project's thread when someone's approvals changed.
export function approvalsRecord({ by, slackId, role, projectId, added, removed, joined }) {
  const parts = [];
  if (joined) parts.push(`put <@${slackId}> on \`${projectId}\``);
  if (added.length) parts.push(`allowed <@${slackId}> to approve ${added.join(", ")}`);
  if (removed.length) parts.push(`took ${removed.join(", ")} away from <@${slackId}>`);
  if (parts.length === 0) return null;
  const text = `:white_check_mark: <@${by}> ${parts.join(", and ")}${joined ? "" : ` on \`${projectId}\``}. <@${slackId}> is ${role ? `still ${jobRoleTitle(role)}` : "without a role"}, and their approvals on other projects are unchanged.`;
  return { text, blocks: [context(text)] };
}

// --- clicks -------------------------------------------------------------------

function valueOf(value) {
  try {
    const parsed = JSON.parse(value ?? "");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

// What an open card holds, read from its buttons (the fullest one).
export function setupState(blocks) {
  let best = null;
  for (const block of blocks ?? []) {
    for (const element of [...(block?.elements ?? []), ...(block?.accessory ? [block.accessory] : [])]) {
      if (!IDS.has(element?.action_id) || typeof element.value !== "string") continue;
      const value = valueOf(element.value);
      if (typeof value.asker !== "string") continue;
      if (!best || Object.keys(value).length > Object.keys(best).length) best = value;
    }
  }
  if (!best) return null;
  const { toggle: _toggle, ...state } = best;
  return state;
}

// What a click on one of these cards means, or null for any other click. A
// dropdown click carries only what was chosen: the rest is on its card.
export function setupAction(action) {
  const id = String(action?.actionId ?? "");
  if (!IDS.has(id)) return null;
  if (id === SETUP.pickPerson && action.selectedOptionValue != null) return { kind: id, selected: String(action.selectedOptionValue), fromCard: true };
  // The name field sends what was typed as its value; the rest is on its card.
  if (id === SETUP.name) return { kind: id, typed: String(action?.value ?? ""), fromCard: true };
  const value = valueOf(action?.value);
  const text = (entry) => (typeof entry === "string" && entry ? entry : null);
  const step = { kind: id, asker: text(value.asker), mode: value.mode === "project" ? "project" : "setup", key: text(value.key), member: text(value.member), name: text(value.name), stages: Array.isArray(value.stages) ? value.stages.filter((entry) => typeof entry === "string") : [], fromCard: false };
  if (id === SETUP.toggle) {
    const toggled = text(value.toggle);
    if (toggled) step.stages = step.stages.includes(toggled) ? step.stages.filter((entry) => entry !== toggled) : [...step.stages, toggled];
  }
  return step;
}
