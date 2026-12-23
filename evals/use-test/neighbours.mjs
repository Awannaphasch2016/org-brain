// What arm C* is handed (use-test DESIGN.md, section 2). A script chooses the
// entries, and no person does.
//
//   - On a task that depends on entries: those entries, and two nearest
//     neighbours, two in all for the task. The score of two entries is the
//     share of words they have in common, on the name and the meaning
//     together, without the Avoid and In code lines. The two neighbours are
//     the two highest scores over all the entries the task depends on,
//     leaving those out. Ties go in alphabetical order.
//   - On a control, which depends on no entry: five entries drawn at random
//     over all the entries, independently for each control, with the seed
//     in the record (ruled by Ivy, 23 Dec 2026). The share of words with the
//     page was tried first and favoured long entries on all four controls.
//   - The entries are shown in alphabetical order.
//
//   node evals/use-test/neighbours.mjs <glossary> <sheets folder>
//     prints, as JSON, what each task is handed and, for the controls, the
//     length of each drawn entry beside the average length of all entries.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { entryNamed, parseGlossary } from "./glossary.mjs";
import { share, wordSet } from "./words.mjs";

export const NEIGHBOURS = 2;
export const ON_A_CONTROL = 5;
// The seed of the draw for the controls: the date of the task set, as the
// draw of the tasks used. Fixed before anyone saw what it gives.
export const SEED = 20261223;

const alphabetical = (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase(), "en");
const ranked = (scored) => scored.sort((a, b) => b.score - a.score || alphabetical(a, b));
const entryWords = (entry) => wordSet(`${entry.name} ${entry.definition}`);
const round = (value) => Math.round(value * 1000) / 1000;

/** The two nearest neighbours of the entries a task depends on: [{ name, score, nearest }]. */
export function nearestNeighbours(entries, dependsOn, count = NEIGHBOURS) {
  const own = dependsOn.map((name) => {
    const entry = entryNamed(entries, name);
    if (!entry) throw new Error(`the task depends on "${name}", which is no entry of the glossary`);
    return entry;
  });
  const scored = entries
    .filter((entry) => !own.includes(entry))
    .map((entry) => {
      const best = ranked(own.map((mine) => ({ name: mine.name, score: share(entryWords(entry), entryWords(mine)) })))[0];
      return { name: entry.name, score: best.score, nearest: best.name };
    });
  return ranked(scored).slice(0, count);
}

/** A random number source that gives the same numbers for the same seed (mulberry32). */
export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The entries a control is handed: five drawn at random over all the entries,
 * independently for each control. The draw: the entries in alphabetical
 * order are shuffled (Fisher and Yates) with numbers seeded by the first
 * four bytes of the SHA-256 of "<seed>:<control id>", and the first five are
 * taken. [{ name, words }]
 */
export function drawForControl(entries, id, seed = SEED, count = ON_A_CONTROL) {
  const next = seeded(createHash("sha256").update(`${seed}:${id}`).digest().readUInt32BE(0));
  const order = entries.slice().sort(alphabetical);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const other = Math.floor(next() * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  return order.slice(0, count).map((entry) => ({ name: entry.name, words: entryWords(entry).size }));
}

/** What every task is handed: { entries, tasks: [{ id, dependsOn, handed, neighbours | control }] }. */
export function handedOver({ glossary, sheets, seed = SEED }) {
  const entries = parseGlossary(glossary);
  const inOrder = (list) => list.slice().sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), "en"));
  const tasks = sheets
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id, "en"))
    .map((sheet) => {
      const dependsOn = sheet.depends_on ?? [];
      if (dependsOn.length > 0) {
        const neighbours = nearestNeighbours(entries, dependsOn);
        return { id: sheet.id, dependsOn, neighbours, byTie: neighbours.filter((item) => item.score === 0).length, handed: inOrder([...dependsOn.map((name) => entryNamed(entries, name).name), ...neighbours.map((item) => item.name)]) };
      }
      const drawn = drawForControl(entries, sheet.id, seed);
      return {
        id: sheet.id,
        dependsOn,
        control: {
          seed,
          drawn,
          meanWordsOfDrawn: round(drawn.reduce((sum, item) => sum + item.words, 0) / drawn.length),
          meanWordsOfAll: round(entries.reduce((sum, entry) => sum + entryWords(entry).size, 0) / entries.length),
        },
        handed: inOrder(drawn.map((item) => item.name)),
      };
    });
  return { entries: entries.length, tasks };
}

export function readInputs(glossaryPath, sheetsDir) {
  const sheets = readdirSync(sheetsDir).filter((file) => file.endsWith(".json")).map((file) => JSON.parse(readFileSync(join(sheetsDir, file), "utf8")));
  return { glossary: readFileSync(glossaryPath, "utf8"), sheets };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [glossaryPath, sheetsDir] = process.argv.slice(2);
  if (!glossaryPath || !sheetsDir) {
    console.error("usage: node evals/use-test/neighbours.mjs <glossary> <sheets folder>");
    process.exit(2);
  }
  console.log(JSON.stringify(handedOver(readInputs(glossaryPath, sheetsDir)), null, 2));
}
