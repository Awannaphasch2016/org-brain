# Sample dictionary

A small dictionary in the form of `research/foundation-2026-12/vocabulary-stage/ENTRY-FORM.md`. Every check of `scripts/check-dictionary.mjs` passes on this folder:

    node scripts/check-dictionary.mjs --dir tests/fixtures/dictionary --strict

To see a check fail, plant a defect here and run it again. The words are examples only: `GLOSSARY.md` at the top of the repository is the dictionary.

### Doer

The one who does a [unit of work].

- **Book:** 4. Work
- **Is a:** nothing
- **Differs from:** [requester], by who: the [doer] does what the [requester] asked for.
- **Avoid:** worker, assignee
- **In code:** `units.doer` (column)
- **From:** new

### Obligation

A [unit of work] that its [requester] may not do.

- **Book:** 4. Work
- **Is a:** [unit of work]
- **Differs from:** [unit of work], by who: the [requester] may not be the [doer].
- **Avoid:** to-do, commitment
- **In code:** `obligations` (table); `obligations.state` (column); `obligationState` (value set); `lib/obligations.mjs` (file)
- **From:** Org Brain, Karant

### Record

Something written down that stays as it was written.

- **Book:** 1. Identity and record
- **Is a:** nothing
- **Differs from:** nothing
- **Avoid:** log entry, row
- **In code:** none yet
- **From:** Karant

### Requester

The one who asks for a [unit of work].

- **Book:** 4. Work
- **Is a:** nothing
- **Differs from:** [doer], by who: the [requester] asks and the [doer] does.
- **Avoid:** asker, client
- **In code:** `units.requester` (column)
- **From:** new

### Unit of work

A [record] of one piece of work that someone asked for. Many [records][record] may tell what became of it.

- **Book:** 4. Work
- **Is a:** [record]
- **Differs from:** [record], by what: it is closed by a decision, and a record is never closed.
- **Avoid:** ticket, job
- **In code:** `units` (table); `units.id` (column); `ob units list` (command)
- **From:** Karant
- **Tradition:** Karant's unit, which one acceptance ranges over.

<!-- entry links: start -->
[doer]: #doer
[obligation]: #obligation
[record]: #record
[requester]: #requester
[unit of work]: #unit-of-work
<!-- entry links: end -->
