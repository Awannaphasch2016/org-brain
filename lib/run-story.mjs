// The story of one project's workflow run, from what the platform stored: run
// events (lib/obs.mjs), the run record people and phase agents see
// (run_messages), gate cards, step runs, and model calls. One timeline,
// oldest first, then a first diagnosis by rule.
//
// Why rules and explicit evidence: studies of automatic failure attribution
// on raw multi-agent transcripts (Who&When, TRAIL) find it right about one
// time in ten. A named failure with the record that shows it is what lets a
// person or a fresh session act (owner, 18 Dec 2026: "every failure should
// produce actionable information").
//
// Pure functions: scripts/run-story.mjs loads the rows.

const CONTEXT_LIMIT = 150_000;
const SILENT_MINUTES = 20;
const short = (text, max = 300) => {
  const value = String(text ?? "").replace(/\s+/g, " ").trim();
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
};
const time = (value) => (value instanceof Date ? value.toISOString() : String(value ?? ""));
const attrsOf = (row) => (typeof row.attrs === "string" ? safeParse(row.attrs) : (row.attrs ?? {}));
function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

// rows: { runs, events, messages, gateCards, stepRuns, modelCalls }, each as
// the database returns them. Returns entries { at, source, stage, what, detail }.
// runs (W1-5, the runs table): each run's start and, once it stopped, its
// stop; when given, stepRuns (derived from runs) is not shown twice.
// actedFor (W3-3): the project's acted-for records, each decision and effect
// with its request trace id, so a decision is found in the story by its id
// (scripts/run-story.mjs --decision tells that decision's whole chain).
export function storyOf({ runs = null, events = [], messages = [], gateCards = [], stepRuns = [], modelCalls = [], actedFor = [] } = {}) {
  const entries = [];
  for (const row of actedFor) {
    const execution = typeof row.execution === "string" ? safeParse(row.execution) : (row.execution ?? {});
    const subject = typeof row.subject === "string" ? safeParse(row.subject) : (row.subject ?? {});
    const what = row.kind === "effect" ? `${execution.effect ?? row.action} ${row.effect_state ?? "unknown"}` : `${row.action} ${row.outcome}`;
    entries.push({ at: time(row.created_at), source: row.kind === "effect" ? "effect" : "decision", stage: subject.step ?? row.produced_step ?? "", what, detail: `acted-for=${row.id}${row.follows ? ` follows ${row.follows}` : ""}${row.request_trace_id ? ` request-trace=${row.request_trace_id}` : ""}` });
  }
  for (const row of events) {
    const attrs = attrsOf(row);
    const parts = [row.agent && `agent=${row.agent}`, row.parent_agent && `parent=${row.parent_agent}`, row.round != null && `round=${row.round}`, attrs.tool && `tool=${attrs.tool}`, row.input_tokens != null && `in=${row.input_tokens}`, row.cost_usd != null && `cost=$${Number(row.cost_usd).toFixed(4)}`, row.error_type && `errorType=${row.error_type}`].filter(Boolean);
    entries.push({
      at: time(row.at), source: "event", stage: row.stage ?? "", what: `${row.name} ${row.outcome}`.trim(),
      detail: [parts.join(" "), row.error_message && `error: ${short(row.error_message)}`, row.payload && `payload: ${short(row.payload, 500)}`].filter(Boolean).join(" | "),
      session: row.root_session_id || row.session_id || "",
    });
  }
  // A step's "running" status repeats every two minutes: keep its changes only.
  let lastStatus = "";
  for (const row of messages) {
    const structured = typeof row.structured === "string" ? safeParse(row.structured) : (row.structured ?? {});
    if (structured?.type === "run_status") {
      const status = `${row.agent}:${structured.state}:${structured.progress?.label ?? ""}:${structured.progress?.current ?? ""}`;
      if (status === lastStatus) continue;
      lastStatus = status;
    }
    entries.push({ at: time(row.created_at), source: "record", stage: structured?.stage ?? "", what: `${row.kind}${row.agent ? ` from ${row.agent}` : ""}`, detail: short(row.body, 400) });
  }
  for (const row of gateCards) {
    entries.push({ at: time(row.posted_at), source: "gate", stage: row.stage, what: `gate card PR #${row.pr} posted`, detail: `state=${row.state}${row.decision ? ` decision=${row.decision}` : ""}` });
    if (row.state === "decided") entries.push({ at: time(row.updated_at), source: "gate", stage: row.stage, what: `gate PR #${row.pr} decided`, detail: row.decision });
  }
  for (const row of runs ?? []) {
    const links = [row.parent_run_id && `after run ${row.parent_run_id}`, row.request_trace_id && `request-trace=${row.request_trace_id}`].filter(Boolean).join(" ");
    entries.push({ at: time(row.started_at), source: "run", stage: row.stage ?? "", what: `${row.kind} run ${row.started_as || ""} started`.replace(/\s+/g, " "), detail: `id=${row.id}${links ? ` ${links}` : ""}` });
    if (row.status !== "running") {
      // A stop whose time is not known is shown at its start, said so.
      entries.push({
        at: time(row.ended_at ?? row.started_at), source: "run", stage: row.stage ?? "", what: `${row.kind} run stopped: ${row.stop_reason ?? "unknown"}`,
        detail: `id=${row.id} status=${row.legacy_status ?? ""}${row.verdict ? ` verdict=${row.verdict}` : ""}${row.ended_at ? "" : " (stop time unknown)"}${row.error ? ` error: ${short(row.error)}` : ""}`,
      });
    }
  }
  for (const row of runs ? [] : stepRuns) {
    entries.push({ at: time(row.started_at), source: "step", stage: row.stage, what: `step run ${row.kind} round ${row.round} started`, detail: `id=${row.id} status now=${row.status}${row.error ? ` error: ${short(row.error)}` : ""}` });
  }
  const spend = new Map();
  for (const row of modelCalls) {
    const key = `${row.agent}`;
    const sum = spend.get(key) ?? { calls: 0, cost: 0, input: 0, first: time(row.at), failed: 0 };
    sum.calls += 1;
    sum.cost += Number(row.cost_usd ?? 0);
    sum.input += Number(row.input_tokens ?? 0);
    if (row.status && row.status !== "ok") sum.failed += 1;
    spend.set(key, sum);
  }
  for (const [agent, sum] of spend) {
    entries.push({ at: sum.first, source: "spend", stage: "", what: `model calls by ${agent}`, detail: `${sum.calls} calls, $${sum.cost.toFixed(4)}, ${sum.input} input tokens, ${sum.failed} failed` });
  }
  return entries.sort((a, b) => a.at.localeCompare(b.at));
}

// The agent each fixed subagent's calls belong to: the owner its agent.ts
// gives routedModel (lib/harness-runtime.ts). tests/run-story.test.mjs keeps
// this list in step with those files.
export const SUBAGENT_PARENTS = Object.freeze({
  "srs-writer": "specification",
  "srs-verifier": "specification",
  "architecture-writer": "architecture",
  "architecture-verifier": "architecture",
  "build-reviewer": "implementation",
});

// What a run's model calls cost, from model_calls (OpenRouter's reported cost
// for each call). A call's attributed_by says how it was counted to the
// project: "session" (its own scope), "parent" (its parent agent's calls the
// hour before) or "window" (made by a subagent while its parent agent worked
// on this project; added when the run's rows are read). unpriced: calls with
// no reported cost, left out of usd. untokened: calls whose input tokens are
// unknown (null), left out of maxInput rather than read as 0.
export function runCost(modelCalls = []) {
  const total = { calls: 0, usd: 0, unpriced: 0, untokened: 0 };
  const byAgent = new Map();
  const byAttribution = new Map();
  for (const row of modelCalls) {
    const agent = row.agent || "(unknown)";
    const sum = byAgent.get(agent) ?? { agent, calls: 0, usd: 0, unpriced: 0, untokened: 0, maxInput: null };
    const input = row.input_tokens == null ? null : Number(row.input_tokens);
    const tokened = input != null && Number.isFinite(input);
    const cost = row.cost_usd == null ? null : Number(row.cost_usd);
    const priced = cost != null && Number.isFinite(cost);
    for (const bucket of [total, sum]) {
      bucket.calls += 1;
      if (priced) bucket.usd += cost;
      else bucket.unpriced += 1;
      if (!tokened) bucket.untokened += 1;
    }
    if (tokened) sum.maxInput = Math.max(sum.maxInput ?? 0, input);
    byAgent.set(agent, sum);
    const how = row.attributed_by || "session";
    byAttribution.set(how, (byAttribution.get(how) ?? 0) + (priced ? cost : 0));
  }
  return {
    ...total,
    byAgent: [...byAgent.values()].sort((a, b) => b.usd - a.usd),
    byAttribution: Object.fromEntries(byAttribution),
  };
}

// Named failures with the evidence that shows them. now: Date for "silent".
export function diagnose({ events = [], messages = [], gateCards = [], stepRuns = [], modelCalls = [], now = new Date() } = {}) {
  const found = [];
  const add = (label, what, evidence) => found.push({ label, what, evidence });
  const named = (name) => events.filter((row) => row.name === name);

  for (const row of named("unit.writer.settled").filter((row) => row.outcome !== "completed")) {
    const schema = /OUTPUT_SCHEMA|schema/i.test(`${row.error_type} ${row.error_message}`);
    add(schema ? "writer-schema-failure" : "writer-failed", `${row.agent || "the writer"} failed in round ${row.round}${schema ? " to reply in the required schema" : ""}`, [`${time(row.at)} ${row.error_type} ${short(row.error_message)}`, row.payload ? `last output: ${short(row.payload, 600)}` : "no output was kept"]);
  }
  for (const row of named("turn.settled").filter((row) => /OUTPUT_SCHEMA/i.test(`${row.error_type} ${row.error_message}`))) {
    add("writer-schema-failure", `${row.agent || "a session"}'s turn ended without the required reply`, [`${time(row.at)} session ${row.session_id}`, row.payload ? `last output: ${short(row.payload, 600)}` : "no output was kept"]);
  }
  for (const row of named("unit.verifier.settled").filter((row) => row.outcome === "failed")) {
    add("verifier-failure", `the verifier failed in round ${row.round}`, [`${time(row.at)} ${short(row.error_message)}`]);
  }
  for (const row of named("unit.stopped").filter((row) => row.outcome === "escalated" && /rounds ended/.test(row.error_message))) {
    add("rounds-exhausted", `${row.agent} used all its rounds`, [`${time(row.at)} ${short(row.error_message)}`]);
  }
  const provider = events.filter((row) => /(spend|credit|quota|rate.?limit|insufficient|401|402|403|api key|invalid key)/i.test(`${row.error_type} ${row.error_message}`));
  if (provider.length) add("provider-or-key-error", "a model provider refused calls", provider.slice(-3).map((row) => `${time(row.at)} ${row.name} ${short(row.error_message)}`));

  const bySession = new Map();
  for (const row of named("model.call.settled")) {
    if (row.input_tokens == null) continue;
    const list = bySession.get(row.session_id) ?? [];
    list.push(row);
    bySession.set(row.session_id, list);
  }
  for (const [session, list] of bySession) {
    const peak = Math.max(...list.map((row) => Number(row.input_tokens)));
    if (peak >= CONTEXT_LIMIT) add("context-growth", `${list[0].agent || "a session"}'s context reached ${peak} input tokens`, [`session ${session}: ${list.length} calls, first ${list[0].input_tokens}, peak ${peak}`]);
  }

  // model_calls has no session: by agent, for runs before run_events.
  if (!bySession.size) {
    const byAgent = new Map();
    for (const row of modelCalls) {
      const sum = byAgent.get(row.agent) ?? { calls: 0, input: 0, peak: 0 };
      // Unknown tokens (null) are left out, not read as 0.
      if (row.input_tokens == null || !Number.isFinite(Number(row.input_tokens))) continue;
      sum.calls += 1;
      sum.input += Number(row.input_tokens);
      sum.peak = Math.max(sum.peak, Number(row.input_tokens));
      byAgent.set(row.agent, sum);
    }
    for (const [agent, sum] of byAgent) {
      if (sum.peak >= CONTEXT_LIMIT) add("context-growth", `${agent}'s calls reached ${sum.peak} input tokens`, [`${sum.calls} calls, ${Math.round(sum.input / sum.calls)} input tokens on average, ${sum.input} in all`]);
    }
  }

  const verdicts = named("unit.verifier.settled").filter((row) => row.outcome !== "failed");
  const findingsOf = (row) => new Set((attrsOf(row).findings ?? []).filter((entry) => entry.kind !== "person").map((entry) => short(entry.text, 120)));
  for (let index = 1; index < verdicts.length; index += 1) {
    const before = findingsOf(verdicts[index - 1]);
    const fresh = [...findingsOf(verdicts[index])].filter((text) => !before.has(text));
    if (verdicts[index].round > verdicts[index - 1].round && fresh.length >= 2) {
      add("new-blocking-items-each-round", `round ${verdicts[index].round} raised ${fresh.length} findings round ${verdicts[index - 1].round} did not`, fresh.slice(0, 5));
    }
  }

  const openCards = gateCards.filter((row) => row.state === "open");
  if (openCards.length) add("waiting-on-person", "a gate is waiting for the approver", openCards.map((row) => `${row.stage} PR #${row.pr} posted ${time(row.posted_at)}`));
  const last = [...messages].sort((a, b) => Number(a.seq) - Number(b.seq)).at(-1);
  if (last?.kind === "question") add("waiting-on-person", "the newest entry is a question nobody answered", [`${time(last.created_at)} ${short(last.body)}`]);
  const opened = named("interaction.opened").filter((row) => !named("interaction.settled").some((settled) => attrsOf(settled).interactionId === attrsOf(row).interactionId));
  if (opened.length) add("waiting-on-person", "a phase agent asked and is waiting", opened.map((row) => `${time(row.at)} ${row.agent} ${attrsOf(row).call ?? ""}`));

  const reconciled = named("sandbox.reconciled");
  if (reconciled.length) add("orphaned-resource", `${reconciled.length} sandbox(es) were left running and reconciled`, reconciled.map((row) => `${time(row.at)} ${attrsOf(row).sandbox ?? ""} ${row.outcome}: ${attrsOf(row).reason ?? ""}${row.error_message ? ` (${short(row.error_message)})` : ""}`));

  for (const row of stepRuns.filter((row) => ["started", "inputs-read"].includes(row.status))) {
    const lastSign = new Date(row.last_signal_at ?? row.started_at);
    const minutes = Math.round((now - lastSign) / 60_000);
    if (minutes >= SILENT_MINUTES) add("step-runner-silent", `the ${row.stage} step run has said nothing for ${minutes} minutes`, [`run ${row.id} status ${row.status}, last signal ${time(row.last_signal_at)} (${row.last_signal_kind || "none"})`]);
  }
  return found;
}

export function renderStory({ project, entries, findings, cost = null }) {
  const lines = [`# Run story: ${project}`, ""];
  if (cost) {
    const usd = (value) => `$${value.toFixed(4)}`;
    lines.push("## Cost", "", `${usd(cost.usd)} over ${cost.calls} model calls${cost.unpriced ? ` (${cost.unpriced} calls had no reported cost)` : ""}${cost.untokened ? `; ${cost.untokened} calls had unknown tokens` : ""}.`, "");
    for (const row of cost.byAgent) lines.push(`- ${row.agent}: ${usd(row.usd)}, ${row.calls} calls, largest input ${row.maxInput == null ? "unknown" : `${row.maxInput} tokens`}${row.untokened ? ` (${row.untokened} with unknown tokens)` : ""}`);
    const how = Object.entries(cost.byAttribution).map(([name, value]) => `${name} ${usd(value)}`).join(", ");
    if (how) lines.push("", `Counted to the project by: ${how}.`);
    lines.push("");
  }
  lines.push("## Diagnosis", "");
  if (!findings.length) lines.push("No known failure pattern found. Read the timeline from the end.");
  for (const finding of findings) {
    lines.push(`- **${finding.label}**: ${finding.what}`);
    for (const line of finding.evidence) lines.push(`  - ${line}`);
  }
  lines.push("", "## Timeline (oldest first)", "");
  for (const entry of entries) lines.push(`- ${entry.at} [${entry.source}${entry.stage ? `/${entry.stage}` : ""}] ${entry.what}${entry.detail ? ` — ${entry.detail}` : ""}`);
  return `${lines.join("\n")}\n`;
}
