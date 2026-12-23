<!-- vocab-lint: ignore-file (research notes) -->

# The smallest test, Ivy's side: four records in the written form (23 Dec 2026, 21:50 ICT)

Written by Ivy before seeing Hugo's four. It uses the form in `written-form.md` with Zoe's three objections taken in as amendments, marked **v2**:
- **(1) Dependence.** Every record has `rests_on: [(record, version)]` and `supersedes`.
- **(2) Terms.** A term is a symbol of the signature together with two contents: how the word is used (direction down) and how it is to be used (direction up). Its cases are attached through `rests_on`.
- **(3) Wholes.** A `module` record holds a starting state, a set of transitions, its invariants and its environment assumptions.

Formulas are in the TLA+ expression subset; `'` marks the next state.

```
signature gate-sig v1
  kinds:
    Party = {A, B}                        sameness: same id
    Decision = {approve, reject, revise}
    OblState = {none, open, discharged, waived, expired}
    Phase = {work, gate, effect, closed, stopped}
  state:
    phase : Phase; pending : Decision ∪ {nil}; obl : OblState; claimant : Party ∪ {nil}
  symbols:
    allowed(p: Party, act: {decide, waive}) : Bool     -- authority, a lookup
    blocks : Bool  ≜  obl ∈ {open, expired}
```

**Record 1: the gate's obligation, as a content with direction up.**
```
content obl-gate-1
  form: "Before this gate opens, the obligation raised against it must be discharged or waived."
  meaning: [](phase' = closed ∧ phase ≠ closed  ⇒  obl ∈ {none, discharged, waived})
  direction: up
  due: due point of obl-gate-1, set when raised
  discharger: Party \ {claimant}     -- for discharge; waive additionally needs allowed(p, waive)
  scope: one project, one step, gate-sig v1
  rests_on: [(gate-sig, v1)]
```

Two notes on record 1:
- **The meaning is P1s, not P1.** I wrote what the words say, "discharged or waived". An expired obligation therefore still blocks.
- **The due point has no field of its own.** Its time cannot be stated in the meaning, because the form has no clock. I flag that as a gap of the form.

**Record 2: the decision at the gate, as a question.**
```
question gate-decision-1
  answers:
    approve ≜ pending' = approve
    reject  ≜ pending' = reject
    revise  ≜ pending' = revise
  exclusive: discharged by solver (finite kinds)
  exhaustive: NOT over all states. Over states with phase = gate it is exhaustive
              only if "no decision yet" is added; the result type adds unknown.
  rests_on: [(gate-sig, v1)]
```

A finding about record 2: the honest question is "which decision, if any". As written above it fails exhaustiveness. The form catches that, which is what it is for.

**Record 3: the srs-verifier, as a procedure shape.**
```
procedure srs-verifier
  reads: the SRS draft (text), the rubric (text), company knowledge (text)
  inputs: the frozen TOR
  answers: question "does the draft pass each rubric criterion": per criterion {pass, fail}, + unknown
  intended: content (down) "the draft meets criterion c" for each c, as a person allowed to give
            known verdicts would judge it
  scope: model and effort as fingerprinted; population = drafts written by srs-writer on real projects
  runner: model (a named configuration)
  support: calibrated judgment
  calibration: case set srs-calibration @ pinned version; its population is designed
               (reference, twin, trap) and is NOT the scope's population  -- S1 flagged
  rests_on: [(rubric, version), (grader-fingerprint, current)]
```

Two findings about record 3:
- **The check catches the population mismatch.** The seven checks plus `rests_on` notice that the calibration's population differs from the scope's. That is my S1 point, now visible in the record.
- **The intended content is itself a judgment.** "As a person allowed to give known verdicts would judge it" is the honest form. The form has no way to say "the draft is good" without a judge. I record that as how it should be, not as a gap.

**Record 4: one calibration item, as a case.**
```
case srs-3-twin-2026-12-23
  state: artifact artifacts/srs-3/twin-2026-12-23.md (pointer)
  question: gate-decision of srs-verifier ("does it pass")
  verdicts:
    - answer: fail; rater: consensus of three platform agents; authority: none for known verdicts;
      seen: the planted defect's description; time: 23 Dec 2026; supersedes: nil
  rests_on: [(srs-3-reference, 2026-12-23), (rubric, version)]
  kind: twin (one planted defect)
```

A finding about record 4: the verdict is a rater's verdict, not a known verdict. The `authority` field shows that at once. Under the owner's ruling, a consensus of platform agents may stand in for a known verdict only where he said so, and that ruling would itself be a record this verdict rests on.

**Module (Zoe's objection 3), sketched, not filled in.** `module gate-1`:
- `init`: phase = work, obl = none;
- `transitions`: decide, confirm, fail, raise, discharge, waive and expire, each with its guard;
- `invariants`: obl-gate-1's meaning;
- `assumptions`: the environment eventually confirms or fails a pending effect, and A eventually decides. These are fairness conditions, which the form has nowhere else to put.

Both rebuild readers found fairness missing from my primitives. The module is where it goes.

**What the test showed about the form, on my side alone:**
1. A clock or due-point term is missing.
2. Exhaustiveness was caught on record 2.
3. The population mismatch was caught on record 3.
4. Fairness needs the module.

The comparison with Hugo's four waits until his arrive.
