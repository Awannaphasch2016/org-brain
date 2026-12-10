// Owner, 2026-12-10 (org-brain #449, step 3): the phase watch also follows
// projects used only from the web, whose thread is in the run record.
import assert from "node:assert/strict";
import test from "node:test";
import { webActorId } from "../lib/authorize.mjs";
import { runWebPhaseWatch, watchActor } from "../lib/phase-watch.mjs";
import { postRecord } from "../lib/thread-messages.mjs";
import { webChannelOf, webThreadApi } from "../lib/web-thread.mjs";
import { platformFixture } from "./platform-harness.mjs";

test("a web project's thread is watched in its creator's name, as an Org Brain user", async () => {
  const { store, anak, internal } = await platformFixture();
  await store.createProject({ orgId: internal.id, key: "acme", workflowDefinition: "iso", repository: "org/acme", createdBy: anak.id });
  const started = Date.now();
  const api = webThreadApi(store, { now: () => started });
  const channel = webChannelOf("acme");
  const root = await postRecord(api, { channelId: channel }, { text: "Project acme" });
  await postRecord(api, { channelId: channel, threadTs: root.ts }, { text: "working" });

  const watched = [];
  const results = await runWebPhaseWatch({ store, api, now: started + 60_000, note: () => {}, watch: async (input) => { watched.push(input); return { status: "idle" }; } });
  assert.equal(results.length, 1);
  assert.equal(watched[0].channelId, channel);
  assert.equal(watched[0].threadTs, root.ts);
  assert.equal(watched[0].rootUser, webActorId(internal.id, anak.id), "the thread hangs under the app's message: its creator");
  assert.ok(watched[0].allowedUserIds.includes(webActorId(internal.id, anak.id)));
  assert.ok(watched[0].allowedUserIds.every((id) => id.startsWith("web:")), "only web ids: nobody here acts through Slack");
});

test("work the watch continues for a web user runs as that Org Brain user", () => {
  const ORG = "11111111-1111-4111-8111-111111111111";
  const USER = "22222222-2222-4222-8222-222222222222";
  const me = `web:${ORG}:${USER}`;
  assert.deepEqual(watchActor({ rootUser: me, allowedUserIds: [me], channelId: webChannelOf("acme"), threadTs: "1.0" }), { webUserId: USER, orgId: ORG, channelId: webChannelOf("acme"), threadTs: "1.0" });
  assert.equal(watchActor({ rootUser: me, allowedUserIds: [] }), null, "someone who may no longer work in the project");
  assert.deepEqual(watchActor({ rootUser: "U0CFRUV378D", allowedUserIds: ["U0CFRUV378D"], teamId: "T1", channelId: "C1", threadTs: "1.0" }), { userId: "U0CFRUV378D", teamId: "T1", channelId: "C1", threadTs: "1.0" }, "Slack threads are unchanged");
});
