// Owner, 2026-12-06 (plan #347): a project of the UI/UX or the Prototype
// workflow starts from a brief. Starting it makes the project's repository,
// saves the brief there unchanged, records the project, and starts no agent:
// how the workflow goes on from a brief is decided later.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { BRIEF_PATH, BRIEF_WORKFLOWS, briefProjectYaml, briefTitle, projectIdFrom, startFromBrief, startsFromBrief } from "../lib/brief-start.mjs";
import { briefStartedRecord } from "../lib/onboarding-slack.mjs";
import { dispatchSpecificationInbound, projectIdFromThread, renderThreadProjectBinding, routeFor } from "../lib/orchestrator.mjs";
import { projectHome } from "../lib/project-registration.mjs";
import { projectTeamView } from "../lib/project-team.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";
import { approvableStages, definitionOf, WORKFLOW_DEFINITIONS } from "../lib/workflows.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const OWNER = "U0CFRUV378D";
const place = { kind: "slack", workspaceId: WORKSPACE, channelId: "C0CG6SG8PNW" };
const BRIEF = "# Booking page for a barber\n\nCustomers pick a time. The barber sees the day's list.\n";

// A GitHub repository that takes git objects and remembers what was written.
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

async function world({ holds = false } = {}) {
  const fixture = await platformFixture();
  const made = [];
  const repo = repository({ holds });
  const home = (definition) => projectHome({}, fixture.store, {
    place,
    definition,
    actorUserId: fixture.anak.id,
    create: async (_origin, { projectId }) => {
      made.push(projectId);
      repo.client.repo = projectId;
      return { client: repo.client, repo: `example-org/${projectId}`, url: `https://github.com/example-org/${projectId}`, branch: "main", created: true };
    },
    state: async () => "none",
  });
  return { ...fixture, home, made, repo };
}

test("the brief's title names the project, and the id is made from it", () => {
  assert.equal(briefTitle(BRIEF), "Booking page for a barber");
  assert.equal(briefTitle("Some words first.\n\n## The **real** title\nMore."), "The real title", "the first heading wins over the first line");
  assert.equal(briefTitle("  A plain first line  \nsecond"), "A plain first line");
  assert.equal(briefTitle(""), "");
  assert.equal(briefTitle(`# ${"x".repeat(200)}`).length, 80);
  assert.equal(projectIdFrom("Booking page for a barber"), "booking-page-for-a-barber");
  assert.equal(projectIdFrom("  Café & Bar: v2!  "), "cafe-bar-v2");
  assert.equal(projectIdFrom("ระบบจองคิว"), "project", "a title with nothing usable still gives an id");
  assert.equal(projectIdFrom(""), "project");
  assert.ok(/^[a-z0-9][a-z0-9-]*$/.test(projectIdFrom("-- 9 lives --")));
  assert.ok(projectIdFrom("a very long title ".repeat(10)).length <= 40);
  assert.doesNotMatch(projectIdFrom("a very long title ".repeat(10)), /-$/);
  assert.deepEqual([...BRIEF_WORKFLOWS], ["uiux", "prototype"]);
  assert.deepEqual([startsFromBrief("uiux"), startsFromBrief("prototype"), startsFromBrief("iso"), startsFromBrief("debug")], [true, true, false, false]);
});

test("starting from a brief makes the repository, saves the brief unchanged, and records the project", async () => {
  const { store, client, home, made, repo, anak } = await world();
  const done = await startFromBrief({ home: await home("uiux"), definition: "uiux", text: BRIEF, source: "brief.md", by: `slack:${WORKSPACE}:${OWNER}`, now: () => new Date("2026-12-06T10:00:00Z") });
  assert.deepEqual(done, {
    projectId: "booking-page-for-a-barber",
    title: "Booking page for a barber",
    repo: "example-org/booking-page-for-a-barber",
    url: "https://github.com/example-org/booking-page-for-a-barber",
    briefPath: `projects/booking-page-for-a-barber/${BRIEF_PATH}`,
    sha256: createHash("sha256").update(BRIEF, "utf8").digest("hex"),
    definition: "uiux",
  });
  assert.deepEqual(made, ["booking-page-for-a-barber"]);
  // One commit on the repository's branch, with the two files and nothing else.
  assert.deepEqual(Object.keys(repo.written.files).sort(), ["projects/booking-page-for-a-barber/docs/brief.md", "projects/booking-page-for-a-barber/project.yaml"]);
  assert.equal(repo.written.files["projects/booking-page-for-a-barber/docs/brief.md"], BRIEF, "byte for byte");
  assert.deepEqual(repo.written.commit.parents, ["first-commit"]);
  assert.deepEqual(repo.written.ref, { sha: "commit-1", force: false });
  assert.match(repo.written.commit.message, /^Start booking-page-for-a-barber from a brief\n\nUI\/UX workflow\./);
  // The project file names the workflow and the brief, with its fingerprint.
  const project = parseSimpleYaml(repo.written.files["projects/booking-page-for-a-barber/project.yaml"]);
  assert.deepEqual({ id: project.id, title: project.title, status: project.status, workflowDefinition: project.workflowDefinition, startsFrom: project.startsFrom }, { id: "booking-page-for-a-barber", title: "Booking page for a barber", status: "active", workflowDefinition: "uiux", startsFrom: "brief" });
  assert.deepEqual(project.brief, { path: "docs/brief.md", sha256: done.sha256, receivedAt: "2026-12-06T10:00:00.000Z", receivedFrom: `slack:${WORKSPACE}:${OWNER}`, source: "brief.md" });
  // The registry holds the project, with its starter as its first member.
  const recorded = await store.projectByKey(client.id, "booking-page-for-a-barber");
  assert.deepEqual({ workflow: recorded.workflow_definition, repository: recorded.repository, by: recorded.created_by }, { workflow: "uiux", repository: "example-org/booking-page-for-a-barber", by: anak.id });
  assert.deepEqual((await projectTeamView(store, { place, projectKey: "booking-page-for-a-barber" })).team.map((member) => member.slackId), [OWNER]);
});

test("a taken id gets a numeric suffix, and what cannot be a brief is refused before anything is made", async () => {
  const { home, made } = await world();
  await startFromBrief({ home: await home("prototype"), definition: "prototype", text: BRIEF, by: "slack:T:U" });
  const second = await startFromBrief({ home: await home("prototype"), definition: "prototype", text: BRIEF, by: "slack:T:U", random: () => 0.5 });
  assert.equal(second.projectId, "booking-page-for-a-barber-5500");
  assert.deepEqual(made, ["booking-page-for-a-barber", "booking-page-for-a-barber-5500"]);
  const before = made.length;
  await assert.rejects(() => startFromBrief({ home: null, definition: "uiux", text: BRIEF, by: "x" }), /needs the platform's database/);
  await assert.rejects(async () => startFromBrief({ home: await home("uiux"), definition: "uiux", text: "  \n ", by: "x" }), /the brief is empty/);
  await assert.rejects(async () => startFromBrief({ home: await home("uiux"), definition: "uiux", text: "x".repeat(1024 * 1024 + 1), by: "x" }), /larger than 1 MB/);
  await assert.rejects(async () => startFromBrief({ home: await home("iso"), definition: "iso", text: BRIEF, by: "x" }), /the iso workflow does not start from a brief/);
  assert.equal(made.length, before, "nothing was made by a refused start");
});

test("a repository that already holds the project is left as it is", async () => {
  const { home, repo } = await world({ holds: true });
  const done = await startFromBrief({ home: await home("uiux"), definition: "uiux", text: BRIEF, by: "slack:T:U" });
  assert.equal(done.projectId, "booking-page-for-a-barber");
  assert.deepEqual(repo.written, { files: {}, commit: null, ref: null });
  assert.equal(repo.calls.some((call) => call.startsWith("POST")), false);
});

test("no agent is started for a project that starts from a brief", () => {
  for (const definition of ["uiux", "prototype"]) {
    const project = parseSimpleYaml(briefProjectYaml({ projectId: "demo", title: "Demo", definition, brief: { sha256: "a".repeat(64), receivedAt: "2026-12-06T10:00:00.000Z", receivedFrom: "slack:T:U", source: "Slack message" } }));
    assert.equal(definitionOf(project).key, definition);
    assert.equal(routeFor(project), null, definition);
    assert.deepEqual({ agent: dispatchSpecificationInbound({ projectState: project, text: "go" }).agent, prompt: dispatchSpecificationInbound({ projectState: project, text: "go" }).prompt }, { agent: null, prompt: null });
  }
  // Without the marker, a Prototype project would be sent to its first step.
  assert.equal(routeFor(parseSimpleYaml("id: demo\nworkflowDefinition: prototype\n")).agent, "implementation");
  // The UI/UX workflow has no step until the UI/UX design step exists.
  assert.deepEqual(WORKFLOW_DEFINITIONS.uiux.phases, []);
  assert.deepEqual(approvableStages("uiux"), []);
  assert.deepEqual(approvableStages("prototype"), ["implementation", "testing"]);
});

test("the thread says what was made and that nothing else started, and stays tied to the project", () => {
  const binding = renderThreadProjectBinding({ projectId: "booking-page-for-a-barber", threadTs: "1.0", agent: null, sessionId: null });
  const record = briefStartedRecord({ definition: "prototype", projectId: "booking-page-for-a-barber", title: "Booking page for a barber", repo: "example-org/booking-page-for-a-barber", url: "https://github.com/example-org/booking-page-for-a-barber", userId: OWNER, binding });
  const shown = record.blocks[0].text.text;
  assert.match(shown, new RegExp(`^:white_check_mark: \\*Booking page for a barber\\* · \`booking-page-for-a-barber\` · Prototype workflow · started by <@${OWNER}> from a brief\\.`));
  assert.match(shown, /Repository: <https:\/\/github\.com\/example-org\/booking-page-for-a-barber\|example-org\/booking-page-for-a-barber>\. The brief is saved there, unchanged, as `projects\/booking-page-for-a-barber\/docs\/brief\.md`\./);
  assert.match(shown, /Nothing else has started\. How the Prototype workflow goes on from a brief is still to be decided\.$/);
  assert.doesNotMatch(shown, /```/, "the record that ties the thread to the project is not shown");
  assert.equal(projectIdFromThread([{ text: record.text }]), "booking-page-for-a-barber");
});

test("in Slack, Start for these workflows saves the brief and starts no agent, and a later message starts none either", async () => {
  const source = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const start = source.slice(source.indexOf("if (startsFromBrief(step.definition)) {"), source.indexOf("// A definition with no Start yet never gets here"));
  assert.match(start, /await startFromBrief\(\{ home, definition: step\.definition, text, source, by:/);
  assert.equal(/launchSetup|launchDebug|startPhaseAgent|runPhaseWork/.test(start), false, "no agent is started");
  assert.match(start, /Press Start to try again\./);
  // Who may start is asked before, as for every onboarding click.
  const handler = source.slice(source.indexOf("async function handleOnboarding"), source.indexOf("if (startsFromBrief(step.definition)) {"));
  assert.match(handler, /const mayCreate = await mayAct\(where, "project\.create"\);/);
  assert.match(source, /if \(projectState\?\.startsFrom === "brief" && projectId\) \{[\s\S]{0,400}return null;/);
});
