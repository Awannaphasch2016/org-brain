import { test } from "node:test";
import assert from "node:assert/strict";
import { COLUMNS, GLOSSARY_COMMIT, LOCAL_SOURCES, checkInventory, parseCsv, readRows, researchRecord, sourceHeadings } from "./count-inventory.mjs";

const HEADER = COLUMNS.join(",");
// A small inventory that is whole for two sources of three and two entries each.
const GOOD = [
  "Org Brain,Obligation,GLOSSARY.md:10,keep,obligation,unit of work,4,,Owed work its requester may not do.,zoe",
  "Org Brain,Run,GLOSSARY.md:20,keep,run,,7,unit,One go of a phase agent.,zoe",
  'Org Brain,Task,GLOSSARY.md:30,drop,,,,,"Nothing uses it, in code or in text.",zoe',
  "Research,UNIT OF WORK,notes/B1.md:9,keep,unit of work,,4,unit,The general word.,zoe",
  "Research,OBLIGATION,notes/B1.md:22,merge,obligation,,,to add,The same concept as Org Brain's entry.,zoe",
];
const HEADINGS = { "Org Brain": ["GLOSSARY.md:10", "GLOSSARY.md:20", "GLOSSARY.md:30"], Research: ["notes/B1.md:9", "notes/B1.md:22"] };
const check = (lines, headings = HEADINGS) => {
  const { rows, problems } = readRows([{ path: "inventory.csv", text: [HEADER, ...lines].join("\n") }]);
  // Only the problems of the two sources this small inventory has.
  return [...problems, ...checkInventory(rows, headings).problems].filter((problem) => !/^(Org Brain|Karant|SS Automation|Research): \d+ different where values/.test(problem));
};
const changed = (index, from, to) => GOOD.map((line, position) => (position === index ? line.replace(from, to) : line));

test("CSV fields may hold commas, quotes and new lines", () => {
  assert.deepEqual(parseCsv('a,"b, ""c""\nd",e\r\nf,,g\n'), [
    ["a", 'b, "c"\nd', "e"],
    ["f", "", "g"],
  ]);
});

test("a whole inventory has no problem", () => {
  assert.deepEqual(check(GOOD), []);
});

test("the count of each source is the number of different where values", () => {
  const { rows } = readRows([{ path: "inventory.csv", text: [HEADER, ...GOOD, "Org Brain,To-do,GLOSSARY.md:30,drop,,,,,A second term under the same heading.,zoe"].join("\n") }]);
  const { counts, problems } = checkInventory(rows);
  assert.deepEqual(counts.sources["Org Brain"], { where: 3, expected: 57, rows: 4 });
  assert.ok(problems.includes("Org Brain: 3 different where values, not 57"));
  assert.ok(problems.includes("Karant: 0 different where values, not 248"));
  assert.equal(counts.entries, 3);
});

test("a heading with no row, and a row that points at no heading, are problems", () => {
  assert.deepEqual(check(GOOD.slice(0, 2).concat(GOOD.slice(3))), ["Org Brain: the heading at GLOSSARY.md:30 has no row"]);
  assert.deepEqual(check(changed(1, "GLOSSARY.md:20", "GLOSSARY.md:21")), ["Org Brain: the heading at GLOSSARY.md:20 has no row", "Org Brain: GLOSSARY.md:21 is not the line of a heading"]);
});

test("a source, fate or ruling outside its list is a problem", () => {
  assert.equal(check(changed(2, "Org Brain,Task", "Orgbrain,Task"), {}).length, 1);
  assert.deepEqual(check(changed(2, ",drop,", ",retire,")), ['inventory.csv row 4: the fate "retire" is not one of keep, merge, local, drop']);
  assert.deepEqual(check(changed(1, ",unit,", ",units,")), ['inventory.csv row 3: the ruling "units" is not a card of the rulings page or "to add"']);
  assert.deepEqual(check(changed(1, ",unit,", ",wait,")), []);
  assert.deepEqual(check(changed(1, ",unit,", ",rule,")), []);
});

test("an entry has exactly one keep row, and a merge row and an is_a name a keep row", () => {
  assert.deepEqual(check(changed(4, ",merge,obligation,,,", ",keep,obligation,,4,")), ['the entry "obligation" has 2 keep rows: inventory.csv row 2; inventory.csv row 6']);
  assert.deepEqual(check(changed(4, ",merge,obligation,", ",merge,duty,")), ['inventory.csv row 6: merges into "duty", which has no keep row']);
  assert.deepEqual(check(changed(0, ",unit of work,4", ",piece of work,4")), ['inventory.csv row 2: is a "piece of work", which has no keep row']);
});

test("a keep row needs a book, every row a reason, and a drop row names no entry", () => {
  assert.deepEqual(check(changed(1, ",run,,7,", ",run,,9,")), ['inventory.csv row 3: a keep row with the book "9", not 0 to 8']);
  assert.deepEqual(check(changed(1, "One go of a phase agent.", "")), ["inventory.csv row 3: no reason"]);
  assert.deepEqual(check(changed(2, ",drop,,", ",drop,run,")), ['inventory.csv row 4: a drop row names the entry "run"']);
  assert.deepEqual(check(changed(1, ",zoe", ",zoe,extra")), ["inventory.csv row 3: 11 fields, not 10", "Org Brain: the heading at GLOSSARY.md:20 has no row"]);
});

// ---- reading the headings at a named commit

const TAG_COMMIT = "a".repeat(40);
const RECORD = { kind: "tag", name: "research-2026-12", commit: TAG_COMMIT };
const BRANCH = { kind: "branch", name: "research/record", commit: TAG_COMMIT };
const NOTE = "# Notes\n\n#### FIRST\ntext\n\n#### SECOND\n";
const GLOSSARY = "# Org Brain\n\n**Platform agent**:\nA named AI worker.\n";
// A stand-in for git: the commits it has (commit -> file -> text), its tags, and whether the copy is shallow.
// tags and branches are given by their full ref ("refs/remotes/origin/x"); a bare name is a tag.
const fakeGit = ({ commits = {}, tags = {}, shallow = false }) => (...args) => {
  if (args[0] === "rev-parse" && args[1] === "--is-shallow-repository") return String(shallow);
  if (args[0] === "rev-parse") {
    const ref = args.at(-1).replace(/\^\{commit\}$/, "");
    return tags[ref] ?? tags[ref.replace(/^refs\/tags\//, "")] ?? null;
  }
  const [commit, file] = args[1].split(":");
  return commits[commit]?.[file] ?? null;
};
const notes = Object.fromEntries(LOCAL_SOURCES.Research.files.map((file) => [file, NOTE]));
const whole = { [GLOSSARY_COMMIT]: { "GLOSSARY.md": GLOSSARY }, [TAG_COMMIT]: notes };

test("INVENTORY.md names the research record by its tag and its commit", () => {
  assert.deepEqual(researchRecord(`Research record: tag \`research-2026-12\` at commit \`${TAG_COMMIT}\`.`), RECORD);
  assert.equal(researchRecord("Research record: tag `research-2026-12` at commit `abc1234`."), null); // a short id can come to name two commits
  assert.deepEqual(researchRecord(`Research record: branch \`research/record\` at commit \`${TAG_COMMIT}\``), BRANCH);
  assert.equal(researchRecord("no such line"), null);
});

test("the headings are read at the named commits, not from the working tree", () => {
  const { headings, problems, notes: said } = sourceHeadings({ record: RECORD, git: fakeGit({ commits: whole, tags: { "research-2026-12": TAG_COMMIT } }) });
  assert.deepEqual(problems, []);
  assert.deepEqual(said, []);
  assert.deepEqual(headings["Org Brain"], ["GLOSSARY.md:3"]);
  assert.equal(headings.Research.length, 8);
  assert.equal(headings.Research[0], "research/foundation-2026-12/notes/B1-work.md:3");
});

test("a tag that is missing, or that points at another commit, is a problem", () => {
  const missing = sourceHeadings({ record: RECORD, git: fakeGit({ commits: whole }) });
  assert.deepEqual(missing.problems, ["Research: the tag research-2026-12 is missing; INVENTORY.md says it stands at commit aaaaaaa"]);
  const moved = sourceHeadings({ record: RECORD, git: fakeGit({ commits: whole, tags: { "research-2026-12": "b".repeat(40) } }) });
  assert.deepEqual(moved.problems, ["Research: the tag research-2026-12 points at bbbbbbb, not at aaaaaaa as INVENTORY.md says"]);
  assert.equal(moved.headings.Research.length, 8); // still read at the commit INVENTORY.md names
});

test("in a shallow copy without the commits the script says it could only count, and neither passes silently nor fails", () => {
  const { headings, problems, notes: said } = sourceHeadings({ record: RECORD, git: fakeGit({ shallow: true }) });
  assert.deepEqual(problems, []);
  assert.deepEqual(headings, {});
  assert.equal(said.length, 3);
  assert.match(said[0], /^Org Brain: could only count\. Commit 9ecfaeb is not in this copy of the repository \(a shallow copy\)/);
  assert.match(said[1], /^Research: the tag research-2026-12 is not in this shallow copy/);
  assert.match(said[2], /^Research: could only count/);
});

test("with no tag named, the notes are read from the working tree, and their absence is a problem", () => {
  const here = sourceHeadings({ git: fakeGit({ commits: whole }), workingFile: (file) => notes[file] ?? null });
  assert.equal(here.headings.Research.length, 8);
  assert.deepEqual(here.problems, []);
  const gone = sourceHeadings({ git: fakeGit({ commits: whole }) });
  assert.deepEqual(gone.problems, ["Research: the research notes are not in the working tree and INVENTORY.md names no branch or tag for the research record"]);
  assert.equal(gone.headings.Research, undefined);
});

test("a branch keeps the research record as a tag does: fetched or local, missing or moved", () => {
  const fetched = sourceHeadings({ record: BRANCH, git: fakeGit({ commits: whole, tags: { "refs/remotes/origin/research/record": TAG_COMMIT } }) });
  assert.deepEqual([fetched.problems, fetched.notes, fetched.headings.Research.length], [[], [], 8]);
  const local = sourceHeadings({ record: BRANCH, git: fakeGit({ commits: whole, tags: { "refs/heads/research/record": TAG_COMMIT } }) });
  assert.deepEqual(local.problems, []);
  const missing = sourceHeadings({ record: BRANCH, git: fakeGit({ commits: whole }) });
  assert.deepEqual(missing.problems, ["Research: the branch research/record is missing; INVENTORY.md says it stands at commit aaaaaaa"]);
  const moved = sourceHeadings({ record: BRANCH, git: fakeGit({ commits: whole, tags: { "refs/remotes/origin/research/record": "c".repeat(40) } }) });
  assert.deepEqual(moved.problems, ["Research: the branch research/record points at ccccccc, not at aaaaaaa as INVENTORY.md says"]);
  const shallow = sourceHeadings({ record: BRANCH, git: fakeGit({ shallow: true }) });
  assert.deepEqual(shallow.problems, []);
  assert.match(shallow.notes[1], /^Research: the branch research\/record is not in this shallow copy/);
});

test("in a whole copy, a source that cannot be read or holds no heading is a problem, not a note", () => {
  const missing = sourceHeadings({ record: RECORD, git: fakeGit({ tags: { "research-2026-12": RECORD.commit } }) });
  assert.deepEqual(missing.notes, []);
  assert.match(missing.problems.join("\n"), /Org Brain: could not be read\. Commit 9ecfaeb is not in this copy/);
  assert.match(missing.problems.join("\n"), /Research: could not be read/);
  const blank = sourceHeadings({ record: null, git: fakeGit({ commits: { [GLOSSARY_COMMIT]: { "GLOSSARY.md": "# Glossary\n" } } }), workingFile: () => "no heading here\n" });
  assert.match(blank.problems.join("\n"), /Org Brain: was read and holds no heading/);
  assert.match(blank.problems.join("\n"), /Research: was read and holds no heading/);
});
