<!-- vocab-lint: ignore-file (research notes) -->

# The written form, v3: every field buys a check (23 Dec 2026, 21:52 ICT)

This page revises `written-form.md` after four rounds of attack:
- Zoe's objections 1 to 3 (item 2391), taken as v2;
- the four records compared (`four-compared.md`);
- Hugo's four attacks on v3 (item 2406).

**The rule this version keeps:** a field that buys no check is prose and is not in the form. Each field is listed with the check it buys. Checks 1 to 7 are those of `written-form.md`.

| Record | Field | The check it buys (all run by code) |
|---|---|---|
| every record | `rests_on: [(record, version)]` | 8. Every pair names an existing record and version. A record is STALE when a record it rests on has a later version superseding the one named. |
| every record | `supersedes` | 9. Supersession is a chain with no cycle. Nothing is rewritten. |
| content, verdict | `maker` | 7, extended to contents: the maker had the authority the content needs, by lookup. A discharge or release by the maker of an obligation fails. |
| content, up | `answers_to: world \| record R` | 10. If `record R`, the content lists which states of R are **satisfied** (the thing asked for came about) and which are **released** (someone with authority let it go). The two lists are disjoint, and a count of obligations met counts only the satisfied ones (Hugo, 4). |
| content, up | `blocks: [(transition T, read_at)]` with read_at ∈ {decision, effect, both} | 11. T exists and its guard mentions this content at the point named. The form cannot be filled in without saying where the block is read (Hugo, 2). |
| content, up | `on_due: {still_blocks: yes \| no, then: transition or none}` | 12. Required whenever `due` is given. If `then` names a transition, that transition exists. A person approving the record sees in words whether the gate opens when the due point passes. |
| question | `leads_to` per answer | 13. It names a transition that exists, and whose guard mentions that answer. |
| question | `shape` per answer | 14. A predicate, run on every recorded answer. An answer that fails it is refused and recorded as refused. |
| question | result type = answers + `refused` + `not_yet` | 15. A recorded result is one of these. The two kinds of no-answer are told apart, as the platform already does. |
| procedure | `result: question \| score + rule` | 16. A score must name a `rule` record mapping it to a question's answers. |
| procedure | `evidence`, `findings` (typed lists) | 17. Each finding has a class from a declared finite set (for the srs-verifier: writer, person, unit). |
| procedure | `default: {answer, reason}` or none | 18. If present, it is part of the result type, and it is named in the scope of every calibration of this procedure. "Cannot tell means not met" raises the false-fail rate by design, so a calibration must be read knowing it (Hugo). |
| procedure | `reads` (state) and `inputs` (documents handed in) | 5, applied to both: `intended` mentions only what is read or given, and says which. |
| rule | `from: question`, `to: question`, `map` | 19. The map is total on `from`'s answers. A case is used against a procedure (check 6) only through a named rule when their questions differ. |
| module | `init`, `transitions`, `invariants`, `assumptions` | 20. Every invariant and assumption is a property formula over the module's state. Every assumption is marked `fairness` or `environment`. The module names the checker run on it and its result, which is held as a record with `rests_on` the module's version. |

**Dropped:** `who_may_answer`. The guard's `allowed(...)` already holds that fact, and two places for one fact will drift (Hugo, 1).

**Not in the form, still:** a clock. Due points are events (state formulas), not times. That is enough for the gate, as Hugo wrote it, and I keep it until a case needs a real time.

**The acceptance test for v3 (Hugo, 2):** fill in the gate's obligation for the platform as it is. The record must say, in words a person approving it would stop at: "the block is read at the decision only; after the due point it no longer blocks". If v3 can be filled in without saying that, it is still too loose.
