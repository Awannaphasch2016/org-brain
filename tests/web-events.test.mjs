// Owner, 2026-12-10 (org-brain-ui #41): the web's live updates.
import assert from "node:assert/strict";
import test from "node:test";
import { projectEvents, sseEvent } from "../lib/web-events.mjs";
import { platformFixture } from "./platform-harness.mjs";

async function collect(generator) {
  const out = [];
  for await (const chunk of generator) out.push(chunk);
  return out.join("");
}

test("an event is written the server-sent way, one data line per line", () => {
  assert.equal(sseEvent({ id: "7", event: "step", data: { step: "srs", state: "approved" } }), 'id: 7\nevent: step\ndata: {"step":"srs","state":"approved"}\n\n');
});

test("the stream sends new run entries after Last-Event-ID, then step and run changes, then ends", async () => {
  const { store } = await platformFixture();
  for (const body of ["one", "two", "three"]) await store.addRunMessage({ projectKey: "acme", kind: "reply", agent: "specification", body });
  let clock = 0;
  const views = [
    { steps: [{ key: "srs", state: "active" }], run: { state: "running", step: "srs", final: false } },
    { steps: [{ key: "srs", state: "in_review" }], run: { state: "decision", step: "srs", final: true } },
  ];
  let tick = 0;
  const text = await collect(projectEvents({
    store,
    projectKey: "acme",
    after: 1,
    view: async () => views[Math.min(tick, views.length - 1)],
    duration: 5_000,
    every: 2_000,
    viewEvery: 2_000,
    heartbeat: 100_000,
    now: () => clock,
    sleep: async (ms) => { clock += ms; tick += 1; },
  }));
  assert.match(text, /^retry: 3000/);
  assert.deepEqual([...text.matchAll(/^id: (\d+)$/gm)].map((match) => match[1]), ["2", "3"], "only entries after Last-Event-ID");
  assert.match(text, /event: step\ndata: \{"step":"srs","state":"in_review"\}/);
  assert.match(text, /event: run\ndata: \{"state":"decision","step":"srs","final":true\}/);
  assert.doesNotMatch(text, /"state":"active"/, "the first view is the starting point, not a change");
});

test("a quiet stream sends a heartbeat comment", async () => {
  const { store } = await platformFixture();
  let clock = 0;
  const text = await collect(projectEvents({ store, projectKey: "quiet", view: async () => null, duration: 40_000, every: 10_000, heartbeat: 15_000, now: () => clock, sleep: async (ms) => { clock += ms; } }));
  assert.match(text, /^: still here$/m);
});

test("a quiet stream rebuilds the project view only every viewEvery, and at once after a new entry", async () => {
  const { store } = await platformFixture();
  let clock = 0;
  let views = 0;
  const stream = projectEvents({
    store, projectKey: "acme",
    view: async () => { views += 1; return null; },
    duration: 60_000, every: 2_000, viewEvery: 30_000, heartbeat: 100_000,
    now: () => clock,
    sleep: async (ms) => { clock += ms; if (clock === 10_000) await store.addRunMessage({ projectKey: "acme", kind: "reply", agent: "specification", body: "new" }); },
  });
  await collect(stream);
  // 30 ticks of 2 s: the first, the one after the new entry at 10 s, then every 30 s after that.
  assert.ok(views <= 4, `views: ${views}`);
  assert.ok(views >= 3, `views: ${views}`);
});
