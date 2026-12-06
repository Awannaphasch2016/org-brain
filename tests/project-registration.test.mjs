// CD-041 (owner, 2026-12-05): a project's repository is made when the project
// is made, in the GitHub organisation of the organisation the request came
// from, and the platform's project registry records where it is.
import assert from "node:assert/strict";
import test from "node:test";
import { prepareDebugProject } from "../lib/debug-workflow.mjs";
import { GithubClient } from "../lib/github.mjs";
import { inProjectRepository } from "../lib/project-checks.mjs";
import { forgetProjectHomes, projectClient, projectLocationFor } from "../lib/project-home.mjs";
import { organisationAt, projectHome } from "../lib/project-registration.mjs";
import { createProjectSetup } from "../lib/project-setup.mjs";
import { IDENTITY } from "./gate-harness.mjs";
import { platformFixture } from "./platform-harness.mjs";

const USER = "U0CFRUV378D";
const STAMP = "20261205T090000Z";
const ENV = { GITHUB_APP_ID: "1", GITHUB_APP_PRIVATE_KEY: "key" };

function http(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, statusText: "x", async text() { return JSON.stringify(body); } };
}

// The platform's repository (o/r) and the repositories of any GitHub
// organisation, in memory. Every request is recorded with its token.
function github({ existing = [] } = {}) {
  const homes = new Map(existing.map((name) => [name.toLowerCase(), { pulls: [], trees: [] }]));
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    const method = String(init.method ?? "GET").toUpperCase();
    const { pathname } = new URL(url);
    const body = init.body ? JSON.parse(init.body) : null;
    const token = String(new Headers(init.headers).get("authorization") ?? "").replace(/^\S+\s/, "");
    calls.push({ line: `${method} ${pathname}`, token, body });
    const made = pathname.match(/^\/orgs\/([^/]+)\/repos$/);
    if (method === "POST" && made) {
      const name = `${made[1]}/${body.name}`.toLowerCase();
      if (homes.has(name)) return http({ message: "name already exists on this account" }, 422);
      homes.set(name, { pulls: [], trees: [], private: body.private, autoInit: body.auto_init });
      return http({ name: body.name }, 201);
    }
    const match = pathname.match(/^\/repos\/([^/]+\/[^/]+)(.*)$/);
    if (!match) return http({ message: `unhandled ${method} ${pathname}` }, 500);
    const repo = match[1].toLowerCase();
    const rest = match[2];
    const home = repo === "o/r" ? { pulls: [], trees: [] } : homes.get(repo);
    if (!home) return http({ message: "Not Found" }, 404);
    if (method === "GET" && rest === "") return http({ default_branch: "main" });
    if (method === "POST" && rest === "/dispatches") return http({});
    if (method === "GET" && rest.startsWith("/git/matching-refs/")) return http([]);
    if (method === "GET" && rest.startsWith("/contents/")) return http({ message: "Not Found" }, 404);
    if (method === "GET" && rest === "/git/ref/heads/main") return http({ object: { sha: (repo === "o/r" ? "c" : "1").repeat(40) } });
    if (method === "GET" && rest.startsWith("/git/ref/heads/")) return http({ message: "Not Found" }, 404);
    if (method === "GET" && rest.startsWith("/git/commits/")) return http({ sha: "1".repeat(40), tree: { sha: "tree-base" } });
    if (method === "POST" && rest === "/git/refs") return http({ ref: body.ref, object: { sha: body.sha } });
    if (method === "POST" && rest === "/git/blobs") return http({ sha: "blob-1" });
    if (method === "POST" && rest === "/git/trees") {
      home.trees.push(body);
      return http({ sha: "tree-new" });
    }
    if (method === "POST" && rest === "/git/commits") return http({ sha: "d".repeat(40) });
    if (method === "PATCH" && rest.startsWith("/git/refs/heads/")) return http({ object: { sha: body.sha } });
    if (method === "POST" && rest === "/pulls") {
      home.pulls.push(body);
      return http({ html_url: `https://github.com/${match[1]}/pull/1`, number: 1, head: { sha: "d".repeat(40) } });
    }
    if (method === "GET" && rest === "/pulls") return http([]);
    return http({ message: `unhandled ${method} ${pathname}` }, 500);
  };
  const origin = new GithubClient({ fetchImpl, token: "origin-token", owner: "o", repo: "r", identity: IDENTITY });
  return { origin, homes, calls, wrote: (repo) => calls.filter((call) => call.line.startsWith("POST /repos/" + repo + "/") || call.line.startsWith("PATCH /repos/" + repo + "/")).map((call) => call.line) };
}

// One token per installation, so a test can see which installation was used.
function minter() {
  const asked = [];
  return { asked, mint: async ({ installationId }) => (asked.push(installationId), { token: `token-${installationId}`, botLogin: IDENTITY.botLogin }) };
}

function setupInput(overrides = {}) {
  return {
    projectId: "demo",
    title: "Demo",
    filename: "tor.md",
    mediaType: "text/markdown",
    bytes: Buffer.from("# TOR\n\nIn scope.\n"),
    slackFileId: "F123",
    uploadedBy: `slack:T0CFZ4ZT20Z:${USER}`,
    uploadedAt: "2026-12-05T09:00:00.000Z",
    userId: USER,
    allowedUserIds: [USER],
    stamp: STAMP,
    ...overrides,
  };
}

// The place the starting data connects to the client organisation.
async function clientPlace(store, client) {
  const [place] = await store.placesOf(client.id);
  return { kind: place.kind, workspaceId: place.workspace_id, channelId: place.channel_id };
}

test("a new project gets its own repository in its organisation's GitHub organisation, and nothing is written to the platform's repository", async () => {
  forgetProjectHomes();
  const { store, client, anak } = await platformFixture();
  const account = (await store.integration(client.id, "github")).account;
  const installation = (await store.integration(client.id, "github")).installation_ref;
  const { origin, homes, calls, wrote } = github();
  const { asked, mint } = minter();
  const home = await projectHome(origin, store, { place: await clientPlace(store, client), definition: "iso", actorUserId: anak.id, env: ENV, mint, sleep: async () => undefined });
  assert.equal(home.organization.id, client.id);

  const setup = await createProjectSetup(origin, setupInput({ home }));
  assert.equal(setup.projectId, "demo");
  assert.equal(setup.renamed, false);
  assert.deepEqual(setup.repository, { repo: `${account}/demo`, url: `https://github.com/${account}/demo`, created: true });

  // The repository: private, with GitHub's first commit, made through the
  // organisation's own installation of the platform's GitHub App.
  const made = homes.get(`${account}/demo`.toLowerCase());
  assert.equal(made.private, true);
  assert.equal(made.autoInit, true);
  assert.deepEqual(asked, [installation]);
  assert.equal(calls.find((call) => call.line === `POST /orgs/${account}/repos`).token, `token-${installation}`);

  // The setup pull request is in the project's repository, with the three setup files.
  assert.equal(made.pulls.length, 1);
  assert.equal(made.pulls[0].head, `setup/demo/${STAMP}`);
  assert.equal(made.pulls[0].base, "main");
  assert.deepEqual(made.trees[0].tree.map((entry) => entry.path).sort(), ["projects/demo/intake/tor-source.md", "projects/demo/open-items.md", "projects/demo/project.yaml"]);
  assert.match(setup.projectYaml, /^workflowDefinition: iso$/m);
  assert.match(JSON.stringify(setup.card), new RegExp(`${account}/demo`));

  // The platform's repository: only the request for the pull request's checks.
  assert.deepEqual(wrote("o/r"), ["POST /repos/o/r/dispatches"]);
  const asks = calls.filter((call) => call.line === "POST /repos/o/r/dispatches");
  assert.deepEqual(asks[0].body.client_payload, { owner: account, repo: "demo", projectId: "demo", sha: "d".repeat(40), branch: `setup/demo/${STAMP}` });

  // The registry records it, and every later lookup finds the repository there.
  const [recorded] = await store.projectsByKey("demo");
  assert.equal(recorded.org_id, client.id);
  assert.equal(recorded.workflow_definition, "iso");
  assert.equal(recorded.repository, `${account}/demo`);
  const trail = await store.auditTrail(client.id);
  assert.ok(trail.some((event) => event.action === "project.create" && event.target === "demo" && event.actor_user_id === anak.id));
  // CD-045: the starter is the project's first member and decides its setup
  // card. No other phase has an approver yet.
  assert.equal(recorded.created_by, anak.id);
  assert.deepEqual((await store.projectMembers({ orgId: client.id, projectId: recorded.id, tenant: "T0CFZ4ZT20Z" })).map((member) => member.user_id), [anak.id]);
  assert.deepEqual((await store.phaseApprovers({ projectId: recorded.id })).map((entry) => `${entry.phase}:${entry.user_id === anak.id}`), ["setup:true"]);
  const found = await projectClient(origin, { projectId: "demo" }, { registry: store, env: ENV, mint });
  assert.equal(`${found.owner}/${found.repo}`, `${account}/demo`);
  assert.equal(inProjectRepository(found), true);
  assert.deepEqual(await projectLocationFor(origin, "demo", { registry: store }), { repo: `${account}/demo`, rootDirectory: "projects/demo" });
  // A card names its repository: the right one is accepted, another is refused.
  assert.equal((await projectClient(origin, { projectId: "demo", repo: `${account}/demo` }, { registry: store, env: ENV, mint })).repo, "demo");
  await assert.rejects(() => projectClient(origin, { projectId: "demo", repo: `${account}/other` }, { registry: store, env: ENV, mint }), /is not the repository of demo/);
});

test("two organisations' projects go to two GitHub organisations, each through its own installation", async () => {
  forgetProjectHomes();
  const { store, client, internal } = await platformFixture();
  // The internal organisation has no Slack place in the starting data; it gets one here.
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: "T0INTERNAL", channelId: "" });
  const { origin, homes } = github();
  const { asked, mint } = minter();
  const io = { env: ENV, mint, sleep: async () => undefined };
  const theirs = await projectHome(origin, store, { place: await clientPlace(store, client), definition: "iso", ...io });
  const ours = await projectHome(origin, store, { place: { kind: "slack", workspaceId: "T0INTERNAL", channelId: "C0ANY" }, definition: "iso", ...io });
  assert.notEqual(theirs.github.account, ours.github.account);
  await createProjectSetup(origin, setupInput({ projectId: "alpha", home: theirs }));
  await createProjectSetup(origin, setupInput({ projectId: "beta", home: ours, bytes: Buffer.from("# Another TOR\n") }));
  assert.deepEqual([...homes.keys()].sort(), [`${theirs.github.account}/alpha`.toLowerCase(), `${ours.github.account}/beta`.toLowerCase()].sort());
  assert.deepEqual(asked, [theirs.github.installation_ref, ours.github.installation_ref]);
  assert.deepEqual((await store.projectsOf(internal.id)).map((project) => project.key), ["beta"]);
});

test("a project id that any organisation has, or a repository name that is taken, gets a suffix", async () => {
  forgetProjectHomes();
  const { store, client, internal } = await platformFixture();
  const account = (await store.integration(client.id, "github")).account;
  await store.createProject({ orgId: internal.id, key: "demo", workflowDefinition: "iso", repository: "elsewhere/demo" });
  const { origin, homes } = github({ existing: [`${account}/demo-5500`] });
  const { mint } = minter();
  const home = await projectHome(origin, store, { place: await clientPlace(store, client), definition: "iso", env: ENV, mint, sleep: async () => undefined });
  assert.deepEqual(await home.available("demo"), { ok: false, reason: "project id already exists" });
  assert.match((await home.available("demo-5500")).reason, /already has a repository named demo-5500/);
  const rolls = [0.5, 0.25];
  const setup = await createProjectSetup(origin, setupInput({ home, random: () => rolls.shift() }));
  assert.equal(setup.projectId, "demo-3250");
  assert.equal(setup.renamed, true);
  assert.equal(setup.renameReason, "project id already exists");
  assert.ok(homes.has(`${account}/demo-3250`.toLowerCase()));
  // The repository that was already there was not written to.
  assert.equal(homes.get(`${account}/demo-5500`.toLowerCase()).pulls.length, 0);
});

test("a place with no organisation, or an organisation with no GitHub connection, makes nothing", async () => {
  const { store, client, internal, db } = await platformFixture();
  const { origin, calls } = github();
  await assert.rejects(() => projectHome(origin, store, { place: { kind: "slack", workspaceId: "T0NOBODY", channelId: "C1" }, definition: "iso" }), /not connected to an organisation/);
  // Without the channel, a workspace whose places are all one organisation's answers; one shared by two does not.
  const place = await clientPlace(store, client);
  assert.equal((await organisationAt(store, { kind: place.kind, workspaceId: place.workspaceId, channelId: "" })).organization.id, client.id);
  await assert.rejects(() => organisationAt(store, { kind: place.kind, workspaceId: place.workspaceId, channelId: "C0OTHER" }), /not connected to an organisation/);
  await store.connectPlace({ orgId: internal.id, kind: place.kind, workspaceId: place.workspaceId, channelId: "C0SECOND" });
  await assert.rejects(() => organisationAt(store, { kind: place.kind, workspaceId: place.workspaceId, channelId: "" }), /more than one organisation/);
  assert.equal((await organisationAt(store, place)).organization.id, client.id);
  await db.query("delete from integration_connections where org_id = $1 and kind = 'github'", [client.id]);
  await assert.rejects(() => projectHome(origin, store, { place, definition: "iso" }), /has no GitHub organisation connected/);
  assert.equal(calls.length, 0);
});

test("the projects that began in the platform's repository are still found there", async () => {
  forgetProjectHomes();
  const { store, client } = await platformFixture();
  const before = await store.projectsOf(client.id);
  assert.equal(before.length, 5);
  const [owner, repo] = before[0].repository.split("/");
  const { calls } = github();
  const fetchImpl = async (url, init = {}) => {
    const { pathname } = new URL(url);
    calls.push({ line: `${init.method ?? "GET"} ${pathname}` });
    if (pathname === `/repos/${owner}/${repo}`) return http({ default_branch: "main" });
    // project.yaml without a `repository` entry: the project has not moved.
    if (pathname.endsWith("/project.yaml")) return http({ encoding: "base64", content: Buffer.from("id: x\ntitle: X\n").toString("base64") });
    return http({ message: "Not Found" }, 404);
  };
  const origin = new GithubClient({ fetchImpl, token: "origin-token", owner, repo, identity: IDENTITY });
  for (const project of before) {
    assert.equal(project.repository, `${owner}/${repo}`);
    assert.equal(await projectClient(origin, { projectId: project.key }, { registry: store, env: ENV }), origin);
    assert.deepEqual(await projectLocationFor(origin, project.key, { registry: store, env: ENV }), { repo: `${owner}/${repo}`, rootDirectory: `projects/${project.key}` });
  }
  // A project nobody recorded is looked up the earlier way, too.
  assert.equal(await projectClient(origin, { projectId: "unknown" }, { registry: store, env: ENV }), origin);
});

test("a project recorded in two organisations, or outside its organisation's GitHub organisation, is refused", async () => {
  const { store, client, internal } = await platformFixture();
  const { origin } = github();
  const { mint } = minter();
  await store.createProject({ orgId: client.id, key: "twice", workflowDefinition: "iso", repository: "a/twice" });
  await store.createProject({ orgId: internal.id, key: "twice", workflowDefinition: "iso", repository: "b/twice" });
  await assert.rejects(() => projectClient(origin, { projectId: "twice" }, { registry: store, env: ENV, mint }), /more than one organisation/);
  await store.createProject({ orgId: client.id, key: "stray", workflowDefinition: "iso", repository: "someone-else/stray" });
  await assert.rejects(() => projectClient(origin, { projectId: "stray" }, { registry: store, env: ENV, mint }), /not its organisation's GitHub organisation/);
});

test("a debug run seeds only from its own organisation's project, into that organisation's GitHub organisation", async () => {
  const { store, client, internal } = await platformFixture();
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: "T0INTERNAL", channelId: "" });
  const { origin } = github();
  const [source] = await store.projectsOf(client.id);
  const elsewhere = await projectHome(origin, store, { place: { kind: "slack", workspaceId: "T0INTERNAL", channelId: "" }, definition: "debug" });
  await assert.rejects(() => prepareDebugProject(origin, { source: source.key, phases: ["implementation"], home: elsewhere }), new RegExp(`${internal.name} has no project ${source.key}`));

  // The recording step, with the seeding itself stood in for.
  const home = await projectHome(origin, store, { place: await clientPlace(store, client), definition: "debug" });
  assert.equal(await home.owns(source.key), true);
  assert.equal(await home.unrecorded(`${source.key}-debug-1`), true);
  await home.record(`${source.key}-debug-1`, `${home.github.account}/${source.key}-debug-1`);
  const [recorded] = await store.projectsByKey(`${source.key}-debug-1`);
  assert.equal(recorded.workflow_definition, "debug");
  assert.equal(recorded.org_id, client.id);
  assert.equal(await home.unrecorded(`${source.key}-debug-1`), false);
  // Recording the same project somewhere else is refused.
  await assert.rejects(() => home.record(`${source.key}-debug-1`, "other/place"), /already recorded/);
});
