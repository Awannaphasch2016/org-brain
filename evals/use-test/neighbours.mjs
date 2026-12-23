// What arm C* is handed (use-test DESIGN.md, section 2). A script chooses the
// entries, and no person does.
//
//   - On a task that depends on entries: those entries, and two nearest
//     neighbours, two in all for the task. The score of two entries is the
//     share of words they have in common, on the name and the meaning
//     together, without the Avoid and In code lines. The two neighbours are
//     the two highest scores over all the entries the task depends on,
//     leaving those out. Ties go in alphabetical order.
//   - On a control, which depends on no entry: the five entries with the
//     highest share of words in common with the whole page.
//   - The entries are shown in alphabetical order.
//
//   node evals/use-test/neighbours.mjs <glossary> <sheets folder> <tasks folder>
//     prints, as JSON, what each task is handed and, for the controls, each
//     entry's score beside its length, so an effect of length can be seen.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { entryNamed, parseGlossary } from "./glossary.mjs";
import { share, wordSet } from "./words.mjs";

export const NEIGHBOURS = 2;
export const ON_A_CONTROL = 5;

const alphabetical = (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase(), "en");
const ranked = (scored) => scored.sort((a, b) => b.score - a.score || alphabetical(a, b));
const entryWords = (entry) => wordSet(`${entry.name} ${entry.definition}`);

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

/** The entries a control page is handed: [{ name, score, words }], and every entry's score for the measure of length. */
export function forControl(entries, page, count = ON_A_CONTROL) {
  const pageWords = wordSet(page);
  const all = ranked(entries.map((entry) => ({ name: entry.name, score: share(entryWords(entry), pageWords), words: entryWords(entry).size })));
  return { chosen: all.slice(0, count), all };
}

/** Pearson's r between two lists of numbers; null when either does not vary. */
export function correlation(xs, ys) {
  const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
  const mx = mean(xs);
  const my = mean(ys);
  let top = 0;
  let dx = 0;
  let dy = 0;
  for (let index = 0; index < xs.length; index += 1) {
    top += (xs[index] - mx) * (ys[index] - my);
    dx += (xs[index] - mx) ** 2;
    dy += (ys[index] - my) ** 2;
  }
  return dx === 0 || dy === 0 ? null : top / Math.sqrt(dx * dy);
}

/** What every task is handed: { tasks: [{ id, dependsOn, handed, neighbours | control }] }. */
export function handedOver({ glossary, sheets, pages }) {
  const entries = parseGlossary(glossary);
  const tasks = sheets
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id, "en"))
    .map((sheet) => {
      const dependsOn = sheet.depends_on ?? [];
      if (dependsOn.length > 0) {
        const neighbours = nearestNeighbours(entries, dependsOn);
        const handed = [...dependsOn.map((name) => entryNamed(entries, name).name), ...neighbours.map((item) => item.name)].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), "en"));
        return { id: sheet.id, dependsOn, neighbours, byTie: neighbours.filter((item) => item.score === 0).length, handed };
      }
      const page = pages[sheet.id];
      if (page === undefined) throw new Error(`no page for the control ${sheet.id}`);
      const { chosen, all } = forControl(entries, page);
      const round = (value) => (value === null ? null : Math.round(value * 1000) / 1000);
      return {
        id: sheet.id,
        dependsOn,
        control: {
          chosen,
          // Does a longer entry score higher on this page?
          lengthAgainstScore: round(correlation(all.map((item) => item.words), all.map((item) => item.score))),
          meanWordsOfChosen: round(chosen.reduce((sum, item) => sum + item.words, 0) / chosen.length),
          meanWordsOfAll: round(all.reduce((sum, item) => sum + item.words, 0) / all.length),
        },
        handed: chosen.map((item) => item.name).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), "en")),
      };
    });
  return { entries: entries.length, tasks };
}

export function readInputs(glossaryPath, sheetsDir, tasksDir) {
  const sheets = readdirSync(sheetsDir).filter((file) => file.endsWith(".json")).map((file) => JSON.parse(readFileSync(join(sheetsDir, file), "utf8")));
  const pages = Object.fromEntries(readdirSync(tasksDir).filter((file) => file.endsWith(".md")).map((file) => [file.replace(/\.md$/, ""), readFileSync(join(tasksDir, file), "utf8")]));
  return { glossary: readFileSync(glossaryPath, "utf8"), sheets, pages };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [glossaryPath, sheetsDir, tasksDir] = process.argv.slice(2);
  if (!glossaryPath || !sheetsDir || !tasksDir) {
    console.error("usage: node evals/use-test/neighbours.mjs <glossary> <sheets folder> <tasks folder>");
    process.exit(2);
  }
  console.log(JSON.stringify(handedOver(readInputs(glossaryPath, sheetsDir, tasksDir)), null, 2));
}
