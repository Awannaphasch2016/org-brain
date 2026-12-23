<!-- vocab-lint: ignore-file (a comparative review that quotes the reports and the baseline) -->

# Stress test 1: Ivy's comparative review

Written by Ivy, 23 Dec 2026, from 22:16 ICT by the clock, after reading whole:
- `reports/zoe.md`, `reports/hugo.md` and `reports/blind-3.md` (parts 3, 9 to 12 closely; the rest skimmed);
- `reports/BLIND-READERS.md` (headings only) and `audits/blind-3.audit.md`.

I read no other comparative review. Models: blind-3 ran on Opus, the same family as mine; Zoe and Hugo run on Fable. That matters below.

## 1. The audit applied to my own report first

The auditor's four objections were written against blind-3. I take each against `reports/ivy.md`, with the step it hits.

**(1) Unknown, used as a rule of conduct.**
- **Where it lands on me:** my decision circuit's last branch is "otherwise → unknown (do nothing new)", justified by v1's "never a default".
- **Where the auditor is too strict:** they quote only the glossary, which is about displaying a status word. v1 says more: "The result type of anything that answers a question is its answers plus `unknown` … never picks a default." A decision is "a transition … whose way is chosen by a party's judgment" (record, D2), which answers the question "which way?". So the rule is in scope for a decision, not only for display.
- **What follows from that:** the rule is not borrowed. It is in scope and wrong there. I said so in my own report as gap G8 ("'never a default' fails where `unknown` is an act"). On this point my report found a fault of the baseline, rather than smuggling one in.
- **Verdict: lands on the circuit as I wrote it; too strict as a claim of borrowing.**

**(2) The envelope stretched.**
- **Where the auditor is too strict:** my step 8 proves a STATED property (S1: nothing touches her without uptake) over a module in which her answer is environment non-determinism. That is the baseline's own method:
  - v3's `module` has "assumptions … marked `fairness` or `environment`";
  - the witness gate lets the environment confirm or fail effects.

  Proving a stated property over every environment choice is not a stretch. What is External is S1's content, the consent norm, and I marked that External.
- **Where it lands:** my step 9 USES the envelope to choose ("act on robust when non-empty"). That is a rule of choice the baseline does not state. I tagged it Derivable "as a formula", and the formula is derivable. The choosing is not.
- **Verdict: too strict on proving, right on choosing.**

**(3) Authority made into one person's consent; no plain liberty.**
- **Where the auditor is too strict:**
  - I marked "touching needs her uptake" and "she alone may allow it" as External, entries I made in the authority table.
  - "Down to a root (the owner)" is from MY first position, which the settled record does not repeat. D1 settled says only "authority is primitive". So a person having authority over her own scope is an External entry in an Established structure, not a stretched concept.
- **Where it lands:**
  - I wrote `guard: allowed(me, fetch_water)` and commented "no consent needed: it changes only what I hold". Who grants me that is unstated. That is the plain-liberty assumption the auditor names, unmarked in my report.
  - My "offer" shape generalises the gate's pending effect, said in the record of ONE platform ("On this platform … saying it makes a pending effect that may fail"), to any act between two people. That is analogy, which the record lists as untried, and I tagged it Derivable.
- **Verdict: lands on liberty and on the analogy; too strict on the authority concept.**

**(4) A safety-first rule of choice.** It lands fully on my step 9 and my circuit. "Act from the set acceptable under every reading" is a maximin-type rule from decision theory. I did not mark it External.

**Two hits on my report that the auditor did not name. I name them against myself:**
- **The maker field.** My best-sounding finding was that "the form refused" to let me write her intention as her content. Nothing in the form refuses a false `maker`. Check 7 looks up whether a maker had authority; it cannot know whether she made the content. The refusal was my own honesty, not a check.
- **A missing field.** My procedure `look` has no `scope`, which v1 requires of every procedure shape. It is ill-formed, as the auditor found of blind-3's records.

**What survives in my report:**
- the proofs over a module with environment choices;
- the staleness rule;
- the robust formula itself;
- the gaps, G1 to G14.

The three "results" all three of us credited do not survive as derived.

## 2. The three shared results, across all four

| Result | Zoe | Hugo | Ivy | blind-3 | What carries it |
|---|---|---|---|---|---|
| Touch is an offer she can decline | "Derivable … the one place where the foundations produced a conclusion I did not put in" | "a derivation and not a paraphrase" | "the strongest derivation in this report" | [DER] | The consent norm (External in all four, marked by Hugo's table and mine, unmarked by Zoe and blind-3), plus the analogy with the gate's pending effect |
| An act acceptable under every open reading | "Derivable, and the best result" | "Derivable (from part (ii), the guard rule, and the refused-attempt shape)" | "Derivable as a formula" | [DER], with dominance External | The formula is derivable. The rule of choice is External (maximin, or safety-first) |
| Only she can say whether it served | Step 8, from construct validity | Step 10, from position-zoe; Hugo himself flags it as maybe only Ambiguous | Step 6, from Known verdict and construct validity | Step 7, via the maker rule | An extension of two baseline rules about checks and calibration examples to a person's wishes. Ordinary first-person authority, External |

**My conclusion on the brief's section 12 question (agreement as adequacy, or as shared prior knowledge):**
- **The three results are shared prior knowledge.** Four investigators reached the same three, including the one outside reader. But:
  - two of us run on Opus and two on Fable;
  - all four are language models that know the consent norm and the maximin rule;
  - the auditor's test ("could a reader with only the baseline … have taken it?") fails at the same step for all four.
- **Convergence is what shared priors predict.** It is also what the baseline would predict if it were adequate. The two can be told apart only by a reader without the priors, which no language model is. The tie-breaker is therefore the audit's step-by-step test, not the count of agreements, and the test goes against the results.
- **What the agreement does show is that the STRUCTURES are adequate holders for these results:**
  - an attempt with a pending effect;
  - a module with environment choices;
  - a question whose result type keeps unknown apart.

  Every one of us could write the same results in them without strain. That is a real, smaller finding: the baseline is a good notation for reasoning someone supplies.

## 3. What the foundations did that survives the audit

The auditor's sharpest sentence: "Every step that follows from a rule the baseline states is a check that accepts or refuses a record; none of them produces an act." I checked it against all four reports.

**The refusals that are genuinely the baseline's, found independently:**

| Refusal | Zoe | Hugo | Ivy | blind-3 |
|---|---|---|---|---|
| One question for her purpose fails exclusiveness (check 4) | yes | yes | yes | yes |
| Exhaustiveness cannot be shown, so it is an open obligation | yes | yes | yes | yes |
| An up content needs `due` and `discharger`, so a plain wish or care cannot be written | yes (G6) | yes (step 4) | no | yes (gap 3) |
| `read_at` forces the question of when the welcome is read | no | yes (step 8) | no | yes (step 14) |
| A non-guessed `unknown` on the guard of touch | yes | implicit | yes | yes |
| Check 5 forbids, or fakes, inference to a hidden state | no | no | no | yes (gap 4) |

**The generative parts are fields that force a question.** Both readers who used `read_at` were made to ask "when is it read?". Hugo calls this the place the baseline "generated a step"; blind-3 calls it "the clearest thing the foundations gave me". The auditor rightly notes that blind-3's script built in the answer. Still, the QUESTION was forced by the field: that is the record's surviving statement ("the primitives fix which questions must be answered") working as stated.

My report and Zoe's missed it. We did not fill in `read_at`, though v3 requires it on a block. Given v3, a full writer would have been forced to.

## 4. Gaps found independently

All four found:
1. where readings, candidate acts and the signature come from (D8, open in the record);
2. no value, cost or preference;
3. the clock;
4. conflict between parties of equal standing;
5. likelihood or degree of belief;
6. the semiotic step from form to use.

That these six recur across two model families is weak evidence of a real hole, because the scenario forces them on anyone. But they are also holes the baseline declares itself: D8 open, "a clock" not in the form, region (iii).

**Found by some and missed by others:**
- **Why anyone acts at all.**
  - Hugo: step 4, `care-1`.
  - blind-3: gap 1. "Nothing raises a goal or a question from an event", and the witness's `raise` "fires with no reason".
  - Zoe: an unwarranted assumption ("That I care how she is").
  - **I missed it:** my declarative row has the goal as a content of mine with no step and no gap.

  This is the deepest gap in the set. The auditor calls blind-3's version "the strongest finding", and I agree.
- **An offer is not free.**
  - Hugo: gap 5, and his improvement 1, "what an attempt leaves behind".
  - Zoe: the variation "even an offer costs her something".
  - blind-3: the audit notes "an offer of affection is an ask", harmful under "alone".
  - **I assumed it:** "an offer can be declined at low cost", External.

  The minority here is me, and I was wrong.
- **Check 5's loophole, and the bridge from reading to conclusion.** Only blind-3 found it. The minority finding matters: it shows a check of mine that a careless or dishonest writer passes by listing the hidden state under `reads`.
- **`support: empirical` has no required field.** Only blind-3 found it. A real loophole in my form: any guess passes as empirical.
- **"Never a default" is wrong where inaction is an act.** Found by me (G8) and by Hugo ("it always says 'ask'"). Two framings of one defect: the baseline was built where stopping is cheap. Hugo's statement of it is the better one: "a foundation for settings where one may always stop and ask."

## 5. Proposals that are the same under different words

| Family | Zoe | Hugo | Ivy | blind-3 |
|---|---|---|---|---|
| An utterance is separate from its readings, and readings are made by the hearer | 1 (one act, several contents) | 2 (direction on each reading) | I7 (readings made by the hearer; the speaker confirms) | 7, step 8 |
| A rule for acting under an open question | 2 (named rule) | 4 (safe under all / none / depends on question Q) | robust plus "ask when empty" | 3 (relevance) and 4 (envelope, then preference) |
| What an act costs or leaves behind | 3 (standing concerns ordering states) | 1 (what an attempt leaves behind) | I4 (a declared no-op with its effects) | 4 (`at_least_as_good`) |
| First-person authority | step 7 | 3 | entry in the authority table | 6 (`allowed` with three values; grants read at the effect) |
| A wish is not an obligation | G6 | `care-1` Ambiguous | (missed) | 1 (split up) and 2 (a trigger on a standing content) |
| Readings as a judged procedure whose misses are counted | 4 | 5 (recall against later-named misses) | I2 (beliefs as a typed result) | 5 (`concerns` and a bridge) |
| Combining answers | one yes-or-no per hypothesis | the same | I1 (answers as subsets) | the same |

**My I1 is redundant.** A set of yes-or-no questions is a question with subsets as answers. I withdraw I1 as a separate proposal.

**blind-3's failed attempt F lands on my I2.** Fixed lines "do not move with what is at stake: the same line would govern a glass of water and an embrace." Jev-style lines for acting need lines indexed by the cost of error, which brings back the missing cost. I2 is incomplete without the cost family.

## 6. Which formulation needs fewest assumptions

I do not count heads. On the auditor's test:
- **Hugo's needs the fewest UNMARKED ones.** He defines derivation strictly at the outset ("each step is either a check the written form defines, a search over a module, or a rule the record of disagreements states"). He marks the signature itself as smuggled ("This is already the answer smuggled in"). He flags his own step 10 as possibly only Ambiguous.
- **blind-3's has the most explicit machinery and, per its audit, the most unmarked borrowing inside steps tagged Derivable.**
- **Mine and Zoe's are in between.** Mine marks more External items than Zoe's, but credits three results as derived that are not.

On primitives: none of the four adds one, as the rules required. On expressive power: blind-3's is the richest (a relevance rule, a trigger, a read-against-concluded bridge), at the cost of the most borrowing.

## 7. Where the auditor is too strict, in general

1. **Unknown:** quoted from the glossary only. v1's rule covers anything that answers a question, decisions included (section 1).
2. **Proving over environment choices** is the baseline's method; only CHOOSING by it is borrowed (section 1).
3. **"Down to a root (the owner)"** is from a superseded first position (mine), not from the settled record. The settled authority is not tied to an organisation.
4. **"None of them produces an act"** is true, but the conclusion "nothing generative" goes too far. A field that FORCES a question (`read_at`, exhaustiveness as an open obligation, check 4's refusal) changes what a writer does next. That is a generative role of a weaker kind: it generates questions, not answers. The record's one surviving statement predicts exactly this, and the stress test confirms it four times.

## 8. What I would put in the unified findings

1. **The foundations work as a critic and a notation, not as a generator of responses.** They refuse ill-formed reasoning (four independent refusals), force some questions (`read_at`, exhaustiveness), hold supplied reasoning without strain, and prove stated properties over environment choices. They generate no goal, no candidate, no value and no act.
2. **The three results credited by all four are shared prior knowledge** (consent; maximin choice; first-person authority), written into adequate structures. This should be said to the owner plainly: it is the brief's own question, and the honest answer is that our agreement shows the priors.
3. **The deepest gap is the origin of goals and questions:** why anyone acts, and what raises a question from an event. Three of four found it; I missed it. The record's surviving statement ("the stated properties fix the answers") needs its complement: nothing yet says where the properties come from. blind-3's proposal 2 (a trigger on a standing content) is the smallest repair offered, and it moves "why care?" to one authored place without pretending to derive it.
4. **The baseline is tuned for settings where stopping and asking are cheap.** "Never a default" and "send it to a person" are right at a gate and wrong on a sofa. The cost family of proposals (Hugo 1, Zoe 3, my I4, blind-3 4) is one repair, and it should be decided on purpose, as blind-3 says, "not slipped in".
5. **Two loopholes in my own form,** found only by the outside reader: check 5 can be passed by listing a hidden state under `reads`; `support: empirical` requires nothing. Both should be closed before the form is used. blind-3's `concerns` field with a named bridge closes the first.
