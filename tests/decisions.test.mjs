// CD-071 (owner, 21 Dec 2026): decisions move from files to the database, and
// first the database must give every phase agent exactly what the files give
// it today. This is the parity test: the decision files are imported with
// `ob decisions import`, and for every phase agent the decisions the database
// returns (lib/decisions.mjs decisionsForPhase) are the decisions packaged
// from the files (scripts/knowledge-entries.mjs packagedEntries), with the
// same text, byte for byte.
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, test } from "node:test";
import { decisionsForPhase } from "../lib/decisions.mjs";
import { LOAD_KNOWLEDGE } from "../lib/skills/load-knowledge.mjs";
import { loadEntries, packagedEntries } from "../scripts/knowledge-entries.mjs";
import { obDatabases } from "./ob-harness.mjs";

const repoRoot = resolve(import.meta.dirname, "..");
const knowledgeRoot = resolve(repoRoot, "knowledge");
const DIR = resolve(knowledgeRoot, "decisions");

let w;
let scratch;
before(async () => {
  w = await obDatabases();
  scratch = mkdtempSync(join(tmpdir(), "decisions-"));
});
after(async () => {
  await w.close();
  rmSync(scratch, { recursive: true, force: true });
});

const refusedWith = (envelope, code) => {
  assert.equal(envelope.ok, false, `expected a refusal (${code}), got ${JSON.stringify(envelope)}`);
  assert.equal(envelope.error.code, code, envelope.error.message);
};

// What the files give a phase agent: the decision entries packaged for its
// phase, each with its file's text.
async function fromFiles(phase) {
  const { entries } = await loadEntries({ repoRoot, knowledgeRoot, checkPaths: false });
  return packagedEntries(entries, phase)
    .filter((entry) => entry.class === "decision")
    .map((entry) => ({ id: entry.id, path: entry.path, text: readFileSync(resolve(knowledgeRoot, entry.path), "utf8") }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

test("parity: after the import, the database gives every phase agent exactly the decisions the files give it", async () => {
  const out = await w.ob(["decisions", "import", "--dir", DIR]);
  assert.equal(out.ok, true, JSON.stringify(out));
  assert.ok(out.result.imported.length > 60, "every decision file is imported");
  assert.ok(out.result.imported.every((row) => row.version === "first"));

  const phases = [...new Set(Object.values(LOAD_KNOWLEDGE).map((entry) => entry.phase)), null];
  for (const phase of phases) {
    const expected = await fromFiles(phase);
    const actual = await decisionsForPhase(w.writer, phase);
    assert.deepEqual(actual.map((row) => row.id), expected.map((row) => row.id), `the decisions for ${phase ?? "every phase"}`);
    for (let i = 0; i < expected.length; i += 1) {
      assert.equal(actual[i].path, expected[i].path);
      assert.equal(actual[i].text, expected[i].text, `${expected[i].id}'s text for ${phase ?? "every phase"}`);
    }
  }
  // A platform decision never reaches a phase agent, as with the files.
  const platformOnly = (await w.ob(["decisions", "list"])).result.decisions.filter((row) => row.audience === "platform").map((row) => row.id);
  assert.ok(platformOnly.length > 0);
  const delivered = new Set((await decisionsForPhase(w.writer, null)).map((row) => row.id));
  assert.ok(platformOnly.every((id) => !delivered.has(id)));
});

test("importing the same files again adds nothing; a changed file adds a version, and the old one is kept", async () => {
  refusedWith(await w.ob(["decisions", "import", "--dir", DIR]), "unchanged");
  const copy = join(scratch, "changed");
  cpSync(DIR, copy, { recursive: true });
  const file = join(copy, "CD-070.md");
  const before = readFileSync(file, "utf8");
  writeFileSync(file, `${before}\nA line added for the test.\n`);
  const out = await w.ob(["decisions", "import", "--dir", copy]);
  assert.equal(out.ok, true, JSON.stringify(out));
  assert.deepEqual(out.result.imported, [{ id: "CD-070", version: "new" }]);
  const versions = (await w.owner.query("select version, source_text from decision_versions where decision_id = 'CD-070' order by version", [])).rows;
  assert.deepEqual(versions.map((row) => row.version), [1, 2]);
  assert.equal(versions[0].source_text, before);
  const current = (await w.ob(["decisions", "list"])).result.decisions.find((row) => row.id === "CD-070");
  assert.equal(current.version, 2);
  // Back to the files as they are: a third version with the original text.
  assert.deepEqual((await w.ob(["decisions", "import", "--dir", DIR])).result.imported, [{ id: "CD-070", version: "new" }]);
});

test("refused: a decision file named after another id, a dry run writes nothing, and nobody changes or deletes a version", async () => {
  const bad = join(scratch, "bad");
  cpSync(DIR, bad, { recursive: true });
  writeFileSync(join(bad, "CD-999.md"), readFileSync(join(DIR, "CD-001.md"), "utf8"));
  refusedWith(await w.ob(["decisions", "import", "--dir", bad]), "invalid_input");
  refusedWith(await w.ob(["decisions", "import", "--dir", join(scratch, "missing")]), "invalid_input");
  refusedWith(await w.ob(["decisions", "list", "--phase", "nowhere"]), "invalid_input");

  const count = async () => Number((await w.owner.query("select count(*) as n from decision_versions", [])).rows[0].n);
  const n = await count();
  const dry = await w.ob(["decisions", "import", "--dir", join(scratch, "changed"), "--dry-run"]);
  assert.equal(dry.ok, true);
  assert.equal(dry.result.dryRun, true);
  assert.equal(await count(), n);

  await assert.rejects(w.writer.query("update decision_versions set title = 'x'", []));
  await assert.rejects(w.writer.query("delete from decision_versions", []));
  await assert.rejects(w.owner.query("delete from decision_versions", []), /append-only/);
  await assert.rejects(w.owner.query("truncate decisions cascade", []), /append-only/);
});
