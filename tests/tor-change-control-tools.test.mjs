// The tools of the TOR and change-control phase agents: what they refuse.
// The tools are thin; their refusals live in lib/. These tests pin both ends:
// the source of each tool (it must call the guard, and in the right order) and
// the guard's answer for the exact inputs the tool hands it.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { bundledTorContract, validateIntake } from "../lib/intake-validate.mjs";
import { closeSetupProject } from "../lib/project-setup.mjs";
import { planStagePullRequest } from "../lib/stage-gate.mjs";
import { assessWrite } from "../lib/write-policy.mjs";

const root = new URL("..", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const AGENTS = ["tor", "change-control"];
const PROJECT_ID_RULE = "z.string().regex(/^[a-z0-9][a-z0-9-]*$/)";

async function toolSources(agent) {
  const dir = `agents/${agent}/agent/tools/`;
  const names = (await readdir(new URL(dir, root))).filter((name) => name.endsWith(".ts")).sort();
  return Promise.all(names.map(async (name) => ({ name, path: dir + name, source: await read(dir + name) })));
}

// The list a change-control write tool passes to the write policy, read from
// the tool itself so the tests below cannot drift from it.
function allowedDocsOf(source) {
  const match = source.match(/const allowedDocs = (\[[^\]]*\]);/);
  assert.ok(match, "the tool declares const allowedDocs = [...]");
  return JSON.parse(match[1]);
}

test("every tool that takes a project id accepts only a lowercase slug", async () => {
  for (const agent of AGENTS) {
    for (const { path, source } of await toolSources(agent)) {
      const field = source.match(/projectId:\s*([^\n]+?),?\n/);
      if (!field) continue;
      assert.ok(
        field[1].startsWith(PROJECT_ID_RULE),
        `${path}: projectId must be ${PROJECT_ID_RULE}, found ${field[1]}`,
      );
    }
  }
});

test("the project id rule refuses path tricks, capitals and empty text", () => {
  const rule = /^[a-z0-9][a-z0-9-]*$/;
  for (const good of ["demo", "task-tracker-lite-1675", "9lives"]) assert.ok(rule.test(good), good);
  for (const bad of ["", "Demo", "-demo", "demo/..", "../demo", "demo project", "demo_1", "demo\n"]) {
    assert.equal(rule.test(bad), false, JSON.stringify(bad));
  }
});

test("closing a setup closes only the project's setup pull request, never its reject one", async () => {
  const closed = [];
  const clientFor = (ref) => ({
    owner: "o",
    repo: "r",
    async request(method, path, body) {
      if (method === "PATCH") closed.push({ path, body });
      if (/\/(reviews|comments)/.test(path)) return [];
      return { number: 7, state: "open", merged: false, head: { ref, sha: "a".repeat(40) }, base: { ref: "main" } };
    },
  });
  const setup = "setup/demo/20261116T030000Z";
  const reject = "setup/demo/reject/20261116T030000Z";
  await assert.rejects(closeSetupProject(clientFor(reject), { projectId: "demo", pullNumber: 7 }), /not this project's setup/);
  await assert.rejects(closeSetupProject(clientFor(reject), { projectId: "demo/reject", pullNumber: 7 }), /invalid project id/);
  await assert.rejects(closeSetupProject(clientFor(setup), { projectId: "other", pullNumber: 7 }), /not this project's setup/);
  assert.equal(closed.length, 0, "a refusal closes nothing");
  await closeSetupProject(clientFor(setup), { projectId: "demo", pullNumber: 7 });
  assert.equal(closed.length, 1, "the project's own setup pull request still closes");
  const source = await read("agents/tor/agent/tools/reject_project.ts");
  assert.ok(source.includes(`projectId: ${PROJECT_ID_RULE}`));
});

test("no tool of either agent merges a pull request", async () => {
  for (const agent of AGENTS) {
    for (const { path, source } of await toolSources(agent)) {
      const code = source.replace(/description:\s*\n?\s*"[^"]*"/g, "");
      assert.doesNotMatch(code, /\/merge\b|merge_method|mergePullRequest/, path);
    }
  }
});

test("change-control asks a person before it opens or records a pull request", async () => {
  const agent = await read("agents/change-control/agent/agent.ts");
  for (const tool of ["create_change_pull_request", "record_change_baseline"]) {
    assert.match(agent, new RegExp(`toolName === "${tool}"`), `agent.ts names ${tool}`);
    const source = await read(`agents/change-control/agent/tools/${tool}.ts`);
    assert.match(source, /approval: always\(\)/, `${tool} always needs approval`);
  }
  assert.match(agent, /return "user-approval";/);
});

test("record_change_baseline refuses a fixture before it touches GitHub", async () => {
  const source = await read("agents/change-control/agent/tools/record_change_baseline.ts");
  const refusal = source.indexOf('throw new Error("Refusing to record a baseline from a fixture.")');
  const client = source.indexOf("githubClientFromContext(ctx");
  assert.ok(refusal > 0, "the fixture refusal is present");
  assert.ok(client > 0, "the tool makes a GitHub client");
  assert.ok(refusal < client, "the refusal comes before the GitHub client is made");
});

test("change-control's write and edit tools share one list of writable documents", async () => {
  const write = await read("agents/change-control/agent/tools/write_file.ts");
  const edit = await read("agents/change-control/agent/tools/edit_file.ts");
  assert.deepEqual(allowedDocsOf(write), allowedDocsOf(edit));
  assert.deepEqual(allowedDocsOf(write), ["change-review.md", "change-validation.md", "srs.md", "traceability.md"]);
  for (const source of [write, edit]) {
    assert.match(source, /assessWrite\(input\.(filePath|path), \{ allowedDocs \}\)/);
    const check = source.indexOf("if (!decision.allowed) throw new Error(decision.reason);");
    const act = source.search(/await (writeFile|editFile)\.execute\(/);
    assert.ok(check > 0 && act > 0 && check < act, "the refusal is thrown before the file is touched");
  }
});

test("change-control may write its four documents and nothing else", async () => {
  const allowedDocs = allowedDocsOf(await read("agents/change-control/agent/tools/write_file.ts"));
  const decide = (path) => assessWrite(path, { allowedDocs });

  for (const doc of allowedDocs) {
    assert.deepEqual(decide(`projects/demo/docs/${doc}`), { allowed: true, relative: `projects/demo/docs/${doc}` });
  }
  assert.equal(decide("/workspace/projects/demo/docs/srs.md").relative, "projects/demo/docs/srs.md");

  const refused = {
    "projects/demo/docs/tor.md": /frozen TOR must not be modified/,
    "projects/demo/intake/tor-source.md": /immutable after setup/,
    "projects/demo/project.yaml": /project\.yaml and src\/ are not sandbox write targets/,
    "projects/demo/src/index.ts": /project\.yaml and src\/ are not sandbox write targets/,
    "projects/demo/docs/architecture.md": /refusing to write projects\/demo\/docs\/architecture\.md/,
    "projects/demo/docs/sub/srs.md": /refusing to write/,
    "projects/Demo/docs/srs.md": /limited to projects\/<id>\/docs/,
    "docs/srs.md": /limited to projects\/<id>\/docs/,
    "fixtures/demo/docs/srs.md": /fixtures are not writable/,
    "knowledge/guidelines/srs.md": /knowledge is immutable/,
    "../outside/srs.md": /escapes the workspace/,
    "/etc/passwd": /absolute paths outside \/workspace/,
    "~/srs.md": /outside \/workspace/,
    "file:///workspace/projects/demo/docs/srs.md": /outside \/workspace/,
    "": /path is empty/,
    "   ": /path is empty/,
  };
  for (const [path, reason] of Object.entries(refused)) {
    const decision = decide(path);
    assert.equal(decision.allowed, false, `${JSON.stringify(path)} must be refused`);
    assert.match(decision.reason, reason, JSON.stringify(path));
  }
  for (const notText of [undefined, null, 42, {}]) {
    assert.deepEqual(decide(notText), { allowed: false, reason: "path is empty" });
  }
});

test("a change pull request is refused for a fixture, a failed check, the TOR and foreign paths", () => {
  const file = (name, projectId = "demo") => ({ path: `projects/${projectId}/docs/${name}`, content: "x" });
  // As create_change_pull_request calls it: the allowed documents are the files' own names.
  const plan = (files, more = {}) =>
    planStagePullRequest({
      fixture: false,
      validationOk: true,
      projectId: "demo",
      files,
      allowedDocs: files.map((entry) => entry.path.slice("projects/demo/docs/".length)),
      ...more,
    });

  assert.deepEqual(plan([file("change-review.md"), file("srs.md")]), {
    ok: true,
    paths: ["projects/demo/docs/change-review.md", "projects/demo/docs/srs.md"],
  });
  assert.match(plan([file("srs.md")], { fixture: true }).error, /from a fixture/);
  assert.match(plan([file("srs.md")], { validationOk: false }).error, /validation is not ok/);
  // The fixture refusal wins over a failed check: nothing about a fixture is reported as fixable.
  assert.match(plan([file("srs.md")], { fixture: true, validationOk: false }).error, /from a fixture/);
  assert.match(plan([file("tor.md")]).error, /frozen TOR must not be modified/);
  assert.match(plan([file("srs.md", "other")]).error, /Refusing to commit projects\/other\/docs\/srs\.md/);
  assert.match(plan([{ path: "fixtures/demo/docs/srs.md" }]).error, /Refusing to commit a fixture path/);
  for (const result of [plan([file("tor.md")]), plan([file("srs.md", "other")])]) {
    assert.equal(result.ok, false);
    assert.equal(result.paths, undefined, "a refused plan lists no paths to commit");
  }
});

test("create_change_pull_request stops on a failed plan before it opens anything", async () => {
  const source = await read("agents/change-control/agent/tools/create_change_pull_request.ts");
  const stop = source.indexOf("if (!plan.ok) throw new Error(plan.error);");
  const open = source.indexOf("await openReviewedPullRequest(");
  const load = source.indexOf("throw new Error(`project load stopped:");
  assert.ok(load > 0 && stop > load && open > stop, "load check, then plan check, then the pull request");
  assert.match(source, /validationOk: validation\.ok/);
  assert.match(source, /fixture: Boolean\(fixture\)/);
});

test("the TOR intake check reports every failure at once when the drafts are missing", () => {
  // validate_intake reads a missing file as empty text.
  const result = validateIntake({ tor: "", analysis: "", elicitationLog: "", structureMarkdown: bundledTorContract });
  assert.equal(result.ok, false);
  assert.ok(result.errors.length > 1, "more than the first failure is reported");
  assert.ok(result.errors.some((error) => error.startsWith("missing required intake field:")));
  assert.equal(typeof result.report, "string");
  assert.ok(result.report.length > 0, "a report is written even when everything is missing");

  const withoutContract = validateIntake({ tor: "", analysis: "", elicitationLog: "", structureMarkdown: "" });
  assert.equal(withoutContract.ok, false, "a missing guideline never makes an empty TOR pass");
});

test("validate_intake may write only its own report", async () => {
  const source = await read("agents/tor/agent/tools/validate_intake.ts");
  assert.match(source, /assessWrite\(reportPath, \{ allowedDocs: \["tor-intake-report\.md"\] \}\)/);
  const check = source.indexOf("if (!decision.allowed) throw new Error(decision.reason);");
  const write = source.indexOf("await sandbox.writeTextFile(");
  assert.ok(check > 0 && write > check, "the refusal is thrown before the report is written");

  const decide = (path) => assessWrite(path, { allowedDocs: ["tor-intake-report.md"] });
  assert.equal(decide("projects/demo/docs/tor-intake-report.md").allowed, true);
  assert.equal(decide("projects/demo/docs/tor.md").allowed, false);
  assert.equal(decide("projects/demo/docs/srs.md").allowed, false);
});

test("the TOR agent's write and edit tools ask the draft guard first, as the tor agent", async () => {
  for (const [name, field] of [["write_file", "filePath"], ["edit_file", "path"]]) {
    const source = await read(`agents/tor/agent/tools/${name}.ts`);
    assert.match(source, new RegExp(`assessAgentDraftWrite\\(input\\.${field}, \\{\\s*agent: "tor"`), name);
    const check = source.indexOf("if (!decision.allowed) throw new Error(decision.reason);");
    const act = source.search(/await (writeFile|editFile)\.execute\(/);
    assert.ok(check > 0 && act > check, `${name}: the refusal is thrown before the file is touched`);
  }
});

test("create_tor_pull_request needs a write grant before it reads the repository or opens a draft", async () => {
  const source = await read("agents/tor/agent/tools/create_tor_pull_request.ts");
  const grant = source.indexOf("if (!issued.ok) throw new Error(issued.reason);");
  const repository = source.indexOf("client.request(\"GET\"");
  const open = source.indexOf("return openTorDraft(");
  assert.ok(grant > 0 && repository > grant && open > repository);
  assert.match(source, /grant: issued\.grant/);
});
