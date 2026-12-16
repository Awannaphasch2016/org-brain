// Every message karant.ai posts in Slack is one of two types (CD-035,
// owner, 2026-12-04). Whoever adds or edits a message answers one question,
// "what is this message for?", and uses the matching function here. No other
// file calls Slack's chat.postMessage, chat.update, or chat.postEphemeral
// (tests/thread-messages.test.mjs enforces it).
//
//   State record: a fact or a request for a decision: an acknowledgement, a
//     decision notice, a gate card, a question, a notice. Posted with
//     postRecord. It never changes with time; reviseRecord edits it only when
//     the fact it records changes (a card's checks finish, a question is
//     answered). whisper is a record shown to one person only.
//
//   Run status: "an agent, or another slow job, is working". One message per
//     run, posted when the run starts (startRunStatus). It shows what the run
//     is doing, when it started, and for how long; the phase watch refreshes
//     it every 2 minutes while the run is active (refreshedRunStatus), and it
//     is edited one last time when the run ends or fails (finalNotice), then
//     never again.
//
// karant.ai runs in functions that end with each request, so nothing here
// keeps a timer. A run's state lives in its status message's text, as markers
// people never see, and the phase watch (lib/phase-watch.mjs) reads them back.
import { activityLabel } from "./activity.mjs";
import { HARNESS_HOOK } from "./harness.mjs";
import { metadataFor } from "./gate-cards.mjs";
import { readWholeThread } from "./thread-reader.mjs";
import { stepTitle } from "./phases.mjs";
import { recordRunStatus } from "./run-log.mjs";
import { movedProjectLine, projectLineOf } from "./project-line.mjs";
import { estimateWords, nextStage, progressBar, stageCount, stageWords, WORK_UNITS, workWords } from "./run-progress.mjs";
import { b2Card, DOTS as DOT, slackLayout } from "./b2-card.mjs";
import { memberName, mergeNotes, mergeTeams, notesMarker, readNotesMarker, readTeamMarker, rotated, teamMarker } from "./run-team.mjs";

// slack: (method, body) => Promise, or an object with request(method, body).
function caller(slack) {
  if (typeof slack === "function") return slack;
  if (typeof slack?.request === "function") return slack.request.bind(slack);
  return null;
}

function messageBody(channelId, threadTs, payload) {
  // Owner, 2026-12-15: no link or file previews under karant.ai's messages;
  // they take thread space without adding to the card.
  const body = { channel: channelId, text: payload.text, unfurl_links: false, unfurl_media: false };
  const thread = payload.threadTs ?? threadTs;
  if (thread) body.thread_ts = thread;
  Object.assign(body, slackLayout(payload));
  // Owner, 2026-12-09: a gate card carries its identity as message metadata.
  const metadata = metadataFor(payload);
  if (metadata) body.metadata = metadata;
  return body;
}

// ── State records ────────────────────────────────────────────────────────

// Posts a state record. payload: { text, blocks?, threadTs? }.
export function postRecord(slack, { channelId, threadTs = null }, payload) {
  return caller(slack)("chat.postMessage", messageBody(channelId, threadTs, payload));
}

// Keeps a state record at the top of its channel (a channel's setup guide).
// Needs the Slack permission pins:write; without it the record stays unpinned.
export function pinRecord(slack, { channelId }, ts) {
  return Promise.resolve(caller(slack)("pins.add", { channel: channelId, timestamp: ts })).catch(() => null);
}

// Edits a state record because the fact it records changed. Never on a timer.
export function reviseRecord(slack, { channelId }, ts, payload) {
  const body = { channel: channelId, ts, text: payload.text ?? "", ...slackLayout(payload, { edit: true }) };
  // Every edit of a gate card sends its identity again (lib/gate-cards.mjs).
  const metadata = metadataFor(payload);
  if (metadata) body.metadata = metadata;
  return caller(slack)("chat.update", body);
}

// A card only one person sees: a record with blocks, such as an R3 reply
// to a top-level mention (lib/top-router.mjs).
export function whisperCard(slack, { channelId, threadTs = null }, userId, payload) {
  return caller(slack)("chat.postEphemeral", { channel: channelId, user: userId, text: payload.text, ...(payload.blocks?.length ? { blocks: payload.blocks } : {}), ...(threadTs ? { thread_ts: threadTs } : {}) });
}

// A record only one person sees.
export function whisper(slack, { channelId, threadTs = null }, userId, text) {
  return caller(slack)("chat.postEphemeral", { channel: channelId, user: userId, text, ...(threadTs ? { thread_ts: threadTs } : {}) });
}

// Tells one person something they must not miss, such as why their message
// got no answer (issue #356: a non-member's mention got nothing visible). It
// is whispered; when Slack refuses the whisper, it is posted as a reply under
// the person's message, so they are never left with silence. Returns what
// happened: "whispered", "posted", or "failed". Never throws.
// where.replyTs: the message to reply under when the whisper is refused.
export async function tellOnePerson(slack, { channelId, threadTs = null, replyTs = null }, userId, text) {
  try {
    const sent = await whisper(slack, { channelId, threadTs }, userId, text);
    if (sent?.ok !== false) return "whispered";
  } catch {
    // Refused: post it instead.
  }
  try {
    const posted = await postRecord(slack, { channelId, threadTs: threadTs ?? replyTs }, { text: `<@${userId}> ${text}` });
    return posted?.ok === false ? "failed" : "posted";
  } catch {
    return "failed";
  }
}

// What a person who is not a member of the place's organisation is told when
// they address the app. organization: the organisation's name, when known.
export function notMemberNotice({ organization = null, reason = null } = {}) {
  if (!organization) return `I can't act on that: ${reason ?? "you are not a member here"}.`;
  return (
    `I can't act on that: you are not a member of ${organization} yet. ` +
    `An organization admin can add you: they mention me, choose Organization settings, then Members and roles, then Add a person. ` +
    `Then mention me again.`
  );
}

// ── Run status ───────────────────────────────────────────────────────────

// The markers in a status message's text: (ref …) the request this run
// answers, (resume agent session line) where reading stopped, (active
// seconds) when the run last moved, (doing tool) its latest activity. Slack
// shows a message's blocks instead of its text, so people never see them.
// Live 2026-11-30: "(resume implementation wrun_41M8… 9072)" in the thread.
const MARKERS = /\s*\((?:ref|resume|active|doing|stage|work|resumed|team|notes|v) [^)]*\)/g;
const REF = /\(ref ([A-Za-z0-9._:-]+)\)/;
const RESUME = /\(resume ([a-z-]+) ([A-Za-z0-9_-]+) (\d+)\)/;
const ACTIVE = /\(active (\d+)\)/;
const DOING = /\(doing ([A-Za-z0-9._-]+)\)/;
const STAGE = /\(stage (\d+)\)/;
const WORK = /\(work (\d+)(?:\/(\d+))?\)/;
// (resumed seconds): when a run that had shown "may have stopped" moved again.
const RESUMED = /\(resumed (\d+)\)/;
// (v 2): this status is the one place that holds its run's position (owner,
// 2026-12-04, option A). Its marker counts even under newer messages.
const V2 = /\(v 2\)/;
// A record kept in the status message's text after the markers (the thread's
// session binding, lib/orchestrator.mjs), carried through every edit.
const CARRY = /\n```[\s\S]*$/;

export function visibleText(text) {
  return String(text ?? "").replace(CARRY, "").replace(MARKERS, "").trim();
}

// A quiet notice: grey context text, no machine markers.
export function quietBlocks(text) {
  return [{ type: "context", elements: [{ type: "mrkdwn", text: visibleText(text) || " " }] }];
}

// text: what the readers parse (and Slack's fallback). shown: what people
// see, when it differs from the text without its markers.
function notice(text, shown = null) {
  return { text, blocks: shown ? [{ type: "context", elements: [{ type: "mrkdwn", text: shown }] }] : quietBlocks(text) };
}

// The loading emoji in front of an active run. Slack's own emoji do not
// move; set FACTORY_LOADING_EMOJI to a custom animated one, such as :loading:.
export function loadingEmoji(env = process.env) {
  const custom = String(env?.FACTORY_LOADING_EMOJI ?? "").trim();
  return /^:[a-z0-9_+-]{1,60}:$/.test(custom) ? custom : "⏳";
}

// The record is copied forward from its opening fence, wherever that starts,
// the way the thread's readers find it (parseFencedRecord,
// lib/gate-decision.mjs). Issue #435 (live 2026-12-11): both Build statuses
// lost their record at an edit, and the watch then followed the Architecture
// run's record instead. The copy took the first line break followed by a
// fence: with no line break right before the opening fence, that was the
// closing fence, and only the closing ``` was kept.
export function carriedRecord(text) {
  const given = String(text ?? "");
  const fence = given.search(/```json/);
  if (fence >= 0) return given.slice(fence);
  return given.match(CARRY)?.[0].slice(1) ?? null;
}

// ack: the decision this run acts on (CD-031), shown above the notice so the
// person sees what was received before the agent acts on it.
export function workingNotice(ref, ack = null) {
  const lead = ack ? `${ack}\n` : "";
  return { text: `${lead}Working on it. This can take a few minutes. (ref ${ref})`, ...b2Card({ kind: "working", title: `${loadingEmoji()} ${DOT.running} Working on it`, intro: `${lead}This can take a few minutes.`, waitingOn: "Nobody: the agent is working" }) };
}

// The acknowledgement of a "continue" once the run's own status has taken
// over: a state record that keeps the request's ref, so the same message is
// never handled twice.
export function checkedNotice(ref, { delivered = false } = {}) {
  const words = delivered ? "Checked the run: another check had already delivered its output." : "Checked the run: its status is in the run's status message above.";
  return notice(`${words}${ref ? ` (ref ${ref})` : ""}`);
}

// An older status of the same session that a newer one replaced.
export function supersededNotice({ agent = null, ref = null }) {
  return { ...notice(`${stepTitle({ agent })}: this run continues in the status message below.${ref ? ` (ref ${ref})` : ""}`), final: true };
}

// The first state of a run that a gate approval starts: there is no request
// message to acknowledge, so the status names the step that started.
export function startedNotice({ agent = null, projectId = null, ref = null }) {
  const step = stepTitle({ agent });
  const words = `${step} started${projectId ? ` for \`${projectId}\`` : ""}.`;
  return { text: `${words}${ref ? ` (ref ${ref})` : ""}`, ...b2Card({ kind: "working", title: `${loadingEmoji()} ${DOT.running} ${step} · started`, intro: projectId ? `For \`${projectId}\`.` : "", waitingOn: "Nobody: the agent is working" }), line: agent ? { agent, state: "running" } : null };
}

export const FINISHED_NOTICE = notice("The agent finished this step.");

export const UNFINISHED_NOTICE = {
  text: "The agent is still working. Its answer will be posted here when it is ready, usually within two minutes of it finishing. You can also reply \"continue\" in this thread to get it.",
};

// Shown when a run has produced nothing for a while (F-029: a production
// deployment during a run stops it without a result or a notice).
export const STALLED_NOTICE = {
  text: "No progress for some time: the agent may have stopped, for example after a deployment. Reply \"continue\" in this thread to check again. If nothing follows, ask karant.ai to start this step again.",
};

// Plan #347: the same check as replying "continue", as a button on a status
// that says its run may have stopped.
export const RUN_CHECK = "run_check";
// Owner, 2026-12-09 (#364): a run that stopped with an error offers Try
// again, which does what replying "continue" does.
export const RUN_RETRY = "run_retry";
function retryBlock() {
  return { type: "actions", block_id: "run_retry", elements: [{ type: "button", action_id: RUN_RETRY, text: { type: "plain_text", text: "Try again" }, style: "primary", value: "retry" }] };
}
function checkNowBlock() {
  return { type: "actions", block_id: "run_check", elements: [{ type: "button", action_id: RUN_CHECK, text: { type: "plain_text", text: "Check now" }, value: "check" }] };
}

function clock(ms) {
  return `${new Date(ms).toISOString().slice(11, 16)} UTC`;
}

// Slack shows this in each reader's own time zone, so the start time is
// right between refreshes; the text after | is for clients that cannot.
function slackTime(ms) {
  return `<!date^${Math.floor(ms / 1000)}^{time}|${clock(ms)}>`;
}

// Elapsed time is shown only when it is plausible for one run (under a day),
// so a wrong start time never shows as hours of work.
const MAX_ELAPSED_MS = 24 * 60 * 60 * 1000;

export function elapsedText(ms) {
  if (!Number.isFinite(ms) || ms < 0 || ms > MAX_ELAPSED_MS) return "";
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return "under a minute";
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

function capitalize(text) {
  return text ? `${text[0].toUpperCase()}${text.slice(1)}` : text;
}

function safeTool(activity) {
  const tool = String(activity?.tool ?? "").replace(/[^A-Za-z0-9._-]/g, "");
  return tool || null;
}

// A running run's status. It is read from the session stream: what the run
// is doing, when it started, for how long, and when it last moved.
// lastActivity (ms): when the run last moved on; startedAt (ms): when the
// status message was first posted. stage: the step's stage reached so far
// (lib/run-progress.mjs); work: { count, total } of the step's counted work.
// resumedAt (ms): when a run that had shown "may have stopped" moved again;
// the status says so for the rest of the run.
// team: the subagents the lead started ([{ name, state }], lib/run-team.mjs);
// recent: the lead's last few activities, which its line shows in turn.
// notes: what the lead asked each subagent and what each reported back
// ({ lines, latest }, lib/run-team.mjs), for the roster lines and "Latest".
export function unfinishedNotice({ agent, sessionId, nextIndex, lastActivity = null, stalled = false, activity = null, startedAt = null, now = Date.now(), ref = null, stage = null, work = null, resumedAt = null, team = null, recent = null, notes = null }) {
  if (!agent || !sessionId || !Number.isInteger(nextIndex)) return notice(UNFINISHED_NOTICE.text);
  const step = stepTitle({ agent });
  const doing = activity ? `: ${activityLabel(activity)}` : "";
  const spent = Number.isFinite(startedAt) ? elapsedText(now - startedAt) : "";
  const elapsed = spent ? ` ${capitalize(spent)} so far. Started ${slackTime(startedAt)}.` : "";
  const last = Number.isFinite(lastActivity) ? ` Last activity: ${clock(lastActivity)}.` : "";
  const lead = stalled
    ? `${step}: ${STALLED_NOTICE.text}`
    : `${step} is still working${doing}.${elapsed}${last} The answer is posted here when it is ready; reply "continue" to check now.`;
  const stalledLast = stalled ? last : "";
  const tool = safeTool(activity);
  const reached = nextStage(agent, stage, tool);
  const count = Number.isInteger(work?.count) && work.count > 0 ? work.count : 0;
  const again = !stalled && Number.isFinite(resumedAt) && resumedAt > 0 ? resumedAt : null;
  const state = [
    Number.isFinite(lastActivity) ? ` (active ${Math.floor(lastActivity / 1000)})` : "",
    tool ? ` (doing ${tool})` : "",
    reached ? ` (stage ${reached})` : "",
    count ? ` (work ${count}${Number.isInteger(work?.total) ? `/${work.total}` : ""})` : "",
    again ? ` (resumed ${Math.floor(again / 1000)})` : "",
    teamMarker(team),
    team?.length ? notesMarker(notes) : "",
    " (v 2)",
  ].join("");
  const text = `${lead}${stalledLast}${state}${ref ? ` (ref ${ref})` : ""} (resume ${agent} ${sessionId} ${nextIndex})`;
  const shown = { text, ...runningDisplay({ agent, step, activity, stalled, startedAt, lastActivity, now, stage: reached, work: count ? { count, total: work?.total ?? null } : null, spent, resumedAt: again, team, recent, notes }) };
  // What the web shows of the run (org-brain-ui #21): the same session,
  // stage and last activity as this status.
  const total = stageCount(agent);
  const run = {
    sessionId,
    // While the Tester waits for browser verification, the label says so (ST-TST-08).
    progress: reached && total ? { current: reached, total, label: capitalize(browserWaitWords({ activity, lastActivity, now })) || stageWords(agent, reached) || "" } : null,
    lastActivityAt: Number.isFinite(lastActivity) ? new Date(lastActivity).toISOString() : null,
  };
  // A run that may have stopped can be checked from its own status.
  return { ...shown, blocks: stalled ? [...shown.blocks, checkNowBlock()] : shown.blocks, running: true, line: { agent, state: stalled ? "stalled" : "running" }, run };
}

// The Tester's pull request tool waits for browser verification by design:
// "waiting for browser verification, minute N of up to 30", or "".
function browserWaitWords({ activity, lastActivity, now }) {
  return activity?.tool === "open_verified_test_pull_request" && Number.isFinite(lastActivity) && now - lastActivity >= 60_000
    ? `waiting for browser verification, minute ${Math.min(30, Math.floor((now - lastActivity) / 60_000))} of up to 30`
    : "";
}

// What people see for a running run: a B2 card with the blue bar (owner,
// 2026-12-12; docs/slack-message-style.md). The title carries the agent's
// dot: green while it moves, orange when it runs longer than usual, red when
// it may have stopped (S3, owner 2026-12-13). Returns { blocks, color }.
function runningDisplay({ agent, step, activity, stalled, startedAt, lastActivity, now, stage, work, spent, resumedAt = null, team = null, recent = null, notes = null }) {
  const last = Number.isFinite(lastActivity) ? slackTime(lastActivity) : "";
  const total = stageCount(agent);
  const bar = progressBar(agent, stage);
  const where = stage && total ? `stage ${stage} of ${total}` : "";
  if (stalled) {
    return b2Card({
      kind: "working",
      title: `${DOT.stuck} ${step} · may have stopped`,
      intro: `_${STALLED_NOTICE.text.replace('Reply "continue" in this thread to check again.', 'Press Check now, or reply "continue" in this thread, to check again.')}_`,
      rows: [["Progress", [bar, where].filter(Boolean).join("  ")], ["So far", spent], ["Last activity", last]],
      waitingOn: "You: press Check now",
    });
  }
  const estimate = Number.isFinite(startedAt) ? estimateWords(agent, now - startedAt) : { words: "", late: false };
  const words = stage ? stageWords(agent, stage) : activity ? activityLabel(activity) : "";
  // The Tester's pull request tool waits for browser verification by design.
  const waiting = browserWaitWords({ activity, lastActivity, now });
  const state = Number.isFinite(resumedAt) ? `running again since ${slackTime(resumedAt)}` : "working";
  const dot = estimate.late ? DOT.slow : DOT.running;
  const intro = [spent ? `${spent} so far` : "", estimate.words, Number.isFinite(startedAt) ? `started ${slackTime(startedAt)}` : ""].filter(Boolean).join(" · ");
  // Rule A (owner, 2026-12-13): one agent shows the stage it is in; a team
  // (T1) shows a line per agent, the lead's rotating through what it did last.
  const members = Array.isArray(team) ? team : [];
  const doing = [members.length ? rotated(recent, now) || words : words, waiting].filter(Boolean).join(" · ");
  // Each subagent's line says what it was asked while it works and what it
  // reported once it is done; "Latest" keeps the last three exchanges (T1,
  // owner 2026-12-14).
  const said = members.length ? notes : null;
  const memberLine = (member) => {
    const line = said?.lines?.[member.name] ?? {};
    if (member.state === "failed") return "stopped with an error";
    if (member.state === "running") return line.asked ? `_Asked:_ ${line.asked}` : "working";
    return line.found ? `_Found:_ ${line.found}` : "done";
  };
  const roster = members.length
    ? [`${dot} *Lead*  ${doing || "working"}`, ...members.map((member) => `${member.state === "running" ? DOT.running : member.state === "failed" ? DOT.stuck : DOT.idle} *${memberName(member.name)}*  ${memberLine(member)}`)].join("\n")
    : "";
  const latest = (said?.latest ?? []).map((entry) => `${entry.at ? `${slackTime(entry.at * 1000)}  ` : ""}${entry.to ? `_Lead to ${memberName(entry.to)}:_` : `*${memberName(entry.from)}* found:`} ${entry.text}`);
  const running = members.filter((member) => member.state === "running").length + 1;
  return b2Card({
    kind: "working",
    title: `${loadingEmoji()} ${dot} ${step} · ${members.length && !Number.isFinite(resumedAt) ? `${running} working` : state}`,
    intro: [intro ? `_${intro}_` : "", roster, latest.length ? `*Latest*\n${latest.join("\n")}` : ""].filter(Boolean).join("\n"),
    rows: [
      ["Progress", [bar, where].filter(Boolean).join("  ")],
      ["Doing", members.length ? "" : doing],
      ["Work", workWords(agent, work)],
      ["Last activity", last],
    ],
    waitingOn: members.length ? "Nobody: the team is working" : "Nobody: the agent is working",
    footer: 'Reply "continue" in this thread to check now.',
  });
}


// The final state of a run's status message. After it, the message is never
// edited again: it carries no resume marker, so the watch passes it by.
// waitingFor (plan #347): the Slack ids of the people who have to act next:
// whoever may decide the card, or whoever the agent asked. The status names
// them, so nobody has to guess whose turn it is.
export function finalNotice({ agent = null, state, failed = null, startedAt = null, now = Date.now(), ref = null, waitingFor = [] }) {
  const people = [...new Set((waitingFor ?? []).filter((id) => typeof id === "string" && /^[UW][A-Z0-9]+$/.test(id)))];
  const named = people.length ? ` Waiting for ${people.map((id) => `<@${id}>`).join(", ")}.` : "";
  const step = stepTitle({ agent });
  const spent = Number.isFinite(startedAt) ? elapsedText(now - startedAt) : "";
  const took = spent ? ` (${spent})` : "";
  let text;
  // The B2 card people see (docs/slack-message-style.md): kind, title, intro.
  let card;
  const mentions = people.map((id) => `<@${id}>`).join(", ");
  const unknownWorkflow = state === "failed" && failed?.outcome === "cancelled" && failed?.hook === HARNESS_HOOK;
  if (unknownWorkflow) {
    // Owner, 2026-12-10: a session that does not know its project's
    // workflow stops and says so; it never runs with another workflow's
    // settings (lib/harness-runtime.ts harnessHook).
    text = `${step} stopped before doing any work: its session could not tell which project and workflow it is for, and karant.ai does not guess, because the wrong guess runs the step with another workflow's settings. Nothing was changed. Press Try again, or reply "continue" in this thread: karant.ai names the project with your message. If it stops the same way, this project's workflow is not recorded and needs a fix on karant.ai's side.`;
    card = { kind: "error", title: `🔴 ${step} · stopped`, intro: text, waitingOn: "You: press Try again" };
  } else if (state === "failed") {
    const why = failed?.message ? `: ${failed.message}` : failed?.outcome === "cancelled" ? ": the run was cancelled" : "";
    text = `${step} stopped with an error${why}. Press Try again, or reply "continue" in this thread; if it fails the same way, ask karant.ai to start this step again.`;
    card = { kind: "error", title: `🔴 ${step} · stopped`, intro: `Stopped with an error${why}.`, rows: [["So far", spent]], waitingOn: "You: press Try again", footer: 'Or reply "continue" in this thread. If it fails the same way, ask karant.ai to start this step again.' };
  } else if (state === "decision" && failed) {
    // Live 10 Dec (#435): the SRS run posted its card, and only then did the
    // agent's next model call fail (the OpenRouter key's limit). The status
    // said "stopped with an error" with Try again, while the card waited
    // below. A card the turn posted is what the person decides; the status
    // says the error came after it, and offers no Try again.
    const why = failed.message ? `: ${String(failed.message).replace(/[.\s]+$/, "")}` : failed.outcome === "cancelled" ? ": the run was cancelled" : "";
    text = `${step}: done${took}. Your decision is needed on its approval card.${named} The agent stopped with an error after posting the card${why}. That does not change the card, so Try again is not needed.`;
    card = { kind: "decision", title: `${step} · needs your decision`, intro: `Done${took}. Your decision is needed on its approval card.`, rows: [["Note", `The agent stopped with an error after posting the card${why}. The card is unchanged, so Try again is not needed.`]], waitingOn: mentions || "The deciders, on the approval card" };
  } else if (state === "waiting") {
    text = `${step}: waiting for your answer below${took}.${named}`;
    card = { kind: "question", title: `${step} · waiting for your answer`, intro: "The question is below.", rows: [["So far", spent]], waitingOn: mentions || "The person asked, below" };
  } else if (state === "posted") {
    text = `${step}: progress posted below.`;
    card = { kind: "working", title: `${step} · progress posted below`, waitingOn: "Nobody" };
  } else if (state === "decision") {
    // 2026-12-15, seen in a live thread: a green tick before "needs your
    // decision" read as "approved". The style guide (docs/slack-message-style.md) has no tick
    // on this status; the orange colour carries it.
    text = `${step}: done${took}. Your decision is needed on the card below.${named}`;
    card = { kind: "decision", title: `${step} · needs your decision`, intro: `Done${took}. Your decision is needed on the card below.`, rows: [["Progress", progressBar(agent, null, { done: true })]], waitingOn: mentions || "The deciders, on the card below" };
  } else if (state === "undelivered") {
    // L-111: the card did not reach Slack. What is posted below says why,
    // and whether another attempt follows.
    text = `${step}: done${took}. Its approval card did not go through; see the messages below.`;
    card = { kind: "decision", title: `🟠 ${step} · card not delivered`, intro: `Done${took}. Its approval card did not go through; the messages below say why.`, waitingOn: "Nobody: see the messages below" };
  } else {
    // Owner, 2026-12-04: "Ready for you below" was shown when no card came.
    // Owner's walkthrough, 2026-12-14: Release ended with a question and
    // nothing delivered under a green "Release · done". A run that ends
    // without a card has replied; whether its step is done is for the reply
    // to say, so the status carries no tick and no full progress bar.
    text = `${step}: replied${took}. The reply is below; no approval card was posted.`;
    card = { kind: "working", title: `${step} · replied, no card`, intro: "The reply is below. No approval card was posted, so nothing waits for a decision.", rows: [["Took", spent]], waitingOn: "Nobody" };
  }
  // The project's message in the channel follows: "posted" is progress, not a new state.
  const line = agent && state !== "posted" && state !== "undelivered" ? { agent, state: ["failed", "waiting", "decision"].includes(state) ? state : "done", waitingFor: people } : null;
  const shown = { text: `${text}${ref ? ` (ref ${ref})` : ""}`, ...b2Card(card) };
  // What the web shows of a failed run (org-brain-ui #21): the error, and
  // whether it stopped before doing any work.
  const run = state === "failed" ? { error: unknownWorkflow ? null : failed?.message ? String(failed.message) : failed?.outcome === "cancelled" ? "the run was cancelled" : null, reason: unknownWorkflow ? "workflow_unknown" : null } : null;
  return { ...shown, blocks: state === "failed" ? [...shown.blocks, retryBlock()] : shown.blocks, final: true, line, run };
}

// The same notice as it was written before the app was renamed (CD-044),
// so a thread that holds one is still read correctly.
const STALLED_NOTICE_BEFORE = STALLED_NOTICE.text.replace("karant.ai", "ISO Workflows");

export function isStalledNotice(text) {
  const given = String(text ?? "");
  return given.includes(STALLED_NOTICE.text) || given.includes(STALLED_NOTICE_BEFORE);
}

function fromApp(message) {
  return Boolean(message?.bot_id || message?.botId || message?.isBot || message?.isMe);
}

// The active run of a session, read back from the thread: the resume point
// when the app's latest output is an unfinished notice for this session.
// Working notices and people's messages are skipped; any other app message
// means the turn was delivered.
export function pendingResume(messages, sessionId) {
  // A status written before option A is the resume point only while it is
  // the app's latest output: any other app message after it means its turn
  // was delivered. A (v 2) status holds its run's position by itself, so
  // its marker counts under newer messages too; it loses the marker when
  // the run ends.
  let delivered = false;
  for (const message of [...(messages ?? [])].reverse()) {
    const text = String(message?.text ?? "");
    const match = text.match(RESUME);
    if (match) {
      if (match[2] !== sessionId) return null;
      if (delivered && !V2.test(text)) return null;
      // changedTs: when the notice was posted or last rewritten (Slack's
      // edited.ts). lastActivity (ms): when the run last moved; a notice
      // written before CD-035 has no marker, and its last edit stands in.
      const changedTs = message?.edited?.ts ?? message?.ts ?? null;
      const active = text.match(ACTIVE);
      const lastActivity = active ? Number(active[1]) * 1000 : changedTs ? Number(changedTs) * 1000 : null;
      const tool = text.match(DOING)?.[1] ?? null;
      const stage = text.match(STAGE);
      const work = text.match(WORK);
      const resumed = text.match(RESUMED);
      return {
        agent: match[1],
        sessionId: match[2],
        startIndex: Number(match[3]),
        messageTs: message?.ts ?? null,
        changedTs,
        stalled: isStalledNotice(text),
        ref: text.match(REF)?.[1] ?? null,
        lastActivity,
        activity: tool ? { tool, label: null } : null,
        carry: carriedRecord(text),
        stage: stage ? Number(stage[1]) : null,
        work: work ? { count: Number(work[1]), total: work[2] ? Number(work[2]) : null } : null,
        resumedAt: resumed ? Number(resumed[1]) * 1000 : null,
        team: readTeamMarker(text),
        notes: readNotesMarker(text),
      };
    }
    if (!fromApp(message) || /\(ref [A-Za-z0-9._:-]+\)/.test(text)) continue;
    delivered = true;
  }
  return null;
}

// The run that the thread's newest (v 2) status names, from its marker, or
// null. Only the app's own messages count: the watch takes over the run a
// status names when the thread's record names its project and no run, and
// otherwise says why it left the thread alone (issue #404).
export function runNamedByStatus(messages) {
  for (const message of [...(messages ?? [])].reverse()) {
    const text = String(message?.text ?? "");
    const match = text.match(RESUME);
    if (match && V2.test(text) && fromApp(message)) return { agent: match[1], sessionId: match[2], messageTs: message?.ts ?? null };
  }
  return null;
}

// Older (v 2) statuses of the same session that still carry a marker, below
// the newest one: a later run of the session replaced them.
export function supersededRuns(messages, pending) {
  if (!pending?.messageTs) return [];
  return (messages ?? [])
    .filter((message) => fromApp(message) && message?.ts && Number(message.ts) < Number(pending.messageTs))
    .filter((message) => {
      const text = String(message.text ?? "");
      const match = text.match(RESUME);
      return Boolean(match) && match[2] === pending.sessionId && V2.test(text);
    })
    .map((message) => ({ ts: message.ts, agent: String(message.text).match(RESUME)[1], ref: String(message.text).match(REF)?.[1] ?? null, carry: carriedRecord(message.text) }));
}

// Older (v 2) statuses of other runs that still carry a marker, below the
// status of the run the watch follows: a newer run of the thread replaced
// them. Issue #435 (live 2026-12-11, lunch-poll-runner-1): Build's first run
// kept saying "Build running" after a second Build run had started below it.
export function replacedRuns(messages, pending) {
  if (!pending?.messageTs) return [];
  return (messages ?? [])
    .filter((message) => fromApp(message) && message?.ts && Number(message.ts) < Number(pending.messageTs))
    .filter((message) => {
      const text = String(message.text ?? "");
      const match = text.match(RESUME);
      return Boolean(match) && match[2] !== pending.sessionId && V2.test(text);
    })
    .map((message) => ({ ts: message.ts, agent: String(message.text).match(RESUME)[1], sessionId: String(message.text).match(RESUME)[2], ref: String(message.text).match(REF)?.[1] ?? null }));
}

// The last state of a status whose run a newer run replaced (replacedRuns).
export function replacedNotice({ agent = null, ref = null }) {
  return { ...notice(`${stepTitle({ agent })}: a newer run replaced this one. The thread's current status is below.${ref ? ` (ref ${ref})` : ""}`), final: true };
}

// A run's status message, edited in place. Edits send no notification.
// carry: a record kept in the message's text through every edit.
// threadTs: the run's thread; with it the project's message in the channel
// follows the run's state (followProjectLine).
// resumedAt, stalledFrom: for a run that had shown "may have stopped": when
// it moved again, and the position it had stopped at.
export function statusHandle({ slack, channelId, ts, ref = null, startedAt = null, carry = null, pinned = false, stage = null, work = null, threadTs = null, resumedAt = null, stalledFrom = null, team = null, notes = null, record = recordRunStatus }) {
  const request = caller(slack);
  if (!request || !channelId || !ts) return null;
  const handle = {
    ts,
    ref,
    carry,
    pinned,
    stage,
    work,
    threadTs,
    resumedAt,
    stalledFrom,
    team,
    notes,
    startedAt: Number.isFinite(startedAt) ? startedAt : Number(ts) * 1000,
    record: (entry) => Promise.resolve(record(entry)).catch(() => false),
    // The project's message in the channel follows the run's state. A thread
    // that does not hang under such a message is asked about once; the same
    // state is not written twice.
    follow: async (line) => {
      if (!handle.threadTs || !line || handle.noLine) return;
      const key = JSON.stringify(line);
      if (key === handle.followed) return;
      handle.followed = key;
      const outcome = await followProjectLine(request, { channelId, threadTs: handle.threadTs }, line);
      if (outcome === null) handle.noLine = true;
    },
    update: async (payload) => {
      // A status changes kind (working, done, error): its colour bar is sent
      // on every edit, and an uncoloured state clears the old bar.
      const layout = payload.color ? slackLayout(payload, { edit: true }) : { blocks: payload.blocks ?? [], attachments: [] };
      const result = await request("chat.update", { channel: channelId, ts, text: handle.carry ? `${payload.text}\n${handle.carry}` : payload.text, ...layout });
      // Slack answers a refused edit without throwing, and the status then
      // stays as it was: the refusal is logged, so a status that stopped
      // changing can be traced (live 2026-12-09, issue #404).
      if (result && result.ok === false) console.error(`[status] ${ts} chat.update refused: ${String(result.error ?? "no reason given").slice(0, 120)}`);
      await handle.follow(payload.line);
      // The run record keeps each new state, for the web (org-brain-ui #21).
      // A new stage or label of the same state is kept too, so the web's
      // "stage k of n" and its words move (a label changes at most once a minute).
      const kept = payload.line ? JSON.stringify([payload.line.state, payload.line.agent ?? payload.line.stage ?? null, Boolean(payload.final), payload.run?.progress?.current ?? null, payload.run?.progress?.label ?? null]) : null;
      if (kept && kept !== handle.recorded) {
        handle.recorded = kept;
        await handle.record({ channelId, threadTs: handle.threadTs, line: payload.line, final: Boolean(payload.final), statusTs: ts, run: payload.run ? { ...payload.run, startedAt: new Date(handle.startedAt).toISOString() } : { startedAt: new Date(handle.startedAt).toISOString() } });
      }
      // A run that has ended is unpinned (owner, 2026-12-04).
      if (payload.final && handle.pinned) {
        handle.pinned = false;
        await Promise.resolve(request("pins.remove", { channel: channelId, timestamp: ts })).catch(() => undefined);
      }
      return result;
    },
    // Pins the status while its run is active, so it is easy to find in a
    // busy thread. Needs the Slack permission pins:write; without it the
    // status works unpinned.
    pin: async () => {
      if (handle.pinned) return;
      const result = await Promise.resolve(request("pins.add", { channel: channelId, timestamp: ts })).catch(() => null);
      handle.pinned = result?.ok === true || result?.error === "already_pinned";
    },
  };
  return handle;
}

// Plan #347: the project's message in the channel follows its project. When
// the thread hangs under such a message (a project started from the menu),
// its second line is rewritten to say where the project is now and who has
// to act next. state: what lib/project-line.mjs lineWords reads. A thread
// under a person's own message has no such line, and nothing is changed.
// This never stops the work it follows: a failure is ignored.
// Returns true when the line was rewritten, false when it already said this
// (or could not be read), and null when the thread has no such line.
export async function followProjectLine(slack, { channelId, threadTs }, state) {
  const request = caller(slack);
  if (!request || !channelId || !threadTs || !state) return false;
  try {
    const found = await request("conversations.replies", { channel: channelId, ts: threadTs, limit: 1, inclusive: true, latest: threadTs });
    if (!Array.isArray(found?.messages)) return false;
    const root = found.messages.find((message) => message?.ts === threadTs);
    if (!projectLineOf(root)) return null;
    const moved = movedProjectLine(root, state);
    if (!moved) return false;
    await reviseRecord(request, { channelId }, threadTs, moved);
    return true;
  } catch {
    return false;
  }
}

// Posts a run's one status message and returns its handle, or null when the
// message could not be posted.
export async function startRunStatus(slack, { channelId, threadTs = null }, payload, { ref = null, carry = null } = {}) {
  const text = carry ? `${payload.text}\n${carry}` : payload.text;
  const posted = await postRecord(slack, { channelId, threadTs }, { text, blocks: payload.blocks, color: payload.color });
  const handle = statusHandle({ slack, channelId, ts: posted?.ts ?? null, ref, carry, threadTs });
  await handle?.follow(payload.line);
  return handle;
}

// How long a run may show no new activity before the status says it may have
// stopped. Some tools are quiet for long by design: the Tester's pull request
// tool waits up to 30 minutes for browser verification, the build's tool runs
// the review, the document units run a writer and a verifier, and the
// grade-refine loops (the web design specification's, the UI/UX build's)
// run an author and three graders a round.
export const STALL_MS = 10 * 60 * 1000;
export const LONG_STALL_MS = 35 * 60 * 1000;
const LONG_TOOLS = /^(open_verified_test_pull_request|open_reviewed_build|run_[a-z_]+_(unit|loop)|run_uiux_build)$/;

export function stallAllowanceMs(activity) {
  return LONG_TOOLS.test(String(activity?.tool ?? "")) ? LONG_STALL_MS : STALL_MS;
}

// The refreshed status of a run that has not ended, for the phase watch.
// pending: pendingResume's result. turn: the read from the session stream
// ({ nextIndex, activity }). It is refreshed on every run of the watch,
// whether or not the agent did anything (owner, 2026-12-04: a status showed
// "Under a minute so far" for six minutes).
// Returns { notice, state: "advanced" | "waiting" | "stalled", nextIndex, minutes }.
// The step's counted work so far: what the status held, plus what this read saw.
export function addedWork(agent, before, seen, total = null) {
  if (!WORK_UNITS[agent]) return null;
  const count = Number(before?.count ?? 0) + Number(seen ?? 0);
  if (count < 1) return null;
  return { count, total: Number.isInteger(before?.total) ? before.total : Number.isInteger(total) ? total : null };
}

export function refreshedRunStatus({ pending, turn, startedAt = null, now = Date.now(), workTotal = null }) {
  const advanced = Number.isInteger(turn?.nextIndex) && turn.nextIndex > pending.startIndex;
  const nextIndex = advanced ? turn.nextIndex : pending.startIndex;
  const lastActivity = advanced ? now : pending.lastActivity ?? now;
  const activity = turn?.activity ?? pending.activity ?? null;
  const stalled = !advanced && now - lastActivity >= stallAllowanceMs(activity);
  const work = addedWork(pending.agent, pending.work, turn?.work, workTotal);
  // A run that had shown "may have stopped" and moved on says since when.
  const resumedAt = pending.stalled && advanced ? now : pending.resumedAt ?? null;
  return {
    notice: unfinishedNotice({ agent: pending.agent, sessionId: pending.sessionId, nextIndex, lastActivity, activity, stalled, startedAt, now, ref: pending.ref, stage: pending.stage ?? null, work, resumedAt, team: mergeTeams(pending.team, turn?.team), notes: mergeNotes(pending.notes, turn?.notes), recent: turn?.recent?.length ? turn.recent : activity ? [activityLabel(activity)] : [] }),
    state: advanced ? "advanced" : stalled ? "stalled" : "waiting",
    nextIndex,
    minutes: Math.floor((now - lastActivity) / 60000),
  };
}

// For a "continue": the run's own status takes over from the new working
// notice, so one message holds the run's position (owner, 2026-12-04,
// option A). resume: what the reader started from (pendingResume's result).
// Returns the run's status handle, or null when another reader has already
// moved the run on, in which case nothing may be posted.
export async function adoptRunStatus({ slack, channelId, threadTs, sessionId, resume, ack = null }) {
  const request = caller(slack);
  let latest = null;
  try {
    // Owner, 2026-12-09: every page of the thread (lib/thread-reader.mjs).
    latest = pendingResume(await readWholeThread({ request, channelId, threadTs }), sessionId);
  } catch {
    latest = null;
  }
  const same = latest && latest.messageTs === resume.messageTs && latest.startIndex === resume.startIndex;
  if (ack) await ack.update({ ...checkedNotice(ack.ref, { delivered: !same }), final: true }).catch(() => undefined);
  if (!same) return null;
  return statusHandle({ slack, channelId, ts: resume.messageTs, ref: resume.ref, carry: resume.carry, pinned: true, stage: resume.stage ?? null, work: resume.work ?? null, threadTs, resumedAt: resume.resumedAt ?? null, stalledFrom: resume.stalled ? resume.startIndex : null, team: resume.team ?? null, notes: resume.notes ?? null });
}
