# Baseline of the dictionary checks (milestone 0)

Measured by Hugo on 22 Dec 2026, on branch `hugo/vocab-m0-checks`, on top of `zoe/vocab-m0-research` at commit `72cc79f`, so against the form as it stands after the three of us answered each other on issue 733. `GLOSSARY.md` is unchanged from `main`.

These are today's numbers. Nothing here fails `pnpm check`: the scripts report only.

## How to measure again

| What | Command |
|---|---|
| Checks 1 to 5, 3a and 7, the counts | `node scripts/check-dictionary.mjs` |
| The same, with every finding listed | `node scripts/check-dictionary.mjs --list` |
| Check 6 | `node scripts/lint-vocabulary.mjs --older` |
| The map of concepts, as JSON | `node scripts/check-dictionary.mjs --map` |
| The inventory | `node scripts/count-inventory.mjs` |
| The sample on which every check passes | `node scripts/check-dictionary.mjs --dir tests/fixtures/dictionary --strict` |

To see a check fail, plant a defect in `tests/fixtures/dictionary/` and run the last command: it exits 1 and `--list` names the finding.

## Today's numbers

Today's glossary has 57 entries, all in the old form (a bold line, then `_Avoid_:` and `_In code_:` lines). The script reads that form too, so checks 4, 5 and 7 measure something real today, not only "57 of 57 fail".

| Check | What it holds | Findings today | What the number is made of |
|---|---|---|---|
| 1 | Every entry has a heading and every labelled line, with values from the closed lists | 405 | 57 of 57 entries fail: each has no heading and none of the six labelled lines (57 x 7 = 399). 6 level 3 headings are groups, not entries (Agents, People and runs, Status words, Design, Knowledge, Work topics). |
| 2 | Every link leads to exactly one entry, and every entry is linked from the book its Book line names | 57 | 57 of 57 entries have no book to be linked from, and there are 0 book files of 10. There are 0 links, so the first half of the check reads nothing yet. The old form marks another entry in bold: 70 such references, of which 3 name no entry as written (the plurals "platform agents", "delegate agents", "subagents"). |
| 3 | No definition and no "Is a" points to an entry of a later book, and neither forms a circle | 4 | 57 of 57 entries have no book, so no link can be placed in a book yet. The 4 findings are circles among today's definitions, read from the bold references: control record and acted-for record; acted-for record and command; run and request trace id; knowledge record and decision record. |
| 3a | The map of concepts is built from `GLOSSARY.md` alone | 228 | 57 of 57 entries cannot be placed on the map: each has no book, no "Is a", no "Differs from" and no "From" (57 x 4). What can be built today is 57 nodes and 67 "defined with" edges, from the bold references. |
| 4 | No term twice; no avoided word that is another entry's term; no table, view, column, function, command, route or value set claimed by two entries (a file may serve several) | 15 | 0 terms twice. 8 avoided words that are another entry's term (resume, retire, put to rest, suspend, grader, subagent, calibrate, decision), of 203 avoided words. 7 names claimed by more than one entry, of 146 names that are not files: the tables `acted_for_records`, `runs`, `run_events`, `model_calls`, `grader_calibrations` and `calibration_verdicts`, and the database name `agent_bus`. The old form gives no kinds, so a name that is a tracked file is taken as a file. |
| 5 | Every name under "In code" exists; every table, view, command and value set is named by some entry, and so is every column a check list is tied to | 278 | 62 of 224 names under "In code" are found as no kind. Named by no entry: 53 of 90 tables (91 less `schema_migrations`, which needs none), 8 of 12 views, 80 of 81 columns with a check list, 50 of 76 commands, 25 of 29 value sets. |
| 6 | No avoided word anywhere outside `GLOSSARY.md` and `research/` | 1,797 | 1,407 avoided words and 390 status words no set declares, in 1,099 files (the 1,097 of the plan and the two scripts of this branch). The lint reads 84 of the glossary's 185 avoided words; it does not read the other 101 (see "What the numbers do not say"). |
| 7 | A changed entry flags everything tied to it until confirmed again | 290 | 290 ties from an entry to a dependent, on 56 of 57 entries, none confirmed: there is no confirmation file yet. 67 are other entries (the 70 bold references less the 3 that name no entry), 223 are names in code, 0 are book sections. |

### What the code holds (the other side of check 5)

Read from the four schemas as a database builds them in memory, the command lists, `lib/vocabulary.mjs` and the text of the modules:

| Kind | Count | Where it is read from |
|---|---|---|
| Tables | 91 | platform 62 (`lib/platform-schema.mjs`), agent bus 14 (`docs/agent-bus/schema.sql`, and the two that `scripts/agent-identity.mjs` makes), experiments 12 (`experiments/schema.sql`), developer reports 3 (`docs/reporting-standard/sql/developer_reports.sql`) |
| Views | 12 | platform 3, agent bus 2, experiments 7 |
| Columns | 912, of which 81 have a check list | the same four schemas: platform 58, agent bus 12, experiments 11 with a check list |
| Functions | 68 | the same four schemas |
| Commands | 76 | ob 25 (`lib/commands/index.mjs`), agentctl 51 (`scripts/agentctl.mjs`) |
| Value sets | 29 | `lib/vocabulary.mjs` |
| Routes, environment variables, exports | 64, 105 and 2,239 | the text of the modules under `lib/`, `scripts/`, `agents/` and `api/`, tests left out. There is no list of these in the code, so for these three kinds "exists" means "is written somewhere in the code". |

### The inventory

`node scripts/count-inventory.mjs` reads every `inventory*.csv` beside `INVENTORY.md`. On this branch there is one, `inventory-orgbrain-research.csv`; the Karant and SS Automation rows are in `inventory-karant-ss.csv` on branch `ivy/vocab-m0-inventory` (commit `492b5dd`). Run over both files together:

| Source | Entries with a row | Rows | How it is held |
|---|---|---|---|
| Org Brain | 57 of 57 | 57 | each `where` compared with the headings of `GLOSSARY.md` at commit `9ecfaeb` |
| Research | 108 of 108 | 119 | each `where` compared with the headings of the four notes |
| Karant | 248 of 248 | 249 | counted only: the source is in another repository |
| SS Automation | 49 of 49 | 49 | counted only: the source is in another repository |
| New | no fixed number | 12 | |

486 rows, 122 entries with a keep row, 106 rows waiting for a ruling; fates keep 122, merge 75, local 258, drop 31. **Problems: 0, exit 0.** On this branch alone, with one file, it reports the Karant and SS Automation rows as missing and exits 1.

The research notes are not on `main`. `INVENTORY.md` carries the line "Research record: branch `<branch>` at commit `<the full commit id>`" (a tag may stand in place of the branch). The script reads the research notes at that commit, and a branch or tag that is missing, or whose head is another commit, is a problem. In a shallow copy that does not hold the commit, it says that it could only count.

## What the numbers do not say

- **Check 1 on the old form is a fixed count**, not a measure of quality: every old-form entry gets the same seven findings.
- **Routes, environment variables and exports are held loosely.** The code has no list of them; the script finds them by reading the modules' text.
- **A check that reads nothing no longer passes** (since 22 Dec 2026, gap C7 of the merged gap list). Each check names what it must read: entries; links and book files (check 2); links between two entries that both have a book (check 3); the inventory of the code (check 5); ties (check 7); inventory rows to hold "From" against (check 1). When one of these is empty, the check prints "COULD NOT RUN IN FULL" with what it did not read, and `--strict` exits 1. A zero that was looked for stays a zero: the sample has no view and check 5 still passes. At milestone 0 the link half of check 2 and the book half of check 3 were empty and passed in silence; on today's glossary with book 1 every check reads something.
- **Check 5's "not found" on the old form is wider than "does not exist".** The 62 names are a column without its table (`person_only`, `rater_kind`), a pattern (`agentctl env-*`, `harness/subagents/*-grader.md`), a value of a set (`platform_agent`, `cli`), a database name (`agent_bus`), a name in another repository (`src/brand/`), or a field of a record (`retireWhen`). None of these can be written in the new form as they stand; each becomes a real name or goes.
- **Check 5 knows a check list, not a value set, on a column.** The form says a column needs an entry when a value set or a check list is tied to it. The database can say which columns have a check list (81). Nothing in the code says which column a value set of `lib/vocabulary.mjs` belongs to, except the words of its description, so the script holds the check lists only.
- **Check 6 is narrower than its sentence.** The lint reads a phrase of two or more words everywhere and "agent (alone)" after a word like "the"; a single avoided word ("task", "session", "token") is read nowhere, because a script cannot tell which meaning is meant. 101 of today's 185 avoided words are of that kind.
- **Check 7 flags a change of meaning only**: the definition, "Is a" and "Differs from". A change to "Avoid", "In code", "From", "Book" or "Tradition" flags nothing (checks 3 to 5 read those lines).

## Milestone 1: book 1 and its seven entries (22 Dec 2026)

Measured on `zoe/vocab-m1` at commit `2a462fe` (book 1 after its fifth reader). `GLOSSARY.md` now holds 64 entries: the 57 in the old form, untouched, and 7 in the new form (entity, identity, person, projection, record, statement, status). There is 1 book file of 10, `books/1-identity-and-record.md`.

### The seven new entries and the book

| Check | Findings on the seven entries and book 1 | What was read |
|---|---|---|
| 1 form | 0 | Every labelled line once and in order, values from the closed lists, alphabetical. Each "From" line is what the inventory's rows give. |
| 2 links | 0 | 53 links, each leading to exactly one entry; each of the seven is linked from book 1; both link lists are what the entries give; the book's contents table lists its 9 sections once each, in order, each line reading and leading to its section. |
| 3 order | 0 | 14 links between entries of book 1; no circle among the seven. |
| 3a map | 0 | All seven are placed. Their "Is a" chains end at 4 roots: entity (entity, identity), person, projection (projection, status), record (record, statement). |
| 4 one entry | 0 | 12 avoided words, none another entry's term. |
| 5 in code | 0 | 2 names: `users` (table) and `lib/vocabulary.mjs` (file); the other entries say `none yet`. |
| 6 lint | 0 on new lines | The seven entries add 11 avoided words to the 185; all are single words, so the lint holds none of them. |
| 7 confirmed | 47 | 47 ties from the seven entries (32 book sections, 13 entries, 2 names in code), none confirmed. Whoever read each dependent against the entry confirms it with `--confirm`; the script cannot do that for them. |

### The whole glossary, for comparison with the table above

| Check | Milestone 0 | Now | Why it moved |
|---|---|---|---|
| 1 | 405 | 405 | The 57 old-form entries and 6 group headings are as they were. |
| 2 | 57 | 57 | The same 57 have no book. |
| 3 | 4 | 4 | The same four circles among old definitions. |
| 3a | 228 | 228 | The same 57 cannot be placed. |
| 4 | 15 | 15 | |
| 5 | 278 | 277 | `users` is now named by Person: 52 of 90 tables are named by no entry. |
| 6 | 1,797 | 1,797 | The lint reads 196 avoided words and still holds 84. |
| 7 | 290 | 337 | The 47 new ties. |

### What these numbers do not say

- **Zero findings on seven entries says the form can be written and checked. It does not say the entries are right.** Whether "entity" is the right word, or whether a definition is plain English, is the editor's and the reader's judgment.
- **The roots are not yet a closed list in the script.** The form does not name them yet, so check 3a prints each entry's root and fails on none.
- **"From" is held against the inventory only while the inventory is in the repository** (until milestone 9).
- **The old form and the new form live in one file.** The 6 group headings stay findings of check 1 until milestone 3 moves every entry.

## The two follow-ups on the checks (23 Dec 2026)

Both were owed since pull request 741 (gap C7 of the merged gap list).

### One planted fault for every rule of the dictionary check

A rule here is each place `scripts/check-dictionary.mjs` records a finding: 54 places.

- **How it was measured.** `node scripts/canary-dictionary.mjs` switches off one rule at a time in a copy of the check and runs the check's own tests on the copy. A rule whose removal no test notices has no planted fault.
- **First run, before any repair: 36 of 46 noticed.** The ten that no test noticed: an entry with no definition; a label given twice; a label the form does not have; text after the labelled lines; an "Is a" line that is neither a link nor "nothing"; an empty "In code" line; an empty "From" line; a link that leads to two entries; two entries with one address; a dictionary with no link list.
- **After the first repair: 46 of 46, which was wrong.** The canary then found a rule only where its message was written as a plain string. Ivy counted the recording calls herself and found 54 rules: the canary had not seen 8, and 3 of those 8 had no planted fault (a "From" outside its list, a missing "Is a" or "Differs from" line, and a name in code with no kind from the closed list, all in the map of concepts).
- **Now: 54 of 54 noticed.** The canary finds a rule by its recording call, whatever the message is made of, and stops with an error if it finds fewer rules than a plain count of those calls. The helpers that record a finding are read from the check itself, so a new one is not missed (Ivy showed that a helper under a new name was). Each of the 13 rules that had no planted fault now has one in the sample dictionary.
- **The record.** `docs/vocabulary-stage/CANARY.json` holds the time of the run, the commit, the version of the check's file and each rule with the test that noticed it. It is written by `--write` and never by hand, so the date a rule was last seen failing is a run's own.
- **What this does not say.** That a test notices a rule's removal shows the rule is exercised by a planted fault. It does not show the rule is the right rule, and it does not cover check 6 (the vocabulary lint) or `scripts/count-inventory.mjs`, which have their own tests and no canary yet. The canary is not part of `pnpm check`: it takes about a minute.

### Which other checks of `pnpm check` pass when they read nothing

Tried on 23 Dec 2026 at `main` `8b5fa28`, by calling each check's own functions with an empty repository or an empty list of files.

| Check | On nothing | How it was tried |
|---|---|---|
| Vocabulary lint | **Fails**, since pull request 739 | A glossary with no avoided word exits 1 |
| Dictionary checks | **Say "could not run"**, since pull request 741 | An empty sample folder; `--strict` exits 1 |
| Inventory count | **Fails**, since pull request 742 | A file with no rows; a source that cannot be read |
| `check-knowledge.mjs` | **Passes.** No records and no code give "records ok, citations ok, owner ok" | `checkKnowledge()` on an empty repository returned no problem in any of its three parts |
| `check-derivatives.mjs`, the three parts that read files | **Pass.** An empty list of files gives no finding | `checkStepLists`, `checkStateTransitionDocuments` and `checkDeclarations` with no files |
| `check-derivatives.mjs`, as a whole | Stops with an error when `lib/phases.mjs` is missing | `checkDerivatives()` on an empty repository |
| `check-database-copies.mjs` | **Fails today, by accident.** With no files it finds no copy, but its list of files allowed to stay then names files that are gone, which is a failure. That list only shrinks; once it is empty the check passes on nothing | `findCopies([])` and `staleGrandfathered([])` |
| `generate-vocabulary.mjs --check` | Fails: a missing generated file differs from what is expected | Read from its code, not run |
| `verify-knowledge.mjs`, `prepare-harness.mjs --check` | **Not tried** | Each is tied to the repository's own folders and takes no other root |

So three parts of `pnpm check` pass on nothing today: the knowledge check and the file-reading parts of the derivatives check; and the database-copies check will, once its list is empty. None is repaired here: they are outside the vocabulary stage, and this is the report that was asked for.
