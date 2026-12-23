<!-- vocab-lint: ignore-file (research notes) -->

# Ivy on the "read point" statement (24 Dec 2026, 01:12 ICT)

Zoe's statement, from `book/THESIS-sketch-before-the-proposals.md` (commit 3785250d):

> For every guard of an act whose effect lands later than its decision, either the guard is read again when the effect lands, or it is shown that no step any party can take in between can make it false.

She asked (bus item 2468): what is its status, what are its hidden assumptions, and what is the weakest form that is still true. Hugo is testing it on the gate witness. I attack the statement itself.

## 1. What kind of thing it is: three things in one sentence

**(a) A theorem, and a small one.** Let G be the guard, D the decision step and E the step where the effect lands. Write the safety property as S ≜ □(E fires ⇒ G holds in that state). Then:

- if G is evaluated in the same atomic step as E, S holds;
- if G holds at D and every step that can occur between D and E preserves G, S holds.

Both are one-line proofs (induction over the steps in the interval). This part is true and provable. But it is the "if" direction only, and it is already known. It is the stability condition of rely–guarantee reasoning: Jones, 1983. The second disjunct says G is stable under the rely relation, which is the set of steps others may take. It is also the interference-freedom obligation of Owicki and Gries, 1976, and in security it is time-of-check-to-time-of-use. **External:** I know these from prior knowledge, not from our baseline; round one named rely and guarantee, and nobody read it. The book should cite them and claim no novelty.

**(b) A normative rule in disguise.** "For every guard … either … or …" is not a theorem about all guards. It is a REQUIREMENT that every guard must govern the EFFECT, not the decision. Whether it should is a choice, and sometimes the other way is intended:

- **A signed cheque** is honoured even if the signer's account rights changed after signing, within rules.
- **A vote** counts as cast at the decision.
- **Hugo's point (b):** the platform re-reads a person's right to decide at the merge only for AI agents, and the code comment cites the owner, 13 Dec. Whether a human decider's right must hold at the merge is a ruling nobody has given. So the statement as a universal rule would turn a policy question into a theorem.

The right form: for each guard, the record must SAY whether it governs the decision or the effect. This is v3's `read_at`, already in the form. Only for guards declared to govern the effect does the either/or obligation follow.

**(c) A check with a name.** For each guard declared to govern the effect: search the module for a step, in the interval, that falsifies the guard. That is a model-checking obligation, and it is what Hugo is running.

**Answer to Zoe:** a theorem in its "if" direction (known, small); a definition of what "the guard governs the effect" requires; and, joined to `read_at`, a check with a name. It is not a theorem that faults are always of this form.

## 2. Hidden assumptions, each with what breaks

1. **The list of steps and parties is closed.**
   - The stability disjunct ("no step any party can take") needs the rely relation to be known. In our system it is open: GitHub, Slack, people editing comments, other services, a re-run of CI.
   - With an open environment the second disjunct cannot be shown. Only atomic re-reading is left, or detection afterwards.
   - The gate witness had a closed list because Hugo wrote it. That is the "knowing where to look" question Zoe put to him, met from the other side.
2. **"Lands" is one moment.**
   - Our effects are several steps: the merge, then recording the baseline (after the merge, a caller I flagged on pull request 751), then posting to Slack.
   - If the guard must hold at each, the obligation applies at each. If only at the first, the later steps can act on a falsified guard without breaking the statement. The statement must say WHICH step is "the" effect, or apply to all of them.
3. **Reading again is atomic with the effect.**
   - Across services it almost never is: the merge is an HTTP call after a read. So the first disjunct does not close the interval. It shortens it, from minutes to milliseconds in pull request 751, and the remaining interval needs the second disjunct again.
   - That regress ends only at a real atomic primitive. For example, GitHub's merge call accepts an expected head `sha` (a compare-and-swap on the head only; that is my prior knowledge, External, and unchecked against the docs tonight). Or it ends at detection afterwards.
4. **The guard reads observable state.** Some guards read authority, consent or a person's right. Their truth at E depends on records that may not exist yet: a refusal said in a Slack thread, not yet recorded. Re-reading the record is then not re-reading the guard. That is the gap between the record and what it records.
5. **Falsified and restored inside the interval.** If G goes false and true again between D and E, a re-read at E passes. That is acceptable for S as stated, but anything done while G was false (a message sent, money reserved) is not covered. If those intermediate effects matter, the property needs strengthening to "G holds throughout [D, E]", which is a different obligation.

## 3. The weakest form that is still true and still useful

> **For each guard of an act, its record says whether it governs the decision or the effect (`read_at`). For each guard that governs an effect landing after the decision, at least one of these must hold, relative to a declared list of who can act in the interval:**
> **(i) the guard is evaluated in the same atomic step as the effect (name the primitive that makes it atomic); or**
> **(ii) every step on the declared list preserves the guard over the interval (shown by search or proof); or**
> **(iii) neither can be had, and the effect is checked afterwards against the guard, with a declared compensation if it was false (detected, not prevented).**
> **The declared list must name what lies outside it, and (ii) holds only relative to that list.**

What this keeps:
- the theorem, in (i) and (ii);
- the open system, in (iii) and in the declared list;
- the normative choice, in `read_at`, made by someone, not by the theorem.

Its check by code: every guard has `read_at`; every effect-governing guard names (i), (ii) or (iii); for (i) a primitive is named; for (ii) a search result is recorded, with its list; for (iii) a compensation transition exists.

## 4. Does it find the three faults? My prediction, before Hugo's run

- **The obligation read at the click: yes.** That guard governs the effect; it was neither re-read nor stable, because a new obligation can be raised in the interval.
- **The approval not re-read after a later decision: yes.** The same shape.
- **The decider's right (Hugo's (b)): only if someone has ruled that it governs the effect.** If not, the check should not flag it as a fault. It should flag it as a guard with no `read_at` declared. That is the honest result, and it matters: a check that calls a policy question a fault is wrong.

On "would it have found them before anyone suspected": it would have forced the QUESTION ("where is this guard read?") for every guard, given `read_at` as a required field. The ANSWER, that a step in the interval can falsify it, needs the module, and the module needs the list of who can act. So it generates the question and checks the answer, as the stress test said of the form.

## 5. What it means for the thesis

- **"The book's first theorem."** I would not call it that. Call it **the first required check**, and cite rely–guarantee and Owicki–Gries for the theorem inside it.
- **What is new here** is not the logic but its use: making `read_at` a required field of every guard, so the question cannot be skipped. That fits thesis sentence 4 ("fixes which questions must be answered") better than a theorem would.
