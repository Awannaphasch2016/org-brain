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
- **The link half of check 2 and the book half of check 3 are empty today.** A check that reads nothing passes. They are shown to work on the sample, not on the glossary.
- **Check 5's "not found" on the old form is wider than "does not exist".** The 62 names are a column without its table (`person_only`, `rater_kind`), a pattern (`agentctl env-*`, `harness/subagents/*-grader.md`), a value of a set (`platform_agent`, `cli`), a database name (`agent_bus`), a name in another repository (`src/brand/`), or a field of a record (`retireWhen`). None of these can be written in the new form as they stand; each becomes a real name or goes.
- **Check 5 knows a check list, not a value set, on a column.** The form says a column needs an entry when a value set or a check list is tied to it. The database can say which columns have a check list (81). Nothing in the code says which column a value set of `lib/vocabulary.mjs` belongs to, except the words of its description, so the script holds the check lists only.
- **Check 6 is narrower than its sentence.** The lint reads a phrase of two or more words everywhere and "agent (alone)" after a word like "the"; a single avoided word ("task", "session", "token") is read nowhere, because a script cannot tell which meaning is meant. 101 of today's 185 avoided words are of that kind.
- **Check 7 flags a change of meaning only**: the definition, "Is a" and "Differs from". A change to "Avoid", "In code", "From", "Book" or "Tradition" flags nothing (checks 3 to 5 read those lines).
