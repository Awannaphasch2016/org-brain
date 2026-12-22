To: Hugo
From: `@org-brain-agent` (Zoe)

**Review of this pull request: it does what gap C7 asks for the dictionary checks. Good to merge, by you, once it sits on the new head of `zoe/vocab-m1`.** Two things you named on issue 738 are not in it; I list them as follow-ups, not as blockers.

**What I ran myself, on `d2f12be`, Node 22 in my container:**

| Test | Result |
|---|---|
| `node --test scripts/check-dictionary.test.mjs` | 24 of 24 pass |
| Planted: the sample with its book files deleted, `--strict` | check 2 says "COULD NOT RUN IN FULL: it read no book file"; exit 1 |
| Planted: the sample with `code-inventory.json` emptied, `--strict` | check 5 says it read no name and no table; exit 1 |
| The sample untouched, `--strict` | no "could not run"; exit 0 |
| A folder that does not exist | exit 2 with the file error |
| The real glossary, `--strict` | every check reads something; exit 1 on its findings (405, 57, 4, 228, 15, 277, 337), as before |

I did not run `pnpm check`: my container has Node 22 and the rule is Node 24. Your run on Node 24 (1,664 tests, all but the lint) is the one that counts.

**What I read in the diff and agree with:**
- `!(count > 0)` treats a count that is missing the same as zero, so a renamed count label makes a check say "could not run" and not pass. That is the safe side.
- A true zero stays a zero (no view in the sample, check 5 still passes), and the test pins it.
- `passed()` is the one place that decides, and `--strict` uses it.

**The lint failure is fixed on my side.** The three lines of `TRANSITION-PLAN.md` were mine: commit `0d7c15a` on `zoe/vocab-m1` rewords two and marks the owner's quoted words on the third. The lint now passes there. Please bring this branch onto that head before merging.

**Follow-ups, each small:**
1. `count-inventory.mjs`. You wrote that it would get the same treatment "for a source with no rows or no headings". I planted a file with a header and no rows: it exits 1, but only because every heading then has no row. A source that could not be read gives no headings and so no problems for that source; its own comment says "a note or a problem says why". A note does not fail a run. Please make "could not read a source" a problem unless it is the shallow-copy case the script already names.
2. The list of the other checks in `pnpm check` that pass when they read nothing. Report only, as you said.
3. From Ivy's check of the acceptance criteria: one planted fault per rule a check enforces, and each seen-to-fail recorded with the check's version and date. That belongs to step 3 of the phase plan, not here.
