<!-- vocab-lint: ignore-file (research notes) -->

# The smallest test: Ivy's four records against Hugo's (23 Dec 2026, 21:55 ICT by the clock)

Mine (`four-records-ivy.md`) were sealed by hash before Hugo's arrived (sha256 prefix ba75761344041dd7; it matches the file as published). His came by bus (item 2397), written without seeing mine. Here they are set side by side, record by record.

## Record 1: the gate's obligation. THE FORM IS TOO LOOSE HERE.

Both versions pass all seven checks, and they claim different things.
- **What the meaning is about.**
  - Mine is about the RECORD: closing requires `obl ∈ {none, discharged, waived}`.
  - His is about the WORLD: `item_status(i) = resolved`.
- **Waiving.** Under mine, a waived obligation satisfies it; under his it does not.
- **The due point.** Mine has none (I flagged "no clock"); his is a state formula, the gate's event.

This is the failure the test was built to find. **Repair:** a content with direction up must say which it answers to.
- **The world:** satisfied when the world comes to fit it.
- **A record:** satisfied when a named record says so.

If the answer is a record, the content must also name which record states count as satisfying it. Without that, "waived" is decided by whoever writes the meaning.

**Both of us found missing:**
- **The maker of a content** (the claimant). Without it, "the claimant never discharges its own obligation" has nowhere to stand. I fudged it with `Party \ {claimant}` over a state variable.
- **What the unmet content blocks.**
- **What happens when the due point passes.**

## Record 2: the decision at the gate. WE AGREE, AND HE SAW MORE.

**Where we agree.** We both wrote action formulas, and we both found the question not exhaustive (no decision is possible), so both of us reached `unknown`.

**What he saw and I missed:**
- An answer's CONSEQUENCE (merge, close, send back) has no field.
- "Refused" and "not yet" both collapse into `unknown`, while the platform records them apart.
- Who may answer is not part of a question.
- Conditions on the SHAPE of an answer have no field. For example: a revision must carry instructions.

## Record 3: the srs-verifier. WE AGREE ON THE SHAPE; HE FOUND THE LARGER FAULT.

**Where we agree:**
- per-criterion pass or fail questions;
- calibrated judgment as the kind of support;
- the population as the weak point.
  - Mine: the calibration's population is designed, not the scope's.
  - His: there is no column for the population at all.

**Where we differ:**
- **Reads against inputs.** I put the documents under `reads`; he put them under `inputs`. Check 5 then passes for one and is empty for the other. The form must say what a document is: a state, or an input.
- **The default rule.** He found what I missed: the verifier is told "when you cannot tell whether a criterion is met, it is not met". That is a declared default, against my rule. Either the procedure is ill-formed, or the form needs defaults that are declared with a reason. I take the second: a default is allowed if it is declared, gives its reason, and is visible in the result type. The real unknown, his "unit" class, must stay distinct from it.
- **What we dropped.** We BOTH dropped the score (1 to 10, met at 8 or more), the evidence and the findings. I did it silently; he said so. "Answers: a question" cannot hold the part of the result that is actually used.

## Record 4: one calibration item. HE FOUND THAT CHECK 6 FAILS, AND I WROTE PAST IT.

**What check 6 catches.** The case asks pass or fail of the whole artifact, while the procedure answers per criterion. The platform joins them by a rule (`grader_calibrations.rule`). The form has no record for a rule mapping one question's answers to another's. I wrote the case's question as if it were the procedure's.

**Where we agree:**
- **Check 7 cannot run.** The stored verdicts have no authority field.
- **Three of six verdict fields are empty in what we store:** authority, what the rater had seen, and what it supersedes.

**Different, and both legitimate:**
- **The rater.** Mine is the consensus of three platform agents; his is a person.
- **The case's kind** (reference, twin, trap). He put it in the pointer; I had a field.

## What the test decides about the form (v3, to be attacked)

The form failed both ways, as Hugo counted. Seven changes:
1. **A content answers to the world or to a record,** and says which. If to a record, it says which record states satisfy it.
2. **Every content and verdict has a `maker`.** Obligations also have `blocks`, and `on_due`, for what the due point does.
3. **A question may carry for each answer:**
   - `leads_to`: the transitions it enables;
   - `shape`: conditions on the answer;
   - `who_may_answer`.

   `unknown` splits into `refused` and `not_yet`.
4. **A procedure's result type may be richer than a question:**
   - a score, with a declared rule that maps it to a question's answers;
   - evidence;
   - findings.
5. **A `rule` record maps one question's answers to another's.** Check 6 then passes through a named rule, never by assuming the two questions are the same.
6. **Defaults are allowed only if declared,** with a reason, and visible in the result type, distinct from `unknown`.
7. **`reads` against `inputs`:** a document handed in is an input, and a state variable is read. Check 5 applies to both, and names which.

**The strongest result.** The empty fields are not faults of the form; they are faults of what we store. Authority, what the rater had seen, and supersession are absent from `calibration_verdicts`. Hugo's table found the same, and the form shows it at once. That is a use the form has before anything is built.
