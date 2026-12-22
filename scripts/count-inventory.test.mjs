import { test } from "node:test";
import assert from "node:assert/strict";
import { COLUMNS, checkInventory, parseCsv, readRows } from "./count-inventory.mjs";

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
