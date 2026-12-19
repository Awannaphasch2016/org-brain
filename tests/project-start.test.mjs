// CD-047 (owner, 2026-12-06, plan #347): Setup is step 0 of every workflow, run by
// the platform's own code. It makes the project's repository, saves the
// starting input (the terms of reference, or a brief) and the project file
// there, and records the project. Nobody approves it, and no later step
// makes a repository.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { REGISTER_FILE } from "../lib/open-items.mjs";
import { routeFor } from "../lib/orchestrator.mjs";
import { projectHome } from "../lib/project-registration.mjs";
import { starterYamlAcceptsWrites } from "../lib/project-setup.mjs";
import { inputTitle, nameFrom, setupProject, startingInput, suggestProjectId, TOR_PATH } from "../lib/project-start.mjs";
import { projectTeamView } from "../lib/project-team.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const OWNER = "U0CFRUV378D";
const BY = `slack:${WORKSPACE}:${OWNER}`;
const place = { kind: "slack", workspaceId: WORKSPACE, channelId: "C0CG6SG8PNW" };
const TOR = "# Task Tracker Lite\n\nTerms of Reference\n\n## 1. Purpose\n\n- Record tasks.\n- Track progress.\n";
const BRIEF = "# Booking page for a barber\n\nCustomers pick a time. The barber sees the day's list.\n";
const KNOWLEDGE = "c".repeat(40);

// A project's GitHub repository: it takes git objects and remembers what was written.
function repository({ holds = false } = {}) {
  const calls = [];
  const written = { files: {}, commit: null, ref: null };
  const blobs = new Map();
  const client = {
    owner: "example-org",
    repo: "",
    async request(method, path, { body, allowNotFound = false } = {}) {
      calls.push(`${method} ${path.replace(/\?.*$/, "")}`);
      if (method === "GET" && path.includes("/contents/")) return holds ? { sha: "existing" } : allowNotFound ? null : Promise.reject(new Error("404"));
      if (method === "GET" && path.includes("/git/ref/heads/")) return { object: { sha: "first-commit" } };
      if (method === "POST" && path.endsWith("/git/blobs")) {
        const sha = `blob-${blobs.size + 1}`;
        blobs.set(sha, body.content);
        return { sha };
      }
      if (method === "POST" && path.endsWith("/git/trees")) {
        for (const entry of body.tree) written.files[entry.path] = blobs.get(entry.sha);
        return { sha: "tree-1" };
      }
      if (method === "POST" && path.endsWith("/git/commits")) {
        written.commit = body;
        return { sha: "commit-1" };
      }
      if (method === "PATCH" && path.includes("/git/refs/heads/")) {
        written.ref = body;
        return {};
      }
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
  return { client, calls, written };
}

// The platform's own repository. holds: project folders it has from before
// projects had their own repositories. Nothing may be written to it.
function platformRepository({ holds = [] } = {}) {
  const calls = [];
  return {
    calls,
    owner: "platform",
    repo: "org-brain",
    async request(method, path, { allowNotFound = false } = {}) {
      calls.push(`${method} ${path.replace(/\?.*$/, "")}`);
      if (method !== "GET") throw new Error(`the platform's repository was written to: ${method} ${path}`);
      if (path === "/repos/platform/org-brain") return { default_branch: "main" };
      if (path.includes("/git/ref/heads/main")) return { object: { sha: KNOWLEDGE } };
      if (path.includes("/contents/projects/")) {
        const id = path.match(/\/contents\/projects\/([^/?]+)/)[1];
        return holds.includes(id) ? [{ name: "project.yaml" }] : allowNotFound ? null : Promise.reject(new Error("404"));
      }
      if (path.includes("/pulls")) return [];
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
}

async function world({ holds = false, existing = [] } = {}) {
  const fixture = await platformFixture();
  const made = [];
  const repo = repository({ holds });
  const origin = platformRepository();
  const home = (definition) => projectHome(origin, fixture.store, {
    place,
    definition,
    actorUserId: fixture.anak.id,
    create: async (_origin, { projectId }) => {
      made.push(projectId);
      repo.client.repo = projectId;
      return { client: repo.client, repo: `example-org/${projectId}`, url: `https://github.com/example-org/${projectId}`, branch: "main", created: true };
    },
    // The GitHub organisation's repositories, by name.
    state: async (_origin, name) => (existing.includes(name) ? "seeded" : "none"),
  });
  return { ...fixture, home, made, repo, origin };
}

const torInput = { text: TOR, source: "tor.md", ref: "file:F0123", mediaType: "text/markdown" };

test("each workflow says what it starts from", () => {
  assert.deepEqual(startingInput("iso"), { kind: "tor", label: "terms of reference", title: "Terms of reference", path: "intake/tor-source.md" });
  assert.deepEqual(startingInput("uiux"), { kind: "brief", label: "brief", title: "Brief", path: "docs/brief.md" });
  assert.equal(startingInput("prototype").kind, "brief");
  assert.equal(startingInput("debug"), null, "a debug run copies a project; it has no starting input");
  assert.equal(startingInput("nothing"), null);
});

test("the project's title is read from its starting input, without the words that only say what kind of document it is", () => {
  assert.equal(inputTitle(TOR), "Task Tracker Lite");
  assert.equal(inputTitle("# Terms of Reference: Booking App\n\ntext"), "Booking App");
  assert.equal(inputTitle("TOR - Clinic queue\nmore"), "Clinic queue");
  assert.equal(inputTitle("Brief for a barber's booking page"), "a barber's booking page");
  assert.equal(inputTitle("# Terms of Reference (TOR)\n\n- Project Name: Task Tracker Lite\n- Type: TOR"), "Task Tracker Lite", "a document titled only by its kind is named by its Project name line");
  assert.equal(inputTitle("# Terms of Reference\n\n**Project:** *Queue* board\n"), "Queue board");
  assert.equal(inputTitle("# Statement of Work\n\n## Inventory counter\n\ntext"), "Inventory counter", "or by its next heading");
  assert.equal(inputTitle("Tor browser clone"), "Tor browser clone", "a title that only begins with such a word is kept");
  assert.equal(inputTitle("Briefly: a thing"), "Briefly: a thing");
  assert.equal(inputTitle("# Terms of Reference\n\nNo name anywhere."), "");
  // A request written in the channel: the words that ask for a project are not its name,
  // and a one-paragraph request is named by its first sentence.
  assert.equal(inputTitle("New UI/UX project. Brief: Booking page for a barber. Customers pick a service and a time. Mobile first."), "Booking page for a barber");
  assert.equal(inputTitle("New project. Terms of reference:\n# Reading List Lite\nPurpose: a small web app."), "Reading List Lite");
  assert.equal(inputTitle("Please create a new ISO project: Clinic queue board"), "Clinic queue board");
  assert.equal(inputTitle("# New project board. It tracks work."), "New project board. It tracks work.", "a heading is kept whole");
  assert.equal(inputTitle(""), "");
});

test("a typed name becomes an id, or is refused", () => {
  assert.equal(nameFrom("Booking Page 2"), "booking-page-2");
  assert.equal(nameFrom("  task-tracker-lite  "), "task-tracker-lite");
  assert.equal(nameFrom("Café & Bar: v2!"), "cafe-bar-v2");
  assert.equal(nameFrom(""), null);
  assert.equal(nameFrom("   "), null);
  assert.equal(nameFrom("!!!"), null);
  assert.equal(nameFrom("ระบบจองคิว"), null, "nothing usable is refused, not replaced by a made-up name");
});

test("a free name is kept, and a taken name gets a random number added", async () => {
  const { home, origin, store, client, anak } = await world({ existing: ["in-github"] });
  const iso = await home("iso");
  assert.deepEqual(await suggestProjectId({ origin, home: iso, wanted: "brand-new" }), { projectId: "brand-new", wanted: "brand-new", taken: false, reason: null });
  // Taken by a project in the registry (the five existing projects are seeded there).
  const again = await suggestProjectId({ origin, home: iso, wanted: "task-tracker-lite", random: () => 0.5 });
  assert.deepEqual(again, { projectId: "task-tracker-lite-5500", wanted: "task-tracker-lite", taken: true, reason: "project id already exists" });
  // Taken by a repository of that name in the GitHub organisation.
  const inGithub = await suggestProjectId({ origin, home: iso, wanted: "in-github", random: () => 0 });
  assert.equal(inGithub.projectId, "in-github-1000");
  assert.match(inGithub.reason, /already has a repository named in-github/);
  // Taken by a folder in the platform's own repository, from before projects had their own.
  const legacy = await suggestProjectId({ origin: platformRepository({ holds: ["old-one"] }), home: iso, wanted: "old-one", random: () => 0.999 });
  assert.deepEqual({ id: legacy.projectId, taken: legacy.taken }, { id: "old-one-9991", taken: true });
  // A suggestion that is taken too is passed over.
  await store.createProject({ orgId: client.id, key: "busy", workflowDefinition: "iso", repository: "example-org/busy", createdBy: anak.id });
  await store.createProject({ orgId: client.id, key: "busy-1000", workflowDefinition: "iso", repository: "example-org/busy-1000", createdBy: anak.id });
  const picks = [0, 0.5];
  assert.equal((await suggestProjectId({ origin, home: iso, wanted: "busy", random: () => picks.shift() })).projectId, "busy-5500");
  // A long name leaves room for the number, and never ends in two hyphens.
  const long = await suggestProjectId({ origin: platformRepository({ holds: ["a".repeat(47) + "b"] }), home: iso, wanted: "a".repeat(47) + "b", random: () => 0.5 });
  assert.equal(long.projectId, `${"a".repeat(43)}-5500`);
  await assert.rejects(() => suggestProjectId({ origin, home: { available: async () => ({ ok: false, reason: "taken" }) }, wanted: "x", attempts: 3 }), /no free project name was found near "x"/);
});

test("Setup of an ISO project makes the repository and saves the terms of reference, the project file and the open items as its first commit", async () => {
  const { store, client, home, made, repo, origin, anak } = await world();
  const done = await setupProject({ origin, home: await home("iso"), definition: "iso", projectId: "task-tracker-lite-2", title: "Task Tracker Lite", input: torInput, by: BY, now: () => new Date("2026-12-06T10:00:00Z") });
  const sha256 = createHash("sha256").update(TOR, "utf8").digest("hex");
  assert.deepEqual({ ...done, client: null }, {
    projectId: "task-tracker-lite-2",
    title: "Task Tracker Lite",
    definition: "iso",
    repo: "example-org/task-tracker-lite-2",
    url: "https://github.com/example-org/task-tracker-lite-2",
    branch: "main",
    client: null,
    created: true,
    written: true,
    input: { kind: "tor", label: "terms of reference", path: `projects/task-tracker-lite-2/${TOR_PATH}`, sha256 },
    first: "tor",
  });
  assert.deepEqual(made, ["task-tracker-lite-2"], "the repository is made once");
  // One commit on the repository's branch: no pull request, nothing to approve.
  const prefix = "projects/task-tracker-lite-2/";
  assert.deepEqual(Object.keys(repo.written.files).sort(), [`${prefix}${TOR_PATH}`, `${prefix}${REGISTER_FILE}`, `${prefix}project.yaml`].sort());
  assert.equal(repo.written.files[`${prefix}${TOR_PATH}`], TOR, "byte for byte");
  assert.deepEqual(repo.written.commit.parents, ["first-commit"]);
  assert.deepEqual(repo.written.ref, { sha: "commit-1", force: false });
  assert.match(repo.written.commit.message, /^Set up task-tracker-lite-2\n\nISO workflow\. The terms of reference are saved unchanged in intake\/tor-source\.md\./);
  assert.equal(repo.calls.some((call) => /\/pulls/.test(call)), false, "Setup opens no pull request");
  assert.equal(origin.calls.every((call) => call.startsWith("GET")), true, "nothing is written to the platform's repository");
  // The project file is the one every later step writes into.
  const yaml = repo.written.files[`${prefix}project.yaml`];
  const project = parseSimpleYaml(yaml);
  assert.deepEqual({ id: project.id, title: project.title, status: project.status, workflowDefinition: project.workflowDefinition }, { id: "task-tracker-lite-2", title: "Task Tracker Lite", status: "active", workflowDefinition: "iso" });
  assert.deepEqual(project.intake.source, { path: "intake/tor-source.md", sha256, mediaType: "text/markdown", uploadedBy: BY, uploadedAt: "2026-12-06T10:00:00.000Z", slackFileId: "file:F0123" });
  assert.equal(project.companyKnowledge.commit, KNOWLEDGE, "the platform knowledge the project started from");
  assert.deepEqual(project.authorization.allowedSlackUserIds, [OWNER]);
  assert.equal(project.tor.status, "none");
  assert.ok(starterYamlAcceptsWrites(yaml));
  // The first step is the next thing to run: nothing waits for an approval of Setup.
  assert.equal(routeFor(project).agent, "tor");
  assert.match(repo.written.files[`${prefix}${REGISTER_FILE}`], /task-tracker-lite-2/);
  // The registry holds the project, with its starter as its first member.
  const recorded = await store.projectByKey(client.id, "task-tracker-lite-2");
  assert.deepEqual({ workflow: recorded.workflow_definition, repository: recorded.repository, by: recorded.created_by }, { workflow: "iso", repository: "example-org/task-tracker-lite-2", by: anak.id });
  assert.deepEqual((await projectTeamView(store, { place, projectKey: "task-tracker-lite-2" })).team.map((member) => member.slackId), [OWNER]);
  assert.deepEqual(await store.phaseApprovers({ projectId: recorded.id, phase: "setup" }), [], "nobody approves Setup");
});

test("pasted terms of reference are saved as a Slack message, and a text file keeps its type", async () => {
  const { home, repo, origin } = await world();
  await setupProject({ origin, home: await home("iso"), definition: "iso", projectId: "pasted", title: "", input: { text: TOR, source: "Slack message", ref: "msg:C0CG6SG8PNW:1700000000.000100" }, by: BY });
  const project = parseSimpleYaml(repo.written.files["projects/pasted/project.yaml"]);
  assert.equal(project.title, "pasted", "a project without a title is called by its name");
  assert.deepEqual({ mediaType: project.intake.source.mediaType, slackFileId: project.intake.source.slackFileId }, { mediaType: "text/markdown", slackFileId: "msg:C0CG6SG8PNW:1700000000.000100" });
  const second = await world();
  await setupProject({ origin: second.origin, home: await second.home("iso"), definition: "iso", projectId: "plain", title: "Plain", input: { ...torInput, mediaType: "text/plain", ref: "file:F9" }, by: BY });
  assert.equal(parseSimpleYaml(second.repo.written.files["projects/plain/project.yaml"]).intake.source.mediaType, "text/plain");
});

test("Setup of a project that starts from a brief saves the brief unchanged, and its first step is the SRS", async () => {
  const { store, client, home, made, repo, origin, anak } = await world();
  const done = await setupProject({ origin, home: await home("uiux"), definition: "uiux", projectId: "booking-page-for-a-barber", title: "Booking page for a barber", input: { text: BRIEF, source: "brief.md", ref: "file:F1" }, by: BY, now: () => new Date("2026-12-06T10:00:00Z") });
  const sha256 = createHash("sha256").update(BRIEF, "utf8").digest("hex");
  assert.deepEqual({ projectId: done.projectId, definition: done.definition, written: done.written, input: done.input, first: done.first }, { projectId: "booking-page-for-a-barber", definition: "uiux", written: true, input: { kind: "brief", label: "brief", path: "projects/booking-page-for-a-barber/docs/brief.md", sha256 }, first: "srs" });
  assert.deepEqual(made, ["booking-page-for-a-barber"]);
  assert.deepEqual(Object.keys(repo.written.files).sort(), ["projects/booking-page-for-a-barber/docs/brief.md", "projects/booking-page-for-a-barber/project.yaml"]);
  assert.equal(repo.written.files["projects/booking-page-for-a-barber/docs/brief.md"], BRIEF, "byte for byte");
  assert.match(repo.written.commit.message, /^Set up booking-page-for-a-barber\n\nUI\/UX v2 \(Eve\) workflow\. The brief is saved unchanged in docs\/brief\.md\./);
  const project = parseSimpleYaml(repo.written.files["projects/booking-page-for-a-barber/project.yaml"]);
  assert.deepEqual({ id: project.id, title: project.title, status: project.status, workflowDefinition: project.workflowDefinition, workflowRevision: project.workflowRevision, startsFrom: project.startsFrom }, { id: "booking-page-for-a-barber", title: "Booking page for a barber", status: "active", workflowDefinition: "uiux", workflowRevision: 2, startsFrom: "brief" });
  assert.deepEqual(project.brief, { path: "docs/brief.md", sha256, receivedAt: "2026-12-06T10:00:00.000Z", receivedFrom: BY, source: "brief.md" });
  assert.deepEqual(routeFor(project), { phase: "setup", step: "specification", agent: "specification", stage: "srs" }, "its SRS starts from the brief");
  const recorded = await store.projectByKey(client.id, "booking-page-for-a-barber");
  assert.deepEqual({ workflow: recorded.workflow_definition, by: recorded.created_by }, { workflow: "uiux", by: anak.id });
  // Owner, 2026-12-09: UI/UX v1 starts from the same brief; its first step
  // is the design, drawn by the designer, and its project records no revision.
  const v1 = await world();
  const drawn = await setupProject({ origin: v1.origin, home: await v1.home("uiux-v1"), definition: "uiux-v1", projectId: "booking-page-v1", title: "Booking page v1", input: { text: BRIEF, source: "brief.md", ref: "file:F1" }, by: BY });
  assert.deepEqual({ definition: drawn.definition, first: drawn.first }, { definition: "uiux-v1", first: "uiux" });
  assert.match(v1.repo.written.commit.message, /^Set up booking-page-v1\n\nUI\/UX v1 \(Claude routine\) workflow\. The brief is saved unchanged in docs\/brief\.md\./);
  const v1Project = parseSimpleYaml(v1.repo.written.files["projects/booking-page-v1/project.yaml"]);
  assert.deepEqual({ workflowDefinition: v1Project.workflowDefinition, workflowRevision: v1Project.workflowRevision ?? null, startsFrom: v1Project.startsFrom }, { workflowDefinition: "uiux-v1", workflowRevision: null, startsFrom: "brief" });
  assert.deepEqual(routeFor(v1Project), { phase: "setup", step: "uiux", agent: null, stage: "uiux" }, "no agent: the designer draws it");
  // The Prototype workflow starts from a brief too, and its first step is named.
  const third = await world();
  assert.equal((await setupProject({ origin: third.origin, home: await third.home("prototype"), definition: "prototype", projectId: "quick-try", title: "Quick try", input: { text: BRIEF }, by: BY })).first, "implementation");
});

test("what cannot be set up is refused before anything is made", async () => {
  const { home, made, origin } = await world();
  const iso = await home("iso");
  await assert.rejects(() => setupProject({ origin, home: null, definition: "iso", projectId: "x", title: "X", input: torInput, by: BY }), /needs the platform's database/);
  await assert.rejects(() => setupProject({ origin, home: iso, definition: "iso", projectId: "x", title: "X", input: { text: "  \n " }, by: BY }), /the terms of reference are empty/);
  await assert.rejects(async () => setupProject({ origin, home: await home("uiux"), definition: "uiux", projectId: "x", title: "X", input: { text: "" }, by: BY }), /the brief is empty/);
  await assert.rejects(() => setupProject({ origin, home: iso, definition: "iso", projectId: "x", title: "X", input: { text: "x".repeat(1_000_001) }, by: BY }), /larger than 1 MB/);
  await assert.rejects(() => setupProject({ origin, home: iso, definition: "iso", projectId: "x", title: "X", input: { text: "a\u0000b" }, by: BY }), /not text/);
  await assert.rejects(() => setupProject({ origin, home: iso, definition: "iso", projectId: "Not An Id", title: "X", input: torInput, by: BY }), /cannot be a project name/);
  await assert.rejects(() => setupProject({ origin, home: iso, definition: "iso", projectId: "x", title: "X", input: torInput, by: "someone" }), /is not known/);
  await assert.rejects(() => setupProject({ origin, home: iso, definition: "debug", projectId: "x", title: "X", input: torInput, by: BY }), /the debug workflow is not set up from a starting input/);
  await assert.rejects(() => setupProject({ origin, home: iso, definition: "nothing", projectId: "x", title: "X", input: torInput, by: BY }), /not set up from a starting input/);
  assert.deepEqual(made, [], "nothing was made by a refused setup");
});

test("running Setup again finishes an earlier attempt and writes nothing twice", async () => {
  const first = await world();
  const iso = await first.home("iso");
  await setupProject({ origin: first.origin, home: iso, definition: "iso", projectId: "again", title: "Again", input: torInput, by: BY });
  // The repository now holds the project file: a second run leaves it as it is.
  const second = await world({ holds: true });
  const done = await setupProject({ origin: second.origin, home: await second.home("iso"), definition: "iso", projectId: "again", title: "Again", input: torInput, by: BY });
  assert.equal(done.written, false);
  assert.deepEqual(second.repo.written, { files: {}, commit: null, ref: null });
  assert.equal(second.repo.calls.some((call) => call.startsWith("POST")), false);
});

test("the old ways of making a project are gone: no setup pull request, no setup approval, no agent tool", async () => {
  const setup = await import("../lib/project-setup.mjs");
  for (const gone of ["createProjectSetup", "findDuplicateSetup", "chooseProjectId", "torFingerprint"]) assert.equal(gone in setup, false, gone);
  const orchestrator = await import("../lib/orchestrator.mjs");
  assert.equal("startProjectSetup" in orchestrator, false);
  assert.equal("projectSetupTaskMessage" in (await import("../lib/phase-hop.mjs")), false);
  await assert.rejects(() => readFile(new URL("../agents/tor/agent/tools/create_project.ts", import.meta.url)), /ENOENT/);
  const instructions = await readFile(new URL("../agents/tor/agent/core.md", import.meta.url), "utf8");
  assert.doesNotMatch(instructions, /create_project\b/);
  assert.match(instructions, /Setup made the project before you were started/);
  assert.match(instructions, /Call `load_tor_workspace` first\./);
  // Only the Setup step and a debug run make a repository.
  const slack = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.doesNotMatch(slack, /launchSetup|startProjectSetup|withTeamBlock/);
});

test("a long request keeps the end of its title, cut between words (live 9 Dec, #381)", () => {
  assert.equal(inputTitle("New UI/UX project. Brief: a page that lists today's clinic appointments by doctor"), "a page that lists today's clinic appointments by doctor");
  const long = inputTitle(`Brief: ${"booking ".repeat(15)}page`);
  assert.ok(long.length <= 80);
  assert.match(long, /booking$/, "never ends inside a word");
});
