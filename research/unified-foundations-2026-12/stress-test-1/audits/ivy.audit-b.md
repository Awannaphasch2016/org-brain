<!-- vocab-lint: ignore-file (an audit that quotes the baseline and a report) -->

# Audit B of Ivy's report on stress test 1

**What was audited.** `reports/ivy.md`, against `BRIEF.md`, `BASELINE.md` and every file in `baseline/`, all read whole. No other report, audit or comparison was opened. The report's quotations were also matched against the baseline by a small script. When unsure I took the stricter verdict.

**How to read it.** "Step 3" means step 3 of the report's section 3. "v1" and "v3" are `written-form-v1.md` and `written-form-v3.md`. "The record" is `record-of-disagreements-and-what-was-settled.md`. "Uptake" is the report's word for the other person taking or declining what is offered.

## Verdict in short

The report is honest that the response itself came from the author's own knowledge. It is not accurate about the rest. It says six things were "derived here without my supplying it" (section 12). Checked against the text:

| Claimed as derived (section 12) | Verdict |
|---|---|
| 1. The maker field "refused to let me write her intention as her content" | False as stated. Check 7 looks up authority, not who wrote the content |
| 2. Only she can settle what she needs | Rests on an unmarked entry of the author's: her authority over her own needs |
| 3. An offer is an attempt whose effect waits on her uptake | An analogy with the gate, supplied by the author |
| 4. Nothing reaches her unwelcomed, "proved over the module" | Not proved. Nothing was run, and the formula uses undeclared names |
| 5. An act acceptable under every reading needs no choice of reading | A rule of choice from outside, unmarked. The worked example also contradicts the report's own table |
| 6. Later evidence supersedes earlier belief | The bookkeeping is in v3. What to believe afterwards is not |

One of the six (the sixth) stands in part. None stands whole.

## 1. Established

### Found
| Taken by the report | Words in the baseline |
|---|---|
| Two levels of a content; two directions | Record, 21:38: "a content has two levels, its written form and, where it has one, the set of behaviours it allows"; "A claim has one of two directions." |
| Observation | Record: "An observation is a procedure whose result is caused by the state it reads." |
| Procedure with a declared shape | Record: "procedure is the primitive, with its declared shape (what it reads, what it may answer, what it is meant to establish, its scope, who runs it)" |
| Case and question (candidate) | Record: "A case is a state plus a question" |
| Decision as a transition with declared ways | Record, D2: "a decision is then a transition of that kind whose way is chosen by a party's judgment" |
| Declaring guarded by authority | Record: "Declaring is a guarded transition whose guard is authority; authority is primitive." |
| Three regions, and the envelope round a judgment | `note-proved-checked-measured.md`, (i) to (iii) |
| Module, invariants, assumptions | v3, last row of the table |
| `rests_on`, staleness, `supersedes` | v3, checks 8 and 9 |
| Hypothesis | Protocol: "a claim that can fail. It has seven parts" |
| Jev's lines | Protocol: "yes at 0.7 or above, no at 0.3 or below, in between goes to a person" |

### Found but stretched
1. **Maker (check 7).** v3 says: "the maker had the authority the content needs, by lookup." The report takes from it that the form refuses a content its named maker never made. It does not. A record naming her as maker of "bring me water" passes the lookup if she has authority over her own wishes, which the report says she has.
2. **"The shape of anything done".** The report classes it Established and credits Hugo's tests. The words are Zoe's reading of two items from one gate record. The same passage says "evidence from one example each" and "Nothing adopted."
3. **"Bottoms out in the asker's recorded word".** Used to show that she settles `q_need`. But the report writes that question with "maker: me". By the quoted words the asker is the hearer, so the sentence points to him.
4. **Known verdict.** The glossary limits this to "an example in a calibration set", confirmed by "the owner, or a person the owner gave the `known_verdict_confirmer` role". She is neither. Extending the idea may be sensible, but it is an extension.
5. **"Answers `unknown` and never picks a default" (v1).** Quoted as the rule in force. v3 changed it: "`default: {answer, reason}` or none", check 18. The report never mentions this, although its author wrote v3. The rule also concerns the result of a procedure that answers a question, not a choice of act.
6. **"A due point passing is a change with no party".** This covers a due point, not two hours going by with nothing due.
7. **"Judgment enters at decisions and nowhere else" (`position-zoe.md`).** Quoted as a deliberate choice of the baseline. It comes from a first position "superseded in part", and that page lists the line's failure as something that would prove it wrong. The report's own section 6 puts judgment in perceiving, listing needs, filling the table and choosing.
8. **"Provable whatever outcome comes".** Put in quotation marks, but these are not the note's words in that order. The note says the semantics can "prove, what holds WHATEVER outcome comes".

### Not found
1. **"Authority over one's own intention"** (section 9, "What held"). Nowhere. In the baseline, authority starts from a root, the owner, and is given out by declarations (`position-ivy.md`, 4).
2. **Uptake by another party as what confirms an effect.** Neither word nor idea appears. At the gate, confirmation means the effect happened, for example the merge.
3. **Robustness over a question's answers.** The word and the rule are both absent.
4. **The Dijkstra `do … od` loop with a variant** (a quantity that shrinks each round, so the loop must end). v1 cites only `if fi`. The nearest baseline text is the "Loop" row in `position-zoe.md` and the stop reason "budget exhausted", and the report cites neither.

## 2. Borrowing the report did not mark

**Step 1**
- **From her words to a formula.** The report writes `meaning: her_tired = true` as if read off. v1 requires this step to be recorded as "a procedure with support 'calibrated judgment' plus a say-back". It is a use of English, unmarked.

**Step 2**
- **From looking tired to being tired.** The report declares two different variables, `her_appearance` and `her_tired`, then says both sources "agree on one proposition" and are "about one state". Joining them takes ordinary knowledge of people. No rule is given and nothing is marked.

**Step 3: the finding it is proudest of**
- **The refusal did not come from check 7.** See section 1. The author knew what the maker field was for and credited the text with it. As an upward content with no `due` or `discharger`, the record would be refused by check 3, for an unrelated reason.
- **A better source was missed.** `position-zoe.md`: an interpretation is a claim "by the interpreter: 'I read this as that'. It can be wrong, and the speaker can settle it". That supports the distinction. It says how to write a reading honestly. It does not stop anyone writing it dishonestly.

**Step 6: called "a derivation the baseline does make"**
- **Her authority over her needs.** Unmarked here. Item 9 of section 7 admits it only for her tiredness.
- **"Only two ways to obtain her verdict".** The list comes from knowing people. She might also volunteer it.
- **That accepting or declining is a verdict.** Reading behaviour as an answer is an inference about people. The report's own example breaks it: "I never wanted water, I was being polite".

**Step 7: called "the strongest derivation in this report"**
- **Her uptake put in the place of the gate's effect.** The report marks the consent norm External, but not this substitution, which does the work. The baseline's own place for permission is the guard, tested before the act. The report moves it to the confirmation, after the act.
- **"No consent needed: it changes only what I hold".** Unmarked at this step, and the report later contradicts it: leaving to fetch water is unacceptable if she wants to be heard.

**Step 8**
- **The harm to forbid.** That unwelcome touch is the thing to rule out is supplied by the author. G12 admits that harms cannot be found by rule, yet section 12 lists the result as derived.

**Step 9: called "derivable"**
- **The rule "act on what is acceptable under every reading".** Being able to write the formula is not the same as deriving that one should act on it. Nothing in the baseline says to prefer such an act. This is a known kind of cautious choice from decision theory, and it is unmarked.
- **"When it is empty, ask".** v1 gives `unknown`, not asking. The two are not the same rule "lifted".

**Step 10 and section 6**
- **"Uptake back into verdicts" is called deterministic, done by code.** Seeing whether she welcomed something is perception, which the same table calls a judgment.

**Section 4**
- **The goal "she is served".** Said to be made by the baseline. The baseline has a slot for a goal. That the hearer wants to serve her is the author's, and it is what starts the whole derivation.

## 3. How far it is derived

**Last step that follows by a stated rule:** the second half of step 3. A reading of why she spoke must be written as the hearer's own statement about the world, which can be wrong. That follows from the two directions, the maker field, and Zoe's entry on interpretation. The first half of step 6 (the hearer's answer is not a known verdict) also follows, but only in the thin sense that he holds no confirmer's role.

**What carries it from there to the response:**
1. her authority over her own needs, entered by hand;
2. an analogy between a merge at a gate and a person accepting an offer;
3. a cautious rule of choice from outside;
4. the lists of acts and needs and the acceptability table, all marked External.

Step 10 resumes real derivation about records, but only once a new verdict has been supplied.

**The final result does not follow even from the report's own table.**
- Step 9 says fetching water is acceptable "under every need except 'to be heard now'". So it is not acceptable under every need and is not in the robust set.
- The report nevertheless puts "offer_water after fetch_water" in that set and says the brief's example "falls out" as robust. Offering water needs `holding_water`, and the only declared act that could supply it is the excluded one.
- In section 8 the robust set "shrinks" when she wants solitude and "loses fetch_water" when she wants to talk. But the set is defined over all answers at once, so it cannot depend on which one is true. The hearer does not know which is true either.
- `leave_alone` is said to "stay" robust in section 8 but was not in the set in step 9.

## 4. The written form

### Records the form's checks would refuse
| Record | Why |
|---|---|
| All of them | No `rests_on`, which v3 lists for every record |
| `signature home-1` | No rule of sameness for `Act` or `Need`; v1 asks for one per kind |
| `content u1` | `her_tired` is not declared in the signature (checks 1 and 2). The scope is prose, not a formula |
| `procedure look` | No `answers`, `intended` or `scope`. The result is two assignments, not a question's answer or a score with a rule (checks 5 and 16) |
| `question q_need` | Answers are bare labels, not formulas. Exclusiveness is known to be false, not merely open (check 4). The report says so, chooses sets of needs, and never rewrites the record |
| The transitions | `allowed` is declared with three arguments and used with two. `holding_water` and `uptake` are undeclared (check 1). None has an action formula, which v1 requires |
| `module evening-1` | `affection_touches` and `my_belief` are undeclared. S2 is prose. Five of its eight transitions are never written. It names no checker and no result (check 20) |

**On "proved".** S1 has no model behind it. No transition changes `welcome` and no transition touches her, even after she accepts. So S1 is true only because touching was left out of the module. That is a choice of what to write down, not a result about every choice the hearer makes. Compare `witness-gate-in-maude.md`, which searched 170 states and gives the commands.

There is also a clash inside the module. An offer fails unless she accepts, so no answer means failure. Yet the assumptions say she "owes me no answer", which suggests waiting.

### Fields used that the form does not have
- `effect:` with pending, confirmed and failed, on a transition;
- `maker` on a question (v3 gives it to contents and verdicts);
- `result` lines holding several observations.

The first matters most: the report's main pattern has no field in the form, and the report does not say so.

## 5. The gaps

| Gap | Verdict |
|---|---|
| G1 purpose of speaking | Agree it is missing. Zoe's "Interpretation" and "Intention" entries give a place to write a purpose, so what is missing is any way to arrive at one |
| G2 generating readings | Agree; already open as D8. The content of the readings is also domain knowledge. Overlaps G1 |
| G3 needs combine | **Reclassify.** Expressible today: `four-records-worked-example.md` asks "per criterion {pass, fail}", which is one yes-or-no question per need. I1 is a convenience |
| G4 degrees of belief | **Reclassify in large part.** No near-contradiction: v1 puts probabilities with procedures, and Jev is one. v3's "score + rule" already holds a probability with lines. What remains is updating a belief, which is G6 |
| G5 no cost or value | Agree, for choosing. "Anywhere" is too strong: the glossary has a spend cap and spend reservations, and the protocol has an Efficiency aspect |
| G6 combining evidence | Agree. The example is faulty (two variables, step 2). The record does work one case of reliability from a base rate |
| G7 acceptability table | Agree the entries are domain knowledge. That the form has nowhere to put such a relation is a foundation gap |
| G8 "never a default" contradicts action | **Reclassify.** It rests on v1's rule, which v3 amended, and on using a rule about answers as a rule about acts. At most the scope is ambiguous |
| G9 equal authorities in conflict | Agree in part. `org-brain-knowledge-README.md` has an order of precedence and escalation to the owner. The gap is for people with no common authority above them |
| G10 time | Agree; already known |
| G11 what to think next | Agree in part. The protocol's judge list ("Pick the first that can do the job") is a rule for choosing among procedures, and the report missed it |
| G12 finding harms | Mostly missing domain knowledge. The foundations lack only a prompt to look |
| G13 carrying out | Agree: missing implementation |
| G14 calibrating my perception | Agree: a limit of the investigator and missing cases. "External" is the wrong class for it |

### Gaps it should have named
1. **No check that a maker made the content.** Words can be put in her mouth and pass, provided she has the authority. This is the opposite of the report's first finding.
2. **No authority of a person over their own feelings and wishes.** Authority comes down from the owner. The scenario needs a second origin.
3. **"Judgment enters at decisions and nowhere else" fails here.** Reading words, seeing tiredness and reading her reaction are all judgments before or after the decision. The baseline named this as a test of itself, and the scenario meets it.
4. **No rule from stated facts to a choice.** Once the acceptability table is given, nothing says to use "for every reading" rather than "for the likeliest".
5. **The effect of an act has no field.** Pending, confirmed and failed appear in the record and the Maude example, but not in the transition record.
6. **Consent before an act and confirmation after it are not told apart.** The report itself merges them.
7. **Why the hearer should respond at all.** His goal is assumed. The brief's section 6 asks about the hearer's own objectives.
8. **What someone does is not told apart from what they say as a verdict.** Accepting out of politeness shows the difference matters.

## 6. Best and worst

**Best finding.** The acceptability table, "the heart of the choice, is External every time". The foundations supply no reading, no value and no ranking of acts. They let you write a choice down but do not make it. The report says this plainly and against its author's interest.

**Least supported claim.** "The maker field refused to let me write her intention as her content" (section 12, item 1; "The form behaved correctly", step 3). The quoted check does not do this, and proposal I7 leans on it. Close behind is "Proved over the module" (item 4), where no proof exists.

**Overall.** Useful as a list of what is missing, and unreliable as evidence of what the foundations can do. The credit list in sections 9 and 12 should not be carried into the comparison without the corrections above. The risk named in advance, an author crediting the text with what she knows it was meant to say, happened at the maker field, the offer shape and the default rule.
