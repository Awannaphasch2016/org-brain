// A project's repository when things go wrong (lib/project-home.mjs), and the
// first documents written into it: the brief's project file
// (lib/brief-start.mjs) and the architecture pull request
// (lib/architecture-draft.mjs).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { architectureGateSummary, openArchitectureDraft } from "../lib/architecture-draft.mjs";
import { briefHeading, briefProjectYaml, clipTitle, projectIdFrom } from "../lib/brief-start.mjs";
import { GithubClient } from "../lib/github.mjs";
import { createProjectRepository, forgetProjectHomes, provisionProjectRepository, readRepositoryPointer, repositoryClient, repositoryState, seededFrom } from "../lib/project-home.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";

const ENV = { GITHUB_PROJECTS_OWNER: "Homes", GITHUB_PROJECTS_INSTALLATION_ID: "42", GITHUB_APP_ID: "1", GITHUB_APP_PRIVATE_KEY: "key" };
const COMMIT = "b".repeat(40);
const mint = async () => ({ token: "t", botLogin: "factory[bot]" });
const http = (body, status = 200) => ({ ok: status < 400, status, statusText: "x", headers: new Headers(), text: async () => JSON.stringify(body), json: async () => body });
const file = (text) => http({ encoding: "base64", content: Buffer.from(text).toString("base64") });
const blobSha = (text) => createHash("sha1").update(`blob ${Buffer.byteLength(text)}\0`).update(text).digest("hex");

// GitHub answered by a table of "METHOD /path" to a response, a list of
// responses (the last one repeats) or a function of the request's body.
// Anything not in the table is a 404.
function github(routes) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    const key = `${init.method ?? "GET"} ${new URL(url).pathname}`;
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push({ key, body });
    const route = routes[key];
    if (Array.isArray(route)) return route.length > 1 ? route.shift() : route[0];
    return typeof route === "function" ? route(body) : (route ?? http({ message: "Not Found" }, 404));
  };
  forgetProjectHomes();
  return { origin: new GithubClient({ fetchImpl, token: "origin", owner: "o", repo: "r" }), calls, count: (key) => calls.filter((call) => call.key === key).length };
}

test("a repository's state is none, empty or seeded", async () => {
  const state = (routes) => repositoryState(github(routes).origin, "demo", { env: ENV, mint });
  const made = { "GET /repos/Homes/demo": http({ default_branch: "main" }) };
  assert.equal(await state({}), "none");
  assert.equal(await state({ "GET /repos/Homes/demo": http({ default_branch: null }) }), "empty", "made, with no first commit yet");
  assert.equal(await state(made), "empty");
  assert.equal(await state({ ...made, "GET /repos/Homes/demo/contents/projects/demo/project.yaml": file("id: demo\n") }), "seeded");
  await assert.rejects(repositoryState(github({}).origin, "demo", { env: {}, mint }), /no organization to make the repository in/);
});

test("an installation's token is reused for 45 minutes, for that installation only", async () => {
  const { origin } = github({});
  const asked = [];
  let clock = 1_000;
  const options = { env: ENV, now: () => clock, mint: async ({ installationId }) => ({ token: `t${asked.push(installationId)}`, botLogin: "b" }) };
  const tokenOf = async (installationId) => (await repositoryClient(origin, { owner: "Homes", name: "demo", installationId }, "demo", options)).token;
  assert.equal(await tokenOf("42"), "t1");
  clock += 45 * 60_000 - 1;
  assert.equal(await tokenOf(42), "t1");
  assert.equal(await tokenOf("43"), "t2");
  clock += 1;
  assert.equal(await tokenOf("42"), "t3");
  assert.deepEqual(asked, ["42", "43", "42"]);
});

test("no client is made without a recorded installation or without the GitHub App", async () => {
  const { origin } = github({});
  const never = { mint: async () => assert.fail("no token may be asked for") };
  await assert.rejects(repositoryClient(origin, { owner: "Homes", name: "demo", installationId: null }, "demo", { env: ENV, ...never }), /no GitHub installation is recorded for Homes/);
  await assert.rejects(repositoryClient(origin, { owner: "Homes", name: "demo", installationId: "42" }, "demo", { env: { GITHUB_APP_ID: "1" }, ...never }), /set GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY/);
});

test("a new repository is waited for until its first commit appears, at most ten times", async () => {
  const slept = [];
  const input = { projectId: "demo", env: ENV, mint, sleep: async (ms) => { slept.push(ms); } };
  const branchless = () => http({ default_branch: null });
  const slow = github({ "GET /repos/Homes/demo": [http({}, 404), branchless(), branchless(), http({ default_branch: "trunk" })], "POST /orgs/Homes/repos": http({}, 201) });
  const { repo, branch, created } = await createProjectRepository(slow.origin, input);
  assert.deepEqual({ repo, branch, created }, { repo: "Homes/demo", branch: "trunk", created: true });
  assert.deepEqual(slept, [1500, 1500]);

  slept.length = 0;
  const never = github({ "GET /repos/Homes/demo": branchless });
  await assert.rejects(createProjectRepository(never.origin, input), /could not create the repository for Homes\/demo: Homes\/demo was not created, or has no default branch yet/);
  assert.equal(slept.length, 10);
  assert.equal(never.count("POST /orgs/Homes/repos"), 0, "a repository that exists is not made again");
});

test("a repository another run made first is used, and any other refusal stops", async () => {
  const input = { projectId: "demo", env: ENV, mint, sleep: async () => undefined };
  const raced = github({ "GET /repos/Homes/demo": [http({}, 404), http({ default_branch: "main" })], "POST /orgs/Homes/repos": http({ message: "name already exists" }, 422) });
  assert.equal((await createProjectRepository(raced.origin, input)).created, false);
  const refused = github({ "POST /orgs/Homes/repos": http({ message: "no" }, 403) });
  await assert.rejects(createProjectRepository(refused.origin, input), /could not create the repository for Homes\/demo: .*403/);
});

// The platform's repository with one project to copy, and its new home.
const YAML = "id: demo\nrepository:\n  owner: Homes\n  name: demo\n";
const copying = (over = {}) => github({
  "GET /repos/o/r": http({ default_branch: "main" }),
  "GET /repos/o/r/contents/projects/demo/project.yaml": file(YAML),
  [`GET /repos/o/r/git/trees/${COMMIT}`]: http({ tree: [{ path: "projects/demo/project.yaml", type: "blob", mode: "100644", sha: blobSha(YAML) }] }),
  [`GET /repos/o/r/git/blobs/${blobSha(YAML)}`]: file(YAML),
  "GET /repos/Homes/demo": http({ default_branch: "main" }),
  "GET /repos/Homes/demo/git/ref/heads/main": http({ object: { sha: "1".repeat(40) } }),
  "POST /repos/Homes/demo/git/blobs": http({ sha: blobSha(YAML) }, 201),
  ...over,
});
const provision = ({ origin }) => provisionProjectRepository(origin, { projectId: "demo", sourceSha: COMMIT, env: ENV, mint, sleep: async () => undefined });

test("a copy that is not exact, or a file list GitHub cut short, writes no commit", async () => {
  const cases = [
    [{ "POST /repos/Homes/demo/git/blobs": http({ sha: "0".repeat(40) }, 201) }, /projects\/demo\/project\.yaml did not copy exactly/],
    [{ [`GET /repos/o/r/git/blobs/${blobSha(YAML)}`]: http({ encoding: "utf-8", content: YAML }) }, /projects\/demo\/project\.yaml could not be read/],
    [{ [`GET /repos/o/r/git/trees/${COMMIT}`]: http({ truncated: true, tree: [] }) }, /too many files to list/],
    [{ [`GET /repos/o/r/git/trees/${COMMIT}`]: http({ tree: [{ path: "projects/demo-2/project.yaml", type: "blob", sha: "x" }] }) }, /projects\/demo was not found at b{40}/],
    [{ "GET /repos/Homes/demo/git/ref/heads/main": http({}) }, /Homes\/demo has no commit on main/],
  ];
  for (const [over, message] of cases) {
    const fake = copying(over);
    await assert.rejects(provision(fake), (error) => error.message.startsWith("could not copy the project's files for Homes/demo: ") && message.test(error.message), String(message));
    assert.deepEqual(fake.calls.filter((call) => /git\/(trees|commits|refs)/.test(call.key) && !call.key.startsWith("GET")), [], String(message));
  }
});

test("a file that differs in the new repository is named and stops the move", async () => {
  const fake = copying({
    "GET /repos/Homes/demo/contents/projects/demo/project.yaml": file("id: demo\n"),
    "GET /repos/Homes/demo/git/trees/main": http({ tree: [{ path: "projects/demo/project.yaml", type: "blob", sha: "0".repeat(40) }] }),
  });
  await assert.rejects(provision(fake), /could not check the approved documents for Homes\/demo: these files differ from the approved ones: projects\/demo\/project\.yaml/);
});

test("a project missing from the platform's repository is found only where a debug run seeded it", async () => {
  const seed = `seed:\n  project: source\n  commit: ${COMMIT}\n`;
  const find = (yaml, env = ENV) => readRepositoryPointer(github({
    "GET /repos/o/r": http({ default_branch: "main" }),
    "GET /repos/Homes/demo": http({ default_branch: "main" }),
    "GET /repos/Homes/demo/contents/projects/demo/project.yaml": file(yaml),
  }).origin, "demo", { env, mint });
  assert.deepEqual(await find(`id: demo\n${seed}`), { owner: "Homes", name: "demo" });
  assert.equal(await find("id: demo\n"), null, "nothing says a debug run seeded it");
  assert.equal(await find(`id: other\n${seed}`), null, "the repository holds another project");
  assert.equal(await find(`id: demo\n${seed}`, {}), null, "no projects organization is set");
});

test("a seed entry counts only with a project id and a whole commit id", () => {
  assert.deepEqual(seededFrom({ seed: { project: "demo", commit: COMMIT, extra: 1 } }), { project: "demo", commit: COMMIT });
  for (const seed of [undefined, {}, { project: "demo", commit: "abc1234" }, { project: "../demo", commit: COMMIT }, { project: "Demo", commit: COMMIT }]) assert.equal(seededFrom({ seed }), null, JSON.stringify(seed));
  assert.equal(seededFrom(null), null);
});

test("a title is cut at a space near the limit, and loses the punctuation left at its end", () => {
  assert.equal(clipTitle("abcde fghij", 11), "abcde fghij", "exactly the limit is kept whole");
  assert.equal(clipTitle("abcde fghij", 10), "abcde");
  assert.equal(clipTitle("abcde fghij", 5), "abcde", "the limit falls on a space");
  assert.equal(clipTitle("ab cdefghijkl", 10), "ab cdefghi", "a space in the first half would lose too much");
  assert.equal(clipTitle("Booking, then more", 9), "Booking");
  assert.equal(clipTitle(null), "");
  assert.equal(briefHeading("####### seven\nx"), "####### seven", "seven signs are not a heading");
  assert.equal(projectIdFrom(`${"a".repeat(10)} ${"b".repeat(40)}`), `${"a".repeat(10)}-${"b".repeat(29)}`, "a break before the 12th character would lose too much");
});

test("the brief's project file reads back a title with quotes, colons and hashes as given", () => {
  const brief = { sha256: "a".repeat(64), receivedAt: "2026-12-06T10:00:00.000Z", receivedFrom: "slack:T:U", source: "file: a #1" };
  const title = 'Say "hi": a # page';
  const yaml = briefProjectYaml({ projectId: "demo", title, definition: "prototype", brief });
  assert.deepEqual(yaml.split("\n").slice(0, 2), ["id: demo", `title: ${JSON.stringify(title)}`]);
  const read = parseSimpleYaml(yaml);
  assert.equal(read.title, title);
  assert.deepEqual(read.brief, { path: "docs/brief.md", ...brief });
});

test("the architecture card's note counts what is covered and names the proofs still missing", () => {
  const validation = { ok: true, components: [1, 2], covered: [1], requirements: [1, 2, 3], decisions: [1], proofsPending: [] };
  const head = "Validation: pass\nComponents: 2\nRequirements cited by a component: 1/3\nDesign decisions compared: 1\n";
  assert.equal(architectureGateSummary(validation), `${head}Proof evidence: linked for every entry`);
  assert.equal(architectureGateSummary({ ...validation, proofsPending: ["P-1", "P-2"] }), `${head}Proof evidence pending: P-1, P-2 (check before approving)`);
});

test("a first architecture opens its own branch and pull request, and is not merged", async () => {
  const fixture = (name) => readFile(new URL(`../fixtures/test/p2-approved-srs/${name}`, import.meta.url), "utf8");
  const sha = "e".repeat(40);
  const { origin, calls } = github({
    "GET /repos/o/r/git/ref/heads/main": http({ object: { sha: COMMIT } }),
    "GET /repos/o/r/pulls": http([]),
    [`GET /repos/o/r/git/commits/${COMMIT}`]: http({ sha: COMMIT, tree: { sha: "base" } }),
    "POST /repos/o/r/git/blobs": http({ sha: "blob" }),
    "POST /repos/o/r/git/trees": http({ sha: "tree" }),
    "POST /repos/o/r/git/commits": http({ sha }),
    "POST /repos/o/r/git/refs": http({ object: { sha } }),
    "PATCH /repos/o/r/git/refs/heads/arch/demo/S1": http({ object: { sha } }),
    "POST /repos/o/r/pulls": http({ html_url: "https://github.com/o/r/pull/5", number: 5, head: { sha } }),
  });
  const opened = await openArchitectureDraft(origin, { projectId: "demo", stamp: "S1", baseBranch: "main", srs: await fixture("srs.md"), architecture: await fixture("architecture-valid.md") });
  const pull = calls.find((call) => call.key === "POST /repos/o/r/pulls").body;
  assert.deepEqual({ title: pull.title, head: pull.head, base: pull.base }, { title: "Architecture for demo", head: "arch/demo/S1", base: "main" });
  assert.deepEqual({ number: opened.number, merged: opened.merged, ok: opened.validation.ok }, { number: 5, merged: false, ok: true });
  assert.equal(calls.some((call) => call.key.endsWith("/merge")), false);
});
