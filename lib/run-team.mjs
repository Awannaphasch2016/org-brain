// The team behind a run, for the working card (T1, rule A and S3 in
// docs/slack-message-style.md, owner 2026-12-13). The step's agent leads;
// each subagent it starts is a task in the session stream (`task.started`
// with kind "agent", then `task.ended`), and each subagent session a tool
// opens is a `child.opened`. This file imports nothing.

export const TEAM_STATES = Object.freeze(["running", "done", "failed"]);
const NAME = /^[A-Za-z0-9_-]{1,40}$/;
const MAX_TEAM = 6;
const MAX_RECENT = 3;
const MAX_LATEST = 3;
const MAX_SAID = 110;

// Follows one stream fact. state.team: { [taskId]: { name, state } };
// state.recent: the lead's last few activity labels, newest last.
export function trackTeamFact(fact, state) {
  trackSaid(fact, state);
  trackChild(fact, state);
  if (fact?.type === "task.started" && fact.data?.kind === "agent" && typeof fact.data.taskId === "string" && NAME.test(String(fact.data.name ?? ""))) {
    state.team = { ...(state.team ?? {}), [fact.data.taskId]: { name: fact.data.name, state: "running" } };
    return;
  }
  if (fact?.type === "task.ended" && state.team?.[fact.data?.taskId]) {
    const ended = fact.data.outcome === "completed" ? "done" : "failed";
    state.team = { ...state.team, [fact.data.taskId]: { ...state.team[fact.data.taskId], state: ended } };
  }
}

// A step's own tool can open subagent sessions itself (the grading loop's
// graders, lib/grade-refine-loop.mjs): the lead's stream then holds no task
// for them, only `child.opened` with the session's name and the call or task
// that owns it. Such a member runs until its owner settles. Several sessions
// of one name are one member (live 2026-12-14, new-ui-ux-project: three
// graders ran and the card showed no team).
function trackChild(fact, state) {
  const data = fact?.data;
  if (fact?.type === "child.opened" && typeof data?.sessionId === "string" && NAME.test(String(data.name ?? ""))) {
    const owner = typeof data.owner?.callId === "string" ? `call:${data.owner.callId}` : typeof data.owner?.taskId === "string" ? `task:${data.owner.taskId}` : null;
    // A subagent the lead started has its task already: that entry is the member.
    if (owner?.startsWith("task:") && state.team?.[owner.slice(5)]) return;
    const key = `child:${data.sessionId}`;
    state.team = { ...(state.team ?? {}), [key]: { name: data.name, state: "running" } };
    if (owner) state.childOwners = { ...(state.childOwners ?? {}), [key]: owner };
    return;
  }
  const settled = fact?.type === "call.settled" && typeof data?.callId === "string" ? `call:${data.callId}` : fact?.type === "task.ended" && typeof data?.taskId === "string" ? `task:${data.taskId}` : null;
  if (!settled || !state.childOwners) return;
  const ended = data.outcome === "completed" ? "done" : "failed";
  for (const [key, owner] of Object.entries(state.childOwners)) {
    if (owner === settled && state.team?.[key]?.state === "running") state.team = { ...state.team, [key]: { ...state.team[key], state: ended } };
  }
}

// Keeps the lead's last few distinct activities, for the rotating line.
export function rememberActivity(state, label) {
  if (!label) return;
  const recent = (state.recent ?? []).filter((seen) => seen !== label);
  state.recent = [...recent, label].slice(-MAX_RECENT);
}

// The team as a list, one entry a member name: a later state wins, and a
// member that runs again shows as running.
export function teamList(team) {
  const byName = new Map();
  for (const member of Object.values(team ?? {})) {
    if (!member || !NAME.test(String(member.name ?? "")) || !TEAM_STATES.includes(member.state)) continue;
    const before = byName.get(member.name);
    byName.set(member.name, before?.state === "running" ? before : member);
  }
  return [...byName.values()].slice(0, MAX_TEAM);
}

// What the status already held, then what this read saw.
export function mergeTeams(before, seen) {
  const merged = new Map((before ?? []).map((member) => [member.name, member]));
  for (const member of seen ?? []) merged.set(member.name, member);
  return [...merged.values()].slice(0, MAX_TEAM);
}

// The status's marker: "(team writer=running,verifier=done)", or "".
export function teamMarker(team) {
  const members = (team ?? []).filter((member) => NAME.test(member.name) && TEAM_STATES.includes(member.state));
  return members.length ? ` (team ${members.map((member) => `${member.name}=${member.state}`).join(",")})` : "";
}

export const TEAM_MARKER = /\(team ([A-Za-z0-9_=,-]+)\)/;

export function readTeamMarker(text) {
  const match = String(text ?? "").match(TEAM_MARKER);
  if (!match) return null;
  const team = match[1].split(",").map((pair) => {
    const [name, state] = pair.split("=");
    return { name, state };
  }).filter((member) => NAME.test(member.name ?? "") && TEAM_STATES.includes(member.state));
  return team.length ? team : null;
}

// "srs-writer" -> "Srs writer". A subagent the framework names only
// "agent" is shown as "Subagent" (GLOSSARY.md: never "agent" alone; seen on
// new-ui-ux-project-3110's UI/UX run crew, 15 December 2026).
const GENERIC = /^(sub)?agent$/i;
export function memberName(name) {
  const words = String(name ?? "").replace(/[_-]+/g, " ").trim();
  if (GENERIC.test(words)) return "Subagent";
  return words ? `${words[0].toUpperCase()}${words.slice(1)}` : "";
}

// Rotation (T1): a running agent's line shows its recent entries in turn,
// one per refresh of the status. The watch refreshes about once a minute.
export function rotated(entries, now = Date.now()) {
  const list = (entries ?? []).filter(Boolean);
  if (!list.length) return "";
  return list[Math.floor(now / 60_000) % list.length];
}

// --- What the team says (T1 "Latest", owner 2026-12-14) ---------------------
//
// The lead's own stream holds both halves of each exchange with a subagent:
// the call that starts it carries the lead's brief (`call.requested` with an
// `agent` capability), and the same call settles with what the subagent
// reports back (`call.settled`). No child stream is read.

// One line of someone's words, safe to show in Slack: no line breaks, no
// markup, no mentions or links, and short.
export function saidLine(value, max = MAX_SAID) {
  const text = String(value ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/^\s*#+\s*/gm, "")
    .replace(/[*_~`<>&|]/g, "")
    .replace(/\s+/g, " ")
    .replace(/ ([.,;:!?])/g, "$1")
    .trim();
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

const BRIEF_FIELDS = ["prompt", "message", "task", "instructions", "description", "request", "input", "text"];
const REPORT_FIELDS = ["summary", "result", "output", "reply", "text", "message"];

function wordsIn(value, fields) {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  for (const field of fields) if (typeof value[field] === "string" && value[field].trim()) return value[field];
  return Object.values(value).find((entry) => typeof entry === "string" && entry.trim()) ?? "";
}

function trackSaid(fact, state) {
  const data = fact?.data;
  if (fact?.type === "call.requested" && data?.capability?.kind === "agent" && typeof data.callId === "string" && NAME.test(String(data.capability.name ?? ""))) {
    const name = data.capability.name;
    const asked = saidLine(wordsIn(data.input, BRIEF_FIELDS));
    state.agentCalls = { ...(state.agentCalls ?? {}), [data.callId]: name };
    if (asked) remember(state, name, { asked, found: "" }, { to: name, text: asked });
    return;
  }
  if (fact?.type === "call.settled" && typeof data?.callId === "string" && state.agentCalls?.[data.callId]) {
    const name = state.agentCalls[data.callId];
    const found = data.outcome === "completed" ? saidLine(wordsIn(data.output, REPORT_FIELDS)) : "";
    if (found) remember(state, name, { found }, { from: name, text: found });
  }
}

function remember(state, name, line, entry) {
  const notes = state.notes ?? { lines: {}, latest: [] };
  state.notes = {
    lines: { ...notes.lines, [name]: { ...(notes.lines[name] ?? {}), ...line } },
    latest: [...notes.latest, { ...entry, at: Math.floor(Date.now() / 1000) }].slice(-MAX_LATEST),
  };
}

// A read's notes, or null when the team said nothing in it.
export function teamNotes(state) {
  return validNotes(state?.notes);
}

function validNotes(notes) {
  if (!notes || typeof notes !== "object") return null;
  const lines = {};
  for (const [name, line] of Object.entries(notes.lines ?? {}).slice(0, MAX_TEAM)) {
    if (!NAME.test(name) || !line || typeof line !== "object") continue;
    const asked = saidLine(line.asked);
    const found = saidLine(line.found);
    if (asked || found) lines[name] = { ...(asked ? { asked } : {}), ...(found ? { found } : {}) };
  }
  const latest = (Array.isArray(notes.latest) ? notes.latest : []).map((entry) => {
    const text = saidLine(entry?.text);
    const who = entry?.to ? { to: entry.to } : entry?.from ? { from: entry.from } : null;
    if (!text || !who || !NAME.test(String(who.to ?? who.from))) return null;
    return { ...who, text, at: Number.isSafeInteger(entry.at) ? entry.at : 0 };
  }).filter(Boolean).slice(-MAX_LATEST);
  return latest.length || Object.keys(lines).length ? { lines, latest } : null;
}

// What the status already held, then what this read saw. A member asked
// again starts a new line; a report alone completes the line it had.
export function mergeNotes(before, seen) {
  const a = validNotes(before);
  const b = validNotes(seen);
  if (!a || !b) return a ?? b;
  const lines = { ...a.lines };
  for (const [name, line] of Object.entries(b.lines)) lines[name] = line.asked ? line : { ...(lines[name] ?? {}), ...line };
  return validNotes({ lines, latest: [...a.latest, ...b.latest] });
}

// The status's marker for the notes: "(notes <base64url of the JSON>)", or "".
export function notesMarker(notes) {
  const valid = validNotes(notes);
  return valid ? ` (notes ${Buffer.from(JSON.stringify(valid), "utf8").toString("base64url")})` : "";
}

export const NOTES_MARKER = /\(notes ([A-Za-z0-9_-]+)\)/;

export function readNotesMarker(text) {
  const match = String(text ?? "").match(NOTES_MARKER);
  if (!match) return null;
  try {
    return validNotes(JSON.parse(Buffer.from(match[1], "base64url").toString("utf8")));
  } catch {
    return null;
  }
}
