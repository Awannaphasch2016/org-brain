import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { architectureDraftBranch, architectureUnit, architectureVerificationNote, commitArchitectureDraft, openVerifiedArchitecturePullRequest, readArchitectureDraft, renderArchitectureVerification } from "../lib/architecture-unit.mjs";
import { validateArchitecture } from "../lib/architecture-validate.mjs";
import { GithubClient } from "../lib/github.mjs";
import { runUnit } from "../lib/intelligent-unit.mjs";
import { annotateGateCards, assertOpenItemsResolved, seedOpenItems } from "../lib/open-items.mjs";
import { BUILD_NETWORK, BUILD_TEST_COMMAND, ciConfigFromArchitecture, ciConfigMismatch, renderCiConfig, technologyErrors } from "../lib/run-config.mjs";
import { revisionInstruction } from "../lib/slack-gate.mjs";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const RUBRIC = await read("knowledge/guidelines/architecture-verification-rubric.md");
const SRS = await read("fixtures/test/p2-approved-srs/srs.md");
const BASE = await read("fixtures/test/p2-approved-srs/architecture-valid.md");
const WHO = "U0CFRUV378D 2026-11-30";

const ROWS = {
  Runtime: "Node.js 24",
  Framework: "none",
  Storage: "A JSON file on the host in UAT and in production",
  "Production sign-in": "none",
  "UAT hosting": "Vercel preview deployment",
  "UAT sign-in": "Named demo identity behind deployment protection",
  "Release hosting": "Vercel production deployment",
  "Install command": "none",
  "Build command": "none",
  "Start command": "node src/server.mjs",
  "Test command": "node --test",
};

// The fixture architecture, in structure 2, with the given technology rows.
function architecture(rows = ROWS, { marker = true } = {}) {
  const table = ["### Technology decisions", "", "| Decision | Choice | Decided by |", "| --- | --- | --- |", ...Object.entries(rows).map(([decision, choice]) => `| ${decision} | ${choice} | ${WHO} |`), ""].join("\n");
  const text = BASE.replace("# Decisions and deferrals\n\nThe storage mechanism is deferred. It is not chosen here.", `# Decisions and deferrals\n\n${table}`);
  return marker ? text.replace("# Introduction\n", "# Introduction\n\nArchitecture structure: 2\n") : text;
}

test("the rubric comes from the guideline: ten criteria, threshold 8, three rounds", () => {
  const unit = architectureUnit(RUBRIC);
  assert.equal(unit.rubric.length, 10);
  assert.deepEqual(unit.rubric.map((criterion) => criterion.id).slice(0, 4), ["structure-completeness", "srs-coverage", "technology-decisions", "buildability"]);
  assert.equal(unit.threshold, 8);
  assert.equal(unit.maxRounds, 3);
  assert.equal(architectureDraftBranch("demo", "20261201T000000Z"), "arch/demo/20261201T000000Z");
});

test("structure 2 needs every technology decision, made by a person, with none deferred", () => {
  assert.deepEqual(validateArchitecture({ architecture: architecture(), srs: SRS, structure: 2 }).errors, []);
  // The fixture as it was (F-004): "The storage mechanism is deferred."
  assert.match(validateArchitecture({ architecture: BASE, srs: SRS, structure: 2 }).errors.join("\n"), /must declare "Architecture structure: 2"[\s\S]*no Technology decisions table/);
  // An older architecture is still valid in structure 1.
  assert.equal(validateArchitecture({ architecture: BASE, srs: SRS }).ok, true);

  const deferred = technologyErrors(architecture({ ...ROWS, Storage: "To be decided during the build" }));
  assert.match(deferred.join("\n"), /Storage is not decided .*does not pass a deferred technology decision/);
  const { Framework: _dropped, ...missing } = ROWS;
  assert.match(technologyErrors(architecture(missing)).join("\n"), /Technology decisions is missing Framework/);
  const nobody = architecture().replace(`| Runtime | Node.js 24 | ${WHO} |`, "| Runtime | Node.js 24 | the agent's default |");
  assert.match(technologyErrors(nobody).join("\n"), /Runtime does not say who decided it/);
  assert.match(technologyErrors(architecture({ ...ROWS, Runtime: "Deno" })).join("\n"), /Runtime "Deno" is not a runtime the project check can run/);
});

test("a stack with packages is allowed when it says how it is built and started", () => {
  // Owner's decision, 2026-11-30: the architecture may choose packages such as
  // Next.js and Postgres. The project check on GitHub installs, builds,
  // starts, and verifies them; the build sandbox runs only plain unit tests.
  const next = architecture({ ...ROWS, Framework: "Next.js (App Router)", Storage: "Managed Postgres", "Install command": "npm ci", "Build command": "npm run build", "Start command": "npm start" });
  assert.deepEqual(technologyErrors(next), []);
  assert.deepEqual(ciConfigFromArchitecture(next), { runtime: "node", version: "24", install: "npm ci", test: "node --test", build: "npm run build", start: "npm start", services: ["postgres"] });
  // Packages with no way to build or start the product cannot be verified.
  const unclear = architecture({ ...ROWS, "Install command": "npm ci", "Build command": "none", "Start command": "none" });
  assert.match(technologyErrors(unclear).join("\n"), /no build or start command/);
  // The project check installs from the committed lockfile, and the build runs the decided test command (CD-028).
  assert.deepEqual(technologyErrors(architecture({ ...ROWS, "Test command": "npm test" })), []);
  assert.match(technologyErrors(architecture({ ...ROWS, "Test command": "jest --watch" })).join("\n"), /Test command is "jest --watch", but the build runs only/);
  assert.match(technologyErrors(architecture({ ...ROWS, "Install command": "npm install", "Build command": "npm run build", "Start command": "npm start" })).join("\n"), /Install command is "npm install", but the project check installs only from the lockfile the build commits/);
});

test("the build limits named in the rule are the build's real limits", async () => {
  assert.equal(BUILD_NETWORK, "deny-all");
  assert.match(await read("agents/implementation/agent/sandbox/sandbox.ts"), /networkPolicy: CLOSED_NETWORK/);
  assert.match(await read("lib/implementation.mjs"), new RegExp(`const ALLOWED_TEST = ${BUILD_TEST_COMMAND.toString().replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")};`));
});

test("ci.json follows from the architecture, and a different one is refused", () => {
  const config = ciConfigFromArchitecture(architecture());
  assert.deepEqual(config, { runtime: "node", version: "24", install: "", test: "node --test", build: "", start: "node src/server.mjs" });
  assert.deepEqual(ciConfigMismatch(renderCiConfig(config), architecture()), []);
  assert.match(ciConfigMismatch(JSON.stringify({ ...config, version: "22" }), architecture()).join(), /ci\.json version is "22", but the architecture decided "24"/);
  assert.match(ciConfigMismatch(null, architecture()).join(), /ci\.json is missing/);
  // An architecture without the table decides nothing about ci.json.
  assert.equal(ciConfigFromArchitecture(BASE), null);
  assert.deepEqual(ciConfigMismatch(null, BASE), []);
});

const YAML = ["id: demo", "status: active", "tor:", "  path: docs/tor.md", "  status: approved", "srs:", "  path: docs/srs.md", "  status: approved", ""].join("\n");

function repo({ register = null } = {}) {
  const main = "c".repeat(40);
  const state = {
    commits: { [main]: { "projects/demo/project.yaml": YAML, "projects/demo/docs/tor.md": "IS-001 record a task\n", "projects/demo/docs/srs.md": SRS, ...(register ? { "projects/demo/open-items.md": register } : {}) } },
    refs: { main },
    blobs: {},
    trees: {},
    pulls: [],
    next: 1,
  };
  const json = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
  const id = (prefix) => `${prefix}${String(state.next++).padStart(39, "0")}`;
  const client = new GithubClient({
    token: "t",
    owner: "o",
    repo: "r",
    fetchImpl: async (url, init = {}) => {
      const method = String(init.method ?? "GET").toUpperCase();
      const parsed = new URL(url);
      const path = decodeURIComponent(parsed.pathname);
      const body = init.body ? JSON.parse(init.body) : undefined;
      let m;
      if (method === "GET" && (m = path.match(/\/git\/ref\/heads\/(.+)$/))) return state.refs[m[1]] ? json({ object: { sha: state.refs[m[1]] } }) : json({ message: "Not Found" }, 404);
      if (method === "POST" && path.endsWith("/git/refs")) {
        state.refs[body.ref.replace("refs/heads/", "")] = body.sha;
        return json({ ref: body.ref, object: { sha: body.sha } });
      }
      if (method === "PATCH" && (m = path.match(/\/git\/refs\/heads\/(.+)$/))) {
        state.refs[m[1]] = body.sha;
        return json({ object: { sha: body.sha } });
      }
      if (method === "GET" && (m = path.match(/\/git\/commits\/([0-9a-f]{40})$/))) return json({ sha: m[1], tree: { sha: `tree-of-${m[1]}` } });
      if (method === "POST" && path.endsWith("/git/blobs")) {
        const sha = id("b");
        state.blobs[sha] = body.content;
        return json({ sha });
      }
      if (method === "POST" && path.endsWith("/git/trees")) {
        const sha = id("d");
        const parent = body.base_tree.replace("tree-of-", "");
        state.trees[sha] = { ...state.commits[parent], ...Object.fromEntries(body.tree.map((entry) => [entry.path, state.blobs[entry.sha]])) };
        return json({ sha });
      }
      if (method === "POST" && path.endsWith("/git/commits")) {
        const sha = id("e");
        state.commits[sha] = state.trees[body.tree];
        return json({ sha });
      }
      if (method === "GET" && (m = path.match(/\/contents\/(.+)$/))) {
        const ref = parsed.searchParams.get("ref");
        const text = state.commits[state.refs[ref] ?? ref]?.[m[1]];
        return text == null ? json({ message: "Not Found" }, 404) : json({ encoding: "base64", content: Buffer.from(text).toString("base64"), type: "file" });
      }
      if (method === "GET" && path.endsWith("/pulls")) return json(state.openPulls ?? []);
      if (method === "PATCH" && (m = path.match(/\/pulls\/(\d+)$/))) {
        (state.pullUpdates ??= []).push({ number: Number(m[1]), ...body });
        return json({ number: Number(m[1]) });
      }
      if (method === "POST" && path.endsWith("/pulls")) {
        state.pulls.push(body);
        return json({ html_url: "https://example.test/pr/300", number: 300, head: { sha: state.refs[body.head] } });
      }
      return json({ message: `unhandled ${method} ${path}` }, 500);
    },
  });
  return { client, state };
}

const BRANCH = architectureDraftBranch("demo", "20261201T000000Z");

// A verdict is the lowest score, or { low, findings }.
function agentsFor(client, { verdicts, drafts, register }) {
  let written = 0;
  let judged = 0;
  const seen = [];
  const unit = architectureUnit(RUBRIC);
  const verdict = (entry) => {
    const low = typeof entry === "number" ? entry : entry.low;
    const findings = typeof entry === "number" ? (low < 8 ? [{ text: "C-002 has no interface to the store.", kind: "writer" }] : []) : entry.findings;
    return { scores: unit.rubric.map((criterion, index) => ({ criterion: criterion.id, score: index === 0 ? low : 9, evidence: "seen in the draft" })), findings };
  };
  return {
    seen,
    openAgent: (name) => ({
      async send(message) {
        seen.push({ name, message });
        return {
          async result() {
            if (name === "architecture-writer") {
              const committed = await commitArchitectureDraft(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, architecture: drafts[written++], openItems: register?.[written - 1] ?? "", round: written });
              return { status: "completed", data: { work: committed.headSha, decisions: [{ question: "Which runtime?", answer: "Node.js 24", decidedBy: "U0CFRUV378D" }] } };
            }
            return { status: "completed", data: verdict(verdicts[judged++]) };
          },
        };
      },
    }),
  };
}

const check = (client) => (work) => readArchitectureDraft(client, { projectId: "demo", ref: work });

test("the loop validates each draft in structure 2, sends findings back, and submits the result to the gate", async () => {
  const { client, state } = repo();
  const undecided = architecture({ ...ROWS, Storage: "TBD" });
  const fake = agentsFor(client, { drafts: [undecided, architecture(), `${architecture()}\nRevised.\n`], verdicts: [6, 9] });
  const result = await runUnit({ unit: architectureUnit(RUBRIC), input: "Project demo.", openAgent: fake.openAgent, check: check(client) });
  assert.equal(result.status, "accepted");
  assert.equal(result.rounds.length, 3);
  // Round 1 never reached the verifier: a deferred decision is a deterministic failure.
  assert.equal(result.rounds[0].check.ok, false);
  assert.equal(fake.seen.filter((entry) => entry.name === "architecture-verifier").length, 2);
  assert.match(fake.seen.filter((entry) => entry.name === "architecture-writer")[1].message, /Deterministic check: Storage is not decided/);
  assert.match(fake.seen.find((entry) => entry.name === "architecture-verifier").message, /Approved SRS \(ground truth\)[\s\S]*docs\/architecture\.md \(the work to score\)/);

  const opened = await openVerifiedArchitecturePullRequest(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, result, rubricMarkdown: RUBRIC });
  assert.equal(state.pulls[0].head, BRANCH);
  const head = state.commits[opened.headSha];
  assert.match(head["projects/demo/docs/architecture-verification.md"], /Result: every criterion at 8 or more, and no question waiting for a person/);
  assert.match(head["projects/demo/docs/architecture-verification.md"], /### Round 1: commit e\d+; deterministic check failed/);
  assert.ok(head["projects/demo/docs/architecture-validation.md"]);
  assert.deepEqual(opened.ciConfig, { runtime: "node", version: "24", install: "", test: "node --test", build: "", start: "node src/server.mjs" });
  const card = JSON.stringify(opened.card);
  assert.match(opened.card.blocks.find((block) => block.type === "actions").block_id, /^gate:architecture:300:/);
  assert.match(card, /Independent verification after 3 round\(s\): 10\/10 criteria at 8 or more/);
  assert.deepEqual(opened.openItemsDue, []);
});

test("a question the last round leaves for a person reaches the architecture gate as an open item", async () => {
  const { client, state } = repo();
  const asked = { low: 9, findings: [{ text: "Which region holds the production data?", kind: "person" }] };
  const fake = agentsFor(client, { drafts: [architecture(), `${architecture()}\nA.\n`, `${architecture()}\nB.\n`], verdicts: [asked, asked, asked] });
  const result = await runUnit({ unit: architectureUnit(RUBRIC), input: "Project demo.", openAgent: fake.openAgent, check: check(client) });
  assert.equal(result.status, "escalated");
  assert.equal(result.rounds.length, 3);
  const opened = await openVerifiedArchitecturePullRequest(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, result, rubricMarkdown: RUBRIC });
  assert.deepEqual(opened.openItemsAdded, ["OI-001"]);
  const register = state.commits[opened.headSha]["projects/demo/open-items.md"];
  assert.match(register, /- OI-001 \| needed-by: architecture \| open \| Which region holds the production data\?.*raised-in: architecture-verification/);
  const [card] = await annotateGateCards([opened.card], async () => register);
  assert.match(JSON.stringify(card), /Open items due by this gate: 1\./);
  await assert.rejects(assertOpenItemsResolved(async () => register, { projectId: "demo", stage: "architecture", ref: opened.headSha }), /approval refused: open items due by the architecture gate are not resolved: OI-001/);
});

test("the project's register is in the material, and an item due at the gate goes to the writer", async () => {
  // Live 2026-11-30: the architecture agent saw an empty register.
  const seeded = seedOpenItems("demo");
  const { client } = repo({ register: seeded });
  const draft = await commitArchitectureDraft(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, architecture: architecture(), openItems: "", round: 1 });
  const readBack = await readArchitectureDraft(client, { projectId: "demo", ref: draft.headSha });
  assert.equal(readBack.ok, true);
  assert.match(readBack.material, /===== Open-items register =====\n# Open items: demo/);
  // Eleven setup items are due by the architecture gate, plus the framework
  // (OI-014, CD-015) and the design system (OI-015, CD-016), appended at the end.
  assert.equal(readBack.blocking.length, 13);
  assert.match(readBack.blocking.at(-1), /^Open item OI-015 is due at the architecture gate and not resolved/);
  // A draft whose register drops the project's items is refused (step 1).
  await assert.rejects(() => commitArchitectureDraft(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, architecture: architecture(), openItems: "# Open items: demo\n\n- OI-001 | needed-by: architecture | open | Runtime\n" }), /does not keep the project's existing items/);
});

test("a requested revision runs the unit again for the SRS and for the architecture", () => {
  assert.match(revisionInstruction({ stage: "architecture", pr: 167, projectId: "demo", reason: "Use SQLite" }), /Call run_architecture_unit again with projectId demo and that reason as revisionReason\. The new commits go into the same pull request #167;/);
  assert.match(revisionInstruction({ stage: "srs", pr: 163, projectId: "demo", reason: "x" }), /Call run_srs_unit again with projectId demo/);
});

test("the modules the run_architecture_unit workflow body uses reach no Node.js builtin", async () => {
  for (const file of ["lib/architecture-unit-core.mjs", "lib/srs-unit-core.mjs", "lib/intelligent-unit.mjs", "lib/run-config.mjs"]) {
    const text = await read(file);
    // W2-1: the caps come from lib/loop-policy.mjs (which imports only
    // lib/vocabulary.mjs, which imports nothing: tests/srs-unit.test.mjs).
    for (const [, from] of text.matchAll(/^\s*import\s[^;]*?from\s+"([^"]+)";/gm)) assert.ok(["./srs-unit-core.mjs", "./loop-policy.mjs"].includes(from), `${file} imports ${from}`);
  }
  const tool = await read("agents/architecture/agent/tools/run_architecture_unit.ts");
  const body = tool.slice(tool.indexOf('"use workflow"'), tool.indexOf("async function prepare"));
  for (const name of ["readArchitectureDraft", "openVerifiedArchitecturePullRequest", "githubClientFromContext"]) assert.ok(!body.includes(name), `${name} must run inside a step`);
});

test("an architecture unit stopped by a failed model call says so on the card and in the record, without the provider's link (live 10 Dec, #435)", () => {
  const scores = [{ criterion: "decisions-complete", score: 7, evidence: "one decision open", passed: false }, { criterion: "traceable", score: 9, evidence: "seen", passed: true }];
  const result = {
    status: "failed",
    unit: "architecture",
    rounds: [{ round: 1, work: "c".repeat(40), check: { ok: true, errors: [] }, accepted: false, scores, findings: [] }],
    reason: "verifier failed: This request requires more credits, or fewer max_tokens. To increase, visit https://openrouter.ai/workspaces/default/keys/abc123 and adjust the key's total limit.",
  };
  const note = architectureVerificationNote(result);
  assert.match(note, /^Independent verification after 1 round\(s\): 1\/2 criteria at 8 or more\nBelow 8: decisions-complete 7\nStopped early: round 2 did not finish \(verifier failed: This request requires more credits, or fewer max_tokens\), so these are round 1's scores\.\n/);
  const record = renderArchitectureVerification({ projectId: "demo", commit: "c".repeat(40), result, rubricVersion: "1" });
  assert.match(record, /- Result: the unit stopped early: round 2 did not finish \(verifier failed: This request requires more credits, or fewer max_tokens\), so the scores are round 1's\./);
  for (const text of [note, record]) assert.doesNotMatch(text, /openrouter\.ai|abc123/);
  // A unit that ran its course reads as before.
  assert.doesNotMatch(architectureVerificationNote({ ...result, status: "escalated", reason: "3 rounds ended" }), /Stopped early/);
});
