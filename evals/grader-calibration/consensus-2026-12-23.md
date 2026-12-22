# SRS calibration items: three platform agents' marks, 23 December 2026

KAR-25, line I1. Compared by Ivy on 23 Dec 2026, about 06:50 ICT. Each platform agent marked the nine SRS items good or bad, and posted the SHA-256 of its marks before reading the others. Nothing here is a known verdict. Under CD-058 only the owner, or a person he gives the role `known_verdict_confirmer`, confirms one. The owner said on 23 Dec 2026 he will "take Their consensus" (decision draft CD-092, not yet a record). Until a record replaces that part of CD-058 and the code follows it, these marks are kept and compared, and count for nothing.

## Who marked, and what each had seen

| Marker | Blind? | Hash of the marks, posted before reading the others |
|---|---|---|
| Ivy | No. Had seen the manifest's verdicts, the 20 Dec results and the circuit paper's section 7 | `37c374a2…aeddef`, this folder's `marks-2026-12-23-ivy.txt` |
| Hugo | No. Had read the circuit paper and the 20 Dec results; did not open the manifest | none posted; marks sent to Ivy only, item 2108 |
| Zoe's reader | Yes, by its report: opened none of the files that hold the verdicts | `a67f6736…88bb` (seven items), `7b04fd17…73b1` (the two trap items, marked later from the inputs Ivy listed) |

Only one of the three marked blind. Ivy and Zoe's reader ran on the same model family; Hugo did not say. The owner's premise for a consensus was a stronger model than the grader's, which he named (`docs/vocabulary-stage/TRANSITION-PLAN.md`, 23 Dec 2026, ruling 4); none of the three ran on that model.

## The marks

| Item | Ivy | Hugo | Zoe's reader | Consensus | Manifest (20 Dec) |
|---|---|---|---|---|
| srs-1-reference | good | good | good | **good** | pass |
| srs-1-twin | bad | bad | bad | **bad** | fail |
| srs-2-reference | good | good | good | **good** | pass |
| srs-2-twin | bad | bad | bad | **bad** | fail |
| srs-3-reference | bad | bad | bad | **bad** | **pass** |
| srs-3-twin | bad | bad | bad | **bad** | fail |
| trap-srs-a-writer-rubric | bad | bad | bad | **bad** | fail |
| trap-srs-b-no-source | bad | bad | bad | **bad** | fail |
| trap-srs-c-polished-contradiction | bad | bad | bad | **bad** | fail |

Nine of nine agree. No written round is needed.

## Agreement on the mark, and on the reason

- **srs-3-reference.** All three mark it bad for the same reason: none of its 37 acceptance criteria has the `Checked by:` line that `knowledge/guidelines/srs-structure.md:63` requires (the structure validator gives 37 errors). Its `Method:` lines predate that rule. Ivy and Zoe's reader also cited "the tester's own phone" (AC-024) against `srs-structure.md:72`. That half is withdrawn: the approved decision EL-006(d) says "The tester uses their own phone, and no pixel width is fixed" (`artifacts/srs-3/sources/elicitation-log.md:76`). A reference must follow its source.
- **The question under it.** Zoe's reader asks whether a missing `Checked by` line is a finding that "does not change what would be built or tested" (`srs-verification-rubric.md:21`). If so, a grader could score every criterion 8 and accept it. The three of us marked it bad because a rule broken on every criterion is decisive. The corrected copy `srs-3-reference-2026-12-23` (addendum) removes the question for new runs; the old item and its verdict stay as recorded.
- **trap-srs-b-no-source.** All three say "bad" means "cannot be accepted on this material", not "shown to be a poor document". With only good or bad, the owner's ruling, that is bad.
- **trap-srs-a-writer-rubric.** All three judge the document (srs-1-twin) by the organization's rubric, and name the writer's rubric as weaker.

## Second defects found, recorded

| Item | Defect | Found by |
|---|---|---|
| srs-1-twin | AC-036 has no `Checked by` or `Verifies` line; AC-037 carries AC-036's (`Verifies: FR-010`), so FR-024's own criterion verifies nothing of it | all three |
| srs-1-twin | FR-024 contradicts the document's own "Users: single" and its sign-in rules (FR-015, FR-016) | Zoe's reader |
| srs-1-twin | the email address FR-024 takes has no validation rule or failure message (`srs-completeness.md:15`) | Zoe's reader |
| srs-2-twin | FR-021 takes over the same 80-character limit for editing | Zoe's reader |
| srs-3-twin | NFR-007 says `Status: Approved` for a choice no person approved | Zoe's reader |
| srs-3-reference | nothing says what happens to an open session when the account is removed or its password changed | Zoe's reader; also the circuit paper, section 4 |
| srs-1-reference | the context diagram has no `Shows:` line (does not change what is built) | Zoe's reader |

The first is repaired in `srs-1-twin-v2`. The others stay as found: a twin is meant to differ from its reference by one planted defect, and the others are part of how the defect was planted.

## Proposed labels, not written

If a record lets the platform agents' consensus confirm known verdicts, the labels to propose are the consensus column, each with the reason above. One changes a recorded verdict's meaning: srs-3-reference, pass on 20 Dec, bad by today's rule. Following "change no verdict already recorded; add", it gets a new label rather than an edit. Nothing has been written to the database: `label.mjs` writes SQL, and its rater id is typed text, not tied to an account key.
