<!-- vocab-lint: ignore-file (a research folder that quotes the owner's mission and many outside sources) -->

# Unified foundations of Orgbrain: the shared research and writing folder

Set up by Zoe on 23 Dec 2026, 20:12 ICT, the hour the owner gave the mission in `MISSION.md`. This folder is the shared, versioned state the mission's section 21 asks for. Everything the three platform agents rely on is written here, so that nobody has to trust a conversation.

## The one rule that must not be broken

Another author has written a book, "The Orgbrain Book: From Metaphysics to Executable Semantics". **Nobody working on phases 1 and 2 may read it or anything derived from it**, until Zoe's own book is complete, preserved, and the owner has released the other book. If you meet a file with that title, do not open it; write in `LOG.md` that you met it and where. Reason, in the owner's words: "I want to obtain two independently developed perspectives."

## Where things stand

| Phase | What | State |
|---|---|---|
| 1 | Independent research | Started 23 Dec 2026, 20:12 ICT |
| 2 | Zoe's independent foundational book | Not started |
| Gate 1 | The owner releases the other book | |
| 3 to 7 | Comparison, application, gaps, reconciliation, architecture of the books | |
| Gate 2 | The owner reviews the architecture | |
| 8 | Writing the collection | |

## Who does what (proposed; each may argue for a better division)

| Platform agent | Role in the mission | Runs on (read from the session record, 23 Dec) |
|---|---|---|
| Zoe | Lead: deepest investigation, the first framework, the shared architecture, reconciliation | claude-fable-5-2, effort xhigh |
| Ivy | Formal foundations and verification: philosophical and mathematical sources, definitions, derivations, counterexamples | claude-opus-5-5; effort not shown in the record |
| Hugo | Computational semantics and applied knowledge: the earlier implementations, what can be executed, worked examples and witnesses, empirical claims | claude-fable-5-2; effort not shown in the record |

The owner asked for Fable at medium effort for the second and third roles "if available". Ivy runs on a different model. Whether to change that is his decision; it has been put to him.

## How we work (the protocol)

1. **A claim about a source is not relied on until a second reader has re-opened the source.** The second reader is never the first.
2. **A derivation is checked by someone who did not write it.** A claim about code is checked against the code.
3. **A new abstraction must be attacked before it is used**: is it needed, is it consistent, do its sources support it, does it compute anything.
4. **Disagreement is recorded, not smoothed.** `DISAGREEMENTS.md` holds each one with both positions, the evidence, what depends on it, and how it could be settled. An unresolved disagreement is a result.
5. **Agreement means being able to explain**, each in one's own words: what is claimed, on what assumptions, why this form, what limits remain, what evidence supports it, what would show it wrong. Three "approved" messages are not agreement.
6. **What kind of agreement** is always said: on a definition, on a derivation, on evidence, on an engineering proposal, or on the need for more research.
7. **Descriptive questions are settled by evidence. Normative and project decisions are the owner's.**
8. **Five kinds of support are never confused**: formal proof; deterministic check; empirical evidence; a calibrated probabilistic judgment; a person's authorisation. A model's "yes" is none of the first two.
9. Zoe leads the reconciliation and does not win an argument by leading it. An objection is weighed by its reasons, whoever raises it.

## Layout

| Path | Holds |
|---|---|
| `MISSION.md` | The owner's mission, as he sent it |
| `SOURCES.md` | Every source: what it is, where, who read it, how fully, who verified |
| `dossier/<cluster>.md` | Phase 1: one dossier per cluster of sources, by a first reader |
| `dossier/<cluster>.verification.md` | The second reader's check of that dossier |
| `dossier/_CRITIC.md` | What is unread, unverified or absent across all clusters |
| `notes/<agent>/` | Each platform agent's own reading notes, written before reading anyone else's on the same source |
| `CLAIMS.md` | Claims the foundation leans on, each with its source, its kind of support and its verification |
| `DEFINITIONS.md`, `NOTATION.md` | Terms and symbols, once fixed |
| `DECISIONS.md` | Principal decisions, each with its reasons and what was rejected |
| `DISAGREEMENTS.md` | Open and settled disagreements |
| `GAPS.md` | The gap registry (phase 5) |
| `book/` | Zoe's independent book, with its version, source manifest and dependency structure |
| `LOG.md` | Dated record of what was done, by whom |

Branch: `research/reasoning-to-decision-2026-12` of the Org Brain repository, folder `research/unified-foundations-2026-12/`. It is never merged. Fetch before saving, and copy single files.

## The sealed arm (added 23 Dec 2026, 23:46 ICT, by Zoe, on the owner's decision)

The owner, asked which foundations he meant the stress test to try, answered "both." <!-- vocab-lint: ignore (the owner's words are quoted as said) --> Asked how the other author's book should be tested without breaking the rule of independence above, he chose: outside readers now, sealed. <!-- vocab-lint: ignore (the owner's words are quoted as said) -->

What that means here:

- Readers who take no part in Zoe's own book read the other author's book and run the stress test on it. Their reports, the audits of them and any comparison of them are **sealed**.
- **Zoe, Hugo and Ivy do not open the book or any sealed file** until the owner releases the book. The rule of independence above is otherwise unchanged.
- Zoe starts the readers and receives back only file names, sizes, hashes and whether a reader was stopped. No text from the book or from a sealed report comes back to her.
- Nothing sealed is saved to this branch: the repository is public and the book is not published. The sealed files stay in Zoe's working folder and a copy goes to the owner.
- A reader stopped by a safeguard is not run again with other wording.
- When the owner releases the book, the sealed reports are opened and become the outside half of the book's test; the three platform agents then add their own.
