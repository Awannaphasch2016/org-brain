// Refusals and boundaries of the SRS unit (lib/srs-unit.mjs) and of three
// modules the gates rest on: the permission catalogue, the run outcome and
// the GitHub App identity.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { createAppJwt, fetchAuthenticatedLogin, mintInstallationToken, normalizePrivateKey } from "../lib/github-app.mjs";
import { GithubClient } from "../lib/github.mjs";
import { parseOpenItems } from "../lib/open-items.mjs";
import { isAction, PERMISSIONS } from "../lib/permissions.mjs";
import { runStatusOf, runStatusSql, stopReasonOf, stopReasonSql, syncRunSql, verdictOf } from "../lib/run-outcome.mjs";
import { commitSrsDraft, personFindingsLeft, readPreviousSrsDraft, readSrsDraft, registerWithPersonFindings, renderSrsVerification, srsStepRun, verificationNote } from "../lib/srs-unit.mjs";
import { sha256 } from "../lib/srs-validate.mjs";

const response = (body, status = 200, statusText = "") => ({
  ok: status < 400,
  status,
  statusText,
  headers: new Headers(),
  json: async () => body,
  text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
});

// --- the SRS unit ----------------------------------------------------------

// A repository that only holds files, at any commit.
function filesClient(files) {
  return new GithubClient({
    token: "t",
    owner: "o",
    repo: "r",
    fetchImpl: async (url) => {
      const path = decodeURIComponent(new URL(url).pathname).split("/contents/")[1];
      const text = files[path];
      return text === undefined ? response({ message: "Not Found" }, 404) : response({ type: "file", encoding: "base64", content: Buffer.from(text).toString("base64") });
    },
  });
}

const TOR = "IS-001 record a note\n";
const PLAN = "# Plan\n";
const baseline = (text) => `  baseline:
    mergeCommit: ${"a".repeat(40)}
    approvedAt: "2026-11-14T08:00:00.000Z"
    approvedBy: "slack:T0TEAM:U0CFRUV378D"
    sha256: ${sha256(text)}`;
const projectYaml = (planStatus = "approved") => `id: demo
title: Demo
status: active
tor:
  path: docs/tor.md
  status: approved
${baseline(TOR)}
projectPlan:
  path: docs/project-plan.md
  status: ${planStatus}
${baseline(PLAN)}
`;
const projectFiles = (changes = {}) => ({ "projects/demo/project.yaml": projectYaml(), "projects/demo/docs/tor.md": TOR, "projects/demo/docs/project-plan.md": PLAN, ...changes });

test("a draft is not judged while its ground truth is missing, not approved or changed since approval", async () => {
  const read = (files) => readSrsDraft(filesClient(files), { projectId: "demo", ref: "abc" });
  assert.deepEqual(await read({}), { ok: false, errors: ["projects/demo/project.yaml is not at abc"], material: "" });

  const refused = {
    "the plan is not approved": projectFiles({ "projects/demo/project.yaml": projectYaml("draft") }),
    "the plan changed after it was approved": projectFiles({ "projects/demo/docs/project-plan.md": "# Another plan\n" }),
    "the TOR changed after it was approved": projectFiles({ "projects/demo/docs/tor.md": "IS-001 something else\n" }),
  };
  for (const [why, files] of Object.entries(refused)) {
    const result = await read(files);
    assert.equal(result.ok, false, why);
    assert.equal(result.errors.length, 1, why);
    assert.match(result.errors[0], /^the SRS is blocked: /, why);
    assert.equal(result.material, "", `${why}: the verifier gets nothing to score`);
  }
  // With the ground truth in place the same files reach the validator.
  const open = await read(projectFiles());
  assert.doesNotMatch(open.errors.join("\n"), /blocked/);
  assert.ok(open.material.includes(TOR));
});

test("a draft is committed only to a draft branch of its own project", async () => {
  const client = { request: async () => assert.fail("nothing may be sent to GitHub") };
  const files = [{ path: "projects/demo/docs/srs.md", content: "# SRS" }];
  for (const branch of ["spec/demo2/srs/20261201T000000Z", "spec/demo/srs/20261201T000000Z/more", "spec/demo/srs/latest", undefined]) {
    await assert.rejects(commitSrsDraft(client, { projectId: "demo", baseBranch: "main", branch, files }), /not an SRS draft branch for demo/, String(branch));
  }
  const branch = "spec/demo/srs/20261201T000000Z";
  const refused = [undefined, [{ path: "projects/demo/docs/srs.md", content: " \n" }], [{ path: "projects/demo2/docs/srs.md", content: "# SRS" }]];
  for (const files of refused) await assert.rejects(commitSrsDraft(client, { projectId: "demo", baseBranch: "main", branch, files }), /the draft has no docs\/srs\.md/);
});

test("a revision drafts on the open SRS pull request's branch; without one the stamp names a new branch", async () => {
  const client = (pulls) => ({ owner: "o", repo: "r", request: async () => pulls });
  const pull = { number: 7, state: "open", html_url: "https://example.test/7", head: { ref: "spec/demo/srs/20261130T000000Z", sha: "f".repeat(40), repo: { full_name: "o/r" } } };
  const stamp = "20261201T000000Z";
  assert.deepEqual(await srsStepRun(client([pull]), { projectId: "demo", stamp }), { branch: pull.head.ref, pullNumber: 7 });
  assert.deepEqual(await srsStepRun(client([]), { projectId: "demo", stamp }), { branch: `spec/demo/srs/${stamp}`, pullNumber: null });
  await assert.rejects(srsStepRun(client([]), { projectId: "demo", stamp: "today" }), /invalid stamp: today/);
});

test("the previous draft holds only the files that exist, and another project's pull request is refused", async () => {
  const files = filesClient({ "projects/demo/docs/srs.md": "# SRS", "projects/demo/docs/elicitation-log.md": "" });
  const withPull = (ref) => ({ owner: "o", repo: "r", request: async (method, path, options) => (path.endsWith("/pulls/7") ? { head: { ref, sha: "abc" } } : files.request(method, path, options)) });
  const branch = "spec/demo/srs/20261130T000000Z";
  assert.deepEqual(await readPreviousSrsDraft(withPull(branch), { projectId: "demo", pullNumber: 7 }), { pullNumber: 7, branch, commit: "abc", files: { "projects/demo/docs/srs.md": "# SRS" } });
  await assert.rejects(readPreviousSrsDraft(withPull("spec/demo2/srs/20261130T000000Z"), { projectId: "demo", pullNumber: 7 }), /#7 is not an SRS pull request for demo/);
});

test("only the last round's unrecorded questions for a person go on the register, numbered after what is there", () => {
  const result = {
    rounds: [
      { findings: [{ kind: "person", text: "Answered since." }] },
      { findings: [{ kind: "writer", text: "Reword FR-001." }, { kind: "person", text: "On the register.", recorded: true }, { kind: "person", text: "Who may delete a note?" }, { kind: "person", text: "How long is a note kept?" }] },
    ],
  };
  const left = personFindingsLeft(result);
  assert.deepEqual(left, ["Who may delete a note?", "How long is a note kept?"]);
  assert.deepEqual(personFindingsLeft({ rounds: [] }), []);
  assert.deepEqual(personFindingsLeft(null), []);

  const first = registerWithPersonFindings("demo", "", left.slice(0, 1));
  const second = registerWithPersonFindings("demo", first.text, left.slice(1));
  assert.deepEqual(second.added.map((item) => item.id), ["OI-002"]);
  assert.deepEqual(parseOpenItems(second.text).map(({ id, neededBy, status, summary }) => ({ id, neededBy, status, summary })), [
    { id: "OI-001", neededBy: "srs", status: "open", summary: "Who may delete a note?" },
    { id: "OI-002", neededBy: "srs", status: "open", summary: "How long is a note kept?" },
  ]);
  assert.deepEqual(registerWithPersonFindings("demo", second.text, []), { text: second.text, added: [] });
});

test("the card and the record show a criterion that was not scored, and evidence cannot break the record's table", () => {
  const scores = [{ criterion: "tor-coverage", score: null, evidence: "a | b\n  c", passed: false }, { criterion: "clarity", score: 8, evidence: "ok", passed: true }];
  const result = { status: "escalated", rounds: [{ round: 1, work: "abc", check: { ok: true, errors: [] }, accepted: false, scores, findings: [] }] };
  const record = renderSrsVerification({ projectId: "demo", commit: "abc", result, rubricVersion: "4" }).split("\n");
  assert.ok(record.includes("| tor-coverage | not scored/10 | a / b c |"));
  const note = verificationNote(result).split("\n");
  assert.equal(note[0], "Independent verification after 1 round(s): 1/2 criteria at 8 or more");
  assert.equal(note[1], "Below 8: tor-coverage not scored");
  assert.equal(verificationNote({ status: "failed", rounds: [], reason: "writer failed" }), "Independent verification: no scores (writer failed)");
});

// --- the permission catalogue ----------------------------------------------

test("a name every object inherits is not an action, nor is anything but a string", () => {
  for (const name of ["constructor", "toString", "__proto__", "hasOwnProperty", "", "Project.Read", null, undefined, ["project.read"]]) assert.equal(isAction(name), false, String(name));
  assert.equal(isAction("project.read"), true);
});

test("the narrow roles hold only what they were made for", () => {
  const heldBy = (role) => Object.keys(PERMISSIONS).filter((action) => PERMISSIONS[action].roles.includes(role));
  assert.deepEqual(heldBy("known_verdict_confirmer"), ["platform.confirm_known_verdict"]);
  assert.deepEqual(heldBy("project_viewer"), ["project.read"]);
  assert.deepEqual(heldBy("project_approver"), [], "a phase's approvers are named per phase, never by this role (CD-045)");
});

// --- the run outcome -------------------------------------------------------

test("a status that is also an object's inherited name is unknown and carries no verdict", () => {
  for (const word of ["constructor", "toString", undefined]) {
    assert.equal(stopReasonOf("intelligentUnit", word), "unknown");
    assert.equal(verdictOf("intelligentUnit", word), null);
    assert.equal(runStatusOf("intelligentUnit", word), "stopped");
  }
  assert.equal(runStatusOf("stepRun", "started"), "running");
  assert.equal(runStatusOf("stepRun", "failed"), "stopped");
});

test("an unknown vocabulary, source table or column is refused, never written into SQL", () => {
  for (const ask of [stopReasonOf, verdictOf, runStatusOf, stopReasonSql, runStatusSql]) assert.throws(() => ask("nobody", "started"), /no end vocabulary named nobody/, ask.name);
  assert.throws(() => syncRunSql("model_calls"), /no run source model_calls/);
  for (const requestTraceColumn of ["", "Request", "a b", "a\nb", "a--"]) assert.throws(() => syncRunSql("step_runs", { requestTraceColumn }), /run-outcome: no column/, JSON.stringify(requestTraceColumn));
});

test("a vocabulary without running words gives SQL that has no running case", () => {
  assert.equal(runStatusSql("intelligentUnit", "s.status"), "'stopped'");
  assert.equal(stopReasonSql("intelligentUnit", "s.status"), "(case when s.status = 'accepted' then 'verified' when s.status = 'escalated' then 'needs_decision' when s.status = 'failed' then 'incomplete' else 'unknown' end)");
});

test("the backfill takes no parameters and leaves a run that is already there alone", () => {
  for (const table of ["step_runs", "design_runs"]) {
    const sql = syncRunSql(table, { live: false, ended: "s.reported_at" });
    assert.doesNotMatch(sql, /\$\d/, table);
    assert.match(sql, /on conflict do nothing$/, table);
  }
});

// --- the GitHub App identity -----------------------------------------------

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const NOW = Date.parse("2026-11-14T08:00:00.999Z");

test("the app's JWT is valid for nine minutes from now, within GitHub's limit of ten", () => {
  const claims = JSON.parse(Buffer.from(createAppJwt({ appId: 42, privateKey: pem, now: NOW }).split(".")[1], "base64url").toString());
  const seconds = Math.floor(NOW / 1000);
  assert.deepEqual(claims, { iat: seconds - 60, exp: seconds + 540, iss: "42" });
});

test("a private key that is missing or not a PEM is refused without repeating it", () => {
  for (const value of [undefined, null, 5, "", "  \n"]) assert.throws(() => normalizePrivateKey(value), { message: "GitHub App private key is missing." });
  assert.throws(() => normalizePrivateKey("not-the-key"), { message: "GitHub App private key must be a PEM." });
  assert.equal(normalizePrivateKey(` '${pem.trim()}' `), pem.trim());
});

// Answers each request in turn and keeps what was asked.
function github(...answers) {
  const calls = [];
  return { calls, fetchImpl: async (url, init) => (calls.push(`${init.method} ${url}`), answers[calls.length - 1] ?? assert.fail(`unexpected request ${url}`)) };
}
const mint = (fake, installationId = "5") => mintInstallationToken({ appId: "1", privateKey: pem, installationId, fetchImpl: fake.fetchImpl, now: NOW });

test("no installation token is asked for until the app is known, and an answer without one is refused", async () => {
  for (const [answer, message] of [
    [response({}), "GitHub App identity did not include a slug."],
    [response({ message: "Bad credentials" }, 401), "GitHub GET /app failed (401): Bad credentials"],
  ]) {
    const fake = github(answer);
    await assert.rejects(mint(fake), { message });
    assert.deepEqual(fake.calls, ["GET https://api.github.com/app"]);
  }
  await assert.rejects(mint(github(response({ slug: "factory" }), response({ token: "" }))), { message: "GitHub App installation token was empty." });
});

test("the installation id cannot change which address is called", async () => {
  const fake = github(response({ slug: "factory" }), response({ token: "ghs_x" }));
  assert.deepEqual(await mint(fake, "5/../6?x"), { token: "ghs_x", botLogin: "factory[bot]", slug: "factory" });
  assert.equal(fake.calls[1], "POST https://api.github.com/app/installations/5%2F..%2F6%3Fx/access_tokens");
});

test("a GitHub failure names the request and the status, cuts a long message, and never shows the token", async () => {
  const login = (answer) => fetchAuthenticatedLogin("ghp_secret", github(answer).fetchImpl);
  assert.equal(await login(response({ login: "octo" })), "octo");
  await assert.rejects(login(response({})), { message: "GitHub identity did not include a login." });
  await assert.rejects(login(response("<html>", 502)), { message: "GitHub GET /user failed (502)." });
  await assert.rejects(login(response("", 503, "Unavailable")), { message: "GitHub GET /user failed (503): Unavailable" });
  await assert.rejects(login(response({ message: "x".repeat(500) }, 403)), { message: `GitHub GET /user failed (403): ${"x".repeat(160)}` });
});
