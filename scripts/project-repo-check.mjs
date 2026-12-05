#!/usr/bin/env node
// CD-036: the checks of a project that has its own repository
// (.github/workflows/project-repo-ci.yml). The workflow runs in the
// platform's repository, so none of these scripts is copied into a project's
// repository; this script reports the results onto the project's commit.
//
//   target                 checks the request (TARGET_* from the dispatch
//                          payload) and prints it for GitHub outputs
//   layout <dir> <id>      the `check` check: the repository holds the
//                          project's folder and nothing else
//   start                  shows the three checks as running on the commit
//                          and prints their ids for GitHub outputs
//   report                 finishes those check runs with the jobs' results
//                          and posts the verification comment on the commit's
//                          pull request
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { SUMMARY_TITLE } from "../lib/check-failures.mjs";

const PART = { owner: /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/, repo: /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/, project: /^[a-z0-9][a-z0-9-]*$/, sha: /^[0-9a-f]{40}$/ };

export function readTarget(env = process.env) {
  const target = { owner: env.TARGET_OWNER ?? "", repo: env.TARGET_REPO ?? "", project: env.TARGET_PROJECT ?? "", sha: env.TARGET_SHA ?? "" };
  for (const [key, pattern] of Object.entries(PART)) {
    if (!pattern.test(String(target[key]))) throw new Error(`the request's ${key} is not valid`);
  }
  // A project's repository is named after the project.
  if (target.repo !== target.project) throw new Error("the request's repository is not the project's");
  return target;
}

// What the repository holds besides the project's folder. README.md is
// GitHub's first commit in a repository made when its project was (CD-041).
export function layoutProblems(dir, projectId) {
  const problems = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || (entry.name === "README.md" && entry.isFile())) continue;
    if (entry.name !== "projects") problems.push(entry.name);
  }
  const projects = join(dir, "projects");
  if (!existsSync(join(projects, projectId, "project.yaml"))) problems.push(`projects/${projectId}/project.yaml is missing`);
  else for (const entry of readdirSync(projects, { withFileTypes: true })) if (entry.name !== projectId) problems.push(`projects/${entry.name}`);
  return problems;
}

const LABELS = { check: "Repository layout", project: "Project build and tests", verify: "Browser verification" };

function conclusionOf(result) {
  if (result === "success") return "success";
  if (result === "failure") return "failure";
  return "cancelled";
}

// The check run for one job. failures: what scripts/report-test-failures.mjs
// saved ({ label, total, failed }), or null.
export function checkRunBody({ name, sha, result, runUrl, projectId, failures = null, note = "" }) {
  const conclusion = conclusionOf(result);
  const failed = failures?.failed ?? [];
  const annotations = [];
  const path = `projects/${projectId}/project.yaml`;
  for (const entry of failed.slice(0, 40)) {
    annotations.push({ path, start_line: 1, end_line: 1, annotation_level: "failure", title: `${LABELS[name] ?? name}: ${entry.name}`.slice(0, 250), message: String(entry.error || "failed").slice(0, 2000) });
  }
  if (failed.length) {
    const summary = { schema: 1, label: LABELS[name] ?? name, total: failures.total ?? null, failed };
    let message = JSON.stringify(summary);
    while (message.length > 60000 && summary.failed.length > 1) {
      summary.failed = summary.failed.slice(0, Math.floor(summary.failed.length * 0.8));
      summary.truncated = true;
      message = JSON.stringify(summary);
    }
    annotations.push({ path, start_line: 1, end_line: 1, annotation_level: "failure", title: SUMMARY_TITLE, message });
  }
  const lines = [`${LABELS[name] ?? name}: ${conclusion}.`, note, failed.length ? `${failed.length} failed test${failed.length === 1 ? "" : "s"}.` : "", runUrl ? `Run: ${runUrl}` : ""].filter(Boolean);
  return {
    name,
    head_sha: sha,
    status: "completed",
    conclusion,
    ...(runUrl ? { details_url: runUrl } : {}),
    output: { title: `${LABELS[name] ?? name}: ${conclusion}`, summary: lines.join("\n\n"), annotations },
  };
}

async function github(method, path, body) {
  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: { accept: "application/vnd.github+json", authorization: `Bearer ${process.env.GH_TOKEN}`, "content-type": "application/json", "user-agent": "org-brain", "x-github-api-version": "2022-11-28" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`GitHub ${method} ${path} failed (${response.status}): ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : {};
}

function readJson(path) {
  try {
    return path && existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
  } catch {
    return null;
  }
}

const NAMES = ["check", "project", "verify"];

async function start() {
  const target = readTarget();
  const runUrl = process.env.RUN_URL ?? "";
  for (const name of NAMES) {
    const run = await github("POST", `/repos/${target.owner}/${target.repo}/check-runs`, {
      name,
      head_sha: target.sha,
      status: "in_progress",
      started_at: new Date().toISOString(),
      ...(runUrl ? { details_url: runUrl } : {}),
      output: { title: `${LABELS[name]}: running`, summary: runUrl ? `Run: ${runUrl}` : "Running." },
    });
    console.log(`${name}_id=${run.id}`);
  }
  return 0;
}

async function report() {
  const target = readTarget();
  const runUrl = process.env.RUN_URL ?? "";
  const base = `/repos/${target.owner}/${target.repo}`;
  const jobs = [
    { name: "check", id: process.env.ID_CHECK, result: process.env.RESULT_CHECK, note: readJson(process.env.LAYOUT_JSON)?.problems?.length ? `Not part of the project: ${readJson(process.env.LAYOUT_JSON).problems.join(", ")}` : "" },
    { name: "project", id: process.env.ID_PROJECT, result: process.env.RESULT_PROJECT, failures: readJson(process.env.PROJECT_FAILURES_JSON) },
    { name: "verify", id: process.env.ID_VERIFY, result: process.env.RESULT_VERIFY },
  ];
  // REPORT names the checks this job reports; each is reported as soon as
  // its own job ends, so a quick check is not held back by a slow one.
  const wanted = String(process.env.REPORT ?? NAMES.join(",")).split(",").map((name) => name.trim());
  let failed = false;
  for (const job of jobs.filter((entry) => wanted.includes(entry.name))) {
    try {
      const body = checkRunBody({ ...job, sha: target.sha, runUrl, projectId: target.project });
      const id = /^[0-9]+$/.test(String(job.id ?? "")) ? job.id : null;
      // The run made at the start is finished; without one, a new run is made.
      if (id) await github("PATCH", `${base}/check-runs/${id}`, { ...body, head_sha: undefined, completed_at: new Date().toISOString() });
      else await github("POST", `${base}/check-runs`, body);
      console.log(`${job.name}: reported ${conclusionOf(job.result)}`);
    } catch (error) {
      failed = true;
      console.error(`${job.name}: ${error instanceof Error ? error.message : error}`);
    }
  }
  // The verification result goes on the commit's open pull request, where
  // the agents and the gate card read it (lib/verification-github.mjs).
  const comment = process.env.VERIFICATION_COMMENT;
  if (comment && existsSync(comment)) {
    try {
      const pulls = await github("GET", `${base}/commits/${target.sha}/pulls`);
      const open = (Array.isArray(pulls) ? pulls : []).find((pull) => pull.state === "open" && pull.head?.sha === target.sha);
      if (open) await github("POST", `${base}/issues/${open.number}/comments`, { body: readFileSync(comment, "utf8") });
      else console.log("verification: no open pull request for this commit, so no comment was posted");
    } catch (error) {
      failed = true;
      console.error(`verification comment: ${error instanceof Error ? error.message : error}`);
    }
  }
  return failed ? 1 : 0;
}

async function main([command, ...rest]) {
  if (command === "target") {
    const target = readTarget();
    for (const [key, value] of Object.entries(target)) console.log(`${key}=${value}`);
    return 0;
  }
  if (command === "layout") {
    const [dir, projectId] = rest;
    const problems = layoutProblems(dir, projectId);
    console.log(JSON.stringify({ problems }));
    if (problems.length) console.error(`The repository holds more than projects/${projectId}: ${problems.join(", ")}`);
    return problems.length ? 1 : 0;
  }
  if (command === "start") return start();
  if (command === "report") return report();
  console.error("usage: project-repo-check.mjs target | layout <dir> <project id> | start | report");
  return 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => {
    console.error(`project-repo-check: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  });
}
