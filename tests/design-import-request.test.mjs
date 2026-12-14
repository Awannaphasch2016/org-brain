import assert from "node:assert/strict";
import test from "node:test";
import { designImportReply, isDesignImportRequest, requestDesignImport } from "../lib/design-import-request.mjs";
import { readImportNote } from "../lib/design-runs.mjs";

const SHA = "8862a2463d4fb72a7612236ee25a68cca03e5cb3";
const SCREEN = '<!doctype html><html><head><title>Shop screens</title></head><body><section class="screen" aria-label="Dashboard – desktop" data-width="1280"><h1>Dashboard</h1></section></body></html>';

function client({ provenance = false } = {}) {
  const asked = [];
  return {
    owner: "acme",
    repo: "shop",
    asked,
    request: async (method, path) => {
      asked.push(`${method} ${path}`);
      if (path === "/repos/acme/shop") return { default_branch: "main" };
      if (path === "/repos/acme/shop/commits/main") return { sha: SHA };
      if (path.includes("/docs/figma/provenance.json")) return provenance ? { type: "file" } : null;
      throw new Error(`unexpected ${path}`);
    },
  };
}

const place = { threadTs: "1.0", channelId: "C1", teamId: "T1", userId: "U0ANAK" };
const store = (latest = null) => ({ latestDesignRun: async () => latest });

test("only the words that ask for the import start it", () => {
  for (const text of ["import the design", "Import design into Figma.", "<@U0BOT> import the approved design to figma", "please import the design now", "run import the design", "import the design\n*Sent using* Claude", "import the design\nSent using Claude", "*import the design*", "import the design _Sent using_ Claude"]) assert.equal(isDesignImportRequest(text), true, text);
  for (const text of ["", "import", "can you import the design later, after we talk?", "the design import failed", "Import the six approved design documents into Figma now and record the import, then run Release again."]) assert.equal(isDesignImportRequest(text), false, text);
});

test("the approved screens on the default branch are imported, from its head commit", async () => {
  const started = [];
  const outcome = await requestDesignImport({
    client: client(),
    store: store({ status: "reported" }),
    settings: { task: "t" },
    projectKey: "shop-1",
    place,
    read: async (_client, input) => (assert.deepEqual(input, { projectKey: "shop-1", ref: SHA }), [{ path: "design/screens.html", html: SCREEN }, { path: "design/states.html", html: SCREEN.replace("Dashboard – desktop", "States – desktop") }]),
    start: async (input) => (started.push(input), { id: "run-1" }),
  });
  assert.equal(outcome.status, "started");
  assert.equal(outcome.documents, 2);
  assert.equal(started.length, 1);
  const [run] = started;
  assert.equal(run.kind, "import");
  assert.equal(run.projectKey, "shop-1");
  assert.deepEqual([run.threadTs, run.channelId, run.workspaceId, run.startedBy], ["1.0", "C1", "T1", "U0ANAK"]);
  assert.equal(readImportNote(run.note).ref, SHA, "the import reads the screens at the commit that was checked");
  assert.match(designImportReply(outcome), /importing the approved screens into Figma unchanged \(2 documents, from commit `8862a24`\)/);
});

test("nothing is started twice, without screens, or with screens Figma cannot take", async () => {
  const never = async () => assert.fail("no run may start");
  const running = await requestDesignImport({ client: client(), store: store({ status: "started" }), settings: {}, projectKey: "shop-1", place, start: never, read: never });
  assert.equal(running.status, "running");
  const done = await requestDesignImport({ client: client({ provenance: true }), store: store(), settings: {}, projectKey: "shop-1", place, start: never, read: never });
  assert.equal(done.status, "imported");
  assert.match(designImportReply(done), /already has its Figma import record/);
  const none = await requestDesignImport({ client: client(), store: store(), settings: {}, projectKey: "shop-1", place, start: never, read: async () => [] });
  assert.equal(none.status, "no-screens");
  const bad = await requestDesignImport({ client: client(), store: store(), settings: {}, projectKey: "shop-1", place, start: never, read: async () => [{ path: "design/states.html", html: SCREEN }] });
  assert.equal(bad.status, "problems");
  assert.match(designImportReply(bad), /cannot be imported into Figma as they are: design\/screens\.html is missing/);
});
