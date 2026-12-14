// A scheduled check (agents/specification/agent/schedules/phase-watch.ts)
// that delivers a long agent turn without anyone typing "continue". The
// unfinished notice in a thread already names the session and stream line
// where reading stopped, so the check needs no store of its own: it finds
// recent threads whose latest app output is that notice and reads on.
import { projectActors, webActorId } from "./authorize.mjs";
import { webChannelOf, webThreadApi } from "./web-thread.mjs";
import { parseFencedRecord } from "./gate-decision.mjs";
import { deliverPhaseOutput, newerStatusRun, phaseRecordFromThread, recordForRun, THREAD_PROJECT_KIND } from "./orchestrator.mjs";
import { readPhaseReply } from "./phase-hop.mjs";
import { finalNotice, pendingResume, postRecord, refreshedRunStatus, replacedNotice, replacedRuns, runNamedByStatus, statusHandle, supersededNotice, supersededRuns } from "./thread-messages.mjs";
import { WORK_UNITS } from "./run-progress.mjs";

// A run that has shown nothing new for this long is reported as possibly
// stopped; a tool that is quiet by design gets longer (lib/thread-messages.mjs).
export { STALL_MS } from "./thread-messages.mjs";

const RECENT_MS = 6 * 60 * 60 * 1000;
// A project's own thread (under the app's project message) stays watched for
// longer: its approval card may wait overnight for a decision, and only the
// watch redraws the card and asks again for its checks (live 2026-12-08,
// issue #380: the clinic-booking-uiux card kept "Checks running" after its
// check passed, because the thread had been quiet for nine hours).
export const PROJECT_RECENT_MS = 3 * 24 * 60 * 60 * 1000;

// Every reader of a thread takes "the newest message" from the end of the
// list. Slack hands a long thread over in pages and repeats the thread's
// first message on each of them, and the pages of a thread longer than one
// page did not arrive oldest first (live 2026-12-06, Task Tracker Lite 1675:
// the readiness watch took the thread's first card, from five days earlier,
// for its newest, so the newest card never got its checks line). So the
// messages are put in order by their timestamps, each kept once.
export function inTimeOrder(messages) {
  const seen = new Set();
  const kept = [];
  for (const message of messages ?? []) {
    const ts = String(message?.ts ?? "");
    if (ts && seen.has(ts)) continue;
    if (ts) seen.add(ts);
    kept.push(message);
  }
  return kept
    .map((message, index) => ({ message, index }))
    .sort((a, b) => Number(a.message?.ts ?? 0) - Number(b.message?.ts ?? 0) || String(a.message?.ts ?? "").localeCompare(String(b.message?.ts ?? "")) || a.index - b.index)
    .map((entry) => entry.message);
}

// A project's thread runs for days: 10 pages are 2,000 messages.
const MAX_PAGES = 10;

async function threadReplies(slack, channelId, threadTs, log = console.log) {
  const messages = [];
  let cursor;
  let pages = 0;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const result = await slack("conversations.replies", { channel: channelId, ts: threadTs, limit: 200, ...(cursor ? { cursor } : {}) });
    if (!result?.ok) throw new Error(`conversations.replies failed: ${String(result?.error ?? "no response")}`);
    messages.push(...(result.messages ?? []));
    pages += 1;
    cursor = result.response_metadata?.next_cursor;
    if (!cursor) break;
  }
  const ordered = inTimeOrder(messages);
  const moved = ordered.length !== messages.length || ordered.some((message, index) => message !== messages[index]);
  // Said only when it mattered: the pages needed sorting, or the thread is
  // longer than the watch reads.
  if (pages > 1 && (moved || cursor)) log(`[phase-watch] thread=${threadTs} pages=${pages} read=${messages.length} messages=${ordered.length} reordered=${moved} more=${Boolean(cursor)}`);
  return ordered;
}

// Threads in the channel with a reply in the last few hours. A thread whose
// first message is older than that still counts: a project's thread runs for
// a day (2026-11-30: the root was 7 hours old by the build).
export async function recentThreads(slack, channelId, now = Date.now()) {
  const messages = [];
  let cursor;
  for (let page = 0; page < 3; page += 1) {
    const result = await slack("conversations.history", { channel: channelId, limit: 200, ...(cursor ? { cursor } : {}) });
    if (!result?.ok) throw new Error(`conversations.history failed for ${channelId}: ${String(result?.error ?? "no response")}`);
    messages.push(...(result.messages ?? []));
    cursor = result.response_metadata?.next_cursor;
    if (!cursor) break;
  }
  return messages
    .filter((message) => message.thread_ts && Number(message.reply_count ?? 0) > 0)
    .filter((message) => Number(message.latest_reply ?? 0) * 1000 >= now - (message.bot_id ? PROJECT_RECENT_MS : RECENT_MS))
    // rootIsApp: the thread hangs under a message of the app itself (plan
    // #347: a project that was set up from the menu), so the person in whose
    // name work continues is not the author of the first message.
    .map((message) => ({ threadTs: message.thread_ts, rootUser: message.user ?? null, rootIsApp: Boolean(message.bot_id) }));
}

// The person the watch continues work for: the thread's starter, if they may
// still work in it. A web thread's person is an Org Brain user (org-brain
// #449, step 3); null when nobody may.
export function watchActor({ rootUser, allowedUserIds = [], teamId = null, channelId = null, threadTs = null }) {
  if (!rootUser || !allowedUserIds.includes(rootUser)) return null;
  const web = String(rootUser).match(/^web:([0-9a-f-]{36}):([0-9a-f-]{36})$/);
  return web ? { webUserId: web[2], orgId: web[1], channelId, threadTs } : { userId: rootUser, teamId, channelId, threadTs };
}

// Reads one waiting thread on from its notice. Returns what happened.
export async function watchThread({ slack, channelId, teamId, threadTs, rootUser, allowedUserIds = [], readReply = readPhaseReply, deliver = deliverPhaseOutput, readRegister = null, recordNotes = null, documentsFor = null, findPreview = null, redeliver = null, readinessWatch = null, cardRetry = null, catchUpDatabase = null, workTotal = null, now = Date.now() }) {
  const messages = await threadReplies(slack, channelId, threadTs);
  // CD-033: a missing Neon database is created once per project
  // (lib/database-catch-up.mjs). It never holds up the rest of the watch.
  if (catchUpDatabase) {
    try {
      await catchUpDatabase({ slack, channelId, threadTs, messages });
    } catch (error) {
      console.error(`[phase-watch] database ${threadTs} ${error instanceof Error ? error.message.slice(0, 200) : "failed"}`);
    }
  }
  // A recorded revision that never reached its agent is sent now
  // (lib/revision-delivery.mjs). Like every other step here, a failure is
  // logged and the watch goes on: a step that throws must not keep the run's
  // status from being refreshed (live 2026-12-09, issue #404: a status froze
  // at "4 min so far" for 1 h 42 min, and no notice said the run had stopped).
  if (redeliver) {
    let sent = null;
    try {
      sent = await redeliver({ slack, channelId, threadTs, messages, now });
    } catch (error) {
      console.error(`[phase-watch] revision ${threadTs} ${error instanceof Error ? error.message.slice(0, 200) : "failed"}`);
    }
    if (sent) return { status: `revision-${sent.status}` };
  }
  // CD-034: the newest gate card follows its commit's mandatory checks, and a
  // failure is sent back to the agent (lib/readiness-watch.mjs).
  if (readinessWatch) {
    try {
      const checked = await readinessWatch({ slack, channelId, teamId, threadTs, rootUser, allowedUserIds, messages, now });
      if (checked?.status === "auto-revision") return checked;
    } catch (error) {
      console.error(`[phase-watch] readiness ${threadTs} ${error instanceof Error ? error.message.slice(0, 200) : "failed"}`);
    }
  }
  // Issue #404 (live 2026-12-10, salon-booking-v2b): the thread's record
  // named the project and no run, while the app's own status named the run.
  // The watch left the thread alone, so the step's card and the error that
  // stopped the run were never posted, and the status said "running" for
  // good. The run the app's status names is this thread's run: the watch
  // takes it over, and the status carries the record from its next edit on.
  // Issue #435 (live 2026-12-11, lunch-poll-runner-1): the same holds when
  // the record names an older run and a newer status names the current one.
  const found = phaseRecordFromThread(messages);
  const recorded = found?.record ?? null;
  const adopted = adoptedRun(recorded, messages, threadTs, found?.ts ?? null);
  const bound = adopted?.bound ?? recorded;
  const pending = bound?.sessionId && bound.agent ? pendingResume(messages, bound.sessionId) : null;
  // The line says which run the record named and what the status's text
  // held, so the cause of a lost record can be read from the log.
  if (adopted && pending) console.log(`[phase-watch] thread=${threadTs} adopted run=${bound.agent}/${bound.sessionId} status=${adopted.statusTs ?? "none"}${adopted.replaced ? ` replaced=${adopted.replaced}${detailWords(skippedRunDetail(messages, { messageTs: adopted.statusTs }))}` : ""}`);
  // L-111: a gate card that did not reach Slack gets its second attempt, and
  // a card the thread points to but never received is sent again
  // (lib/card-delivery.mjs). A card is rebuilt only while no run is active.
  if (cardRetry) {
    try {
      const retried = await cardRetry({ slack, channelId, threadTs, messages, projectId: bound?.projectId ?? null, idle: !pending });
      if (retried) return retried;
    } catch (error) {
      console.error(`[phase-watch] card ${threadTs} ${error instanceof Error ? error.message.slice(0, 200) : "failed"}`);
    }
  }
  // An idle thread says why it was left alone, in its log line
  // (runPhaseWatch). Issue #404: after #414 the v2 status still read "4 min
  // so far", and nothing in the logs said whether the watch had found its run.
  if (!bound?.sessionId || !bound.agent) {
    const named = runNamedByStatus(messages);
    if (named) return { status: "idle", why: "status-names-a-run-no-record-names", run: `${named.agent}/${named.sessionId}`, detail: skippedRunDetail(messages, named) };
    return { status: "idle", why: bound ? "no-run-recorded" : "no-project-record" };
  }
  if (!pending) return { status: "idle", why: "no-waiting-status", run: `${bound.agent}/${bound.sessionId}` };
  // A read that fails counts as a read that found nothing new: the status
  // still shows how long the run has been going, and once nothing has moved
  // for longer than the run's activity allows, it says the run may have
  // stopped (F-029). The failure is logged with the session it was for.
  let turn;
  try {
    turn = await readReply({ agent: pending.agent, sessionId: pending.sessionId, startIndex: pending.startIndex, budgetMs: 0 });
  } catch (error) {
    console.error(`[phase-watch] read ${threadTs} ${pending.agent} ${pending.sessionId} ${error instanceof Error ? error.message.slice(0, 200) : "failed"}`);
    turn = { reply: null, question: null, cards: [], ended: false, nextIndex: pending.startIndex, failed: null, activity: null, work: 0, unread: true };
  }
  // Another reader (a "continue" in the thread) may have moved on meanwhile.
  const latest = pendingResume(await threadReplies(slack, channelId, threadTs), bound.sessionId);
  if (!latest || latest.startIndex !== pending.startIndex || latest.messageTs !== pending.messageTs) return { status: "raced", run: `${pending.agent}/${pending.sessionId}` };
  // An older status of this session that a later run replaced is closed and
  // unpinned, so only one status in the thread reads as running.
  for (const old of supersededRuns(messages, pending)) {
    const handle = statusHandle({ slack, channelId, ts: old.ts, ref: old.ref, carry: old.carry, pinned: true });
    await handle?.update(supersededNotice({ agent: old.agent, ref: old.ref })).catch(() => undefined);
  }
  // Issue #435: an older status of another run that still reads as running
  // is closed once the watch follows the thread's newest status. Its run was
  // replaced, and a marker left on it could be taken over after the newest
  // run ends. The closed status keeps no record.
  if (runNamedByStatus(messages)?.messageTs === pending.messageTs) {
    for (const old of replacedRuns(messages, pending)) {
      const handle = statusHandle({ slack, channelId, ts: old.ts, ref: old.ref, pinned: true });
      await handle?.update(replacedNotice({ agent: old.agent, ref: old.ref })).catch(() => undefined);
      console.log(`[phase-watch] thread=${threadTs} closed replaced run=${old.agent}/${old.sessionId} status=${old.ts}`);
    }
  }
  // The waiting notice is this run's status message: every later state edits
  // it (F-038), so the thread shows one message per run.
  // A status the watch reads on belongs to a run that outlasted its first
  // read, so it is pinned.
  const status = statusHandle({ slack, channelId, ts: pending.messageTs, ref: pending.ref, carry: adopted?.carry ?? pending.carry, pinned: true, stage: pending.stage, work: pending.work, threadTs, resumedAt: pending.resumedAt ?? null, stalledFrom: pending.stalled ? pending.startIndex : null, team: pending.team ?? null, notes: pending.notes ?? null });
  const hasOutput = Boolean(turn.reply) || (turn.cards?.length ?? 0) > 0 || Boolean(turn.question);
  if (hasOutput || turn.failed) {
    const post = (payload) => postRecord(slack, { channelId, threadTs }, payload);
    const actor = watchActor({ rootUser, allowedUserIds, teamId, channelId, threadTs });
    await deliver({
      reply: turn.reply || null,
      question: turn.question,
      cards: turn.cards,
      ended: turn.ended,
      nextIndex: turn.nextIndex,
      failed: turn.failed ?? null,
      activity: turn.activity ?? null,
      work: turn.work ?? 0,
      team: turn.team ?? null,
      recent: turn.recent ?? null,
      notes: turn.notes ?? null,
      agent: pending.agent,
      sessionId: pending.sessionId,
      threadTs,
      post,
      actor,
      readRegister,
      recordNotes,
      attachDocument: documentsFor ? documentsFor({ channelId, threadTs }) : null,
      findPreview,
      status,
      threadMessages: messages,
    });
    if (turn.failed) return { status: "failed" };
    return { status: "delivered", ended: turn.ended };
  }
  if (!pending.messageTs) return { status: "idle" };
  const startedAt = status?.startedAt ?? null;
  if (turn.ended) {
    await status.update(finalNotice({ agent: pending.agent, state: "done", startedAt, now, ref: pending.ref }));
    return { status: "finished" };
  }
  // CD-035: an active run's status is refreshed on every run of the watch,
  // whether or not the agent did anything, so it always shows what the run
  // is doing, for how long, and when it last moved. F-029: a run stopped by
  // a deployment leaves nothing behind; when nothing moved for longer than
  // its current activity allows, the status says so once.
  // The total of the step's counted work (the build's feature issues) is
  // read once and then kept in the status.
  let total = null;
  if (workTotal && WORK_UNITS[pending.agent] && !Number.isInteger(pending.work?.total) && bound.projectId) {
    total = await Promise.resolve(workTotal({ agent: pending.agent, projectId: bound.projectId })).catch(() => null);
  }
  const refreshed = refreshedRunStatus({ pending, turn, startedAt, now, workTotal: total });
  if (refreshed.state === "stalled") {
    if (!pending.stalled) await status.update(refreshed.notice);
    return { status: "stalled", minutes: refreshed.minutes };
  }
  await status.update(refreshed.notice);
  if (turn.unread) return { status: "unread" };
  return refreshed.state === "advanced" ? { status: "advanced", nextIndex: refreshed.nextIndex } : { status: "waiting" };
}

// Plan #347: what someone who pressed Check now is told, for each way a
// check of one thread can end (watchThread's result).
export function checkedWords(result) {
  const status = String(result?.status ?? "");
  if (status === "delivered") return "Checked: the agent had output waiting. It is posted in this thread now.";
  if (status === "failed") return "Checked: the run stopped with an error. Its status in this thread says what to do.";
  if (status === "finished") return "Checked: the run has ended. Its status in this thread is up to date.";
  if (status === "advanced" || status === "waiting") return "Checked: the run is moving. Its status in this thread is up to date.";
  if (status === "stalled") {
    const minutes = Number.isFinite(result?.minutes) ? ` for ${result.minutes} minutes` : "";
    return `Checked: still no progress${minutes}. If it stays like this, ask karant.ai in this thread to start this step again.`;
  }
  if (status === "raced") return "Checked: another check was already under way. The run's status in this thread shows what it found.";
  if (status === "unread") return "Checked: the run could not be read just now. Its status in this thread keeps counting, and says so if nothing moves for too long.";
  return "Checked: no run is waiting in this thread.";
}

// One thread's result as its log line: what the watch did, and for a thread
// it left alone, why (watchThread) and which run its records or status name.
export function watchLine(result) {
  const why = result?.why ? ` why=${result.why}` : "";
  const run = result?.run ? ` run=${result.run}` : "";
  return `[phase-watch] thread=${String(result?.threadTs ?? "")} ${String(result?.status ?? "")}${why}${run}${detailWords(result?.detail)}`;
}

// Issue #404: the v2 status named its run, and the thread's record did not.
// Two causes fit, and the thread's hidden text can't be seen from outside
// (Slack shows people the blocks): the status message's own record is
// missing or unreadable, or a newer message holds a record without a run.
// So the line for such a thread says which record the watch took, and what
// the status message's text holds.
//   record, record-run   the message phaseSessionFromThread read, and the
//                        run its record names ("none" for no run)
//   status, status-edited, status-chars, status-fences
//                        the status that names the run: its ts, Slack's last
//                        edit, the length of its text, and how many ``` it has
//   status-record        what its text holds: the run its record names, or
//                        no-fence, no-kind, no-json-fence, unreadable (with
//                        status-error, JSON's own message), other-kind,
//                        no-project or no-run
//   newer-records        messages after the status that hold a project record
export function skippedRunDetail(messages, named) {
  const all = messages ?? [];
  const source = phaseRecordFromThread(all);
  const status = all.find((message) => named?.messageTs && message?.ts === named.messageTs) ?? null;
  const text = String(status?.text ?? "");
  const after = Number(named?.messageTs ?? Infinity);
  const newer = all.filter((message) => Number(message?.ts ?? 0) > after && parseFencedRecord(String(message?.text ?? ""), THREAD_PROJECT_KIND)?.projectId).length;
  return {
    record: source?.ts ?? "none",
    recordRun: runOf(source?.record) ?? "none",
    status: named?.messageTs ?? "none",
    statusEdited: status?.edited?.ts ?? "none",
    statusChars: text.length,
    statusFences: text.split("```").length - 1,
    ...statusRecordState(text),
    newerRecords: newer,
  };
}

function runOf(record) {
  return record?.agent && record?.sessionId ? `${record.agent}/${record.sessionId}` : null;
}

// The run the app's own (v 2) status names, taken in place of the thread's
// record, or null: for a record that names its project and no run (issue
// #404), and for a record that names another run when the status is at least
// as new as the record (issue #435, newerStatusRun; recordTs: the ts of the
// message the record was read from). bound: the record with that run. carry:
// the record the status should have kept, written again so the status's next
// edit restores it. replaced: the run the record named, if it named one. A
// status someone else posted never counts (runNamedByStatus reads the app's
// messages only).
export function adoptedRun(recorded, messages, threadTs = null, recordTs = null) {
  if (!recorded?.projectId) return null;
  const named = recorded.sessionId ? newerStatusRun({ record: recorded, ts: recordTs }, messages) : runNamedByStatus(messages);
  if (!named) return null;
  const { bound, carry } = recordForRun(recorded, named, threadTs);
  return { bound, carry, statusTs: named.messageTs ?? null, replaced: recorded.sessionId ? `${recorded.agent}/${recorded.sessionId}` : null };
}

// What a status message's text holds where its run's record should be, in
// the order parseFencedRecord (lib/gate-decision.mjs) gives up.
function statusRecordState(text) {
  if (!text.includes("```")) return { statusRecord: "no-fence" };
  if (!text.includes('"kind"')) return { statusRecord: "no-kind" };
  let error = null;
  let otherKind = false;
  let fences = 0;
  for (const fence of text.matchAll(/```json\s*([\s\S]*?)```/g)) {
    fences += 1;
    let parsed;
    try {
      parsed = JSON.parse(fence[1]);
    } catch (caught) {
      error = caught instanceof Error ? caught.message : "not JSON";
      continue;
    }
    if (parsed?.kind !== THREAD_PROJECT_KIND) {
      otherKind = true;
      continue;
    }
    if (typeof parsed.projectId !== "string" || !parsed.projectId) return { statusRecord: "no-project" };
    return { statusRecord: runOf(parsed) ?? "no-run" };
  }
  if (!fences) return { statusRecord: "no-json-fence" };
  if (error) return { statusRecord: "unreadable", statusError: error };
  return { statusRecord: otherKind ? "other-kind" : "unreadable" };
}

// The detail as key=value words. A value never holds a space, so the line
// stays one word per field; JSON's message is cut short.
function detailWords(detail) {
  if (!detail) return "";
  const words = [
    ["record", detail.record],
    ["record-run", detail.recordRun],
    ["status", detail.status],
    ["status-edited", detail.statusEdited],
    ["status-chars", detail.statusChars],
    ["status-fences", detail.statusFences],
    ["status-record", detail.statusRecord],
    ["status-error", detail.statusError ? String(detail.statusError).slice(0, 60) : null],
    ["newer-records", detail.newerRecords],
  ];
  return words
    .filter(([, value]) => value !== null && value !== undefined)
    .map(([key, value]) => ` ${key}=${String(value).replace(/\s+/g, "_")}`)
    .join("");
}

// note: where each thread's line goes as soon as the thread is checked. The
// summary of a whole run is logged only once every thread is done, and the
// live log stream drops lines (live 2026-12-10, issue #404: the summary
// never showed, so v2's result was unknown); a line per thread shows each.
export async function runPhaseWatch({ slack, channelIds, teamId, allowedUserIds, now = Date.now(), log = console.error, note = console.log, watch = watchThread, readRegister = null, recordNotes = null, documentsFor = null, findPreview = null, redeliver = null, readinessWatch = null, cardRetry = null, catchUpDatabase = null, workTotal = null , starterOf = null}) {
  const results = [];
  for (const channelId of channelIds ?? []) {
    let threads = [];
    try {
      threads = await recentThreads(slack, channelId, now);
    } catch (error) {
      log(`[phase-watch] ${error instanceof Error ? error.message : "failed"}`);
    }
    for (const found of threads) {
      const { rootIsApp = false, ...thread } = found;
      try {
        // starterOf: who started the project of a thread under the app's own message.
        if (rootIsApp && typeof starterOf === "function") thread.rootUser = (await Promise.resolve(starterOf({ channelId, threadTs: thread.threadTs })).catch(() => null)) ?? thread.rootUser;
        const result = { threadTs: thread.threadTs, ...(await watch({ slack, channelId, teamId, allowedUserIds, readRegister, recordNotes, documentsFor, findPreview, redeliver, readinessWatch, cardRetry, catchUpDatabase, workTotal, now, ...thread })) };
        results.push(result);
        note(watchLine(result));
      } catch (error) {
        log(`[phase-watch] ${thread.threadTs} ${error instanceof Error ? error.message : "failed"}`);
      }
    }
  }
  return results;
}

// Owner, 2026-12-10 (org-brain #449, step 3): the projects used only from the
// web have their thread in the run record (lib/web-thread.mjs). Each is
// watched like a Slack thread: a late turn is delivered, a stalled run says
// so, a card that did not arrive is posted again. Work continues in the name
// of the person who created the project, if they may still work in it.
export async function runWebPhaseWatch({ store, now = Date.now(), log = console.error, note = console.log, api = webThreadApi(store), ...options }) {
  const results = [];
  for (const project of await store.activeWebProjects()) {
    try {
      const members = (await projectActors(store)({ projectKey: project.project_key, tenant: "" })).filter((id) => id.startsWith("web:"));
      const starter = project.created_by ? webActorId(project.org_id, project.created_by) : null;
      results.push(...(await runPhaseWatch({ ...options, slack: api, channelIds: [webChannelOf(project.project_key)], teamId: null, allowedUserIds: members, starterOf: async () => starter, now, log, note })));
    } catch (error) {
      log(`[phase-watch] web ${project.project_key} ${error instanceof Error ? error.message : "failed"}`);
    }
  }
  return results;
}
