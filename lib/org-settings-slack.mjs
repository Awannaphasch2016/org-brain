// Plan #347 (owner, 2026-12-06): the top-level menu and Organization
// settings, as Slack shows them. The menu is posted for the person who
// mentioned the app with nothing else, and holds only what that person may
// do. Organization settings is the one entry point for what applies across
// projects: members and their roles, what each role is eligible for, the
// connections, and the approval rules switch. Only an organisation admin is
// shown it, and the permission is asked again at every click
// (agents/specification/agent/channels/slack.ts).
//
// A card is one message, rewritten at each step. A Slack button does not
// carry what a dropdown shows, so every card keeps what is open in the value
// of its buttons: who asked, and the choices made so far.
import { JOB_ROLE_KEYS, jobRoleTitle, knownStages, PM_ONLY_STAGES, ROLE_ACTIONS } from "./job-roles.mjs";
import { groupedStages, stepTitle } from "./phases.mjs";

export const MENU = Object.freeze({ start: "menu_start", settings: "menu_settings", cancel: "menu_cancel" });
export const SETTINGS = Object.freeze({
  home: "settings_home",
  close: "settings_close",
  members: "settings_members",
  pickMember: "settings_pick_member",
  pickRole: "settings_pick_role",
  saveRole: "settings_save_role",
  admin: "settings_admin",
  remove: "settings_remove",
  removeYes: "settings_remove_yes",
  add: "settings_add",
  pickPerson: "settings_pick_person",
  pickNewRole: "settings_pick_new_role",
  saveAdd: "settings_save_add",
  definitions: "settings_definitions",
  pickDefinition: "settings_pick_definition",
  toggleStage: "settings_toggle_stage",
  toggleAction: "settings_toggle_action",
  saveDefinition: "settings_save_definition",
  connections: "settings_connections",
  rules: "settings_rules",
});
const IDS = new Set([...Object.values(MENU), ...Object.values(SETTINGS)]);
// The clicks that come from a dropdown: they carry only what was chosen.
const SELECTS = new Set([SETTINGS.pickMember, SETTINGS.pickRole, SETTINGS.pickPerson, SETTINGS.pickNewRole, SETTINGS.pickDefinition]);

const plain = (text) => ({ type: "plain_text", text: String(text).slice(0, 75) });
const mrkdwn = (text) => ({ type: "section", text: { type: "mrkdwn", text: String(text).slice(0, 2900) } });
const context = (text) => ({ type: "context", elements: [{ type: "mrkdwn", text: String(text).slice(0, 2900) }] });
const button = (actionId, label, value, style = null) => ({ type: "button", action_id: actionId, text: plain(label), value: JSON.stringify(value), ...(style ? { style } : {}) });
const actions = (blockId, elements) => ({ type: "actions", block_id: blockId, elements });
const roleOptions = () => JOB_ROLE_KEYS.map((role) => ({ text: plain(jobRoleTitle(role)), value: role }));
const select = (actionId, placeholder, options, picked = null) => {
  const chosen = options.find((option) => option.value === picked) ?? null;
  return { type: "static_select", action_id: actionId, placeholder: plain(placeholder), options, ...(chosen ? { initial_option: chosen } : {}) };
};
const roleLine = (member) => `${jobRoleTitle(member.role) ?? "no role yet"}${member.admin ? " · organization admin" : ""}`;

// --- the top-level menu --------------------------------------------------------

// canStart, canSettings: what the person may do, asked before the card is made.
// null when there is nothing to offer: the person is told so privately.
export function menuCard({ asker, organization, canStart = false, canSettings = false }) {
  const state = { asker };
  const offered = [canStart ? button(MENU.start, "Start a project", state) : null, canSettings ? button(MENU.settings, "Organization settings", state) : null].filter(Boolean);
  if (offered.length === 0) return null;
  return {
    text: "What would you like to do?",
    blocks: [
      mrkdwn("*What would you like to do?*"),
      actions("menu_home", [...offered, button(MENU.cancel, "Cancel", state)]),
      context(`Asked by <@${asker}>. You are in the channel of *${organization.name}*. Only <@${asker}> can choose.`),
    ],
  };
}

export const NOTHING_TO_START = "There is nothing for you to start in this channel. You can reply in the threads of the projects you are on.";

// What a person who did not ask is told when they click someone's card.
// setup: the card is one step of a project's setup (issue #373: the person
// who pressed it is told what mentioning the app would do).
export function notYours(asker, { setup = false } = {}) {
  if (setup) return `Only <@${asker}> can answer this card: <@${asker}> started this project's setup, and a setup is answered by the person who started it. Nothing was changed. To start a project of your own, mention the app in a new message in the channel; that starts a separate setup.`;
  return `Only <@${asker}> can answer this card, because <@${asker}> asked for it. Nothing was changed. To do something yourself, mention the app.`;
}

// A card that ended: one line, and an optional quiet line under it.
export function settingsRecord(text, note = null) {
  return { text, blocks: [mrkdwn(text), ...(note ? [context(note)] : [])] };
}

// --- Organization settings -------------------------------------------------------

export function settingsCard({ asker, organization }) {
  const state = { asker };
  return {
    text: `Organization settings of ${organization.name}.`,
    blocks: [
      mrkdwn(`*Organization settings · ${organization.name}*\nThese apply to every project.`),
      actions("settings_home", [
        button(SETTINGS.members, "Members and roles", state),
        button(SETTINGS.definitions, "Role definitions", state),
        button(SETTINGS.connections, "Connections", state),
        button(SETTINGS.rules, "Approval rules", state),
        button(SETTINGS.close, "Close", state),
      ]),
      context(`Only an organization admin can open or use this. Opened by <@${asker}>.`),
    ],
  };
}

// members: [{ slackId, role, admin }]. names: { slackId: display name } for the dropdown.
export function membersCard({ asker, organization, members, names = {} }) {
  const state = { asker };
  const listed = members.map((member) => `• <@${member.slackId}> · ${roleLine(member)}`);
  const options = members.slice(0, 100).map((member) => ({ text: plain(names[member.slackId] ?? `@${member.slackId}`), value: member.slackId }));
  return {
    text: `Members and roles of ${organization.name}.`,
    blocks: [
      mrkdwn(`*Members and roles · ${organization.name}*\n${listed.join("\n") || "Nobody yet."}`),
      actions("settings_members", [...(options.length ? [select(SETTINGS.pickMember, "Choose a member", options)] : []), button(SETTINGS.add, "Add a person", state), button(SETTINGS.home, "Back", state)]),
      context(`Choose a member to change their role or remove them. Waiting for <@${asker}>.`),
    ],
  };
}

// One member. picked: the role chosen in the dropdown and not saved yet.
export function memberCard({ asker, organization, member, picked = null }) {
  const role = picked ?? member.role ?? null;
  const state = { asker, member: member.slackId, role };
  return {
    text: `<@${member.slackId}> in ${organization.name}: ${roleLine(member)}.`,
    blocks: [
      mrkdwn(`*<@${member.slackId}> in ${organization.name}*\nNow: ${roleLine(member)}\nRole:`),
      actions("settings_member", [
        select(SETTINGS.pickRole, "Choose a role", roleOptions(), role),
        button(SETTINGS.saveRole, "Save", state, "primary"),
        button(SETTINGS.admin, member.admin ? "Remove as organization admin" : "Make organization admin", { ...state, admin: !member.admin }),
        button(SETTINGS.remove, `Remove from ${organization.name}`, state),
        button(SETTINGS.members, "Back", { asker }),
      ]),
      context(`The role is the limit of what <@${member.slackId}> can be allowed to approve, on every project. Waiting for <@${asker}>.`),
    ],
  };
}

export function removeConfirmCard({ asker, organization, member }) {
  const state = { asker, member: member.slackId };
  return {
    text: `Remove <@${member.slackId}> from ${organization.name}?`,
    blocks: [
      mrkdwn(`*Remove <@${member.slackId}> from ${organization.name}?*\nThey can no longer reply in any project's thread or approve anything. What they were allowed on projects is kept and counts again if they are added back.`),
      actions("settings_remove", [button(SETTINGS.removeYes, "Yes, remove", state, "danger"), button(SETTINGS.pickMember, "Back", state)]),
    ],
  };
}

// candidates: people of the Slack workspace who are not members: [{ slackId, name }].
export function addPersonCard({ asker, organization, candidates, picked = null, role = null }) {
  const options = candidates.slice(0, 100).map((person) => ({ text: plain(person.name ?? `@${person.slackId}`), value: person.slackId }));
  const person = options.find((option) => option.value === picked)?.value ?? null;
  const state = { asker, person, role };
  if (options.length === 0) {
    return { text: `Add a person to ${organization.name}: nobody to add.`, blocks: [mrkdwn(`*Add a person to ${organization.name}*\nEveryone in this Slack workspace is already a member.`), actions("settings_add", [button(SETTINGS.members, "Back", { asker })])] };
  }
  return {
    text: `Add a person to ${organization.name}.`,
    blocks: [
      mrkdwn(`*Add a person to ${organization.name}*\nWho, and with which role?`),
      actions("settings_add", [
        select(SETTINGS.pickPerson, "Choose a person, or type to filter", options, person),
        select(SETTINGS.pickNewRole, "Choose a role", roleOptions(), role),
        button(SETTINGS.saveAdd, "Add", state, "primary"),
        button(SETTINGS.members, "Back", { asker }),
      ]),
      context(`${candidates.length > 100 ? "The first 100 people of the workspace are listed; type a name to filter, or write `add member @name`. " : ""}A person's role is the limit of what they can be allowed to approve. Waiting for <@${asker}>.`),
    ],
  };
}

export function definitionsCard({ asker, organization }) {
  return {
    text: `Role definitions of ${organization.name}: choose the role.`,
    blocks: [
      mrkdwn(`*Role definitions · ${organization.name}*\nWhich role?`),
      actions("settings_definitions", [select(SETTINGS.pickDefinition, "Choose a role", roleOptions()), button(SETTINGS.home, "Back", { asker })]),
      context(`${JOB_ROLE_KEYS.map(jobRoleTitle).join(" · ")}. Waiting for <@${asker}>.`),
    ],
  };
}

// One role's definition: every step, in the workflow's order, under its
// phase name. A step is ticked or not; a step only the PM can approve is
// locked for every other role, in the same place.
export function definitionCard({ asker, organization, role, stages, actions: held }) {
  const state = { asker, role, stages: knownStages().filter((stage) => stages.includes(stage)), actions: Object.keys(ROLE_ACTIONS).filter((action) => held.includes(action)) };
  const title = jobRoleTitle(role);
  const blocks = [mrkdwn(`*Role ${title} · ${organization.name}*\nSteps a ${title} can be allowed to approve on a project:`)];
  for (const group of groupedStages(knownStages())) {
    blocks.push(context(`*${group.group.toUpperCase()}*`));
    for (const stage of group.stages) {
      if (role !== "pm" && PM_ONLY_STAGES.includes(stage)) {
        blocks.push({ type: "section", block_id: `settings_step_${stage}`, fields: [{ type: "mrkdwn", text: stepTitle({ stage }) }, { type: "mrkdwn", text: ":lock: PM only" }] });
        continue;
      }
      const on = state.stages.includes(stage);
      blocks.push({ type: "section", block_id: `settings_step_${stage}`, text: { type: "mrkdwn", text: stepTitle({ stage }) }, accessory: button(SETTINGS.toggleStage, `${on ? "☑" : "☐"} Eligible`, { ...state, toggle: stage }) });
    }
  }
  blocks.push(mrkdwn("*Actions:*"));
  blocks.push(actions("settings_actions", Object.entries(ROLE_ACTIONS).map(([action, label]) => button(SETTINGS.toggleAction, `${state.actions.includes(action) ? "☑" : "☐"} ${label}`, { ...state, toggle: action }))));
  blocks.push(actions("settings_save", [button(SETTINGS.saveDefinition, "Save", state, "primary"), button(SETTINGS.definitions, "Back", { asker })]));
  blocks.push(context(`A tick makes a step available to allow. It approves nothing until someone is allowed that step on a project. Unticking a step stops every ${title} from approving it, on every project, at once.${role === "pm" ? "" : " Closure stays PM only."} Waiting for <@${asker}>.`));
  return { text: `Role ${title} in ${organization.name}.`, blocks };
}

// What a definition allows, in words, for the line that records a change.
export function definitionWords({ stages, actions: held }) {
  const steps = knownStages().filter((stage) => stages.includes(stage)).map((stage) => stepTitle({ stage }));
  const can = Object.keys(ROLE_ACTIONS).filter((action) => held.includes(action)).map((action) => ROLE_ACTIONS[action]);
  return `Can be allowed: ${steps.join(", ") || "nothing"}.${can.length ? ` Can also: ${can.join("; ")}.` : ""}`;
}

// --- connections ---------------------------------------------------------------

// What is shown at once while the connections are checked.
export function checkingCard({ organization, what = null }) {
  const text = `:hourglass_flowing_sand: :large_blue_circle: *Checking ${what ?? `${organization.name} connections`}* · Slack, GitHub, knowledge\nNobody needs to act. The result replaces this message.`;
  return { text: `Checking ${what ?? `${organization.name} connections`}.`, blocks: [mrkdwn(text)] };
}

// lines: [{ label, ok, detail, advice }] (lib/slack-install.mjs connectionCheck, connectionAdvice).
export function connectionsCard({ asker, organization, lines }) {
  const state = { asker };
  const failed = lines.filter((line) => !line.ok);
  const report = [`*Connections of ${organization.name}* · checked by <@${asker}>`, ...lines.map((line) => `${line.ok ? ":white_check_mark:" : ":x:"} ${line.label}: ${line.detail}`)];
  const blocks = [mrkdwn(report.join("\n"))];
  for (const line of failed) blocks.push(mrkdwn(`*Needs attention: ${line.label}.* ${line.advice ?? "An organization admin checks this connection, then presses Check again."}`));
  blocks.push(actions("settings_connections", [button(SETTINGS.connections, "Check again", state), button(SETTINGS.home, "Back", state), button(SETTINGS.close, "Close", state)]));
  blocks.push(context(failed.length ? `${failed.length === 1 ? "1 connection needs" : `${failed.length} connections need`} attention. These belong to the organization and are shared by all its projects.` : "Every connection works. These belong to the organization and are shared by all its projects."));
  return { text: `Connections of ${organization.name}: ${failed.length ? `${failed.length} need attention` : "all work"}.`, blocks };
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

// What an open card holds, read from its buttons: who asked, and the choices
// made so far. A dropdown click carries only what was chosen, so the rest is
// read from the card it is on. The button that holds most is the fullest.
export function settingsState(blocks) {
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
  const { toggle: _toggle, admin: _admin, ...state } = best;
  return state;
}

// What a click on one of these cards means, or null for any other click.
// For a dropdown, `selected` is what was chosen and the rest comes from the
// card (settingsState).
export function settingsAction(action) {
  const id = String(action?.actionId ?? "");
  if (!IDS.has(id)) return null;
  if (SELECTS.has(id) && action.selectedOptionValue != null) return { kind: id, selected: String(action.selectedOptionValue), fromCard: true };
  const value = valueOf(action?.value);
  const list = (entry) => (Array.isArray(entry) ? entry.filter((item) => typeof item === "string") : []);
  const text = (entry) => (typeof entry === "string" && entry ? entry : null);
  const step = { kind: id, asker: text(value.asker), member: text(value.member), person: text(value.person), role: text(value.role), stages: list(value.stages), actions: list(value.actions), fromCard: false };
  if (id === SETTINGS.admin) step.admin = value.admin === true;
  if (id === SETTINGS.toggleStage || id === SETTINGS.toggleAction) {
    const toggled = text(value.toggle);
    const key = id === SETTINGS.toggleStage ? "stages" : "actions";
    if (toggled) step[key] = step[key].includes(toggled) ? step[key].filter((entry) => entry !== toggled) : [...step[key], toggled];
  }
  return step;
}
