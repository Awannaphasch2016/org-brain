// Owner, 2026-12-10 (org-brain-ui #41): live updates for the web, as
// server-sent events. Agreed on org-brain-ui #16: no stored state id; the
// stream sends what Org Brain already records.
//   event: message  each new run record entry (id: its seq), resumable with
//                   Last-Event-ID
//   event: step     { step, state } when a step's derived state changes
//                   (lib/web-project.mjs), so the tab updates that step
//   event: run      { state, step, final } when the run's state changes
// A Vercel function cannot hold a connection open for ever: the stream ends
// after `duration` and the browser's EventSource reconnects with
// Last-Event-ID, losing nothing. A comment line every `heartbeat` keeps
// proxies from closing a quiet connection.
import { webMessage } from "./web-api.mjs";

const line = (field, value) => `${field}: ${value}\n`;
export function sseEvent({ id = null, event = null, data }) {
  return `${id !== null ? line("id", id) : ""}${event ? line("event", event) : ""}${String(JSON.stringify(data)).split("\n").map((part) => line("data", part)).join("")}\n`;
}

// view(): the project view's body (getProject), or null when it can't be read.
// orgId: the caller's organisation, whose project's entries alone are sent (W1-2).
export async function* projectEvents({ store, projectKey, orgId = null, after = 0, view, visible = () => true, duration = 280_000, every = 2_000, viewEvery = 30_000, heartbeat = 15_000, now = Date.now, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) }) {
  const ends = now() + duration;
  let last = Number.isFinite(Number(after)) ? Number(after) : 0;
  let quietSince = now();
  let steps = null;
  let run = null;
  let viewedAt = null;
  yield `retry: 3000\n\n`;
  while (now() < ends) {
    const rows = await store.runMessages(projectKey, { after: last, limit: 200, orgId });
    for (const row of rows) {
      last = Number(row.seq);
      if (!visible(row)) continue;
      yield sseEvent({ id: String(row.seq), event: "message", data: webMessage(row) });
      quietSince = now();
    }
    // The project view reads several tables; rebuild it when the run record
    // moved, or every viewEvery otherwise (a gate decision adds no entry).
    // Every 2 s for every open page used up Neon's free quota (17 Dec 2026).
    const due = rows.length > 0 || viewedAt === null || now() - viewedAt >= viewEvery;
    const current = due ? await view().catch(() => null) : null;
    if (due) viewedAt = now();
    if (current) {
      // The first view is the starting point; only what differs from it is sent.
      const firstView = steps === null;
      const states = Object.fromEntries(current.steps.map((step) => [step.key, step.state]));
      if (!firstView) {
        for (const [step, state] of Object.entries(states)) {
          if (steps[step] !== state) {
            yield sseEvent({ event: "step", data: { step, state } });
            quietSince = now();
          }
        }
      }
      steps = states;
      const nextRun = current.run ? JSON.stringify([current.run.state, current.run.step, current.run.final]) : null;
      if (!firstView && nextRun !== run && current.run) {
        yield sseEvent({ event: "run", data: { state: current.run.state, step: current.run.step, final: current.run.final } });
        quietSince = now();
      }
      run = nextRun;
    }
    if (now() - quietSince >= heartbeat) {
      yield `: still here\n\n`;
      quietSince = now();
    }
    await sleep(every);
  }
}
