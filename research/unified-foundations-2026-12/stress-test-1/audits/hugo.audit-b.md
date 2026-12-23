<!-- vocab-lint: ignore-file (an audit that quotes the baseline and a report) -->

# Audit B of Hugo's report on stress test 1

**Verdict.** The report is right that the baseline does not produce a response, and it is open about much of what its author supplied. Its positive claims are weaker than it says. It credits the baseline with three contributions and one generated step (looking again on return). None of these four follows from the baseline's words as claimed. The last step that clearly follows is step 3. After that the report runs on an assumed duty to care, which the form's own check would refuse; lists the author supplied; and a rule of consent that the baseline does not contain.

I read the brief, the baseline note, all fifteen baseline files and the report. I checked the main quotations by text search. I ran nothing else: judgments about what the form's checks would refuse are from reading the checks, since no checker exists. File names below are files in `baseline/`; "record" means `record-of-disagreements-and-what-was-settled.md`.

## 1. Established

### Found, and used for what it says (22)

| # | Used in the report | Baseline |
|---|---|---|
| 1 | The candidate list | record: "states and transitions; parties and authority; procedures with a declared shape; contents with a written form and a direction; questions; dependence of one record on a version of another". The report rightly says "not adopted" |
| 2 | Two directions | record: "a claim has one of two directions (it answers to the world, or the world answers to it), and this is a field of the claim" |
| 3 | Which side is at fault on a mismatch | record: "breached, and the record stays right while the world is at fault" |
| 4 | Observation | record: "An observation is a procedure whose result is caused by the state it reads" |
| 5 | Sound, complete, construct validity | record and `position-ivy.md`: "C is sound for P if C passing implies P" |
| 6 | Words to formula | `written-form-v1.md`: "a procedure with support "calibrated judgment" plus a say-back" |
| 7 | Question | `written-form-v1.md`: "A finite list of answers, each a formula" |
| 8 | Decision as a kind of transition | record, D2 |
| 9 | Declaring is guarded by authority | record: "Declaring is a guarded transition whose guard is authority; authority is primitive" |
| 10 | What holds whatever outcome comes | `note-proved-checked-measured.md`: "it can say, and prove, what holds WHATEVER outcome comes" |
| 11 | Which outcome is right is only measured | same file, part (iii) |
| 12 | Unknown is not guessed | `org-brain-GLOSSARY.md`: "never replaced by a guess such as approved, running, ok or 0" |
| 13 | What the foundation is for | record: "the primitives fix which questions must be answered; the stated properties fix the answers" |
| 14 | A signature is declared first | `written-form-v1.md`: "A project declares a signature once" |
| 15 | A score needs a rule | `written-form-v3.md`, check 16 |
| 16 | No clock | `written-form-v3.md`: "Not in the form, still: a clock" |
| 17 | No theory of what exists | record: "no theory of what exists is needed" |
| 18 | Obligation | glossary: "Something that must be done by someone other than the one who claimed it is needed" |
| 19 | Case | record: "A case is a state plus a question" |
| 20 | Search over reachable states | `witness-gate-in-maude.md`: "search init =>* S such that false" |
| 21 | Rater's verdict taken as a known verdict | `position-ivy.md` |
| 22 | No probabilities inside formulas | `written-form-v1.md`, "What I would NOT put in it" |

### Found but stretched (11)

1. **The guard rule.** `written-form-v1.md` says a guard "must mention `allowed(...)` when the transition is an act of a party". The worked example calls this "authority, a lookup": may this party do this act? The report turns it into the *other* person's consent at that moment. The words "consent" and "welcome" occur nowhere in the baseline.
2. **A refused attempt changes nothing.** The report joins two sources into one quotation and calls it "the settled shape". The record says "A refused attempt is recorded. An act that changed nothing is still a row". "Nothing else changes" is a comment on one rule of Hugo's own gate model. The wider shape is Zoe's reading of "one example each", followed by "Nothing adopted". In the gate, a refusal means the actor lacks authority, not that an offer was declined.
3. **`read_at`.** Check 11 makes it part of `blocks`, on a content with direction up that blocks a transition. The report uses it for looking again at a person's state. No record in the report has a `blocks` field.
4. **Staleness.** Check 8: a record is stale when what it rests on "has a later version superseding the one named". A contrary verdict on a *new* case supersedes no earlier case, so nothing goes stale. The nearest rule is the protocol's "contested".
5. **"The speaker can settle it."** The quotation is cut short. `position-zoe.md` reads: "the speaker can settle it **by the third force**". The record later settles that "no force is left". The report warns that the source is partly superseded, but not that the words it dropped are the abandoned part. The sentence is also about what someone *meant*, not whether an act *served* them.
6. **"Nothing happens."** The record says it of one thing: "nothing happens when a due point passes". The report uses it for why any party ever acts.
7. **"The discharger must act."** The baseline says the world is at fault. The nearest support is a table field, "on a mismatch, who must do what". No rule makes the discharger act.
8. **"Check 4 refuses it."** Check 4 says exclusivity is "either discharged by the solver or listed as open". It allows an open entry. That she may want two things at once is the author's knowledge.
9. **"By check 5" the glance is "empirical, error rates unknown".** Check 5 requires a calibration only for calibrated judgment. The remark about error rates is from `position-ivy.md`.
10. **"Open as D8."** D8 asks where *contents* come from, was "partly answered", and is not in the record's later "Still open" list. It never mentions finding a signature.
11. **"Under uncertainty it always says ask."** The source is one line on one judge of experiment cases: "in between goes to a person". That person is a third-party judge, not the one being asked about. The report's own part 5 says of the same choice: "**No rule.**"

### Not found (5)

1. That each person has authority over their own body or wants. `position-ivy.md` says authority is "created by declarations, down to a root (the owner)". The report's improvement 3 concedes the point, but step 7 uses it as given.
2. That an act on another party's scope needs that party's permission.
3. That `both` is "the right answer" for `read_at`. The form only demands that the field be filled.
4. That G is "the only party with the authority" to say whether it served. The glossary's known verdict gives that to the owner or someone the owner named.
5. Attempts, effects and utterances as records *of the written form*. The form has content, question, procedure, case, verdict, transition, rule and module. The attempt shape is in the record of disagreements only.

## 2. Unmarked borrowing, step by step

The test: could a reader with only the baseline have taken this step?

| Step | Verdict |
|---|---|
| 0. Signature | No, and the report says so. Honest. |
| 1. Observations | The shape, yes. |
| 2. Utterance | **No, not marked.** That the sentence is a report "by its grammar", and may work as a request, is knowledge of language. The step is marked only Ambiguous; Grice and Searle appear much later, as "not relied on". |
| 3. Words to meaning | The shape, yes. **"The remedy is absurd in this room" is not marked**; it is social knowledge, and it seeds the "deep failure" of part 8. |
| 4. Why M acts | M's care is marked External. **Not marked: that being tired counts against "all right"**, and that a mismatch obliges M. |
| 5. Hypotheses | The list is marked in part 7. **Not marked: that the answers overlap**, which is the whole ground for changing the question. |
| 6. Options | Marked. |
| 7. Choosing | **No, not marked, in four places; see below.** |
| 8. Carrying out | **No, not marked.** That her state may change while he is away, and that he should look again, is common sense placed in a field meant for something else. |
| 9. Outcome recorded | The shape, from the record, not the form. |
| 10. Did it serve | **No, only half marked.** Her authority over the verdict is doubted in part 7, yet the opening counts it as a contribution. The staleness claim is wrong. |

**Step 7, which the report calls "a derivation and not a paraphrase".**

- **The consent rule is brought in.** From "a guard must mention `allowed`" one gets `allowed(M, touch, ...)`: may M do this? The report writes `allowed(G, accept x, G)`: may G accept, about herself? By the report's own premise that is always true, so it blocks nothing.
- **The answer was in the question.** The brief says "offer her affection, assuming it is welcome". The report presents this wording as what the form forces and does not say it was handed over. The idea of acting without settling the intention is also in the brief, sections 3 and 6.
- **The "safe under every hypothesis" result was never worked out.** No variable stands for what G wants, so no hypothesis can change anything in the module. `touched` is in the invariant but is never declared or set.
- **It contradicts itself.** Step 7 says fetch-and-offer is safe under every hypothesis listed, which includes "to talk". Part 8 says that under "wants to talk" it is "no longer safe, so the safe set may be empty". With no way to write the cost, fetching stays safe in the model. `stay` is always safe, so the set is never empty, and the slide to "ask" does not happen.

## 3. Derived or asserted

**Last step that follows by a stated rule: step 3.** The passage from her words to a meaning is a procedure done by judgment and confirmed by a say-back. This gives the *kind* of step, not its result.

Step 7 keeps one valid conditional: *if* someone supplies a complete list of outcomes, a module and invariants, one can check what holds under all of them. The report states this and does not carry it out.

From step 3 to the response the report is carried by: the assumed `care-1`; lists taken from the brief and general knowledge; the consent rule; the idea that refusal is free; and the author's preference for acting. Nothing selects water or affection over `stay`. The report admits it cannot choose within the safe set, but not that doing nothing is in that set.

## 4. The written form

**Records the form's checks would refuse**

- **`care-1`.** Check 3: `due` is missing (the report says so). **Check 7: maker and discharger are both M**, and "A discharge or release by the maker of an obligation fails". The report does not notice. It drops failed attempt A for breaking the glossary's rule about the claimant, then breaks the same rule's counterpart here. This is the record that makes M act at all.
- **`look-at-G`.** Check 2: "appearance of G" is not a declared state variable. Check 5: `intended` is `tired(G)`, but "`intended` mentions only what is read or given". `scope` is missing, and the answers are not formulas.
- **`sofa-1`.** Checks 1 and 2: `touched`, "M holds water" and "G allowed it" are undeclared. Check 20: the assumption is prose, no checker result is named (the report says it was not run). `fetch` puts three states in one transition, which hides the time away from her that part 8 depends on.
- **`sofa-sig`.** `Place` has no rule of sameness; `act` and `scope` have no kinds.
- **The yes-or-no questions of step 5** are never written. With no symbol for wanting, they would fail check 1.

**Fields used that the form does not have there**

- `read_at` on a transition. It is also given two values: `both` in step 8, `effect` in the module.
- Result lines on a transition ("effect pending", "refused").
- `unknown` as the state of a question: version 3 lists only the answers, `refused` and `not_yet`.

No record carries `rests_on` with a version, though step 10 depends on it.

## 5. The gaps

| # | Report's gap | My verdict |
|---|---|---|
| 1 | Finding a signature | **Agree**, foundations. The D8 reference is loose. |
| 2 | Producing hypotheses and options | **Split.** No step that calls for a list: foundations. What people want when tired: domain knowledge. |
| 3 | Direction of an utterance | **Reclassify: largely derivable.** Her words as one content, his reading as another with `maker: M` and `rests_on` the first. The report's improvement 2 is this composition. What is missing is a rule telling one to do it. |
| 4 | A want nobody stated | **Reclassify: derivable** as the interpreter's own claim, as the report half says. |
| 5 | Cost, benefit, order on outcomes | **Agree** for choosing acts. Too absolute elsewhere: the glossary has a spend cap and the stop reason "budget exhausted"; the protocol has "Cost, rounds and time". |
| 6 | Why a party acts | **Agree, and it is worse than stated:** the proposed shape fails check 7. That M cares is domain knowledge. |
| 7 | Dry lips and water | **Agree**: domain knowledge. |
| 8 | Degrees and a clock | **Split.** Clock: agree, declared by the form. Degree: not a gap; "slightly dry" can be one answer in a finite question. |
| 9 | Composition | **Agree in part.** The `rule` record (check 19) maps one question's answers to another's; the report overlooks it. |
| 10 | How much a verdict moves a belief | **Agree in part.** Amount: missing. But the protocol has an acceptance rule and the statuses contested, refuted and stale. |
| 11 | Two parties' conflicting wants | **Agree** for equals. The knowledge README has precedence and escalation; the report says it did not read that file. |
| 12 | Context changing meaning | **Agree**, foundations. |
| 13 | Seeing, moving | **Agree**: implementation. |
| 14 | The author knew the answer | **Agree**: limit of the investigator. |

**Gaps it should have named**

1. **Authority to act and another's consent are not told apart.** The baseline has only the first.
2. **An observation cannot be aimed at a hidden state.** Check 5 forbids `intended` from naming what was not read, so "looks tired, therefore perhaps is tired" cannot pass. This is close to a contradiction with the definition of a check, which exists to link the two.
3. **"I cannot tell" has no place in a version 3 result.** Check 15 allows answers, `refused` and `not_yet`; the glossary demands Unknown in every closed set. The report says it found nothing Contradictory.
4. **A duty taken on by oneself is refused.** Maker and discharger may not be the same party, so a self-set aim cannot be met by its owner.
5. **Contrary evidence does not trigger staleness.** Only a superseding version does.
6. **No record kind for an act, an attempt, an effect or an utterance**, though the record of disagreements calls them the shape of anything done.

## 6. Best and worst

**Best finding.** Of the brief's ten questions about how reasoning proceeds, the baseline raises at most four, and producing the next record is left to judgment: "the deterministic part begins only after the questions, options and invariants exist". The count of four is generous, since "revising" rests on the staleness error and two others are about acts, not "records already made" as the report says.

**Least supported claim.** That "offer affection, assuming it is welcome" is "what the form forces an act on another party's scope to be". The form asks whether the actor has authority. Consent was supplied by the author, and the wording came from the brief. Close behind: that the baseline "always says ask", which the report's own table contradicts.
