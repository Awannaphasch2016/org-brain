// Owner, 19 Dec 2026 (W1-3): the acted-for record.
//
// A control record (lib/control-records.mjs) describes a KIND of controlled
// action in four parts. Each time one is taken, karant.ai writes an acted-for
// record: the same four parts filled in with values, and who acted for whom
// (owner: "Tuple should also carry 'who acted, for whom'"; the name
// "acted-for record" is the owner's and names a class of record).
//
//   authority       own right, or the grant used (grant_id); none on a refusal
//                   that found no grant
//   responsibility  for whom: the person of record (the person themselves, or
//                   the person who gave the grant), and the step / run the
//                   action is about where known
//   access          who acted: a person (user id), or a delegate agent (agent
//                   id and the key it used), and the channel: web, slack or
//                   agent-api
//   execution       what karant.ai does as a result and the check it made
//
// plus the control record's key (action), the organisation and project, the
// subject (card, run, step, thread), the reason (a delegate agent's, always;
// a person's typed reason is never kept, as lib/gate-decision-audit.mjs
// says), the outcome (allowed, or refused with a reason code) and when.
//
// Written once and never changed: acted_for_records refuses UPDATE, DELETE and
// TRUNCATE (migration 039). Written BEFORE the effect, as the gate's record
// of who decided is (W0-5): recordActedFor throws when a value the control
// record's `occurrence` asks for is missing or the write fails, and the
// caller then refuses the action. An effect that completes later (the merge
// after an approval) is an 'effect' row that follows the decision row.
import { recordOf } from "./control-records.mjs";
import { isWord } from "./vocabulary.mjs";

export const ACTED_FOR_REFUSED = "the action was not taken: its acted-for record could not be written";
// How much of a delegate agent's reason a record keeps.
export const ACTED_FOR_REASON_LIMIT = 500;

export class ActedForNotWritten extends Error {
  constructor(detail, { cause } = {}) {
    super(`${ACTED_FOR_REFUSED} (${detail})`, cause ? { cause } : undefined);
    this.name = "ActedForNotWritten";
  }
}

const present = (value) => value !== null && value !== undefined && String(value).trim() !== "";

// What is missing from one record, by the control record's occurrence: the
// names of the values it needs and does not have. [] when complete.
export function missingValues(record, input) {
  const occurrence = record?.occurrence;
  if (!occurrence) return ["a control record for the action"];
  const missing = [];
  const actor = input.actor ?? {};
  const authority = input.authority ?? {};
  const has = {
    action: () => present(input.action),
    org: () => present(input.orgId),
    actor: () => isWord("actorKind", actor.kind) && actor.kind !== "unknown" && (actor.kind === "person" ? present(actor.userId) : present(actor.agentId) && present(actor.agentKeyId)),
    channel: () => isWord("actedForChannel", input.channel) && input.channel !== "unknown",
    forWhom: () => present(input.forWhom),
    authority: () => isWord("actedForAuthority", authority.kind) && authority.kind !== "unknown" && (authority.kind !== "grant" || present(authority.grantId)),
    subject: () => occurrence.subject.every((name) => present(input.subject?.[name])),
    execution: () => input.execution && typeof input.execution === "object" && Object.keys(input.execution).length > 0,
    outcome: () => isWord("actedForOutcome", input.outcome) && input.outcome !== "unknown" && (input.outcome !== "refused" || present(input.refusalCode)),
  };
  for (const name of occurrence.carries) {
    if (!has[name]) missing.push(name);
    else if (!has[name]()) missing.push(name === "subject" ? `subject (${occurrence.subject.join(", ")})` : name);
  }
  if (occurrence.reasonRequiredFor.includes(actor.kind) && !present(input.reason)) missing.push("reason");
  return missing;
}

// Writes the acted-for record of one controlled action, or throws
// ActedForNotWritten. Returns { id, seq, created_at }.
//   action      a key of CONTROL_RECORDS
//   orgId, projectId?, projectKey?
//   subject     { card?, step?, designRun?, project?, thread?, pr?, head?, ... }
//   actor       { kind: "person", userId } | { kind: "delegate_agent", agentId, agentKeyId }
//   channel     web | slack | agent-api
//   forWhom     the user id of the person of record
//   authority   { kind: "own_right" } | { kind: "grant", grantId } | { kind: "none" }
//   producedStep?, producedRun?: what the action is about, where known
//   reason?     kept for a delegate agent only
//   execution   { effect, check, guard, ... }: what karant.ai does
//   outcome     allowed | refused (refusalCode then)
//   requestTraceId? the id of the work it belongs to (lib/request-trace.mjs);
//               without one the record carries the run it is about's, else
//               its own id (W3-3). Returns it as request_trace_id.
export async function recordActedFor(store, input) {
  const record = recordOf(input?.action);
  const missing = missingValues(record, input ?? {});
  if (missing.length) throw new ActedForNotWritten(`missing ${missing.join(", ")}`);
  const delegate = input.actor.kind === "delegate_agent";
  try {
    return await store.addActedFor({
      kind: "decision",
      action: input.action,
      orgId: input.orgId,
      projectId: input.projectId ?? null,
      projectKey: input.projectKey ?? null,
      subject: input.subject,
      actorKind: input.actor.kind,
      actorUserId: delegate ? null : input.actor.userId,
      agentId: delegate ? input.actor.agentId : null,
      agentKeyId: delegate ? input.actor.agentKeyId : null,
      channel: input.channel,
      forUserId: input.forWhom,
      producedStep: input.producedStep ?? input.subject?.step ?? null,
      producedRun: input.producedRun ?? null,
      authority: input.authority.kind,
      grantId: input.authority.kind === "grant" ? input.authority.grantId : null,
      // A person's typed reason is not kept (lib/gate-decision-audit.mjs).
      reason: delegate && present(input.reason) ? String(input.reason).trim().slice(0, ACTED_FOR_REASON_LIMIT) : null,
      execution: input.execution,
      outcome: input.outcome,
      refusalCode: input.outcome === "refused" ? String(input.refusalCode).slice(0, 80) : null,
      requestTraceId: input.requestTraceId ?? null,
    });
  } catch (error) {
    throw new ActedForNotWritten(error instanceof Error ? error.name : "the write failed", { cause: error });
  }
}

// An effect of a recorded decision that completed (or failed) later: a row
// of its own that follows the decision row. It repeats who acted and for
// whom from that row. The effect already happened, so a failed write is
// reported (the error is thrown) but cannot undo it.
//   follows: the decision row ({ id, ... } as recordActedFor's input plus id)
//   effect: { what, state: pending | confirmed | failed, detail? }
export async function recordActedForEffect(store, decision, effect) {
  if (!decision?.id) throw new ActedForNotWritten("an effect needs the decision row it follows");
  if (!isWord("effectState", effect?.state) || effect.state === "unknown") throw new ActedForNotWritten("an effect needs its state");
  const delegate = decision.actor.kind === "delegate_agent";
  try {
    return await store.addActedFor({
      kind: "effect",
      follows: decision.id,
      action: decision.action,
      orgId: decision.orgId,
      projectId: decision.projectId ?? null,
      projectKey: decision.projectKey ?? null,
      subject: decision.subject,
      actorKind: decision.actor.kind,
      actorUserId: delegate ? null : decision.actor.userId,
      agentId: delegate ? decision.actor.agentId : null,
      agentKeyId: delegate ? decision.actor.agentKeyId : null,
      channel: decision.channel,
      forUserId: decision.forWhom,
      producedStep: decision.producedStep ?? decision.subject?.step ?? null,
      producedRun: decision.producedRun ?? null,
      authority: decision.authority.kind,
      grantId: decision.authority.kind === "grant" ? decision.authority.grantId : null,
      reason: null,
      execution: { by: "karant.ai", effect: String(effect.what ?? ""), ...(effect.detail ? { detail: String(effect.detail).slice(0, 300) } : {}) },
      outcome: "allowed",
      effectState: effect.state,
      // W3-3: the decision's request trace id; the database also reads it from
      // the decision row the effect follows.
      requestTraceId: decision.requestTraceId ?? null,
    });
  } catch (error) {
    throw new ActedForNotWritten(error instanceof Error ? error.name : "the write failed", { cause: error });
  }
}

// --- who acted, from what a channel knows ----------------------------------

// The person behind a Slack press or a web id ("web:<org>:<user>"), with the
// organisation and project. null values when not found; recordActedFor then
// refuses the record, and the caller refuses the action.
export async function personAt(store, { teamId = "", channelId = "", userRef = "", projectKey = null }) {
  const ref = String(userRef ?? "");
  const web = ref.match(/^web:([^:]+):(.+)$/);
  let orgId = web ? web[1] : null;
  const userId = web ? web[2] : (await store.userByIdentity({ provider: "slack", tenant: teamId ?? "", externalId: ref }))?.id ?? null;
  if (!orgId && channelId) orgId = (await store.organizationForPlace({ kind: "slack", workspaceId: teamId ?? "", channelId }))?.id ?? null;
  const project = orgId && projectKey ? await store.projectByKey(orgId, String(projectKey)) : null;
  return { orgId, userId, project };
}

// A person's own press, from Slack or the web, written before it takes
// effect. Throws ActedForNotWritten.
export async function recordPersonAct(store, { action, channel, teamId = "", channelId = "", userRef = "", projectKey = null, subject = {}, producedStep = null, producedRun = null, execution = null, requestTraceId = null }) {
  const at = await personAt(store, { teamId, channelId, userRef, projectKey });
  const record = recordOf(action);
  return recordActedFor(store, {
    action,
    orgId: at.orgId,
    projectId: at.project?.id ?? null,
    projectKey: at.project?.key ?? projectKey ?? null,
    subject: { ...(projectKey ? { project: projectKey } : {}), ...subject },
    actor: { kind: "person", userId: at.userId },
    channel,
    forWhom: at.userId,
    authority: { kind: "own_right" },
    producedStep,
    producedRun,
    execution: execution ?? { by: "karant.ai", effect: record?.execution.effect ?? null, check: "the person's own permission" },
    outcome: "allowed",
    requestTraceId,
  });
}

// --- the read ----------------------------------------------------------------

const iso = (value) => (value ? new Date(value).toISOString() : null);
const json = (value) => (typeof value === "string" ? JSON.parse(value) : value ?? {});

// One row as Org Brain UI reads it.
export function actedForView(row) {
  return {
    id: row.id,
    seq: Number(row.seq),
    kind: row.kind,
    follows: row.follows ?? null,
    action: row.action,
    project: row.project_key ?? null,
    subject: json(row.subject),
    actor: row.actor_kind === "person" ? { kind: "person", userId: row.actor_user_id } : row.actor_kind === "platform_agent" ? { kind: "platform_agent", name: row.platform_agent } : { kind: row.actor_kind, agentId: row.agent_id, agentKeyId: row.agent_key_id },
    channel: row.channel,
    forWhom: { userId: row.for_user_id },
    authority: { kind: row.authority, grantId: row.grant_id ?? null },
    producedBy: { step: row.produced_step ?? null, run: row.produced_run ?? null },
    reason: row.reason ?? null,
    execution: json(row.execution),
    outcome: row.outcome,
    refusalCode: row.refusal_code ?? null,
    effectState: row.effect_state ?? null,
    // W3-3: null on a record written before migration 046.
    requestTraceId: row.request_trace_id ?? null,
    // Deprecated: the old name of requestTraceId, kept with the same value
    // because Org Brain UI reads it (CD-056).
    correlationId: row.request_trace_id ?? null,
    createdAt: iso(row.created_at),
  };
}
