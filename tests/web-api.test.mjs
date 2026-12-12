// Owner, 2026-12-10 (org-brain-ui #16): the web's reads answer with the same
// permission check as Slack, for a person signed in with Clerk.
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import test from "node:test";
import { getMe, getMessages, getProjects, personOf } from "../lib/web-api.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const KEYS = [{ ...publicKey.export({ format: "jwk" }), kid: "k1", alg: "RS256", use: "sig" }];
const enc = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const NOW = Date.UTC(2026, 11, 10, 12, 0, 0);
function token(sub) {
  const head = enc({ alg: "RS256", kid: "k1", typ: "JWT" });
  const body = enc({ sub, iss: ISSUER, exp: NOW / 1000 + 60, nbf: NOW / 1000 - 1 });
  return `${head}.${body}.${sign("RSA-SHA256", Buffer.from(`${head}.${body}`), privateKey).toString("base64url")}`;
}
const request = (sub) => new Request("https://brain.example.test/web/me", { headers: sub ? { authorization: `Bearer ${token(sub)}` } : {} });
const SETTINGS = { issuer: ISSUER, keys: KEYS, authorizedParties: [] };

test("a request without a valid Clerk token is refused before any read", () => {
  assert.equal(personOf(request(null), SETTINGS, { now: NOW }).failure.status, 401);
  assert.equal(personOf(request("user_x"), null, { now: NOW }).failure.status, 503);
  assert.deepEqual(personOf(request("user_x"), SETTINGS, { now: NOW }).identity, { provider: "clerk", tenant: ISSUER, externalId: "user_x" });
});

test("someone signed in but never invited is told so (not_invited)", async () => {
  const { store } = await platformFixture();
  const answer = await getMe(store, personOf(request("user_stranger"), SETTINGS, { now: NOW }), {});
  assert.equal(answer.status, 403);
  assert.equal(answer.body.error.reason, "not_invited");
});

test("a member sees their organizations, projects and a project's conversation", async () => {
  const { store, anak, internal } = await platformFixture();
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const person = personOf(request("user_anak"), SETTINGS, { now: NOW });
  const me = await getMe(store, person, { orgId: internal.id });
  assert.equal(me.status, 200);
  assert.equal(me.body.activeOrganizationId, internal.id);
  assert.ok(me.body.organizations.some((org) => org.id === internal.id));

  await store.createProject({ orgId: internal.id, key: "acme-portal", workflowDefinition: "iso", repository: "acme-portal", createdBy: anak.id });
  const listed = await getProjects(store, person, { orgId: internal.id });
  assert.equal(listed.status, 200);
  assert.ok(Array.isArray(listed.body.projects) && Array.isArray(listed.body.waitingOnYou));

  const project = listed.body.projects[0];
  assert.equal(project?.id, "acme-portal", "the owner reads the project");
  assert.equal(project.status, "running");
  // org-brain-ui #102: dates are never null, so the web can sort by them.
  assert.ok(!Number.isNaN(Date.parse(project.createdAt)), "createdAt is the project's own");
  assert.equal(project.updatedAt, project.createdAt, "no activity yet: updated when it was made");
  {
    await store.addRunMessage({ projectKey: project.id, channel: "slack", kind: "person", authorRef: "Anak", body: "Please add the export screen." });
    await store.addRunMessage({ projectKey: project.id, channel: "slack", kind: "reply", agent: "specification", body: "Added to the SRS draft." });
    const first = await getMessages(store, person, { orgId: internal.id, projectKey: project.id, limit: 1 });
    assert.equal(first.status, 200);
    assert.equal(first.body.messages.length, 1);
    assert.equal(first.body.hasMore, true);
    const relisted = await getProjects(store, person, { orgId: internal.id });
    assert.ok(relisted.body.projects[0].updatedAt, "the newest run record entry gives updatedAt");
    const rest = await getMessages(store, person, { orgId: internal.id, projectKey: project.id, after: Number(first.body.messages[0].id) });
    assert.equal(rest.body.messages[0].kind, "text");
    assert.equal(rest.body.hasMore, false);
  }
});

test("every web route is under /eve/v1/, the only paths a deployment serves (live 10 Dec: /web/... answered 404)", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../agents/specification/agent/channels/web.ts", import.meta.url), "utf8");
  const routes = [...source.matchAll(/\b(?:GET|POST)\(\s*(?:kind === "reply" \? )?["`]([^"`]+)["`]/g)].map((match) => match[1]);
  assert.ok(routes.length >= 15, "the routes were found");
  assert.deepEqual(routes.filter((path) => !path.startsWith("/eve/v1/web/")), [], "public address: /eve/specification/v1/web/...");
});

test("a web reply shows its step and the person's name; a question carries its own id (org-brain-ui #104)", async () => {
  const { webMessage } = await import("../lib/web-api.mjs");
  const at = new Date("2026-12-12T07:00:00Z");
  const reply = webMessage({ seq: 1, kind: "person", channel: "web", agent: "", author_ref: "slack:T1:U1", body: "Accept all defaults", created_at: at, structured: { name: "Nida", stage: "tor" } });
  assert.equal(reply.step, "tor");
  assert.equal(reply.author.name, "Nida");
  const question = webMessage({ seq: 2, kind: "question", channel: "slack", agent: "tor", body: "TOR: question 2 of 5\nWhich languages?", created_at: at, structured: { interactionId: "q-2", options: [{ id: "0", label: "Thai" }] } });
  assert.equal(question.step, "tor");
  assert.equal(question.seq, 2, "seq orders messages and pages them");
  assert.deepEqual(question.question, { id: "q-2", prompt: "TOR: question 2 of 5\nWhich languages?", type: "single_choice", options: [{ id: "0", label: "Thai" }] });
});

test("a web reply with files shows its own text and the files apart (org-brain-ui #107)", async () => {
  const { webMessage } = await import("../lib/web-api.mjs");
  const row = { seq: 3, kind: "person", channel: "web", agent: "", author_ref: "slack:T1:U1", body: "See notes\n\nThe person attached this file to the reply:\n--- File: notes.md (kept at projects/acme/intake/notes.md) ---\nhello\n--- End of notes.md ---", created_at: new Date("2026-12-12T07:30:00Z"), structured: { name: "Nida", stage: "tor", text: "See notes", files: [{ name: "notes.md", path: "projects/acme/intake/notes.md" }] } };
  const shown = webMessage(row);
  assert.equal(shown.body, "See notes");
  assert.deepEqual(shown.files, [{ name: "notes.md", path: "projects/acme/intake/notes.md" }]);
  assert.equal(webMessage({ ...row, structured: { name: "Nida" } }).files, undefined, "no files, no field");
});

test("an older reply shows its author's name, not their raw id (org-brain-ui #111)", async () => {
  const { store, anak, internal, person } = await (async () => {
    const fixture = await platformFixture();
    await fixture.store.linkIdentity({ userId: fixture.anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_names" });
    await fixture.store.createProject({ orgId: fixture.internal.id, key: "names", workflowDefinition: "iso", repository: "org/names", createdBy: fixture.anak.id });
    return { ...fixture, person: { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_names" } } };
  })();
  await store.addRunMessage({ projectKey: "names", channel: "web", kind: "person", authorRef: "slack:T0CFZ4ZT20Z:U0CFRUV378D", body: "continue" });
  await store.addRunMessage({ projectKey: "names", channel: "web", kind: "person", authorRef: `web:${internal.id}:${anak.id}`, body: "ok" });
  const listed = (await getMessages(store, person, { orgId: internal.id, projectKey: "names" })).body.messages;
  const name = (await store.userNames([anak.id]))[anak.id];
  assert.deepEqual(listed.map((message) => message.author.name), [name, name]);
});
