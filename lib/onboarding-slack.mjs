// CD-043: the onboarding as Slack shows it (lib/onboarding.mjs decides what
// is offered and asked). Three cards, each replaced by a one-line record
// when it is answered, so nothing can be clicked twice:
//
//   choice card   a dropdown of workflow definitions (type to filter) and
//                 Continue
//   step card     what the chosen definition needs, and Start
//   record        "Workflow: ISO, chosen by @person" / "Started by @person"
//
// A Slack button does not carry the dropdown's value, so picking an option
// rewrites the card with the choice in the button; Continue then reads it.
import { definitionsFor, isDefinitionAvailable, ONBOARDING } from "./onboarding.mjs";
import { WORKFLOW_DEFINITIONS } from "./workflows.mjs";

export const ACTIONS = Object.freeze({ pick: "onboard_pick", proceed: "onboard_continue", source: "onboard_source", start: "onboard_start" });

function plain(text) {
  return { type: "plain_text", text: String(text).slice(0, 75) };
}

function option(definition) {
  return { text: plain(definition.title), description: plain(definition.short), value: definition.key };
}

// The choice card. chosen: the definition shown as selected (the proposal,
// or what the person picked), or null.
// head: a line above the question, for a card that is one step of a setup.
export function choiceCard({ chosen = null, reason = null, admin = false, head = null }) {
  const offered = definitionsFor({ admin });
  const selected = offered.find((definition) => definition.key === chosen) ?? null;
  const select = {
    type: "static_select",
    action_id: ACTIONS.pick,
    placeholder: plain("Choose a workflow, or type to filter"),
    options: offered.map(option),
    ...(selected ? { initial_option: option(selected) } : {}),
  };
  const lead = selected ? (reason ? `I suggest *${selected.title}*, because ${reason}. Press Continue, or choose another.` : `*${selected.title}* is selected. Press Continue.`) : "Choose how this should be built, then press Continue.";
  const text = `Which workflow should this follow? ${lead}`;
  return {
    text,
    blocks: [
      { type: "section", text: { type: "mrkdwn", text: `${head ? `${head}\n` : ""}*Which workflow should this follow?*\n${lead}` } },
      {
        type: "actions",
        block_id: "onboard_choice",
        elements: [select, { type: "button", action_id: ACTIONS.proceed, style: "primary", text: plain("Continue"), value: JSON.stringify({ definition: selected?.key ?? null }) }],
      },
      { type: "context", elements: [{ type: "mrkdwn", text: offered.map((definition) => `*${definition.title}*: ${definition.summary}`).join("\n") }] },
    ],
  };
}

// The step card of one definition. sources: for Debug, the projects that can
// be copied ([{ key }]); source: the one picked.
export function stepCard({ definition, sources = [], source = null }) {
  const about = ONBOARDING[definition];
  const title = WORKFLOW_DEFINITIONS[definition].title;
  if (!isDefinitionAvailable(definition)) {
    const text = `${title} workflow: not available yet. Nothing was created. Mention the app again to choose another workflow.`;
    return { text, blocks: [{ type: "section", text: { type: "mrkdwn", text: `*${title} workflow*\nNot available yet. Nothing was created. Mention the app again to choose another workflow.` } }] };
  }
  const blocks = [{ type: "section", text: { type: "mrkdwn", text: `*${title} workflow*\n${about.needs}\n${about.start} Nothing exists until then.` } }];
  const elements = [];
  if (definition === "debug") {
    const options = sources.slice(0, 100).map((project) => ({ text: plain(project.key), value: project.key }));
    if (options.length === 0) {
      return { text: `${title} workflow: there is no project to copy yet.`, blocks: [{ type: "section", text: { type: "mrkdwn", text: `*${title} workflow*\nThere is no project to copy yet. A project can be copied once its feature plan is approved.` } }] };
    }
    const picked = options.find((entry) => entry.value === source) ?? null;
    elements.push({ type: "static_select", action_id: ACTIONS.source, placeholder: plain("Choose the project to copy"), options, ...(picked ? { initial_option: picked } : {}) });
    source = picked?.value ?? null;
  }
  elements.push({ type: "button", action_id: ACTIONS.start, style: "primary", text: plain("Start"), value: JSON.stringify({ definition, source: definition === "debug" ? source : undefined }) });
  blocks.push({ type: "actions", block_id: "onboard_step", elements });
  return { text: `${title} workflow. ${about.needs} ${about.start}`, blocks };
}

// A card that was answered: one line, no controls.
export function chosenRecord({ definition, userId }) {
  const text = `Workflow: *${WORKFLOW_DEFINITIONS[definition].title}*, chosen by <@${userId}>.`;
  return { text, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text }] }] };
}

export function startedRecord({ definition, userId, source = null }) {
  const text = `*${WORKFLOW_DEFINITIONS[definition].title}* workflow started by <@${userId}>${source ? `, from \`${source}\`` : ""}.`;
  return { text, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text }] }] };
}

// Owner, 2026-12-06: what the thread says when a project was started from a
// brief. binding: the record that ties the thread to the project
// (lib/orchestrator.mjs renderThreadProjectBinding), kept in the text.
export function briefStartedRecord({ definition, projectId, title, repo, url, userId, binding = null }) {
  const workflow = WORKFLOW_DEFINITIONS[definition].title;
  const visible = [
    `:white_check_mark: *${title}* · \`${projectId}\` · ${workflow} workflow · started by <@${userId}> from a brief.`,
    `Repository: <${url}|${repo}>. The brief is saved there, unchanged, as \`projects/${projectId}/docs/brief.md\`.`,
    `Nothing else has started. How the ${workflow} workflow goes on from a brief is still to be decided.`,
  ].join("\n");
  return { text: binding ? `${visible}\n${binding}` : visible, blocks: [{ type: "section", text: { type: "mrkdwn", text: visible } }] };
}

function valueOf(action) {
  try {
    const value = JSON.parse(action?.value ?? "");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

// What a click on an onboarding card means, or null for any other click.
//   { kind: "pick", definition }            the dropdown changed
//   { kind: "continue", definition }        Continue (definition may be null)
//   { kind: "source", source }              Debug's project dropdown changed
//   { kind: "start", definition, source }
export function onboardingAction(action) {
  const id = action?.actionId;
  if (id === ACTIONS.pick) return { kind: "pick", definition: action.selectedOptionValue ?? null };
  if (id === ACTIONS.source) return { kind: "source", source: action.selectedOptionValue ?? null };
  if (id === ACTIONS.proceed) {
    const value = valueOf(action);
    return { kind: "continue", definition: typeof value.definition === "string" ? value.definition : null };
  }
  if (id === ACTIONS.start) {
    const value = valueOf(action);
    if (typeof value.definition !== "string" || !isDefinitionAvailable(value.definition)) return null;
    return { kind: "start", definition: value.definition, source: typeof value.source === "string" ? value.source : null };
  }
  return null;
}

// Whether a thread has an onboarding card that is still waiting.
export function pendingOnboarding(messages) {
  return (messages ?? []).some((message) => (message?.blocks ?? []).some((block) => block?.block_id === "onboard_choice" || block?.block_id === "onboard_step"));
}

// A thread's messages, oldest first, as lib/onboarding.mjs requestFrom reads
// them. request: a Slack Web API caller. An unreadable thread is empty.
export async function readThread(request, { channelId, threadTs }) {
  const out = [];
  let cursor;
  for (let page = 0; page < 5; page += 1) {
    const result = await request("conversations.replies", { channel: channelId, ts: threadTs, limit: 200, ...(cursor ? { cursor } : {}) });
    if (!result?.ok) break;
    for (const message of result.messages ?? []) {
      out.push({
        ts: message.ts,
        user: message.user ?? null,
        text: message.text ?? "",
        isBot: Boolean(message.bot_id) || message.subtype === "bot_message",
        files: (message.files ?? []).map((file) => ({ id: file.id, name: file.name, size: file.size, url: file.url_private_download ?? file.url_private })),
      });
    }
    cursor = result.response_metadata?.next_cursor;
    if (!cursor) break;
  }
  return out;
}
