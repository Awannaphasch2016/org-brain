# Baseline of the dictionary checks (milestone 0)

Measured by Hugo on 22 Dec 2026, on branch `hugo/vocab-m0-checks`, on top of `zoe/vocab-m0-research` at commit `cd2a49d`, so against the form as corrected after Ivy's first review. `GLOSSARY.md` is unchanged from `main`.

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
| 2 | Every link leads to exactly one entry, and every entry is linked from at least one book | 57 | 57 of 57 entries are linked from no book: there are 0 book files of 9. There are 0 links, so the first half of the check reads nothing yet. The old form marks another entry in bold: 70 such references, of which 3 name no entry as written (the plurals "platform agents", "delegate agents", "subagents"). |
| 3 | No definition links to an entry of a later book, and the links between definitions form no circle | 4 | 57 of 57 entries have no book, so no link can be placed in a book yet. The 4 findings are circles among today's definitions, read from the bold references: control record and acted-for record; acted-for record and command; run and request trace id; knowledge record and decision record. |
| 3a | The map of concepts is built from `GLOSSARY.md` alone | 228 | 57 of 57 entries cannot be placed on the map: each has no book, no "Is a", no "Differs from" and no "From" (57 x 4). What can be built today is 57 nodes and 67 "defined with" edges, from the bold references. |
| 4 | One entry per concept | 25 | 0 terms twice. 8 avoided words that are another entry's term (resume, retire, put to rest, suspend, grader, subagent, calibrate, decision), of 203 avoided words. 17 names in code claimed by more than one entry, of 203 different names. |
| 5 | Every name under "In code" exists; every table, column, command and value set is named by some entry | 1,088 | 98 of 224 names under "In code" are not found as a file, table, column, command or value set. Named by no entry: 50 of 86 tables, 865 of 869 columns, 50 of 76 commands, 25 of 29 value sets. |
| 6 | No avoided word anywhere outside `GLOSSARY.md` and `research/` | 1,797 | 1,407 avoided words and 390 status words no set declares, in 1,099 files (the 1,097 of the plan and the two scripts of this branch). The lint reads 84 of the glossary's 185 avoided words; it does not read the other 101 (see "What the numbers do not say"). |
| 7 | A changed entry flags everything tied to it until confirmed again | 290 | 290 ties from an entry to a dependent, on 56 of 57 entries, none confirmed: there is no confirmation file yet. 67 are other entries (the 70 bold references less the 3 that name no entry), 223 are names in code, 0 are book sections. |

### What the code holds (the other side of check 5)

Read from the schemas as a database builds them in memory, the command lists and `lib/vocabulary.mjs`:

| Kind | Count | Where it is read from |
|---|---|---|
| Tables | 86 | platform 62 (`lib/platform-schema.mjs`), agent bus 12 (`docs/agent-bus/schema.sql`), experiments 12 (`experiments/schema.sql`) |
| Columns | 869 | the same three schemas |
| Commands | 76 | ob 25 (`lib/commands/index.mjs`), agentctl 51 (`scripts/agentctl.mjs`) |
| Value sets | 29 | `lib/vocabulary.mjs` (the plan says 30; the file has 29) |

### The inventory

`node scripts/count-inventory.mjs` on the one file there is today, `inventory-orgbrain-research.csv`: 188 rows, 89 entries with a keep row, 76 rows waiting for a ruling; fates keep 89, merge 54, drop 45.

| Source | Entries with a row | Rows |
|---|---|---|
| Org Brain | 57 of 57, and each `where` is the line of a heading in `GLOSSARY.md` | 57 |
| Research | 108 of 108, and each `where` is the line of a heading in the notes | 119 |
| Karant | 0 of 248 | 0 |
| SS Automation | 0 of 49 | 0 |
| New | no fixed number | 12 |

It reports 24 problems and exits 1, as expected until the Karant and SS Automation rows are in: 2 are the missing sources, and 22 are merge rows into the 15 entries `INVENTORY.md` says the other file will keep (authority, authorizer, banked, body, charter, dropped, edge, event, gap, handback, identity, refusal, skill, sponsor, tripwire).

## What the numbers do not say

- **Check 1 on the old form is a fixed count**, not a measure of quality: every old-form entry gets the same seven findings.
- **The link half of check 2 and the book half of check 3 are empty today.** A check that reads nothing passes. They are shown to work on the sample, not on the glossary.
- **Check 5's "not found" on the old form is wider than "does not exist".** The old "In code" lines name things no kind of the draft form covers: routes (`/web/agents`), environment variables (`OB_KEY`), names a module exports (`CONTROL_RECORDS`), database views and functions, a column without its table (`person_only`), a pattern (`agentctl env-*`), and one table made outside the schema file (`agent_identities`, in `scripts/agent-identity.mjs`). The 98 are these, not 98 dead names.
- **Check 5's columns number is the form's own doing.** 869 columns with 4 named means the rule "every column is named by some entry" asks for some 865 names.
- **Check 6 is narrower than its sentence.** The lint reads a phrase of two or more words everywhere and "agent (alone)" after a word like "the"; a single avoided word ("task", "session", "token") is read nowhere, because a script cannot tell which meaning is meant. 101 of today's 185 avoided words are of that kind.
- **Check 7 flags a change of meaning only**: the definition, "Is a" and "Differs from". A change to "Avoid", "In code", "From", "Book" or "Tradition" flags nothing (checks 3 to 5 read those lines).
