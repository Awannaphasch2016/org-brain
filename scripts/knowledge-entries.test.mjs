import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { buildIndex, loadEntries, packagedIndex, parseFrontMatter } from "./knowledge-entries.mjs";

function entry(fields, body = "The rule.") {
  const lines = Object.entries(fields).map(([key, value]) => `${key}: ${Array.isArray(value) ? `[${value.join(", ")}]` : value}`);
  return `---\n${lines.join("\n")}\n---\n\n${body}\n`;
}

const STANDARD = {
  id: "STD-GOV-001",
  title: "A person approves every gate",
  class: "standard",
  status: "approved",
  audience: "delivery",
  phases: ["all"],
  sources: ["F-009", "D-1", "lib/gate.mjs"],
  enforcedBy: ["lib/gate.mjs"],
};

async function repo(files) {
  const root = await mkdtemp(join(tmpdir(), "brain-"));
  const all = {
    "projects/example/findings.md": "# Findings\n\n### F-009 A merge skipped the gate\n",
    "lib/gate.mjs": "export {};\n",
    ...files,
  };
  for (const [path, text] of Object.entries(all)) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), text);
  }
  return root;
}

async function load(files) {
  const root = await repo(files);
  try {
    return await loadEntries({ repoRoot: root });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test("front matter parses strings, nulls, and one-line lists", () => {
  const { data, body } = parseFrontMatter("---\nid: L-001\nphases: [tor, srs]\nsupersedes: null\ntitle: \"A: B\"\n---\n\nText\n");
  assert.deepEqual(data, { id: "L-001", phases: ["tor", "srs"], supersedes: null, title: "A: B" });
  assert.equal(body.trim(), "Text");
  assert.throws(() => parseFrontMatter("# no front matter\n"), /front matter/);
  assert.throws(() => parseFrontMatter("---\nid: a\nid: b\n---\n"), /repeats id/);
});

test("valid entries load, and the index is sorted and packaged without platform or proposed entries", async () => {
  const { entries, files } = await load({
    "knowledge/standards/README.md": "# Standards\n",
    "knowledge/standards/governance.md": entry(STANDARD),
    "knowledge/lessons/L-001.md": entry({ id: "L-001", title: "Ask early", class: "lesson", status: "approved", audience: "delivery", phases: ["tor", "srs"], sources: ["F-009", "STD-GOV-001"] }),
    "knowledge/lessons/L-101.md": entry({ id: "L-101", title: "Build each agent", class: "lesson", status: "approved", audience: "platform", phases: [], sources: ["F-009"] }),
    "knowledge/lessons/L-002.md": entry({ id: "L-002", title: "Draft", class: "lesson", status: "proposed", audience: "delivery", phases: ["all"], sources: ["F-009"] }),
  });
  assert.equal(entries.length, 4);
  assert.equal(files.length, 5);
  const index = buildIndex(entries);
  assert.deepEqual(index.entries.map((row) => row.id), ["L-001", "L-002", "L-101", "STD-GOV-001"]);
  assert.deepEqual(buildIndex([...entries].reverse()), index);
  assert.deepEqual(packagedIndex(entries).entries.map((row) => row.id), ["L-001", "STD-GOV-001"]);
});

test("an entry with a missing field, a duplicate id, or a bad path is refused", async () => {
  const { title: _title, ...noTitle } = STANDARD;
  await assert.rejects(load({ "knowledge/standards/a.md": entry(noTitle) }), /needs title/);
  await assert.rejects(
    load({ "knowledge/standards/a.md": entry(STANDARD), "knowledge/standards/b.md": entry(STANDARD) }),
    /STD-GOV-001 is also used/,
  );
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, enforcedBy: ["lib/missing.mjs"] }) }), /enforcedBy path lib\/missing.mjs does not exist/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, enforcedBy: [] }) }), /says what enforces it/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, sources: ["F-099"] }) }), /F-099 is not in any/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, sources: ["L-404"] }) }), /L-404 is not an entry/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, sources: ["whatever"] }) }), /is not an entry id/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, sources: ["MISSING.md"] }) }), /source path MISSING.md does not exist/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, phases: ["deploy"] }) }), /unknown phase deploy/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, author: "x" }) }), /unknown front matter field author/);
  // The knowledge index's optional fields: an owner, a review date and validity dates.
  await load({ "knowledge/standards/a.md": entry({ ...STANDARD, owner: "owner", reviewBy: "2027-06-30", validFrom: "2026-12-20", validUntil: "2027-12-31" }) });
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, owner: "x" }) }), /owner must be "owner" or a Slack user id/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, reviewBy: "soon" }) }), /reviewBy must be a date/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, validFrom: "2027-01-01", validUntil: "2026-01-01" }) }), /validUntil is before validFrom/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry(STANDARD, "") }), /no body/);
});

test("a skill may serve the phase agents or the platform", async () => {
  const skill = { id: "SK-report", title: "Report", class: "skill", status: "approved", audience: "platform", phases: [], sources: ["D-1"] };
  const { entries } = await load({ "knowledge/skills/SK-report.md": entry(skill) });
  assert.equal(entries.find((e) => e.id === "SK-report").audience, "platform");
  await assert.rejects(load({ "knowledge/skills/SK-report.md": entry({ ...skill, phases: ["all"] }) }), /platform entry has no phases/);
});

test("the folder decides the class, the id pattern, and the audience", async () => {
  await assert.rejects(load({ "knowledge/defaults/a.md": entry(STANDARD) }), /does not belong in defaults/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, id: "STD-1" }) }), /does not fit class standard/);
  await assert.rejects(load({ "knowledge/standards/a.md": entry({ ...STANDARD, audience: "platform", phases: [] }) }), /have audience delivery/);
  await assert.rejects(
    load({ "knowledge/engineering/a.md": entry({ ...STANDARD, id: "ENG-001", audience: "platform", phases: ["all"] }) }),
    /platform entry has no phases/,
  );
});

test("a decision has a date and a decider, and supersession is linked both ways", async () => {
  const decision = { id: "CD-001", title: "Source and docs only", class: "decision", status: "approved", audience: "delivery", phases: ["all"], sources: ["D-1"], date: "2026-11-13", decidedBy: "U0CFRUV378D" };
  await assert.rejects(load({ "knowledge/decisions/CD-001.md": entry({ ...decision, date: "13 Nov" }) }), /date: YYYY-MM-DD/);
  await assert.rejects(load({ "knowledge/decisions/CD-001.md": entry({ ...decision, decidedBy: "Anak" }) }), /decidedBy/);
  const older = { ...decision, status: "superseded", supersededBy: "CD-002" };
  const newer = { ...decision, id: "CD-002", title: "Walkthrough links", date: "2026-11-30", supersedes: "CD-001" };
  const { entries } = await load({ "knowledge/decisions/CD-001.md": entry(older), "knowledge/decisions/CD-002.md": entry(newer) });
  assert.equal(entries.length, 2);
  await assert.rejects(
    load({ "knowledge/decisions/CD-001.md": entry(older), "knowledge/decisions/CD-002.md": entry({ ...newer, supersedes: null }) }),
    /CD-002 must say supersedes: CD-001/,
  );
  await assert.rejects(load({ "knowledge/decisions/CD-001.md": entry({ ...decision, supersededBy: "CD-002" }) }), /status must be superseded/);
});

test("a data file in a class folder belongs to exactly one entry", async () => {
  const defaults = { id: "DEF-001", title: "Catalogue", class: "default", status: "approved", audience: "delivery", phases: ["all"], sources: ["D-1"] };
  await assert.rejects(load({ "knowledge/defaults/defaults.json": "{}" }), /must be attached to one entry/);
  const { files } = await load({
    "knowledge/defaults/defaults.json": "{}",
    "knowledge/defaults/catalogue.md": entry({ ...defaults, files: ["defaults.json"] }),
  });
  assert.equal(files.length, 2);
  await assert.rejects(
    load({
      "knowledge/defaults/defaults.json": "{}",
      "knowledge/defaults/a.md": entry({ ...defaults, files: ["defaults.json"] }),
      "knowledge/defaults/b.md": entry({ ...defaults, id: "DEF-002", files: ["defaults.json"] }),
    }),
    /already attached/,
  );
  await assert.rejects(load({ "knowledge/defaults/a.md": entry({ ...defaults, files: ["../standards/x.json"] }) }), /outside defaults/);
});

test("every agent sandbox gets the packaged index, and nothing from projects/, fixtures/, or engineering/", async () => {
  const { readdir, readFile } = await import("node:fs/promises");
  const { existsSync } = await import("node:fs");
  const repoRoot = join(dirname(new URL(import.meta.url).pathname), "..");
  const { entries } = await loadEntries({ repoRoot });
  const { phaseForKnowledge } = await import("../lib/skills/load-knowledge.mjs");
  let agents = 0;
  for (const name of await readdir(join(repoRoot, "agents"))) {
    const root = join(repoRoot, "agents", name, "agent/sandbox/workspace/knowledge");
    if (!existsSync(join(repoRoot, "agents", name, "agent/sandbox/sandbox.ts"))) continue;
    agents += 1;
    assert.ok(existsSync(join(root, "index.json")), `${name}: run pnpm prepare:knowledge first`);
    const expected = packagedIndex(entries, phaseForKnowledge(name));
    assert.deepEqual(JSON.parse(await readFile(join(root, "index.json"), "utf8")), expected, name);
    for (const row of expected.entries) assert.ok(existsSync(join(root, row.path)), `${name} lacks ${row.path}`);
    const kept = new Set(expected.entries.map((row) => row.path));
    for (const folder of ["standards", "decisions", "defaults", "lessons", "design-systems", "skills"]) {
      for (const file of await readdir(join(root, folder)).catch(() => [])) {
        if (file.endsWith(".md")) assert.ok(kept.has(`${folder}/${file}`), `${name} holds ${folder}/${file}, which is not for its phase`);
      }
    }
    for (const banned of ["projects", "fixtures", "engineering"]) assert.ok(!existsSync(join(root, banned)), `${name} holds ${banned}/`);
  }
  assert.ok(agents > 0);
});

test("the standards report lists only standards that no code enforces", async () => {
  const { unenforcedStandards } = await import("./knowledge-report.mjs");
  const index = buildIndex([
    { id: "STD-GOV-001", class: "standard", enforcedBy: ["lib/gate.mjs"] },
    { id: "STD-SEC-001", class: "standard", enforcedBy: "prompt" },
    { id: "L-001", class: "lesson" },
  ]);
  assert.deepEqual(unenforcedStandards(index).map((entry) => entry.id), ["STD-SEC-001"]);
});
