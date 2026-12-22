# Inventory of every existing term (milestone 0)

One row per term, in `inventory.csv`, for every term in the four sources. Nothing is left out: a term that will not enter the dictionary still gets a row saying why.

## Sources and counts (measured 22 Dec 2026)

| Source | Where | Entries |
|---|---|---|
| Org Brain | `GLOSSARY.md`, at commit `9ecfaeb` of `main` | 57 |
| Karant | `CONTEXT.md` in `Awannaphasch2016/karant`, at commit `1738a6a` | 248 |
| SS Automation | `.claude/kernel/glossary.yaml` in `Awannaphasch2016/ss-automation`, at commit `2850b3d` | 49 |
| Research | `notes/B1-work.md` to `notes/B4-knowledge.md` in this folder | 108 headings: 107 proposed entries and one block of four Karant words |
| New | named in the plan, the rulings page or the finalized plan, with no heading in any source | as many as are needed |

Total: 462 headings. The plan and issue 733 say 233 for Karant and 446 in all; Ivy showed on 22 Dec 2026 that the pattern behind 233 counted two wrapped lines that are not entries (`CONTEXT.md:419`, `:3696`) and missed 17 headings that carry a qualifier before the colon (such as `**Watch** (meta-object):`), and Zoe confirmed it by her own count. Karant's entries are the lines, outside code fences, that match `^\*\*[^*]+\*\*.{0,80}:\s*$`.

An entry is one heading in its source. A heading that names several terms ("Met and dropped") gets one row per term, so a source may have more rows than headings. The count that must hold is the number of different `where` values per source.

## Columns

`source, term, where, fate, entry, is_a, book, ruling, reason, by`

- **where**: file and line of the heading.
- **fate**: one of
  - `keep`: this row is where a dictionary entry comes from. `entry` is the entry's name, which may differ from `term` when the word is renamed.
  - `merge`: the same concept as `entry`; this word goes on that entry's Avoid line or is simply not carried.
  - `local`: stays only in its own project's glossary, because it names something only that project has.
  - `drop`: not carried anywhere; the reason says why.
- **entry**: the dictionary entry this row ends under. Empty for `local` and `drop`.
- **is_a**: for a `keep` row that is a kind of another entry, that entry. The reason then gives the rule that separates the two.
- **book**: 0 to 8, for `keep` rows.
- **ruling**: filled when the fate waits for the owner. The id of a card on the rulings page (`claim`, `unit`, `end`, `parties`, `rater`, `sponsor`, `body`, `criterion`, `banked`, `enforce`, `evidence`, `signals`, `charter`, `grant`, `fit`, `config`, `handback`, `new`, `rule`, `wait`), or `to add` for a conflict the page does not hold yet. The fate on such a row is the proposal.
- **reason**: one sentence. For `merge`, the test applied. For a kind, the rule that separates.
- **by**: the platform agent who decided the row.

## One keep row per entry

Every dictionary entry has exactly one `keep` row. It sits in the source whose definition is adopted. Only when two sources define it equally well does this order break the tie: Org Brain, Karant, SS Automation, Research, New. Every other row for the same concept is a `merge` row naming that entry.

## A word of the core set does not leave quietly

The owner ruled on 22 Dec 2026 that the whole core set enters now (`handoff/STAGE-B-merge.md` section 3, and the product family in `finalized-plan.md` section 4). "Nothing uses it yet" is therefore not a reason to drop a core-set word. Such a word leaves only by merging under the merge test, or by the owner's ruling, and in both cases its row carries a ruling id (a card, or `to add`), so that he sees it in milestone 2. A word outside the core set may be `local` or `drop` with a plain reason.

## The merge test (the owner's, 22 Dec 2026)

Two words become one unless some rule, record or check treats the two things differently. The one word keeps what both shared. What was specific to one side becomes a kind or a property, or is dropped if nothing uses it. The owner's own words come before a word the research coined.

## Who does what

No one accepts their own rows.

| Rows | Written by | Checked by |
|---|---|---|
| Org Brain 57 and research 107 | Zoe | Ivy reads 30 against the sources |
| Karant 233 and SS Automation 49 | Ivy | Zoe reads 30 against the sources |
| Counts and closed lists | a script by Hugo: the number of different `where` values per source equals the counts above, every fate and ruling from its list, exactly one `keep` row per entry, every `entry` on a merge row and every `is_a` names a `keep` row, every `keep` row has a book, every row has a reason | Zoe and Ivy each run it |

## Accepted when

Every entry of the four sources has a row (57, 248, 49 and 108 headings); the script passes; both samples are recorded with what was found; Zoe, Hugo and Ivy each post their own verdict with what they checked themselves.
