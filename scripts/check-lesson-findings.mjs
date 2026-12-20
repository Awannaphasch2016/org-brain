#!/usr/bin/env node
// CD-061: every finding a lesson cites (F-nnn in its sources) exists. The
// platform's findings are in the database (workflow_findings_current), which
// `pnpm check` and the builds do not reach, so this check runs on its own in
// GitHub (.github/workflows/ci.yml, job lesson-findings), through the read-only
// login FINDINGS_READER_DATABASE_URL. A finding a project's own findings.md
// holds counts too.
//
// node scripts/check-lesson-findings.mjs   prints each missing finding and exits 1 on any.
import { readFile, readdir } from "node:fs/promises";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadEntries } from "./knowledge-entries.mjs";
import { neonConnect } from "../lib/commands/db.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FINDING = /^F-\d{3,}$/;

/** [{ lesson, finding }] for each finding a lesson cites that is in neither place. */
export function missingFindings(lessons, known) {
  const missing = [];
  for (const lesson of lessons) {
    for (const source of lesson.sources) if (FINDING.test(source) && !known.has(source)) missing.push({ lesson: lesson.id, finding: source });
  }
  return missing;
}

async function projectFindings(root) {
  const ids = new Set();
  for (const project of await readdir(join(root, "projects"), { withFileTypes: true }).catch(() => [])) {
    if (!project.isDirectory()) continue;
    const text = await readFile(join(root, "projects", project.name, "findings.md"), "utf8").catch(() => "");
    for (const match of text.matchAll(/^### (F-\d{3,})\b/gm)) ids.add(match[1]);
  }
  return ids;
}

export async function databaseFindings(url, connect = neonConnect) {
  const db = await connect(url);
  return new Set((await db.query("select id from workflow_findings_current", [])).rows.map((row) => row.id));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const url = process.env.FINDINGS_READER_DATABASE_URL;
  if (!url) {
    console.error("FINDINGS_READER_DATABASE_URL is not set: the lessons' findings cannot be checked (CD-061).");
    process.exit(1);
  }
  const { entries } = await loadEntries({ repoRoot: ROOT });
  const lessons = entries.filter((entry) => entry.class === "lesson");
  let known;
  try {
    known = new Set([...(await databaseFindings(url)), ...(await projectFindings(ROOT))]);
  } catch (error) {
    // The message of a connection error can carry the host; never the password.
    console.error(`could not read the findings: ${String(error instanceof Error ? error.message : error).replace(url, "<FINDINGS_READER_DATABASE_URL>")}`);
    process.exit(1);
  }
  const missing = missingFindings(lessons, known);
  for (const { lesson, finding } of missing) console.error(`${lesson} cites ${finding}, which is not a recorded finding. Record it with \`ob findings record\`, or cite the right id.`);
  if (missing.length) process.exit(1);
  console.log(`lesson findings: ${lessons.length} lessons; every finding they cite is recorded (${known.size} findings).`);
}
