import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readRows } from "./count-inventory.mjs";
import { BOOKS, CONFIRMED_PATH, checkConfirmed, codeInventory, conceptMap, confirm, fromByInventory, linkList, linksIn, parseDictionary, passed, report, runChecks, slug } from "./check-dictionary.mjs";

// The sample dictionary: every check passes on it, so one planted defect shows in one check.
const sampleFile = (path) => readFileSync(new URL(`../tests/fixtures/dictionary/${path}`, import.meta.url), "utf8");
const sample = () => ({
  glossary: sampleFile("GLOSSARY.md"),
  books: ["books/1-identity-and-record.md", "books/4-work.md"].map((path) => ({ path, text: sampleFile(path) })),
  inventory: JSON.parse(sampleFile("code-inventory.json")),
  confirmed: JSON.parse(sampleFile(CONFIRMED_PATH)),
});
// The number of findings of each check, as { 1: n, 2: n, 3: n, "3a": n, 4: n, 5: n, 7: n }.
const findings = (input) => Object.fromEntries(runChecks(input).map((result) => [result.number, result.findings.length]));
const messages = (input, number) => runChecks(input).find((result) => result.number === number).findings.map((finding) => finding.message);
const CLEAN = { 1: 0, 2: 0, 3: 0, "3a": 0, 4: 0, 5: 0, 7: 0 };
// The sample with one piece of its dictionary replaced.
const planted = (from, to) => {
  const input = sample();
  assert.ok(input.glossary.includes(from), `the sample holds: ${from}`);
  return { ...input, glossary: input.glossary.replace(from, to) };
};

test("every check passes on the sample dictionary", () => {
  assert.deepEqual(findings(sample()), CLEAN);
});

test("the sample's link lists are what the entries give", () => {
  const dictionary = parseDictionary(sample().glossary);
  assert.deepEqual(dictionary.linkList, linkList(dictionary.entries));
  assert.equal(slug("Suspend / reactivate / retire (an agent identity)"), "suspend--reactivate--retire-an-agent-identity");
});

test("links are read from prose, not from code, and a link with an address in round brackets is another kind", () => {
  assert.deepEqual(linksIn("a [unit of work] and [units][unit of work], not `[code]`"), [
    { label: "unit of work", kind: "entry" },
    { label: "unit of work", kind: "entry" },
  ]);
  assert.deepEqual(linksIn("see [the plan](docs/plan.md)"), [{ label: "the plan", kind: "other" }]);
});

// ---- check 1
test("check 1: a missing labelled line, a value outside its closed list and a broken shape each fail", () => {
  assert.deepEqual(messages(planted("- **From:** new\n\n### Obligation", "\n### Obligation"), 1), ['no "From" line']);
  assert.deepEqual(messages(planted("- **Book:** 1. Identity and record", "- **Book:** 9. Everything else"), 1), ['Book "9. Everything else" is not one of the nine']);
  assert.deepEqual(messages(planted("- **From:** Org Brain, Karant", "- **From:** Org Brain, Somewhere"), 1), ['From "Somewhere" is not one of Karant, SS Automation, Org Brain, new']);
  assert.deepEqual(messages(planted("- **From:** Org Brain, Karant", "- **From:** Karant, Karant"), 1), ['"From" names a project twice']);
});

test("check 1: From is what the inventory's rows give, the keep row's project first", () => {
  const row = (source, fate, entry) => ({ source, term: entry, fate, entry });
  const inventoryRows = [row("Org Brain", "keep", "Obligation"), row("Karant", "merge", "obligation"), row("Research", "merge", "obligation"), row("Karant", "keep", "record"), row("Karant", "keep", "unit of work"), row("Research", "keep", "doer"), row("Karant", "merge", "doer"), row("Org Brain", "drop", "")];
  assert.deepEqual(Object.fromEntries(fromByInventory(inventoryRows)), { obligation: ["Org Brain", "Karant"], record: ["Karant"], "unit of work": ["Karant"], doer: ["new", "Karant"] });
  // The sample's Doer says "new" and Requester has no row at all.
  assert.deepEqual(messages({ ...sample(), inventoryRows }, 1), ['"From" is "new"; the inventory\'s rows give "new, Karant"', "the inventory has no keep row for this entry"]);
  assert.deepEqual(messages({ ...sample(), inventoryRows: [...inventoryRows.slice(0, 5), row("New", "keep", "doer"), row("New", "keep", "requester")] }, 1), []);
  assert.equal(findings(planted("`obligations` (table);", "`obligations` (sheet);"))[1], 1);
  assert.equal(findings(planted("`obligations` (table);", "the obligations table;"))[1], 1);
  assert.equal(findings(planted("[requester], by who: the [doer] does what the [requester] asked for.", "[requester], because it is different."))[1], 1);
  assert.equal(findings(planted("by who: the [requester] asks and the [doer] does.", "by who: one asks and the other does."))[1], 1);
  assert.equal(findings(planted("- **Avoid:** to-do, commitment", "- **Avoid:** to-do, [record]"))[1], 1);
  assert.equal(findings(planted("Something written down that stays as it was written.", "Something written down. It stays. It is never changed."))[1], 1);
  assert.equal(findings(planted("- **Avoid:** worker, assignee\n- **In code:** `units.doer` (column)", "- **In code:** `units.doer` (column)\n- **Avoid:** worker, assignee"))[1], 1);
});

test("check 1: an old-form entry, a group heading and an entry out of alphabetical order fail", () => {
  const old = "### Agents\n\n**Platform agent**:\nA named AI worker.\n_Avoid_: bot\n_In code_: `scripts/agentctl.mjs`.\n";
  const dictionary = parseDictionary(old);
  assert.equal(dictionary.entries.length, 1);
  assert.equal(dictionary.entries[0].form, "old");
  assert.deepEqual(dictionary.groups.map((group) => group.term), ["Agents"]);
  const result = runChecks({ glossary: old, inventory: sample().inventory })[0];
  assert.equal(result.number, 1);
  assert.equal(result.counts["entries with a finding"], 1);
  assert.equal(result.findings.length, 8); // the heading, six labelled lines, and the group heading
  const swapped = sample().glossary.replace("### Record", "### Zebra record");
  assert.ok(messages({ ...sample(), glossary: swapped }, 1).some((message) => message.startsWith("out of alphabetical order")));
});

// ---- check 2
test("check 2: a link to no entry, a link of another kind and a stale link list each fail", () => {
  assert.deepEqual(messages(planted("The one who does a [unit of work].", "The one who does a [piece of work]."), 2), ["[piece of work] leads to no entry"]);
  assert.deepEqual(messages(planted("The one who does a [unit of work].", "The one who does a [unit of work](#unit-of-work)."), 2), ["a link of another kind: [unit of work]"]);
  assert.equal(findings(planted("[doer]: #doer\n", ""))[2], 1);
  const input = sample();
  input.books[1].text = input.books[1].text.replace("a [doer] does it", "a [helper] does it");
  assert.deepEqual(messages(input, 2), ["[helper] leads to no entry", "not linked from its book (4. Work)", "the link list at the foot of the book is missing or not what its links give"]);
});

test("check 2: an entry that its own book does not link to fails, though another book links to it", () => {
  const input = sample();
  input.books = input.books.slice(1);
  assert.deepEqual(messages(input, 2), ["not linked from its book (1. Identity and record)"]);
  assert.equal(runChecks(input).find((result) => result.number === 2).findings[0].entry, "Record");
  // Book 4 now links to the record, and that is not enough: the record's own book is book 1.
  input.books[0].text = input.books[0].text.replace("An [obligation] is", "As a [record], an [obligation] is").replace("[obligation]: ../", "[record]: ../GLOSSARY.md#record\n[obligation]: ../");
  assert.deepEqual(messages(input, 2), ["not linked from its book (1. Identity and record)"]);
});

// ---- check 3a
test("check 3a: the map of concepts is built from the dictionary alone", () => {
  const { nodes, edges, findings: none } = conceptMap(parseDictionary(sample().glossary));
  assert.deepEqual(none, []);
  assert.deepEqual(nodes.map((node) => node.term), ["doer", "obligation", "record", "requester", "unit of work"]);
  assert.deepEqual(nodes[1], { term: "obligation", book: "4. Work", from: ["Org Brain", "Karant"], avoid: ["to-do", "commitment"], inCode: [{ name: "obligations", kind: "table" }, { name: "obligations.state", kind: "column" }, { name: "obligationState", kind: "value set" }, { name: "lib/obligations.mjs", kind: "file" }], root: "record" });
  // Obligation is a unit of work, which is a record; doer is a kind of nothing, so it is its own root.
  assert.deepEqual(nodes.map((node) => node.root), ["doer", "record", "record", "requester", "record"]);
  assert.deepEqual(edges.filter((edge) => edge.from === "obligation"), [
    { from: "obligation", to: "unit of work", kind: "is a" },
    { from: "obligation", to: "unit of work", kind: "differs from", by: "who" },
    { from: "obligation", to: "unit of work", kind: "defined with" },
    { from: "obligation", to: "requester", kind: "defined with" },
  ]);
});

test("check 3a: once the roots are named, a chain that ends anywhere else fails", () => {
  const dictionary = parseDictionary(sample().glossary);
  assert.deepEqual(conceptMap(dictionary, ["record", "doer", "requester"]).findings, []);
  assert.deepEqual(conceptMap(dictionary, ["record"]).findings.map((finding) => `${finding.entry}: ${finding.message}`), ['doer: its "Is a" chain ends at "doer", which is not one of the roots (record)', 'requester: its "Is a" chain ends at "requester", which is not one of the roots (record)']);
  assert.equal(conceptMap(dictionary).counts["different roots (ends of an Is a chain)"], 3);
});

test("check 3a: a labelled value that is neither an entry nor in its closed list keeps the entry off the map", () => {
  assert.deepEqual(messages(planted("- **Is a:** [unit of work]\n- **Differs from:** [unit of work], by who", "- **Is a:** [piece of work]\n- **Differs from:** [unit of work], by who"), "3a"), ['"Is a" names no entry']);
  assert.deepEqual(messages(planted("- **Book:** 1. Identity and record", "- **Book:** 1. Records"), "3a"), ['the book "1. Records" is not one of the nine']);
  assert.deepEqual(messages(planted("[requester], by who: the [doer] does what the [requester] asked for.", "[requester]"), "3a"), ['"Differs from" does not say by what or by who']);
  const old = runChecks({ glossary: "**Platform agent**:\nA named AI worker.\n_Avoid_: bot\n", inventory: sample().inventory }).find((result) => result.number === "3a");
  assert.equal(old.counts["entries that cannot be placed on the map"], 1);
});

test("check 2: a book's contents table may link to the book's own sections, and is held against the headings", () => {
  const book = (change) => {
    const input = sample();
    input.books[1].text = change(input.books[1].text);
    return messages(input, 2);
  };
  assert.deepEqual(book((text) => text), []);
  // A heading is reworded and the table is not.
  assert.deepEqual(book((text) => text.replace("## Asking and doing", "## Asking, then doing")), ['the contents table has no line that reads and leads to the section "Asking, then doing"', "the contents table's line [Asking and doing](#asking-and-doing) is no section of the book"]);
  // A section is added and the table is not.
  assert.deepEqual(book((text) => text.replace("<!-- entry links: start -->", "## Closing\n\nA [doer] closes nothing.\n\n<!-- entry links: start -->")), ['the contents table has no line that reads and leads to the section "Closing"']);
  // The lines are right and in the wrong order.
  const lines = /(\| \[Asking and doing\].*\n)(\| \[What one may not do oneself\].*\n)/;
  assert.deepEqual(book((text) => text.replace(lines, "$2$1")), ["the contents table does not list the sections once each, in the book's order"]);
  // No table at all.
  assert.deepEqual(book((text) => text.replace(lines, "")), ["the book has no contents table under its title"]);
  // A link with an address is still another kind of link anywhere but the contents table.
  assert.deepEqual(book((text) => text.replace("a [doer] does it", "a [doer] does it (see [above](#asking-and-doing))")), ["a link of another kind: [above]"]);
});

// ---- check 3
test("check 3: a definition that links to an entry of a later book fails, and so does a circle", () => {
  const later = planted("Something written down that stays as it was written.", "Something written down about a [unit of work].");
  assert.ok(messages(later, 3).includes(`the definition links to "Unit of work" of a later book (${BOOKS[4]})`));
  assert.ok(messages(later, 3).some((message) => message.startsWith("definitions go round in a circle")));
  const circle = messages(planted("- **Is a:** nothing\n- **Differs from:** nothing", "- **Is a:** [unit of work]\n- **Differs from:** nothing"), 3);
  assert.equal(circle.length, 2);
  assert.equal(circle[0], '"Is a" points to "Unit of work" of a later book (4. Work)');
  assert.match(circle[1], /^"Is a" goes round in a circle: /);
});

// ---- check 4
test("check 4: a term twice, an avoided word that is an entry's term and a name in code claimed twice each fail", () => {
  assert.equal(findings(planted("### Requester", "### Doer"))[4], 1);
  assert.deepEqual(messages(planted("- **Avoid:** ticket, job", "- **Avoid:** ticket, obligation"), 4), ['avoids "obligation", which is the term of the entry "Obligation"']);
  assert.deepEqual(messages(planted("`units.requester` (column)", "`units.doer` (column)"), 4), ["the column units.doer is claimed by 2 entries: Doer; Requester"]);
  // A file, an environment variable or an export may serve several entries.
  assert.equal(findings(planted("`units.requester` (column)", "`units.requester` (column); `lib/obligations.mjs` (file); `OB_KEY` (environment variable); `OBLIGATION_STATES` (export)"))[4], 0);
  assert.equal(findings(planted("- **Avoid:** ticket, job", "- **Avoid:** nothing"))[1], 0);
});

// ---- check 5
test("check 5: a name that is not in the code fails, whatever its kind", () => {
  assert.deepEqual(messages(planted("`lib/obligations.mjs` (file)", "`lib/duties.mjs` (file)"), 5), ["`lib/duties.mjs` (file) is not in the code"]);
  const more = (names) => planted("`lib/obligations.mjs` (file)", `\`lib/obligations.mjs\` (file); ${names}`);
  assert.deepEqual(findings(more("`GET /eve/v1/web/units/:id` (route); `OB_KEY` (environment variable); `OBLIGATION_STATES` (export)")), { ...CLEAN, 7: 3 }); // each new name is a new tie, not yet confirmed
  assert.deepEqual(messages(more("`/web/duties` (route); `DUTY_KEY` (environment variable); `DUTIES` (export); `open_units` (view); `close_unit` (function)"), 5), ["`/web/duties` (route) is not in the code", "`DUTY_KEY` (environment variable) is not in the code", "`DUTIES` (export) is not in the code", "`open_units` (view) is not in the code", "`close_unit` (function) is not in the code"]);
});

test("check 5: a table, view, command, value set or column with a check list that no entry names fails; another column is covered by its table", () => {
  const input = sample();
  const add = (key, ...names) => [...(input.inventory[key] ?? []), ...names];
  input.inventory = { ...input.inventory, tables: add("tables", "platform.claims", "platform.schema_migrations"), views: add("views", "platform.open_claims"), columns: add("columns", "platform.claims.id", "platform.claims.state"), checkedColumns: add("checkedColumns", "platform.claims.state"), commands: add("commands", "ob claims add"), valueSets: add("valueSets", "claimState") };
  assert.deepEqual(messages(input, 5), ["the table platform.claims is named by no entry", "the view platform.open_claims is named by no entry", "the column platform.claims.state is named by no entry", "the command ob claims add is named by no entry", "the value set claimState is named by no entry"]);
});

test("check 5: a table two databases have must be written with its database", () => {
  const input = sample();
  input.inventory = { ...input.inventory, tables: [...input.inventory.tables, "agent_bus.units"] };
  assert.deepEqual(messages(input, 5), ["`units` (table) fits 2 places: platform.units, agent_bus.units"]);
});

// ---- check 7
test("check 7: changing an entry's meaning flags everything tied to it until it is confirmed again", () => {
  const changed = planted("The one who asks for a [unit of work].", "The one who asks for a [unit of work] and pays for it.");
  // Requester is tied to two book sections, its column, and the two entries that link to it.
  assert.deepEqual(findings(changed), { ...CLEAN, 7: 5 });
  assert.ok(messages(changed, 7).every((message) => message.endsWith("was confirmed against an earlier wording")));
  const dictionary = parseDictionary(changed.glossary);
  const one = confirm(dictionary, changed.books, changed.confirmed, "Requester", "entry:doer");
  assert.equal(checkConfirmed(dictionary, changed.books, one).findings.length, 4);
  const all = confirm(dictionary, changed.books, changed.confirmed, "requester");
  assert.equal(checkConfirmed(dictionary, changed.books, all).findings.length, 0);
  assert.throws(() => confirm(dictionary, changed.books, changed.confirmed, "Requester", "entry:record"), /not tied/);
  assert.throws(() => confirm(dictionary, changed.books, changed.confirmed, "Nobody"), /No entry/);
});

test("check 7: a change that is not a change of meaning flags nothing, and a new tie is flagged", () => {
  assert.deepEqual(findings(planted("- **Avoid:** asker, client", "- **Avoid:** asker, client, customer")), CLEAN);
  const input = sample();
  input.books[1].text = input.books[1].text.replace("## What one may not do oneself\n", "## What one may not do oneself\n\nEvery [record] of it stays.\n").replace("[obligation]: ../", "[record]: ../GLOSSARY.md#record\n[obligation]: ../");
  assert.deepEqual(messages(input, 7), ["book:books/4-work.md#what-one-may-not-do-oneself was never confirmed"]);
});

// ---- a check that reads nothing has not passed
const sampleRows = () => readRows([{ path: "inventory-sample.csv", text: sampleFile("inventory-sample.csv") }]).rows;
const notRead = (input) => Object.fromEntries(runChecks(input).map((result) => [result.number, result.notRead]));

test("the sample is read in full by every check, and passes", () => {
  const results = runChecks({ ...sample(), inventoryRows: sampleRows() });
  for (const result of results) assert.deepEqual(result.notRead, [], `check ${result.number}`);
  assert.equal(passed(results), true);
  assert.doesNotMatch(report(results), /could not run/i);
});

test("an empty dictionary has no finding and passes no check", () => {
  const results = runChecks({ glossary: "", books: [], inventory: {}, confirmed: {} });
  for (const result of results) assert.ok(result.notRead.length > 0, `check ${result.number} must say it read nothing`);
  assert.equal(results.filter((result) => result.findings.length > 0).length, 0);
  assert.equal(passed(results), false);
  assert.match(report(results), /check 1 \(form\): 0 findings on what it read\. COULD NOT RUN IN FULL: it read no entry/);
  assert.match(report(results), /could not run in full: check 1, 2, 3, 3a, 4, 5, 7\./);
});

test("each thing a check needs is named when it is missing, and a true zero is not", () => {
  const full = { ...sample(), inventoryRows: sampleRows() };
  assert.deepEqual(notRead({ ...full, inventoryRows: null })[1], ["inventory row to hold the From line against"]);
  assert.deepEqual(notRead({ ...full, books: [] })[2], ["book file"]);
  assert.deepEqual(notRead({ ...full, inventory: {} })[5], ["name in the inventory of the code", "table in the inventory of the code"]);
  // No view in the sample's code, and no finding: a zero that was looked for.
  assert.deepEqual(full.inventory.views, []);
  assert.deepEqual(notRead(full)[5], []);
  // One finding and nothing unread is a failure of the dictionary, not of the reading.
  const broken = runChecks({ ...planted("- **Avoid:** asker, client", "- **Avoid:**"), inventoryRows: sampleRows() });
  assert.equal(passed(broken), false);
  assert.ok(broken.every((result) => result.notRead.length === 0));
});

test("--strict exits 0 on the sample and 1 on a folder with an empty dictionary", () => {
  const script = fileURLToPath(new URL("./check-dictionary.mjs", import.meta.url));
  const run = (dir) => spawnSync(process.execPath, [script, "--dir", fileURLToPath(new URL(dir, import.meta.url)), "--strict"], { encoding: "utf8" });
  assert.equal(run("../tests/fixtures/dictionary").status, 0);
  const empty = run("../tests/fixtures/dictionary-empty");
  assert.equal(empty.status, 1);
  assert.match(empty.stdout, /could not run in full: check 1, 2, 3, 3a, 4, 5, 7\./);
});

// ---- the repository itself
test("the code inventory reads the four schemas, the commands and the value sets", { timeout: 120_000 }, async () => {
  const inventory = await codeInventory();
  for (const table of ["platform.gate_cards", "agent_bus.work_items", "agent_bus.agent_identities", "experiments.experiments", "developer_reports.report_revisions", "platform.agents", "agent_bus.agents"]) assert.ok(inventory.tables.includes(table), table);
  assert.ok(inventory.columns.includes("platform.gate_cards.state"));
  assert.ok(inventory.checkedColumns.includes("platform.gate_cards.state"));
  assert.ok(!inventory.checkedColumns.includes("platform.gate_cards.id"));
  assert.ok(inventory.views.length > 0 && inventory.functions.length > 0);
  assert.ok(inventory.routes.includes("/web/me/keys"));
  assert.ok(inventory.environmentVariables.includes("OB_KEY"));
  assert.ok(inventory.exports.includes("CONTROL_RECORDS"));
  for (const command of ["ob decisions add", "agentctl claim", "agentctl handoff-done"]) assert.ok(inventory.commands.includes(command), command);
  assert.ok(inventory.valueSets.includes("gateCardState"));
  assert.ok(inventory.files.includes("GLOSSARY.md"));
});

// ---- one planted fault for each rule that had none (found by switching each
// rule off in turn and seeing which the tests did not notice, 23 Dec 2026)
const DOER = "### Doer\n\nThe one who does a [unit of work].\n";

test("check 1: an entry with no definition, a label given twice, a label the form does not have, and text after the lines", () => {
  assert.ok(messages(planted(DOER, "### Doer\n"), 1).includes("no definition after the heading"));
  assert.ok(messages(planted("- **Avoid:** worker, assignee\n", "- **Avoid:** worker\n- **Avoid:** assignee\n"), 1).includes('"Avoid" is given 2 times'));
  assert.ok(messages(planted("- **From:** new\n\n### Obligation", "- **From:** new\n- **Mood:** calm\n\n### Obligation"), 1).includes('"Mood" is not a labelled line of the form'));
  assert.ok(messages(planted("- **From:** new\n\n### Obligation", "- **From:** new\n\nA remark that belongs to no line.\n\n### Obligation"), 1).includes("text after the labelled lines"));
});

test("check 1: an Is a line that is neither a link nor the word nothing, and an empty In code or From line", () => {
  assert.ok(messages(planted("- **Is a:** [unit of work]\n- **Differs from:** [unit of work], by who", "- **Is a:** a kind of work\n- **Differs from:** [unit of work], by who"), 1).includes('"Is a" is neither one link nor the word nothing'));
  assert.ok(messages(planted("- **In code:** `units.doer` (column)\n", "- **In code:**\n"), 1).includes('"In code" is empty'));
  assert.ok(messages(planted("- **In code:** `units.doer` (column)\n- **From:** new\n", "- **In code:** `units.doer` (column)\n- **From:**\n"), 1).includes('"From" is empty'));
});

test("check 2: a link that leads to two entries, two entries with one address, and a dictionary with no link list", () => {
  // The same term twice: every link to it leads to two entries.
  const twice = planted("### Record\n", "### Record\n\nA second entry under the same word.\n\n- **Book:** 1. Identity and record\n- **Is a:** nothing\n- **Differs from:** nothing\n- **Avoid:** nothing\n- **In code:** none yet\n- **From:** new\n\n### Record\n");
  assert.ok(messages(twice, 2).some((message) => /^\[record\] leads to 2 entries$/i.test(message)), messages(twice, 2).join(" | "));
  // Two different terms whose headings make the same address.
  const shared = planted("### Requester\n", "### Unit-of-work\n\nA second heading that makes the address of [unit of work].\n\n- **Book:** 4. Work\n- **Is a:** nothing\n- **Differs from:** nothing\n- **Avoid:** nothing\n- **In code:** none yet\n- **From:** new\n\n### Requester\n");
  assert.ok(messages(shared, 2).some((message) => /entries share the address #unit-of-work/.test(message)), messages(shared, 2).join(" | "));
  const input = sample();
  const bare = { ...input, glossary: input.glossary.slice(0, input.glossary.indexOf("<!-- entry links: start -->")) };
  assert.ok(messages(bare, 2).includes("no link list at the foot of the dictionary"));
});

// Three rules of the map that the canary could not see, because their
// message is the helper's only argument (found by Ivy, 23 Dec 2026).
test("check 3a: a From outside its list, a missing Is a line and a name in code with no kind from the closed list", () => {
  assert.ok(messages(planted("- **In code:** `units.doer` (column)\n- **From:** new\n", "- **In code:** `units.doer` (column)\n- **From:** Mars\n"), "3a").includes('"From" is missing or names a project outside its list'));
  assert.ok(messages(planted("- **Is a:** nothing\n- **Differs from:** [requester], by who", "- **Differs from:** [requester], by who"), "3a").includes('no "Is a"'));
  assert.ok(messages(planted("`units.doer` (column)", "`units.doer` (thing)"), "3a").includes('"In code": units.doer has no kind from the closed list'));
});
