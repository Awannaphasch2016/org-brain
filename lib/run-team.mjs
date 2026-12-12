// The team behind a run, for the working card (T1, rule A and S3 in
// docs/slack-message-style.md, owner 2026-12-13). The step's agent leads;
// each subagent it starts is a task in the session stream (`task.started`
// with kind "agent", then `task.ended`). This file imports nothing.

export const TEAM_STATES = Object.freeze(["running", "done", "failed"]);
const NAME = /^[A-Za-z0-9_-]{1,40}$/;
const MAX_TEAM = 6;
const MAX_RECENT = 3;

// Follows one stream fact. state.team: { [taskId]: { name, state } };
// state.recent: the lead's last few activity labels, newest last.
export function trackTeamFact(fact, state) {
  if (fact?.type === "task.started" && fact.data?.kind === "agent" && typeof fact.data.taskId === "string" && NAME.test(String(fact.data.name ?? ""))) {
    state.team = { ...(state.team ?? {}), [fact.data.taskId]: { name: fact.data.name, state: "running" } };
    return;
  }
  if (fact?.type === "task.ended" && state.team?.[fact.data?.taskId]) {
    const ended = fact.data.outcome === "completed" ? "done" : "failed";
    state.team = { ...state.team, [fact.data.taskId]: { ...state.team[fact.data.taskId], state: ended } };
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

// "srs-writer" -> "Srs writer".
export function memberName(name) {
  const words = String(name ?? "").replace(/[_-]+/g, " ").trim();
  return words ? `${words[0].toUpperCase()}${words.slice(1)}` : "";
}

// Rotation (T1): a running agent's line shows its recent entries in turn,
// one per refresh of the status. The watch refreshes about once a minute.
export function rotated(entries, now = Date.now()) {
  const list = (entries ?? []).filter(Boolean);
  if (!list.length) return "";
  return list[Math.floor(now / 60_000) % list.length];
}
