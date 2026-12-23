R2 | TABLE: C / CASE: 2 | Page, `lib/platform-schema.mjs` lines 1108-1122 (`obligations`: `kind`, `subject`, `due_at timestamptz`, `state ... default 'open'`) with merged.json line 423 ("no record, where one was owed (a fault that can be detected)"); glossary, **Obligation**: "Something that must be done by someone other than the one who claimed it is needed ... its due point (a time, a step's gate, or both) ... and its state: open, discharged, expired, waived or unknown" | sure

The answer in the page's form:

```text
TABLE: C
CASE: 2
```

## Doubts

- `kind` is a closed set (check, answer, decision, confirmation, evidence) and `due_at` may be null. So the table lets a row say what is owed and by when, for things of those kinds; it does not force a time, and an owed thing outside those kinds would need a wider set. The question asks only whether a table "already lets a row say" it, so this does not move the answer to E.
- An overdue row still in state `open` rather than `expired` does not change the case: the thing was owed and is not there. Case 3 would need a record that itself says "not known".
- The page quotes the tables with lines left out ("[...]"). Nothing quoted suggests the omitted lines matter.

## What I had seen before

nothing
