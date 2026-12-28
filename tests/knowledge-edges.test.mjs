// Knowledge reads with a fake store and Drive client: the refusals, the
// boundary of a long text, and what is recorded for a read.
import assert from "node:assert/strict";
import test from "node:test";
import { LIMITS } from "../lib/google-drive.mjs";
import { knowledge } from "../lib/knowledge.mjs";

const doc = (id, name = id) => ({ id, name, path: `Folder/${name}`, mimeType: "text/plain", modifiedTime: null, revision: "", url: `https://drive/${id}` });

function world({ projects = [{ id: "p", org_id: "org" }], sources, trees = {}, matching = [], text = "hello", membership = { status: "active" } } = {}) {
  const calls = [];
  const store = {
    projectsByKey: async () => projects,
    userByIdentity: async () => null,
    membership: async (orgId, userId) => (calls.push(["membership", orgId, userId]), membership),
    knowledgeSources: async () => sources ?? [{ id: "s1", kind: "google_drive", title: "", address: "root-1", access: "read_only" }],
    recordRetrieval: async (input) => void calls.push(["retrieval", input]),
  };
  const drive = {
    tree: async (address) => ({ documents: trees[address] ?? [], truncated: address === "cut" }),
    matching: async (query) => (calls.push(["matching", query]), matching),
    text: async () => ({ text }),
  };
  return { calls, kb: knowledge(store, { env: {}, drive }) };
}

test("a key that two organisations use reads from neither", async () => {
  const { kb } = world({ projects: [{ id: "p", org_id: "a" }, { id: "q", org_id: "b" }] });
  await assert.rejects(kb.sources({ projectKey: "demo" }), /exists in more than one organisation/);
});

test("a person named by their user id is still checked for an active membership", async () => {
  const at = { projectKey: "demo", actor: { userId: "u1" } };
  const { kb, calls } = world();
  assert.deepEqual(await kb.sources(at), [{ id: "s1", kind: "google_drive", title: "root-1", access: "read_only" }]);
  assert.deepEqual(calls, [["membership", "org", "u1"]]);
  for (const membership of [null, { status: "revoked" }]) await assert.rejects(world({ membership }).kb.sources(at), /not a member of the project's organisation/);
});

test("a search keeps path matches of any case and text matches inside the folder only; one cut source marks the whole answer", async () => {
  const drive = (id, address) => ({ id, kind: "google_drive", title: id, address });
  const { kb, calls } = world({ sources: [drive("s1", "cut"), drive("s2", "whole")], trees: { cut: [doc("a", "Pricing.md"), doc("b")], whole: [doc("c"), doc("d")] }, matching: ["c", "outside"] });
  const found = await kb.search({ projectKey: "demo", query: "  PRICING " });
  assert.deepEqual(found.documents.map((entry) => [entry.id, entry.source]), [["a", "s1"], ["c", "s2"]]);
  assert.equal(found.truncated, true);
  calls.length = 0;
  assert.deepEqual((await kb.search({ projectKey: "demo", query: "  " })).documents.map((entry) => entry.id), ["a", "b", "c", "d"]);
  assert.deepEqual(calls, [], "a blank query asks for no text matches");
});

test("a text at the limit is whole, one character more is cut and says so", async () => {
  const read = (length) => world({ trees: { "root-1": [doc("a")] }, text: "x".repeat(length) }).kb.read({ projectKey: "demo", documentId: "a" });
  const whole = await read(LIMITS.characters);
  assert.deepEqual([whole.text.length, whole.truncated], [LIMITS.characters, false]);
  const cut = await read(LIMITS.characters + 1);
  assert.deepEqual([cut.text.length, cut.truncated], [LIMITS.characters, true]);
});

test("a refused read records nothing; a read records the source it came from, with no revision when Drive gave none", async () => {
  const { kb, calls } = world({ trees: { "root-1": [doc("a")] } });
  await assert.rejects(kb.read({ projectKey: "demo", documentId: "z" }), /not in a knowledge source/);
  assert.deepEqual(calls, []);
  assert.equal((await kb.read({ projectKey: "demo", documentId: "a", sessionId: "run-1" })).cite.revision, null);
  assert.deepEqual(calls, [["retrieval", { orgId: "org", projectId: "p", sourceId: "s1", documentId: "a", documentPath: "Folder/a", revision: null, actorUserId: null, sessionId: "run-1" }]]);
});

test("a source of a kind that cannot be read is an error, not an empty result", async () => {
  const { kb } = world({ sources: [{ id: "s", kind: "notion", title: "Wiki", address: "x" }] });
  await assert.rejects(kb.search({ projectKey: "demo" }), /kind notion are not readable yet/);
});
