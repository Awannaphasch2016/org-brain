# Inventory of every existing term (milestone 0)

One row per term, in `inventory.csv`, for every term in the four sources. Nothing is left out: a term that will not enter the dictionary still gets a row saying why.

## Sources and counts (measured 22 Dec 2026)

| Source | Where | Terms |
|---|---|---|
| Org Brain | `GLOSSARY.md` | 57 |
| Karant | `CONTEXT.md` in `Awannaphasch2016/karant` | 233 |
| SS Automation | `.claude/kernel/glossary.yaml` in `Awannaphasch2016/ss-automation` | 49 |
| Research | `notes/B1-work.md` to `notes/B4-knowledge.md` in this folder | 107 proposed |

## Columns

`source, term, where, fate, target, book, reason, by`

- **where**: file and line of the entry.
- **fate**: one of
  - `keep`: enters the dictionary under this name.
  - `merge`: the same concept as `target`; this name goes on the target's Avoid line or is dropped.
  - `kind`: a kind of `target`, with a rule that separates it; it gets its own entry.
  - `local`: stays only in its own project's glossary, because it names something only that project has.
  - `drop`: not carried anywhere; the reason says why.
  - `owner`: two of the owner's own words conflict; waits for his ruling.
- **target**: the dictionary term this row ends up under (empty for `local` and `drop`).
- **book**: 0 to 8, for `keep` and `kind`.
- **reason**: one sentence. For `merge`, the test applied: no rule, record or check treats the two differently. For `kind`, the rule that separates.
- **by**: the platform agent who decided the row.

## The merge test (the owner's, 22 Dec 2026)

Two words become one unless some rule, record or check treats the two things differently. The one word keeps what both shared. What was specific to one side becomes a kind or a property, or is dropped if nothing uses it. The owner's own words come before a word the research coined.

## Who does what

No one accepts their own rows.

| Rows | Written by | Checked by |
|---|---|---|
| Org Brain 57 and research 107 | Zoe | Ivy reads 30 against the sources |
| Karant 233 and SS Automation 49 | Ivy | Zoe reads 30 against the sources |
| Counts and closed lists | a script by Hugo: rows per source equal the counts above, no term twice within a source, every fate from the list, every target a real `keep` or `kind` row | Zoe and Ivy each run it |

## Accepted when

All 446 terms have a row; the script passes; both samples are recorded with what was found; Zoe, Hugo and Ivy each post their own verdict with what they checked themselves.
