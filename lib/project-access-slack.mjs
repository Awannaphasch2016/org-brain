// CD-045: the access card and the approval rules switch, as Slack shows them
// (lib/project-access.mjs decides what is read and written). Like the
// onboarding cards, a Slack button does not carry what a dropdown shows, so
// each choice rewrites the card with the choice inside the next button.
//
//   access card      the project's members and the approvers of each phase
//   member cards     add a member, remove a member
//   approver cards   pick the phase, then tick people and choose all or any
//   rules card       an organisation's approval rules: on or off
import { ineligibility, jobRoleTitle } from "./job-roles.mjs";

const PREFIX = "access_";
export const ACCESS = Object.freeze({
  open: "access_open",
  home: "access_home",
  done: "access_done",
  add: "access_add",
  pickAdd: "access_pick_add",
  saveAdd: "access_save_add",
  remove: "access_remove",
  pickRemove: "access_pick_remove",
  saveRemove: "access_save_remove",
  approvers: "access_approvers",
  pickPhase: "access_pick_phase",
  toggle: "access_toggle",
  rule: "access_rule",
  saveApprovers: "access_save_approvers",
});
export const RULES = Object.freeze({ off: "rules_off", confirmOff: "rules_off_yes", on: "rules_on", done: "rules_done" });

const plain = (text) => ({ type: "plain_text", text: String(text).slice(0, 75) });
const mrkdwn = (text) => ({ type: "section", text: { type: "mrkdwn", text } });
const button = (actionId, label, value, style = null) => ({ type: "button", action_id: actionId, text: plain(label), value: JSON.stringify(value), ...(style ? { style } : {}) });
const who = (slackId, name = null) => (slackId ? `<@${slackId}>` : name ?? "someone without a Slack account here");

function approversLine(stage) {
  if (stage.approvers.length === 0) return `*${stage.title}:* nobody`;
  const rule = stage.approvers.length > 1 ? (stage.rule === "all" ? ", all" : ", any one") : "";
  return `*${stage.title}:* ${stage.approvers.map((id) => `<@${id}>`).join(" and ")}${rule}`;
}

// The access card. manage: the person may change it, so it has buttons.
export function accessCard(view, { manage = false, note = null } = {}) {
  const key = view.project.key;
  // Plan #347: each member's role is the limit of what they can be allowed.
  const members = view.members.length ? view.members.map((member) => `${who(member.slackId, member.name)} · ${jobRoleTitle(member.role) ?? "no role yet"}${member.starter ? " (started it)" : ""}`).join(", ") : "nobody";
  const named = view.stages.filter((stage) => stage.approvers.length > 0);
  const missing = view.stages.filter((stage) => stage.approvers.length === 0);
  const blocks = [
    mrkdwn(`*Access to ${key}* · ${view.organization.name}`),
    mrkdwn(`*Members:* ${members}`),
    mrkdwn(`*Approvers*\n${named.length ? named.map(approversLine).join("\n") : "Nobody is named yet."}`),
  ];
  const stopped = view.stages.filter((stage) => (stage.stopped ?? []).length > 0);
  if (stopped.length) blocks.push(mrkdwn(`:warning: No longer counted, because the person's role is not eligible for the step: ${stopped.map((stage) => `${stage.title} (${stage.stopped.map((id) => `<@${id}>`).join(", ")})`).join("; ")}.`));
  if (missing.length) blocks.push(mrkdwn(`:warning: ${missing.length === 1 ? "1 phase has" : `${missing.length} phases have`} no approver and cannot be approved: ${missing.map((stage) => stage.title).join(", ")}.`));
  if (view.rules === "off") blocks.push(mrkdwn(`:warning: Approval rules are off for ${view.organization.name}: any organisation admin decides, whoever is named here.`));
  if (note) blocks.push({ type: "context", elements: [{ type: "mrkdwn", text: note }] });
  if (manage) {
    blocks.push({ type: "actions", block_id: "access_home", elements: [button(ACCESS.add, "Add member", { projectId: key }), button(ACCESS.remove, "Remove member", { projectId: key }), button(ACCESS.approvers, "Set approvers", { projectId: key }), button(ACCESS.done, "Done", { projectId: key })] });
  } else {
    blocks.push({ type: "context", elements: [{ type: "mrkdwn", text: "Only a member of this project whose role includes editing approvals, or an organization admin, can change this." }] });
  }
  return { text: `Access to ${key}: members ${members}.`, blocks };
}

function personSelect(actionId, people, picked, placeholder) {
  const options = people.filter((person) => person.slackId).slice(0, 100).map((person) => ({ text: plain(person.name ?? `@${person.slackId}`), value: person.slackId }));
  const chosen = options.find((option) => option.value === picked) ?? null;
  return { options, chosen, element: { type: "static_select", action_id: actionId, placeholder: plain(placeholder), options, ...(chosen ? { initial_option: chosen } : {}) } };
}

// names: { slackId: display name } for the dropdown, which cannot show a mention.
export function addMemberCard(view, { picked = null, names = {} } = {}) {
  const key = view.project.key;
  const select = personSelect(ACCESS.pickAdd, view.candidates.map((person) => ({ ...person, name: names[person.slackId] ?? null })), picked, "Choose a person, or type to filter");
  if (select.options.length === 0) {
    return { text: `Add a member to ${key}: everyone in ${view.organization.name} is already on it.`, blocks: [mrkdwn(`*Add a member to ${key}*\nEveryone in ${view.organization.name} is already on this project. An organisation admin adds a new person to the organisation with \`add member @name\`.`), { type: "actions", block_id: "access_add", elements: [button(ACCESS.home, "Back", { projectId: key })] }] };
  }
  return {
    text: `Add a member to ${key}.`,
    blocks: [
      mrkdwn(`*Add a member to ${key}*\nOnly members of ${view.organization.name} can be chosen.`),
      { type: "actions", block_id: "access_add", elements: [select.element, button(ACCESS.saveAdd, "Save", { projectId: key, pick: select.chosen?.value ?? null }, "primary"), button(ACCESS.home, "Back", { projectId: key })] },
    ],
  };
}

export function removeMemberCard(view, { picked = null, names = {} } = {}) {
  const key = view.project.key;
  const select = personSelect(ACCESS.pickRemove, view.members.map((member) => ({ ...member, name: names[member.slackId] ?? member.name })), picked, "Choose the member to remove");
  return {
    text: `Remove a member from ${key}.`,
    blocks: [
      mrkdwn(`*Remove a member from ${key}*\nThey can no longer reply to the agent in this thread. Someone who is the only approver of a phase cannot be removed.`),
      { type: "actions", block_id: "access_remove", elements: [select.element, button(ACCESS.saveRemove, "Remove", { projectId: key, pick: select.chosen?.value ?? null }, "danger"), button(ACCESS.home, "Back", { projectId: key })] },
    ],
  };
}

// The first approver card: which phase.
export function phaseCard(view) {
  const key = view.project.key;
  const options = view.stages.map((stage) => ({ text: plain(stage.title), description: plain(stage.approvers.length ? `${stage.approvers.length} approver${stage.approvers.length === 1 ? "" : "s"}` : "No approver yet"), value: stage.stage }));
  return {
    text: `Approvers of ${key}: choose the phase.`,
    blocks: [
      mrkdwn(`*Approvers of ${key}*\nChoose the phase.`),
      { type: "actions", block_id: "access_phase", elements: [{ type: "static_select", action_id: ACCESS.pickPhase, placeholder: plain("Choose a phase, or type to filter"), options }, button(ACCESS.home, "Back", { projectId: key })] },
    ],
  };
}

// The second: who, and with more than one, all or any. picked: Slack ids ticked so far.
export function approversCard(view, { stage, picked = null, rule = null, names = {} } = {}) {
  const key = view.project.key;
  const target = view.stages.find((entry) => entry.stage === stage);
  const ticked = (picked ?? target?.approvers ?? []).filter((id) => view.members.some((member) => member.slackId === id && !ineligibility(view.definitions, member.role, stage)));
  const chosenRule = ticked.length > 1 ? (rule ?? target?.rule ?? "any") : "any";
  const state = { projectId: key, stage, picked: ticked, rule: chosenRule };
  // Plan #347: only members whose role is eligible for this step are offered.
  const onProject = view.members.filter((member) => member.slackId);
  const people = onProject.filter((member) => !ineligibility(view.definitions, member.role, stage)).slice(0, 20);
  const left = onProject.filter((member) => ineligibility(view.definitions, member.role, stage));
  const blocks = [mrkdwn(`*Who approves ${target?.title ?? stage} of ${key}?*\nPress a name to tick or untick it. Only members of the project whose role is eligible for this step can be chosen.`)];
  if (people.length === 0) blocks.push(mrkdwn(`:warning: Nobody on this project has a role that is eligible to approve ${target?.title ?? stage}. Add such a person to the project first.`));
  for (let at = 0; at < people.length; at += 5) {
    blocks.push({ type: "actions", block_id: `access_people_${at}`, elements: people.slice(at, at + 5).map((member) => button(ACCESS.toggle, `${ticked.includes(member.slackId) ? "☑" : "☐"} ${names[member.slackId] ?? member.name} · ${jobRoleTitle(member.role)}`.slice(0, 75), { ...state, toggle: member.slackId })) });
  }
  if (left.length) {
    const why = (member) => ({ "pm-only": "PM only", "no-role": "no role yet" })[ineligibility(view.definitions, member.role, stage)] ?? `${jobRoleTitle(member.role)} is not eligible`;
    blocks.push({ type: "context", elements: [{ type: "mrkdwn", text: `Not offered: ${left.map((member) => `<@${member.slackId}> (${why(member)})`).join(", ")}.`.slice(0, 2900) }] });
  }
  if (ticked.length > 1) {
    const options = [{ text: plain("All of them must approve"), value: "all" }, { text: plain("Any one of them is enough"), value: "any" }];
    blocks.push({ type: "section", text: { type: "mrkdwn", text: `*With ${ticked.length} approvers:*` }, accessory: { type: "radio_buttons", action_id: ACCESS.rule, options, initial_option: options.find((option) => option.value === chosenRule) } });
  }
  const summary = ticked.length ? `${ticked.map((id) => `<@${id}>`).join(", ")}${ticked.length > 1 ? (chosenRule === "all" ? " · all must approve" : " · any one is enough") : ""}` : "nobody yet";
  blocks.push({ type: "context", block_id: "access_state", elements: [{ type: "mrkdwn", text: `Chosen: ${summary}` }] });
  blocks.push({ type: "actions", block_id: "access_save", elements: [button(ACCESS.saveApprovers, "Save", state, "primary"), button(ACCESS.approvers, "Back", { projectId: key })] });
  return { text: `Who approves ${target?.title ?? stage} of ${key}? Chosen: ${summary}.`, blocks };
}

// A card that was closed, and the line that records a change.
export function accessRecord(text) {
  return { text, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text }] }] };
}

// The approval rules card. manage: the person may switch it.
export function rulesCard(view, { manage = false } = {}) {
  const on = view.state === "on";
  const since = view.setAt ? ` Set ${view.setBy ? `by <@${view.setBy}> ` : ""}<!date^${Math.floor(new Date(view.setAt).getTime() / 1000)}^{date_short} at {time}|earlier>.` : "";
  const blocks = [
    mrkdwn(`*Approval rules for ${view.organization.name}:* ${on ? ":large_green_circle: ON" : ":warning: OFF"}\n${on ? "Each phase is decided by the approvers named for it." : "Any organisation admin decides any phase with one click."}${since}`),
  ];
  if (manage) blocks.push({ type: "actions", block_id: "rules_home", elements: [on ? button(RULES.off, "Turn off", {}) : button(RULES.on, "Turn on", {}, "primary"), button(RULES.done, "Done", {})] });
  else blocks.push({ type: "context", elements: [{ type: "mrkdwn", text: "Only an organisation admin can change this." }] });
  return { text: `Approval rules for ${view.organization.name}: ${on ? "on" : "off"}.`, blocks };
}

export function rulesConfirmCard(view) {
  return {
    text: `Turn approval rules off for ${view.organization.name}?`,
    blocks: [
      mrkdwn(`*Turn approval rules off for ${view.organization.name}?*\nWhile off, any organisation admin decides any phase with one click.\nNamed approvers and the all-or-any rule are ignored, not deleted.`),
      mrkdwn(`:warning: This affects all ${view.projects} project${view.projects === 1 ? "" : "s"} of ${view.organization.name}.`),
      { type: "actions", block_id: "rules_confirm", elements: [button(RULES.confirmOff, "Yes, turn off", {}, "danger"), button(RULES.done, "Cancel", {})] },
    ],
  };
}

// The notice everyone sees in the channel when the switch changes.
export function rulesNotice(view, { userId }) {
  const text = view.state === "off"
    ? `:warning: *Approval rules are OFF for ${view.organization.name}.* Turned off by <@${userId}>. Until they are turned on again, any organisation admin can decide any phase.`
    : `:large_green_circle: *Approval rules are ON again for ${view.organization.name}.* Turned on by <@${userId}>. Each phase is decided by the approvers named for it.`;
  return { text, blocks: [mrkdwn(text)] };
}

function valueOf(action) {
  try {
    const value = JSON.parse(action?.value ?? "");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

// What a click on one of these cards means, or null for any other click.
export function accessAction(action) {
  const id = String(action?.actionId ?? "");
  if (Object.values(RULES).includes(id)) return { kind: id };
  if (!id.startsWith(PREFIX) || !Object.values(ACCESS).includes(id)) return null;
  const value = valueOf(action);
  const projectId = typeof value.projectId === "string" ? value.projectId : null;
  const picked = Array.isArray(value.picked) ? value.picked.filter((entry) => typeof entry === "string") : [];
  if (id === ACCESS.pickAdd || id === ACCESS.pickRemove || id === ACCESS.pickPhase || id === ACCESS.rule) return { kind: id, projectId, selected: action.selectedOptionValue ?? null };
  if (id === ACCESS.toggle) {
    const toggled = typeof value.toggle === "string" ? value.toggle : null;
    return { kind: id, projectId, stage: value.stage ?? null, rule: value.rule ?? null, picked: toggled ? (picked.includes(toggled) ? picked.filter((entry) => entry !== toggled) : [...picked, toggled]) : picked };
  }
  if (id === ACCESS.saveApprovers) return { kind: id, projectId, stage: value.stage ?? null, rule: value.rule ?? "any", picked };
  if (id === ACCESS.saveAdd || id === ACCESS.saveRemove) return { kind: id, projectId, pick: typeof value.pick === "string" ? value.pick : null };
  return { kind: id, projectId, stage: typeof value.stage === "string" ? value.stage : null };
}

// What the open approver card holds, read from its Save button: the phase,
// the people ticked, and the rule. A dropdown or radio click carries only its
// own value, so the rest is read from the card it is on.
export function approverState(blocks) {
  for (const block of blocks ?? []) {
    for (const element of block?.elements ?? []) {
      if (element?.action_id !== ACCESS.saveApprovers) continue;
      const value = valueOf({ value: element.value });
      return { projectId: value.projectId ?? null, stage: value.stage ?? null, rule: value.rule ?? "any", picked: Array.isArray(value.picked) ? value.picked : [] };
    }
  }
  return null;
}

// The project a card is for, from any of its buttons.
export function cardProject(blocks) {
  for (const block of blocks ?? []) {
    for (const element of block?.elements ?? []) {
      const projectId = valueOf({ value: element?.value }).projectId;
      if (typeof projectId === "string") return projectId;
    }
  }
  return null;
}

export function isAccessCommand(text) {
  return /^access$/i.test(String(text ?? "").replace(/<@[A-Z0-9]+(?:\|[^>]*)?>/gu, " ").trim());
}

export function isRulesCommand(text) {
  return /^approval rules$/i.test(String(text ?? "").replace(/<@[A-Z0-9]+(?:\|[^>]*)?>/gu, " ").replace(/\s+/g, " ").trim());
}
