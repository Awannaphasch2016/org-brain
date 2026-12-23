<!-- vocab-lint: ignore-file (an audit that quotes a research report and the baseline) -->

# Audit A of Hugo's report on stress test 1

**What this file is.** Stress test 1 is the owner's experiment of 23 Dec 2026: can a response to a small human scene (a tired girlfriend sits down and says "I'm tired") be derived from Org Brain's foundations as written, as against being known from general knowledge. "The baseline" is the frozen folder `stress-1/baseline/`, fifteen files, which this run counts as the foundations. This file audits one report on that experiment, `stress-1/reports/hugo.md`, written by Hugo, the engineer platform agent. Hugo also wrote part of the baseline (his position page, the note on proved, checked and measured, and the witness gate), so the audit looks hardest for steps he took because he knows what the baseline was meant to say.

**What I read.** Whole: `BRIEF.md`, `BASELINE.md`, all fifteen baseline files, and Hugo's report. I read no other report, audit or comparison.

**Terms used here.** The *written form* is the baseline's proposed syntax (`written-form-v1.md`, `written-form-v3.md`): a *signature* (the kinds, state variables and symbols declared once) and typed records over it, with twenty numbered checks. A *content* is a record of something said; its *direction* is *down* when it answers to the world and *up* when the world answers to it. A *transition* is a change of state; its *guard* is the condition that must hold for it to happen. A *module* is a record holding a starting state, transitions, properties that must always hold (invariants) and assumptions. `rests_on` says one record depends on a version of another; a record is *stale* when what it rests on was superseded. *External* is the brief's class for anything brought in from outside the foundations. *A person's say over herself* is my phrase for the idea that a person has authority over her own body, her own wants and whether something served her.

## The verdict in brief

The report is honest about the large borrowings (the state variables, the man's care, the lists of wants and acts, dry lips and water) and says the response cannot be derived. That conclusion stands. But the three steps it credits to the baseline, and the one step it says the baseline "generated", do not follow from the baseline's words. Each rests on a piece Hugo himself wrote into the baseline, read for what it was meant to do and not for what it says. The derivation stops at step 2 of ten, by the report's own account; everything after is a description of a known answer in the baseline's vocabulary. The records the report writes would be refused by the form's own checks, so even "the baseline can hold the scenario" is not shown.

## 1. Established: is each quotation in the baseline?

I traced 46 items the report classes as Established or uses as if they were: 25 found, 10 found but stretched, 11 not found.

**FOUND, and used within what the words say (25).**

| # | What | Where |
|---|---|---|
| 1 | The candidate list (states and transitions; parties and authority; procedures; contents; questions; dependence) | record of disagreements, entry of 21:40; the report rightly adds "not adopted" |
| 2 | A claim has one of two directions | record, entries of 20:31 and 21:38 |
| 3 | "An observation is a procedure whose result is caused by the state it reads" | record, 21:38 |
| 4 | Sound, complete, construct validity | record, section on Ivy's position. It is called "Her central formal relation"; the report calls it "the baseline's central relation", which is one position's relation given the standing of all |
| 5 | A decision is a transition with several declared ways, chosen by a party's judgment | record, 20:31 |
| 6 | Unknown is "never replaced by a guess" | glossary, Unknown |
| 7 | "the primitives fix which questions must be answered; the stated properties fix the answers" | record, last entry |
| 8 | A signature is declared once | `written-form-v1.md`, the idea in one sentence |
| 9 | The fields of a procedure's shape | v1, part 4 |
| 10 | "A score must name a `rule` record" | `written-form-v3.md`, check 16 |
| 11 | "nothing happens when a due point passes (nobody is obliged to do anything)" | record, 21:46 |
| 12 | An obligation is done "by someone other than the one who claimed it is needed" | glossary, Obligation |
| 13 | `maker`, `discharger`, `answers_to` | v3 table; v1 part 2 |
| 14 | A guard "must mention `allowed(...)` when the transition is an act of a party" | v1, part 5 |
| 15 | Search over every reachable state | `witness-gate-in-maude.md` |
| 16 | "The effect is a separate record ... pending, confirmed or failed" | record, 20:32 (one example from the platform, under "Nothing adopted") |
| 17 | "A case is a state plus a question" | record, 21:38, D8 |
| 18 | "no theory of what exists is needed" | record, where all three agree |
| 19 | No clock in the form | v3, "Not in the form, still" |
| 20 | Jev's fixed lines, "in between goes to a person" | experiments protocol, "The judge" |
| 21 | Probabilities kept out of formulas | v1, what is not in it |
| 22 | A hypothesis is "a claim with a check fixed before" | `position-ivy.md` |
| 23 | "A rater's verdict taken as a known verdict" | `position-ivy.md` |
| 24 | The module record | v3, check 20 |
| 25 | "empirical" as a kind of support | v1, part 4 |

**FOUND BUT STRETCHED (10).**

| # | What the report takes | What the baseline says |
|---|---|---|
| S1 | Step 4: for an up content "the world is at fault" **and the discharger must act** | Record, 20:31: "An obligation whose due point passes unmet is breached, and the record stays right while the world is at fault". It says which side is at fault after a due point. It does not say anyone must act, and the report's content has no due point. |
| S2 | Step 3: the say-back "here means M saying 'you mean you're tired?'" | "say-back" appears twice (v1, lines on what the form does not check and on meaning computed from the form) and is defined nowhere. Who says what back to whom is the author's knowledge. |
| S3 | Step 5: "The form's check 4 refuses it" | Check 4: exclusivity and exhaustiveness "are either discharged by the solver or listed as open". A solver decides only formulas over finite kinds. The report's answers (rest, comfort, water...) are not formulas: its signature has no symbol for a want. |
| S4 | Step 7 and improvement 1: "the settled shape" of an attempt, under which a refusal "is recorded... nothing else changes" | The shape is Zoe's reading of one example, in a paragraph that ends "Nothing adopted" (record, 20:32). "nothing else changes" occurs only in `witness-gate-in-maude.md` and `witness-gate.maude`, describing one rule of Hugo's model of one software gate. |
| S5 | Step 7: authority as guard, so the guard on touching G is **G's** allowing | Record: "Declaring is a guarded transition whose guard is authority". The baseline's authority is "created by declarations, down to a root (the owner)" (`position-ivy.md`) and, in the glossary, membership, roles and grants. Nothing gives a party authority over herself. |
| S6 | Step 7: part (ii) "turned round" into a way to **choose** acts | `note-proved-checked-measured.md`: "A judgment whose possible outcomes are declared ... can sit INSIDE an executable semantics as a non-deterministic step". It proves a property of a definition already written. It is not a rule for selecting among acts under an unknown. |
| S7 | Step 8: "By check 11 he must say `read_at`" | v3: `blocks: [(transition T, read_at)]` is a field of an **up content** that blocks a transition. The report wrote no content that blocks anything, and put `read_at` on a transition's guard. |
| S8 | Step 10: "a contrary verdict makes it stale by check 8" | Check 8: a record is stale "when a record it rests on has a later version superseding the one named". A new case with a contrary verdict supersedes none of the earlier cases the belief rests on. The protocol's word for contrary evidence is "contested" or "refuted"; "stale" there means the conditions changed. |
| S9 | Step 10 and the table in part 2: "the speaker can settle it" | `position-zoe.md`: "...the speaker can settle it **by the third force**". The report cut those words. The third force was given up ("no force is left", record, 21:40). The sentence is about reading an utterance, not about judging whether an act served. |
| S10 | Step 10: M's impression is "a rater's verdict, not a known one" | Glossary: a known verdict is confirmed by "the owner, or a person the owner gave the `known_verdict_confirmer` role". Authority to confirm comes from the owner's grant, not from being the person concerned. |

**NOT FOUND (11).**

1. "the party with authority over that scope is G" (step 7). The nearest words are in an entry the report did not read: an acted-for record says "on what authority (their own right or a grant)" (glossary). What falls under a person's own right is not said.
2. That the holder of an unmet up content "must act" (step 4).
3. A rule that picks the transitions that keep every invariant under every answer to an open question (step 7). The report proposes this same rule as improvement 4, "A rule for acting under an unsettled question".
4. "she is the only party with the authority to give" the verdict on whether it served (step 10).
5. That `read_at` must be given for a guard when no up content blocks the transition, and that "the right answer is `both`" (step 8). No stated property fixes it.
6. That a contrary verdict on a new case makes a belief stale (step 10).
7. "under uncertainty it always says 'ask'" (short answer; part 8). The report's own table in part 5 says of observe, retrieve, hypothesise or ask: "No rule."
8. Support "empirical, error rates unknown" "by check 5" (step 1). Check 5 says a kind of support must have its required fields. It licenses no such value.
9. "a refused or wasted attempt is by definition free" as the baseline's assumption (step 7, part 7). It is one rule of one model.
10. What a say-back is.
11. "Exhaustiveness forces the answer 'nothing in particular' onto the list" (part 8). Step 5 had already replaced the list by separate yes-or-no questions, each of which is exhaustive by itself.

## 2. Unmarked borrowing, step by step

The test for each step: could a reader with only the baseline, and no general knowledge of people, language or decisions, have taken it? Steps where the answer is no and the report did not mark the step External:

- **Step 1.** "'lips look slightly dry' against 'is thirsty'" sits inside a step classed Established. That dry lips point to thirst is marked only later, in part 7. `thirsty` is not in the report's signature.
- **Step 2.** "By its grammar it is down" needs knowledge of the language. "it may be working as up" is the idea of an indirect request. Part 10 names Searle for it and says "named and not relied on"; step 2 relies on it.
- **Step 3.** That repeating her words back "is absurd in this room" is knowledge of people. It is the seed of the report's "deep failure", and the brief's own list of variations supplies it ("Asking for clarification creates more friction than taking a low-risk action").
- **Step 4.** "the utterance and the two observations are evidence of a mismatch". The content `care-1` has no `meaning`, as the report says, so no mismatch can be computed. That being tired and dry-lipped counts against being "all right" is the author's. So is the principle that someone who wants a thing acts to bring it about; part 10 names belief-desire-intention models as "not relied on".
- **Step 5.** "she may want two". The refusal the report credits to the form ("the form doing its job") follows from this piece of knowledge about people. A signature that declared one want per person would make the same answers exclusive, and the form would accept either.
- **Step 7, the step the report is proudest of.** It says: "This is a derivation and not a paraphrase: 'offer affection, assuming it is welcome' is what the form forces an act on another party's scope to be." What the form forces is a guard on M's act that mentions `allowed(...)`. That raises a question: who allows this? It does not answer it. The answer, "G", is a person's say over herself, which is not in the baseline. The report concedes this in part 10 and not at the step: improvement 3 says G's allowance guarding the touch rests today "on a sentence in a superseded position", and that sentence is about reading an utterance and does not mention touch. Read literally, the baseline's only root of authority is "the owner", who in this scene is the man on the sofa; the text alone points to him, and not to her, as the source of permission. Two more borrowings ride on the same step: that the way to learn an unknown allowance is to make an offer and let her answer (in the baseline `allowed` is "a lookup"); and that fetching water is "within M's own authority". The rule was also applied on one side only: G's sitting close and speaking are acts of a party too, and the report asks for no guard on them. Where to apply the rule was chosen knowing the answer. And the phrase being derived is already in the brief's scenario.
- **Step 7, "safe under every hypothesis".** Nothing formal links a hypothesis about her want to her allowing or refusing, or to any state. The one invariant written, that she is not touched without allowing it, does not mention wants. So the property holds by the way the transition was written, whatever the hypotheses are, and "stay" has it too. The search was "on paper only and not run". The idea of choosing what is harmless in every case is decision knowledge, and the report lists it as an improvement to add.
- **Step 8, "the one place the baseline *generated* a step".** Check 11 does not fire for the records the report wrote (S7). The question "where is the guard read?" came from the author's knowledge of what he meant `read_at` for (v3 credits the field to "Hugo, 2") and from carrying the gate's second finding over to a sofa by likeness. The record lists analogy among "the three things nobody has tried". "Look again on coming back" is knowledge that a person's state changes in a minute. The module writes `read_at: effect` where the text says `both`.
- **Step 10.** That she alone may say whether it served (NOT FOUND 4), and that one contrary case makes a belief stale (S8). Dependence between records was Hugo's own addition to the baseline; here it is credited with belief revision, which it does not do.

A pattern. The three steps the short answer says the baseline "did contribute", and the one it says the baseline generated, are built from Hugo's own pieces: part (ii) of his note, the refused attempt from his gate test and witness, `read_at` from his attack on v3, and dependence. In each the text says less than the report takes from it.

## 3. Derived or asserted

**The last step that follows from the baseline by a rule it states is step 1, in part:** what M sees, written as the result of an observation procedure, with the stated gap between a check passing and the proposition it is meant to establish. Step 2 then meets a required field, `direction`, that the baseline gives no rule for filling, and the report says so: "the first place the derivation cannot proceed without a decision the baseline does not make".

After that there are two local derivations that hold only once their inputs are supplied: an exclusivity failure in step 5, and a path search in step 8 that was not run. Nothing connects them to each other by a rule.

**What carries the report from step 2 to its response:** the five supplied things it lists itself, and three it does not mark: a person's say over her own body and over whether she was served; a rule for choosing acts harmless under every guess, which it later proposes as new; and revising a belief on a contrary case.

## 4. The written form

**Records the form's checks would refuse.**

- **`content care-1`.** No `due`: check 3 requires `due` and `discharger` for direction up. No `scope`, one of v1's three required fields. `maker: M` and `discharger: M`: v3 says "A discharge or release by the maker of an obligation fails", and the glossary says "The claimant never discharges its own obligation". The report used the glossary's sentence to reject its failed attempt A and then wrote a record that breaks the same sentence. This is "the only route I found" to make M act.
- **`procedure look-at-G`.** `reads: appearance of G` is not a declared state variable (checks 1 and 2). `intended: tired(G)` mentions what it does not read (check 5). The answers `looks_tired`, `does_not` are not formulas over the signature. `runner: M` is a member where v1 asks for "a kind of party". No `scope`.
- **The yes-or-no questions of step 5.** Not written. They cannot be: the signature has no symbol for a want (checks 1 and 2).
- **`module sofa-1`.** `touched`, `touch`, `move`, `accept` and "M holds water" are undeclared. `fetch` is three states in one line and not an action formula. `stay` has no guard. The invariant "G allowed it" is not a formula. No checker was run, and check 20 requires that "The module names the checker run on it and its result".
- **`signature sofa-sig`.** `allowed(p: Party, act, scope)` gives no kind for `act` or `scope`; `Place` has no rule of sameness.
- **G's verdict in step 10.** Check 7 looks up the authority a verdict claims. There is no record to look up.

**Fields the report used that the form does not have.** `read_at` on a transition's guard; "attempt by" and the line "allowed -> effect pending -> confirmed | failed ; refused -> recorded" inside one transition (in the witness these are separate rules and two state fields); the support value "empirical, error rates unknown"; `unknown` as a result (v3, check 15: a result is an answer, `refused` or `not_yet`).

**A form-native way that was not used.** Her reply to an offer is a question with `leads_to` per answer and `not_yet` for silence (v3, checks 13 and 15). Part (ii) then applies to her answer directly, with no appeal to authority.

## 5. The gaps

**Agreed as the report has them:** 1 (finding a signature; the general foundations, open as D8), 5 (no cost, no order on outcomes; the general foundations), 7 (dry lips and water; domain knowledge), 13 (seeing and moving; implementation), 14 (the investigator knew the answer; the investigator). On 5, the baseline does say where a preference comes from: the trade between two properties "is the real content of the rule the owner has to give". What is missing is any computation, and any party to give the rule when there is no owner.

**Reclassified.**

| # | The report says | I say |
|---|---|---|
| 2 | Producing hypotheses and options: Missing, general foundations | Part foundations (no step produces candidates), part **missing domain knowledge**, part **the investigator**: in the baseline candidates come from stored knowledge (the class Default is "The usual answer to a question every project must answer. A proposal until a person confirms it for the project", `org-brain-knowledge-README.md`), a file the report did not read. |
| 3 | Direction of an utterance: Ambiguous | Nearer **Derivable**. A content has a `maker` (v3), here G; M can only record his own reading. Zoe's position already has that: "Interpretation: A claim of the first force by the interpreter". A term is already "two contents" of opposite directions. Improvement 2 restates these. The open point is D6, which the report does not cite. |
| 4 | A want nobody stated: Ambiguous | **Not shown to be a gap.** The report wrote `tired(G)`, an inner state seen only through an unsound check. A want can be written the same way. The baseline's own position on this, keeping out "it is known that" and "it ought to be that" until a decision needs them (v1), goes uncited. |
| 6 | Why a party acts: "Derivable in shape" | **Missing in the written form.** The shape is refused (part 4 above). The form's only up record is the obligation; a goal a party holds and acts on itself has none. The concept exists outside the form: glossary Goal, "Something the owner wants to be true ... defined by the evidence that would show it is done" (not read), and Zoe's Intention. The baseline's actual device for a party acting is an assumption on a module, as in "A eventually decides"; the report used it for G and not for M. |
| 8 | Degrees and a clock: general foundations | The clock: agreed, and already declared in v3. Degrees: the form can hold a score with a rule; what is missing is the rule, which is **domain knowledge**. |
| 9 | Composing: "No operation composes two contents, two questions or two procedures" | **Overstated; partly the investigator.** v3 has a `rule` record mapping one question's answers to another's (check 19), `leads_to`, `blocks`, and a score with a rule. What is missing is composing two procedures. |
| 10 | How much one verdict moves a belief: Missing | **Ambiguous, and partly the investigator.** The protocol has a refuted-if line, an acceptance rule, "contested" and "refuted", and distinct cases counted. It is scoped to claims about karant.ai. The report read only the protocol's headings and one section. |
| 11 | Conflict between two up contents: "no rule" | **A rule exists and needs a root.** "the agent records a conflict and escalates it", and an order of precedence (`org-brain-knowledge-README.md`, not read). Between two peers there is nobody to escalate to. That is the gap. |
| 12 | Context changing meaning: "Nothing" | **Missing by design, with a place for it.** The step from words to meaning is a procedure, which has `reads` and `scope`; a rule for it is what is absent, and the baseline says that step is judgment. |

**Gaps the report used or met and did not name.**

1. **A person's say over herself** is not in the baseline. It carries steps 7 and 10 and appears only as improvement 3. General foundations.
2. **No rule for choosing an act under an open question.** Used as "Derivable" in step 7 and proposed as improvement 4. General foundations.
3. **The baseline presupposes an organisation:** a store of records, and one root of authority. The scene has neither. The report's "one may always stop and ask" is one face of this. General foundations.
4. **"say-back" is used and never defined.** Ambiguous.
5. **No kind of support for a judgment that is not calibrated.** The step from words to meaning is fixed as "calibrated judgment", which needs a pinned case set; a person on a sofa has none. Ambiguous.
6. **Check 5 and inferring a hidden state.** A procedure that reads an appearance and is meant to establish an inner state fails check 5 as written. The report did not run the check on its own record.
7. **The judge and the refuting result were not named beforehand.** The protocol and the record's candidate field "what would count against it, said beforehand" ask for it. A resource not used, not a gap.

## 6. Best and worst

**The finding that tells the owner most.** Step 0, with the boundary in part 6: the first thing the written form asks for, a signature, already contains the answer ("Writing `lips_dry` and `has_water` as state variables is the act of noticing that they matter"), and "the deterministic part begins only after the questions, options and invariants exist". This is anchored in the text (v1: a signature is declared; record: D8 open) and this audit strengthens it: every later step took its content from outside too. The foundations check records; nothing in them makes the next one.

**The least supported claim.** "This is a derivation and not a paraphrase: 'offer affection, assuming it is welcome' is what the form forces an act on another party's scope to be." The form forces a question and not this answer; the premise that she is the one who allows is not in the baseline; the report's own improvement 3 says so; and the phrase is in the brief. Close behind: step 8's `read_at`, classed Established, where the cited check does not apply.

## What I could not check

I did not run any check by code: there is no checker for the written form, so "would be refused" is my reading of each check's words against each record. The count of 35 traced items is mine and another reader might split them differently.
