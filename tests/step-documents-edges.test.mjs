// The document steps' adapter (lib/step-documents.mjs) where it must stop: no
// default branch, nobody to act for, an answer from a person who may not
// decide, and findings read only for a project that was loaded.
import assert from "node:assert/strict";
import test from "node:test";
import { addOpenItem, parseOpenItems, renderOpenItems } from "../lib/open-items.mjs";
import { closureStep, documentStepAdapter } from "../lib/step-documents.mjs";

const PROJECT = "acme";
const run = (extra = {}) => ({ id: "run-1", project_key: PROJECT, stage: "tor", started_by: "U1", draft: "", ...extra });

// A small step whose opener keeps what it was given.
function setup({ repository = { default_branch: "main" }, loaded = {}, pull = null, register = null, step = {} } = {}) {
  const opens = [];
  const loads = [];
  const reads = [];
  const adapter = documentStepAdapter(
    {
      prefix: "demo/",
      writes: ["docs/demo.md"],
      load: async (_client, input) => (loads.push(input), { sha: "abc", project: { id: PROJECT }, files: {}, ...loaded }),
      check: () => [],
      open: async (_client, input) => (opens.push(input), { card: { text: "card" }, number: 7 }),
      ...step,
    },
    {
      createClient: async () => ({ owner: "o", repo: "r", request: async () => repository }),
      workersOf: async () => ["U1"],
      now: () => new Date("2026-12-10T17:00:00.123Z"),
      findOpen: async () => pull,
      readText: async (_client, path, ref) => (reads.push([path, ref]), register),
    },
  );
  return { adapter, opens, loads, reads };
}

test("a repository without a default branch stops the step before anything is loaded", async () => {
  for (const repository of [null, {}, { default_branch: "" }]) {
    const { adapter, loads } = setup({ repository });
    await assert.rejects(adapter.inputs(run()), /has no default branch/);
    assert.equal(loads.length, 0);
  }
});

test("a run nobody started is loaded for nobody, and the refusal says so", async () => {
  const { adapter, loads, opens } = setup({ loaded: { denied: true, reason: "not-allowed" } });
  assert.match((await adapter.inputs(run({ started_by: "" }))).stop, /the person who started this run \(nobody\) may not work in project acme \(not-allowed\)/);
  assert.equal(loads[0].userId, null);
  await assert.rejects(adapter.open(run(), { files: [] }, { answered: [] }), /may not work in project acme/);
  assert.equal(opens.length, 0, "no pull request for a project the person may not work in");
});

test("a report without register changes opens with no register, and the missing link is null", async () => {
  const { adapter, opens, reads } = setup();
  assert.deepEqual(await adapter.open(run(), { files: [{ path: `projects/${PROJECT}/docs/demo.md`, content: "# Demo\n" }] }, { answered: [] }), { card: { text: "card" }, number: 7, url: null });
  assert.deepEqual(reads, []);
  assert.equal(opens[0].openItems, "");
  assert.equal(opens[0].summary, "");
  assert.equal(opens[0].stamp, "20261210T170000Z", "no milliseconds in a branch name");
});

test("the register is read from the step's open pull request, else the default branch, and starts empty when there is none", async () => {
  const add = { files: [], register: [{ op: "add", neededBy: "srs", summary: "Who hosts it" }] };
  const onMain = setup();
  await onMain.adapter.open(run(), add, { answered: [] });
  assert.equal(onMain.reads[0][1], "main");
  assert.deepEqual(parseOpenItems(onMain.opens[0].openItems).map((item) => [item.id, item.summary]), [["OI-001", "Who hosts it"]]);
  const onBranch = setup({ pull: { branch: "demo/acme/1", number: 3 } });
  await onBranch.adapter.open(run(), add, { answered: [] });
  assert.equal(onBranch.reads[0][1], "demo/acme/1");
});

test("an answer from a person who may not work in the project closes no open item, and nothing is opened", async () => {
  const register = addOpenItem(renderOpenItems(PROJECT, []), PROJECT, { neededBy: "srs", summary: "Who hosts it", proposed: null, raisedIn: "tor" }).text;
  const { adapter, opens } = setup({ register });
  const report = { files: [], register: [{ op: "resolve", id: "OI-001", decision: "We do", question: "Q1" }] };
  await assert.rejects(adapter.open(run(), report, { answered: [{ responder: "U9", answered_at: "2026-12-10T16:00:00Z" }] }), /answer from U9, who may not decide in this project/);
  assert.equal(opens.length, 0);
});

test("closure reads a project's findings only once the project was loaded", async () => {
  const asked = [];
  const step = (loaded) => closureStep({ load: async () => loaded, findingsOf: async (projectId) => (asked.push(projectId), []) });
  const denied = { denied: true, reason: "not-allowed" };
  const stopped = { stop: true, reason: "release-not-approved" };
  assert.equal(await step(denied).load({}, { projectId: PROJECT }), denied);
  assert.equal(await step(stopped).load({}, { projectId: PROJECT }), stopped);
  assert.deepEqual(asked, []);
  assert.deepEqual(await step({ files: {} }).load({}, { projectId: PROJECT }), { files: {}, context: { findings: [] } });
  assert.deepEqual(asked, [PROJECT]);
});
