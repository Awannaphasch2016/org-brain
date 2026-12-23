<!-- vocab-lint: ignore-file (a comparison that quotes the reports, the audits, the baseline and the owner's brief) -->

# Stress test 1, compared through one lens: the proposed improvements

Written on 23 Dec 2026 from 22:35 ICT (clock read), by a reader who took no part in the foundations, the reports or the audits.

## What this file is

Stress test 1 is the owner's experiment of 23 Dec 2026. It asks whether Org Brain's foundations, as written down, let a reader derive a response to a small scene (his girlfriend sits beside him and says "I'm tired"; he sees that she looks tired and that her lips are slightly dry), as against the reader knowing a good response already. Four reports were written, each alone: by Zoe, Hugo and Ivy, the three platform agents who also wrote the foundations, and by blind-3, a reader who had seen none of that work. Each report ends with proposals for improving the foundations.

This file looks at those proposals and at nothing else. It collects them, groups the ones that say the same thing in different words, and for each group states the gap it answers, the route it takes, the new assumptions it brings and what the audits did to it. It then tries each group on three situations that have nothing to do with a tired girlfriend, to see whether the proposal was shaped by that one example. It ends with the conflicts between proposals and an order of priority.

**Read, whole:** `BRIEF.md`, `BASELINE.md`, the fifteen files in `baseline/`, the reports `reports/zoe.md`, `reports/hugo.md`, `reports/ivy.md` and `reports/blind-3.md`, the note `reports/BLIND-READERS.md`, and the eight files in `audits/`.

**Not read:** the three review files already in `compare/`, the other author's book, any web page. No connector was used and nothing was run.

**What is observed and what is mine.** Sections 1 to 3 report what the texts say and name the file. Two things in section 3 are mine and are marked: the count of new assumptions, and a route label where I differ from the author. Sections 4 to 7 are my reading throughout. The tests in section 4 need a view of what a wrong answer is in each situation; that view comes from my general knowledge, which is the kind of borrowing this experiment is about, so section 4 says each time what I took to be wrong.

**A limit on the evidence.** Zoe and Hugo run on one model. Ivy runs on another, and blind-3 on a model of Ivy's family. So no two of the four reports are independent in the full sense, and the brief's section 12 asks "Whether apparent agreement reflects foundational adequacy or merely shared LLM prior knowledge". An audit is one auditor's reading and can be wrong.

## Words used here

- **The baseline:** the fifteen files in `baseline/`. In this run they are what "the foundations" means.
- **The record:** `baseline/record-of-disagreements-and-what-was-settled.md`, the evening's argument among Zoe, Hugo and Ivy and what they settled. Its open questions are numbered D1 to D11.
- **The written form:** the baseline's proposed syntax (`written-form-v1.md`, `written-form-v3.md`, cited as v1 and v3): small typed records with twenty numbered checks that code could run. No checker exists yet.
- **Content:** a record of one thing said, with its exact words and its maker. Its **direction** is **down** when it is right if it fits the world, and **up** when the world is supposed to come to fit it. A wish, a goal and an obligation are all up contents.
- **Obligation:** in the Glossary, "Something that must be done by someone other than the one who claimed it is needed". It has a **due point** (when it falls due) and a **discharger** (who may do it).
- **Transition:** a change of state. Its **guard** is the condition that must hold before it may happen. For an act of a party, v1 says the guard "must mention `allowed(...)`", which is a lookup of authority.
- **Procedure:** a way of finding something out, with a declared shape: what it `reads`, the question it answers, what it is `intended` to establish, who runs it, and its kind of **support** (proof, a check by code, observation, a judgment measured against cases, or an authorisation).
- **Module:** a starting state, a set of transitions, and the properties claimed of them. An **invariant** is a property claimed of every reachable state.
- **`rests_on`:** a field saying one record depends on a named version of another. A record is **stale** when what it rests on has been superseded.
- **The gate:** the approval step of a project in Org Brain. The baseline holds one executable model of it (the **witness**, in the tool Maude) and two rebuilds by fresh readers. The witness, with Hugo's reading of the code, found that an obligation raised between an approval and the merge that carries it out is not seen by the merge; the baseline calls this "check, then act".
- **`read_at`:** a v3 field that says whether a block on a transition is read when the decision is taken, when its effect happens, or both.
- **The envelope:** Hugo's word in the baseline for what can be proved to hold whichever way a judgment comes out.
- **Jev:** the small decision model Org Brain uses for yes-or-no and pick-one judgments. The experiments protocol gives it fixed lines: "yes at 0.7 or above, no at 0.3 or below, in between goes to a person".
- **Decision theory:** the established study of how to choose when the facts are uncertain. It is outside the baseline. Three of its rules come up below, named from my general knowledge and not read for this run: choosing by the worst case; dropping an act when another is at least as good in every case (**dominance**); and asking only what could change the choice (**the value of information**).
- **The brief's seven routes** (section 9 of `BRIEF.md`): composition of what exists; generalisation of a concept; refinement of a definition; separation of things wrongly joined; unification; a rule of composition or transformation; reuse of established work. A proposal that takes none of these is a new primitive.

Proposals are tagged by report: Z1 to Z5 (Zoe), H1 to H6 (Hugo), I1 to I7 (Ivy, her own numbering), B1 to B7 (blind-3).

---

## 1. The proposals as written (observed)

Twenty-five proposals and one question left open on purpose.

### Zoe (`reports/zoe.md`, part 10)

Zoe does not tie her proposals to her gap numbers; the matching in the third column is mine.

| Tag | Her words | Gap in her table |
|---|---|---|
| Z1 | "Let one act carry several contents. Generalise what the record already found for terms." | G1 |
| Z2 | "Make 'acceptable under every open reading' a named rule of choice, since it is derived from what we have." | none listed; it is her step 6 |
| Z3 | "Do not add value or likelihood as a primitive yet. First try whether an upward content without a due point (a standing concern) and an ordering of states by how many standing concerns they meet is enough." If not, "a measure is needed and should be borrowed from decision theory, not invented." | G4, G5, G6 |
| Z4 | "Treat 'where readings come from' as a procedure with support 'calibrated judgment', whose result is a question with an always-open obligation of exhaustiveness." | G2 |
| Z5 | "Leave the theory of why sayings are said outside the foundations, as a source to cite, and give it one door in: step 3's reading procedure." | G8 |

### Hugo (`reports/hugo.md`, part 10)

"None adds a primitive. Each is a refinement, a separation or a rule."

| Tag | His words | Gap in his table | Route he names |
|---|---|---|---|
| H1 | "Say what an attempt leaves behind." A required field on every transition that is an attempt: "what a refusal leaves changed, what a failed effect leaves changed, and whether the transition can be undone." Then "'ask' becomes one transition among others with its own entry." | 5 | refinement |
| H2 | "Take direction off the record of an utterance and put it on each reading." Each reading is "a separate content, made by the reader, resting on the utterance, with its own direction and a field naming who can settle it." | 3, 4 | separation |
| H3 | "First-person authority as an authority record. … Each party has authority over a declared scope of its own states (what it wants, what it allows)." | none listed | generalisation |
| H4 | "A rule for acting under an unsettled question. … Safe under all: may proceed. Safe under none: must not. Otherwise: the question it depends on is the one worth settling." | none listed | a composition rule |
| H5 | "Treat producers of lists as procedures whose error is what they leave out." | 1, 2 ("This does not close gaps 1 and 2. It makes them measurable") | application of an existing relation |
| H6 | "Do not add degrees or a clock yet." | 8 | none |

Used in his part 6 and not listed: each hypothesis "as one yes-or-no question put to a judge that returns a probability, with fixed lines", which he calls "a generalisation: Derivable, untested".

### Ivy (`reports/ivy.md`, section 10)

| Tag | Her words | Gap in her table | Route she names |
|---|---|---|---|
| I1 | "A question may have answers that combine." Answers are subsets of a finite set of atoms. | G3 | refinement |
| I2 | "Beliefs as a typed result of a procedure, kept out of contents." A procedure "may return a distribution over a question's answers, with declared lines that map it to an answer, `refused` or `not_yet`." | G4 | refinement, and reuse of Jev's form |
| I3 | "Cost and value as declared fields of a transition, with each field buying a check". The chooser "must name the value table it rests on". First "test whether 'acceptable(a, h)' (a yes-or-no table) is enough without numbers." | G5 | composition, and reuse of decision theory |
| I4 | "Scope the rule 'never a default'." For a party choosing an act, "the declared module must name its explicit no-op act and its effects." | G8 | refinement |
| I5 | "Arbitration between equal authorities." A module with two or more parties that hold up contents "must name its rule." | G9 | composition |
| I6 | "The offer shape, named. … attempt → allowed or refused → effect pending → uptake by party P → confirmed or failed." | none listed | "No new primitive" |
| I7 | "Do not add 'purpose' or 'implicature' as primitives yet." What can be required of the judgment that produces readings: "its output is a question with declared answers; the maker of each reading is the hearer, never the speaker; the speaker alone can confirm a reading." | G1, G2 | none |

Used in her step 9 and not listed: `robust(a) ≜ ∀ h ∈ answers(q_need) : acceptable(a, h)`, with "when it is empty … Ask, or observe more."

### blind-3 (`reports/blind-3.md`, part 10)

"None needs a new primitive."

| Tag | Its words | Gap in its table |
|---|---|---|
| B1 | "Split the up direction by refinement." `due`, `discharger` and `blocks` are required only of an obligation. "A wish or goal needs only a maker and a statement of who judges it met." | 3 |
| B2 | "Give a standing content a trigger. Add `when:` (a state formula) to an up content … A transition that raises a goal or question must name the standing content it comes from." | 1 |
| B3 | "State the relevance rule. *Relative to a goal and a set of transitions, a question is open if and only if two of its answers give different permitted transitions; any other question may be dropped.*" | 8 |
| B4 | "Use the envelope to choose, then admit a preference." Remove acts that may harm under some answer not excluded; drop any act another includes; then apply "an ordering of outcomes that a party with authority has declared, or return 'undecided' and say so." | 2 |
| B5 | "Separate what is read from what is concluded." A new `concerns` names the hidden variable. If it differs from `reads`, "the record must name the bridge: a rule that may be marked 'usually', with the cases or the word it rests on, or 'none, assumed'." | 4, 5, 12 |
| B6 | "Let `allowed` answer yes, no or not known, treat not known as no for acts that touch another party, and give every grant a `read_at`." | 9, 10 |
| B7 | "Record an expected response on a transition, so that a departure from it reopens the questions it rested on." | 14 |
| left open | "Joining likelihood to action (gap 6) I leave open. … It should be decided on purpose and not slipped in." | 6 |

---

## 2. The groups

Sixteen groups. The last column says whether the members are one proposal under different words or only neighbours.

| Group | The proposal in one sentence | Members | One proposal? |
|---|---|---|---|
| G1. Wish and obligation told apart | An up content that is a wish or a goal needs no due point and no discharger; only an obligation does | B1; Z3, first half | Yes. B1 changes the form; Z3 uses the result as the first thing to try. Hugo met the gap and proposed nothing. Ivy wrote such a goal ("she is served") without noticing that the form refuses it (`ivy.audit-a`) |
| G2. A trigger on a standing content | A standing wish says under what condition it is wanted, and whatever raises a goal or a question names the standing content it came from | B2 | Alone |
| G3. The saying kept apart from its readings | What was said is one record; each reading of it is another | Z1, H2, I7 (second half); blind-3 writes it as record R4 without listing it | Not quite. Zoe puts the further contents on the speaker's act; Hugo, Ivy and blind-3 make them the reader's. See conflict C1 |
| G4. Lists come from a declared judgment | Candidate readings and options come from a judged procedure, which is scored by what it leaves out | Z4, Z5, H5, I7 (first half) | Yes, with different emphasis: Zoe and Ivy place the judgment, Hugo says how to measure it |
| G5. What is read kept apart from what is concluded | A procedure names what it has access to, what it concludes about, and the rule that joins the two | B5 | Alone |
| G6. A person's own authority | Each party is the source of authority over a scope of its own; a permission can be unknown; a permission is read again when the act happens | H3, B6; used unlisted by Zoe (step 7), Ivy (steps 6 and 7), blind-3 (step 14) | Neighbours. H3 gives the source; B6 gives the unknown value and the time of reading |
| G7. The offer as a named shape | An attempt whose effect waits on the other party's acceptance | I6; all four reports use an offer | The word is shared, the construction is not. See conflict C3 |
| G8. Act only on what is safe under every open answer | Keep the acts that break no stated property whichever way the unsettled question comes out | Z2; H4, first two clauses; B4, first stage; Ivy's `robust(a)` | Yes. Four names for one thing: "acceptable under every open reading", the "safe set", `robust(a)`, `permitted(S)` |
| G9. A question counts only if its answers change what may be done | Other questions may be dropped | H4, third clause; B3 | Yes, with one difference: Hugo says such a question is "the one worth settling"; blind-3 says only that the others "may be dropped" |
| G10. Choosing among what is left, without numbers | Some order on acts or outcomes that needs no probability | Z3, second half; H1; I3; B4, second and third stages; blind-3's open question | No. Four different devices. See conflict C6 |
| G11. Doing nothing and asking are acts | Each is listed among the acts with its own effects | I4; H1, the clause on "ask" | Yes |
| G12. An expected response said beforehand | A transition records what is expected to follow, so that a departure can be noticed | B7 | Alone |
| G13. A question whose answers combine | One question over a set of atoms, answered by a subset | I1 | Alone. The other three split the question into one yes-or-no question per candidate |
| G14. A degree of belief as a procedure's result | A procedure returns a spread over a question's answers, with declared lines | I2; Hugo, part 6 | Yes |
| G15. A named rule for conflict between equals | A module with two parties who each want something names the rule that decides between them | I5 | Alone as a proposal; all four reports found the gap |
| G16. Restraint | No new primitive; no numbers, clock, degrees or theory of purpose yet | Z3, Z5, H6, I7, blind-3's open question | Yes |

**Observed about the agreement.** Three of the widest agreements have a source outside the foundations. The offer (G7, all four) is in the scenario's own text: "offer her affection, assuming it is welcome" (`BRIEF.md`, section 2). The rule of G8 (all four) is hinted at in the brief: "An action can satisfy an intention that has not been fully identified" (section 6). The restraint of G16 (all four) is asked for by the brief ("Before proposing a new primitive, investigate whether …") and by rule 3 of `BASELINE.md` ("Do not add a primitive to get past a difficulty"). `audits/zoe.audit-a.md` sets the first two side by side with the brief's words.

Six groups rest on one report. G2, G5 and G12 are blind-3's alone, and so is G1 as a change to the form. G13 and G15 are Ivy's alone.

---

## 3. Each group: gap, route, new assumptions, and the audits

"Assumptions" counts what the foundations would have to take as given that they do not take as given today. The count is mine; each assumption is named so it can be checked.

### G1. Wish and obligation told apart

- **Gap.** v1 requires `due` and `discharger` "if and only if the direction is up". So the thing that sets the whole scene going, that he cares how she is, cannot be written. Zoe: "'I care how she is' has neither" (part 4). Hugo's `care-1`: "its `due` (required for direction up) is not a time or an event" (step 4). blind-3: "A plain wish cannot be written" (failed attempt A).
- **Route.** Separation of things wrongly joined.
- **New assumptions (mine): none.** It removes a requirement. "Who judges it met" would be a new field, and the Glossary's Evidence entry already has "who checks it".
- **The audits strengthen it.** They raise the gap from an awkward fit to a conflict between two baseline files: the Glossary's Goal is "Something the owner wants to be true … defined by the evidence that would show it is done", with no due point and no discharger, and the form cannot hold it (`zoe.audit-a` on G6; `zoe.audit-b`: "Reclassify: Contradictory"; `hugo.audit-a` on gap 6; `blind-3.audit`: "The best gap found by a stated check"). The two audits of Hugo add that his `care-1` breaks check 7 as well, since its maker and its discharger are the same party. One caution from `blind-3.audit`: blind-3 read `discharger` as the one who judges, where the Glossary means the one who does the thing owed, so "who judges it met" has to be a field of its own.

### G2. A trigger on a standing content

- **Gap.** Nothing in the baseline turns an event into a question, a goal or a duty for anyone. blind-3: "No rule says 'when a party asserts P, consider Q'" (step 6). Hugo: "Nothing in the baseline makes a party act" (step 4). Zoe: "the baseline has nowhere to put that" (part 7). Ivy did not name it; both her audits did (`ivy.audit-a`, U1: "Why respond at all").
- **Route.** Refinement of a definition (one field on the up content). It also reuses something the baseline has in a superseded page: `position-zoe.md` lists "Pattern, method" among the things it expects to derive, as "A conditional claim of the second force: in such a situation, proceed so".
- **New assumptions (mine): one.** Every chain of reasoning begins from an authored "when this, I want that". blind-3 says it holds this belief and has "not shown it", and that the proposal "does not derive care; I do not think a foundation can."
- **The audits do not weaken it.** `blind-3.audit` calls the gap "the strongest finding" and confirms by its own search that the baseline has no such rule: "even the one executable example fires its `raise` rule with no ground." blind-3's own warning stands beside the proposal: a standing pattern "puts the answer in by hand".

### G3. The saying kept apart from its readings

- **Gap.** "I'm tired" may be a report and a request at once; the form gives a content one direction and has no record for the act of saying (Zoe G1; Hugo gaps 3 and 4; Ivy G1; blind-3 gap 7).
- **Route.** Zoe: generalisation, from "A term is two claims, one of each direction". Hugo: separation. The audits: mostly composition of what exists.
- **New assumptions (mine): one or two.** A record for the saying itself. For H2 and I7, also that somebody can settle each reading, which leans on G6.
- **The audits weaken the novelty and one ground.** `hugo.audit-b`: "largely derivable. … What is missing is a rule telling one to do it." `zoe.audit-a`: "The form is not 'too tight'. It has no record for the act of saying". Against I7's ground, `ivy.audit-b`: "No check that a maker made the content. Words can be put in her mouth and pass". Against Z1's ground, `blind-3.audit`: carrying the term's two claims over to an utterance "is an analogy".

### G4. Lists come from a declared judgment

- **Gap.** Where candidate readings, options and kinds come from (Zoe G2; Hugo gaps 1 and 2; Ivy G1 and G2; the record's question D8, "Where do contents come from?").
- **Route.** Application of an existing relation. The baseline already places the step: "The step from words to formula is a procedure with support 'calibrated judgment' plus a say-back" (v1).
- **New assumptions (mine): one for H5.** Cases exist in which someone later names what the list left out.
- **The audits weaken it in two ways.** Z4 "offers as new what v1 largely has" (`zoe.audit-b`). And the group leaves two holes open. The form "has no record that says 'these are all the questions'" (`zoe.audit-a`), so Z4's always-open obligation has no record to stay on once a question is split into yes-or-no questions. A judgment that cannot be tested first "has no kind of support" (`zoe.audit-a`, in its list of gaps the report should have named; `hugo.audit-a` makes the same point in its own list). One report supplies evidence of the second hole: in blind-3's failed attempt C the reading procedure fails check 5 when written honestly, and with the label "empirical" it passes every check, "because that kind of support has no required field. That is a loophole."

### G5. What is read kept apart from what is concluded

- **Gap.** Check 5 says "`intended` mentions only what is read or given". He reads a face and concludes tiredness. blind-3: "If I list only the face under `reads`, the record is ill formed. If I list `tired` under `reads`, it passes. By the same licence I can list `want(F)`, and mind-reading passes too" (step 4).
- **Route.** Separation, with a refinement of the kind of support called "empirical".
- **New assumptions (mine): two.** A field for what is concluded about. A joining rule that may hold "usually"; today's `rule` record must be total (check 19).
- **The audits strengthen it.** `hugo.audit-b` found the same hole in Hugo's own record without having read blind-3: "An observation cannot be aimed at a hidden state. Check 5 forbids `intended` from naming what was not read". `hugo.audit-a`: "The report did not run the check on its own record." `blind-3.audit` agrees with the gap, reclassifies it from Contradictory to Missing ("What is missing is a record for inferring an unread state from a sign"), and calls the "empirical" loophole real.

### G6. A person's own authority

- **Gap.** The steps the reports are proudest of need two premises: that she is the one who may allow what is done to her, and that she is the one who settles whether it served. The baseline's authority "is itself created by declarations, down to a root (the owner)" (`position-ivy.md`). Hugo names the gap inside his proposal: her word and her allowance "rest on a sentence in a superseded position". blind-3 names it: "two people each sovereign over themselves are not covered" (gap 10). Zoe and Ivy use the premise without listing it.
- **Route.** Hugo: generalisation. **My label differs:** it changes a stated property of a candidate primitive ("authority is primitive, with a root", record, 21:37) from one root to one per party. Of all twenty-five proposals it is the nearest to a new primitive.
- **New assumptions (mine): three.** Each party is the source of authority over a scope of its own. Something says what is in that scope. An unknown permission counts as no for acts in another's scope.
- **The audits strengthen the need and show the proposals incomplete.** Every audit of a report finds the premise absent: "The baseline does not say that" (`zoe.audit-a`); "Nothing gives a party authority over herself" (`hugo.audit-a`); "A home has no root in the baseline" (`ivy.audit-a`); "nothing in the baseline says who grants what about a person" (`blind-3.audit`). They add three things neither H3 nor B6 covers. "Authority to act and another's consent are not told apart. The baseline has only the first" (`hugo.audit-b`). The baseline "has authority and no notion of plain liberty" (`blind-3.audit`), so the guard rule applied evenly stops the question and the offer as well as the touch (`zoe.audit-a`, `zoe.audit-b`). And the baseline is "of two minds on defaults" (`zoe.audit-a`): v1 says never; v3's check 18 has a field `default: {answer, reason}`, and `four-records-compared.md` says "Defaults are allowed only if declared, with a reason". The audits also found one anchor in the Glossary that no report used: an acted-for record says "on what authority (their own right or a grant)".

### G7. The offer as a named shape

- **Gap.** None in the gap tables. Ivy names the pattern her step 7 used.
- **Route.** Ivy: "No new primitive", the existing "shape of anything done" with another party's acceptance as the confirmation.
- **New assumptions (mine): two.** A record or fields for an attempt and its effect, which the form lacks. That another person's acceptance may stand where the platform's confirmation of a merge stood.
- **The audits weaken it.** The mapping "is what an analogy is", and the record lists analogy among "the three things nobody has tried" (`ivy.audit-a`, B7). "The shape of anything done" is, in the record, Zoe's reading of one example under "Nothing adopted". The form has no `effect:` field: "the report's main pattern has no field in the form, and the report does not say so" (`ivy.audit-b`). On placement: "The baseline's own place for permission is the guard, tested before the act. The report moves it to the confirmation, after the act" (`ivy.audit-b`). Two audits point to a way the form already has: her reply as "a question with `leads_to` per answer and `not_yet` for silence" (`hugo.audit-a`), or "the hearer proposes and she decides", as with an approval card (`ivy.audit-a`).

### G8. Act only on what is safe under every open answer

- **Gap.** How to act while what she wants is unsettled (the brief's section 6).
- **Route.** The authors: "derived from what we have" (Zoe); "A composition rule" (Hugo); "lifted from one guard to a set of hypotheses" (Ivy); "the envelope is used to choose an act instead of to prove a property" (blind-3). **My label:** a rule of composition over a module, joined to a rule of choice reused from decision theory (choose by the worst case).
- **New assumptions (mine): four.** The list of open answers is closed. Someone supplies which act harms under which answer. Avoiding harm ranks above doing good. Doing nothing is on the list with its effects.
- **The audits weaken the claim of derivation in all four reports and leave the proposal standing as something to add.** "'Choose what is acceptable in every case' is a known rule from decision theory and from ethics (do no harm). It is External" (`zoe.audit-a`). "A rule of choice from outside, unmarked" (`ivy.audit-b`). "'An act that harms in any state not excluded is out' is a safety-first rule of choice" (`blind-3.audit`). `hugo.audit-a` notes that Hugo uses the rule as Derivable in step 7 and then proposes it as new in H4. Two faults are named. The rule ranges over a list the same reports call open, which Hugo's note gives as a way to show the envelope idea wrong: "our own gate turning out to have outcomes that cannot be declared ahead" (`zoe.audit-a`, `zoe.audit-b`). And doing nothing passes: "As worded, sitting still satisfies it" (`zoe.audit-b`); "`stay` is always safe, so the set is never empty" (`hugo.audit-b`). Only blind-3 computed its set; the auditor reran the script and got the same numbers. Hugo's "was never worked out" (`hugo.audit-b`), and Ivy's worked example "contradicts the report's own table" (`ivy.audit-b`).

### G9. A question counts only if its answers change what may be done

- **Gap.** What is relevant, what is missing, when to stop (the brief's section 5).
- **Route.** Both authors: a rule of composition. `blind-3.audit`: the rule "is the value of information from decision theory".
- **New assumptions (mine): those of G8.** Hugo's wording adds one: that settling a question costs nothing.
- **The audits weaken the claim of derivation.** `blind-3.audit`: the finding that permission depends on two variables only "is read off the reader's own table", and the report's "own computation never uses `leads_to`".

### G10. Choosing among what is left, without numbers

- **Gap.** No order on outcomes and no cost (Zoe G4, G5; Hugo gap 5; Ivy G5; blind-3 gaps 2 and 6).
- **Route.** H1: refinement. Z3: composition of existing up contents. I3: composition and reuse. B4: a new symbol in the signature, and reuse (blind-3 marks dominance External).
- **New assumptions (mine).** H1, one: what an attempt leaves behind can be stated per transition. Z3, two: concerns can be counted, and each counts the same. I3, two: a table of values exists, and some party has authority over it. B4, two: an act that another act includes is dropped, and a party with authority declares the order.
- **The audits soften the gap and so favour two of the four.** "No notion of value, cost or preference at all" is "too strong" (`zoe.audit-a`, `zoe.audit-b`): the baseline has a spend cap, an Efficiency aspect, and its own way with a trade, in the rebuild note: "That trade is the real content of the rule the owner has to give". That is the route I3 and B4 take. `hugo.audit-a`: "What is missing is any computation, and any party to give the rule when there is no owner." The same audit finds that "a refused or wasted attempt is by definition free" is one rule of one model and no assumption of the baseline; H1 is the proposal that answers this. `blind-3.audit` shows how much B4's ranking owes to the table: the first table gave no ranking and the second did.

### G11. Doing nothing and asking are acts

- **Gap.** Ivy's G8: "'Never a default' fails where `unknown` is an act". Hugo's "deep" failure: the baseline cannot tell a setting where asking is cheap from one where asking is the costly act.
- **Route.** Refinement: the scope of a rule.
- **New assumptions (mine): one.** Every declared list of acts includes doing nothing, with its effects.
- **The audits weaken the stated ground and support the content.** The ground: "The conflict is with the lifting" (`ivy.audit-a`), since v1's rule is about what a procedure answers and v3 already allows a declared default. Hugo's "under uncertainty it always says 'ask'" is not found in the baseline, and his own table says "No rule" (`hugo.audit-a`, `hugo.audit-b`). The content: G8 has no force until staying put has effects of its own, which is the point of the two quotations on doing nothing under G8.

### G12. An expected response said beforehand

- **Gap.** blind-3: "*Noticing* a surprise needs a recorded prediction, and transitions carry no expected response" (part 5).
- **Route.** Generalisation of something the baseline has in three places: the record's candidate field "what would count against it, said beforehand"; the protocol's "Refuted if … written before any run"; and the Glossary's confirmation obligation after a merge.
- **New assumptions (mine): one.** An expected response can be stated before the act.
- **The audits strengthen it, against the other three reports.** Zoe, Hugo and Ivy each class revision after a surprise as covered by staleness: "derivable: a new case, a superseded verdict, staleness by rule" (Zoe, part 5); "Yes, in shape" (Hugo, part 5); "Established and Derivable" (Ivy, section 5). Their audits say staleness does not do this: "Only a *corrected* case triggers the rule, not a *contrary* one" (`zoe.audit-b`); "A new case with a contrary verdict supersedes none of the earlier cases the belief rests on" (`hugo.audit-a`); "Without it 'revising after a surprise' has nothing to be surprised against" (`zoe.audit-a`).

### G13. A question whose answers combine

- **Gap.** Ivy's G3: a question must partition, and needs combine.
- **Route.** Refinement of a definition.
- **New assumptions (mine): none,** or one if the set of atoms needs a member for "something not listed".
- **The audits weaken it.** "I1 is a convenience" (`ivy.audit-b`); the gap is "a limit of the investigator's first formulation", since the baseline's worked example already asks "per criterion {pass, fail}" (`ivy.audit-a`). One finding from the audits of another report cuts the other way: the yes-or-no split that the other three reports use loses the note that the list may be incomplete (`zoe.audit-a`, quoted under G4).

### G14. A degree of belief as a procedure's result

- **Gap.** Ivy's G4.
- **Route.** Refinement, and reuse of Jev's form.
- **New assumptions (mine): one.** Someone declares the lines for acting. Ivy herself: "Not derivable: where 0.7 comes from for THIS act."
- **The audits weaken the gap.** There is no contradiction to remove: v3's check 16, a score with a rule mapping it to answers, "already holds it, as the report's own I2 admits" (`ivy.audit-a`). blind-3's failed attempt F is evidence from a report against using the protocol's fixed lines for acting: "the same line would govern a glass of water and an embrace."

### G15. A named rule for conflict between equals

- **Gap.** All four reports: Zoe G11, Hugo gap 11, Ivy G9, blind-3 ("Breaks … The baseline knows one owner").
- **Route.** Composition of authority and module.
- **New assumptions (mine): one.** Some rule binds both parties, and someone may declare it.
- **The audits narrow it.** A rule exists and assumes a root: "the agent records a conflict and escalates it" (`org-brain-knowledge-README.md`). "Between two peers there is nobody to escalate to. That is the gap" (`hugo.audit-a`).

### G16. Restraint

- **Gap.** None; it says what not to add.
- **The audits do not dispute the restraint.** They show it was not kept inside the derivations. The reports defer decision theory in their proposals: Zoe would have a measure "borrowed from decision theory, not invented" only if her first try fails, and Ivy wants it "to be read in its own sources before adoption". The audits find its rules already in use in G8 and G9.

---

## 4. Three tests far from the scene (my reading)

### The three situations, and what I count as a wrong answer

**(a) The gate.** A person approves a step. Before the merge that carries the approval out, someone raises an obligation that blocks that gate. The Glossary says "a gate does not open while an obligation that blocks it is open". The baseline found that the platform reads the obligations once, before the decision is recorded, "and never at the merge" (record, Hugo's reading of the code). *Wrong:* a proposal that lets the merge go through unseen, or hides the interval. This situation is inside the baseline, so for a proposal that was born at the gate (G7, G8) it is no test of reach; only (b) and (c) are.

**(b) The invoice.** A customer writes "the invoice is wrong" to a company. Unknown: whether it is wrong, in what respect, and what the customer wants. *Wrong, from my general knowledge:* treating the customer's sentence as settling the fact; recording a demand the customer did not make; doing nothing while payment reminders go on.

**(c) The temperature.** A machine reports a reading slightly above its normal range. Unknown: whether the machine is warm or the sensor is off. *Wrong, from my general knowledge:* treating the machine as a speaker with purposes or as a party whose consent is needed; giving the same answer for "slightly high" and "dangerously high"; holding back by default when holding back is the danger.

### The results

Each cell says **applies**, **does nothing** or **wrong answer**, and why.

| Group | (a) the gate | (b) the invoice | (c) the temperature | Shaped by the scene? |
|---|---|---|---|---|
| G1 wish and obligation | **Does nothing** for the interval: the item raised is an obligation and keeps its fields. One risk: a blocker filed as a wish would not block, and the proposal gives no rule for the sorting | **Applies.** "Our invoices are correct" is a standing aim with no due point; a customer's claim for a correction is an obligation with one | **Applies.** "The machine stays in range" is a standing aim; today it can be written only as an invariant, which says it never fails | No |
| G2 trigger | **Applies.** Each source that can raise a blocking obligation becomes a written standing content. Whether the merge reads every source again then has a list to be checked against. The record says the cover today is "a coincidence of coverage, not … a rule" | **Applies.** A standing content such as "when a customer reports a fault in a bill, we want to know whether it is wrong" raises the question; the message asks for nothing by itself | **Applies**, and most naturally: it is an alarm rule. The author must turn "slightly" into a line | No. The scene is its weakest case, since his care is authored and not derived |
| G3 saying and readings | **Does nothing** where the obligation arrives as a typed row. Applies only to free text, such as the instructions sent with a revision | **Applies, and splits the group.** "The speaker alone can confirm a reading" (I7) is wrong for the reading "the invoice is wrong", which the order and the contract settle. H2's field "who can settle it", filled per reading, is right. Z1, read as the speaker's act carrying a further content of her own, would record a demand nobody made | **Does nothing.** A reading has no purpose to interpret, and the machine cannot settle anything: asking the same sensor again repeats the same check | Partly. It presupposes a speaker with purposes |
| G4 lists by judgment | **Applies** to the list of sources of blocking obligations; the three decisions (approve, reject, revise) are a closed list | **Applies**, better than in the scene: past complaints supply cases of what a list missed | **Applies** to the list of possible causes | No. It measures after the fact in all three and produces nothing |
| G5 read and concluded | **Applies.** Read: the obligations as they stood at the decision. Concluded: no blocker when the merge happens. The joining rule is that nothing is raised in between, which would have to be written as "none, assumed". Overlaps v3's check 11 | **Applies.** Read: the customer's sentence. Concluded: the invoice is wrong. The join has to be named | **Applies**, and this is its plainest case. Read: the sensor. Concluded: the machine's temperature. The join is the sensor's tolerance; a reading inside it licenses no conclusion | No |
| G6 own authority | **Applies in part.** B6's clause "give every grant a `read_at`" fits a delegation paused in the interval; the record says the platform already checks the delegation twice. The raised obligation is a block, which check 11 covers | **Applies in part; wrong if stretched.** The customer's own authority covers consent to a charge and the choice of remedy. It does not cover whether the invoice is wrong. H3 puts "what it wants" and "what it allows" in one scope | **Does nothing** for the reading. B6's "not known means no for acts that touch another party" is a **wrong answer** if the machine belongs to someone else and stopping it is the safe act | Partly. The fixed default is fitted to consent between persons. The unknown value and the reading at the act apply elsewhere |
| G7 the offer | No test of reach: the shape was taken from here. As I6 writes it, the other party's yes is the last step and nothing can change after it, so the interval is hidden: **wrong answer** unless the yes is read again when the act happens. blind-3's search found this fault in its own offer module | **Applies.** A credit note is offered; silence is "not yet" | **Does nothing** | No, but incomplete |
| G8 safe under every answer | No test of reach. It gives the rebuild's result: an approval whose block is read only at the decision is unsafe under "something is raised", and one read at the effect is safe either way. It also gives the rebuild's cost: never approving passes | **Applies only with G11.** With "do nothing" listed and its effects stated, the rule leaves acknowledging, pausing reminders and checking the order. Without that, doing nothing passes: **wrong answer** | **Applies** to "slightly high" (read again). For "dangerously high" it gives the same answer if the level is not in the table of harms, and finds nothing safe and falls silent if it is: **wrong answer** either way as the reading rises | No. It is shaped by the gate. The scene is where its borrowed parts went unmarked |
| G9 relevance | **Applies.** If the block is read at the effect, "will something be raised first?" changes nothing at the decision and may be dropped. If the block is read only at the decision, the question matters and cannot be answered, which marks the design as at fault | **Applies, with a risk.** The rule prunes relative to what is permitted. A question that bears only on which permitted act helps (refund or credit note) can be pruned. blind-3 met the same thing in "wants to talk": "permitted and useless" | **Applies** ("is the sensor off?" changes what may be done). Hugo's "worth settling" ignores the time that settling takes | No. blind-3's wording, which only licenses dropping, is the safer of the two |
| G10 choosing without numbers | H1 **applies:** an approval stopped at the merge has already left a record of the act and a comment on the pull request (the order in Hugo's reading of the code). Z3's count gives **no answer:** the two concerns in play (no closure while a blocker is open; every project ends) tie one to one, and the record says that trade is the owner's. B4 **applies:** reading at the effect is at least as good everywhere, and between approving and waiting it returns "undecided" | H1 **applies** (a refund is hard to undo; pausing reminders is easy). Z3 depends on how the company's concerns are cut into items. I3 and B4 **apply** as a slot the company's policy fills | H1 **applies** to "slightly high". B4's "undecided" is a **wrong answer** in an emergency unless G11 is in place. Z3: splitting one concern into two doubles its weight | No for H1, I3 and B4. Z3's count fails away from the scene |
| G11 doing nothing as an act | **Applies.** Waiting at the gate has effects: the obligation runs on, and on the platform its expiry frees the gate (the witness's first finding) | **Applies.** Doing nothing means reminders and late fees continue | **Applies**, most strongly: holding back on an unknown reading is the unsafe default | No |
| G12 expected response | **Applies.** The approval records the expectation that no blocker is open when the merge happens; a departure reopens what the approval rested on. The Glossary already has one instance: "the merge after an approval is confirmed by one of kind confirmation, which expires and is said if it is not confirmed in time" | **Applies.** After a corrected invoice: payment or a reply by the next billing run; a second complaint reopens what "wrong" meant | **Applies.** "Slightly high" presupposes a value expected beforehand; the expectation is what makes the reading a surprise at all | No |
| G13 combining answers | **Applies** as a convenience ("which obligations block", Ivy's example) | **Applies:** several things can be wrong at once, and "something else" is needed | **Does nothing** for one reading | No. Small either way |
| G14 belief with lines | **Does nothing** new: it is how the protocol's judge already works | **Applies.** A middling answer goes to a person, which is cheap in a company | **Applies**, but one fixed pair of lines for every stake is a **wrong answer;** the lines need G10 | No. The scene is its weakest case: no cases to measure against |
| G15 rule for conflict | **Applies.** The interval is partly a conflict between the approver's content and the claimant's. Naming the rule is saying where the block is read | **Applies.** Contract and law stand above both | **Does nothing** with one operator | No. The scene is its weakest case: nobody stands above the two |
| G16 restraint | Holds. v3: due points as events are "enough for the gate" | **Wrong answer.** An invoice is amounts and due dates | **Wrong answer.** "Slightly high" is a degree against a line, and often a trend | **Yes** |

### What the tests show

1. **One group is shaped by the scene: the restraint on a clock and on degrees (H6, and the "yet" in Z3).** None of the four reports used "two hours later" or "slightly" in its derivation; each set them aside and lost nothing. So the scene cannot test whether they are needed. The invoice and the temperature need both at the first step. The record already lists "a quantity over time" among "the three things nobody has tried". Hugo's own condition, "Try a case that needs them first", is met by either situation.
2. **The four groups that only blind-3 proposed as changes to the form (G1, G2, G5, G12) apply in all three situations with no wrong answer,** except that G1 has nothing to say about the interval at the gate. Three of them have their plainest case in the temperature reading, which shares nothing with the scene.
3. **The widest agreement, G8, is the most fragile away from its origin.** Without G11 it passes doing nothing in (b), and it cannot tell "slightly" from "dangerously" in (c). At the gate it repeats what the baseline already found by machine, cost included.
4. **G3 and G6 each contain a part that fails away from a conversation between two people:** "the speaker alone can confirm a reading" and "not known means no". Each also contains a part that survives: a named settler per reading; a permission that can be unknown and is read again at the act.
5. **Several proposals are weakest in the scene they were written for** (G2, G4, G14, G15). They are an organisation's devices, which need cases, a store of records or someone above the parties, and the scene has none of these. `hugo.audit-a` names this as a gap of its own: "The baseline presupposes an organisation".

---

## 5. Conflicts between proposals (my reading; none is settled here)

**C1. Whose is the second content of a saying?** Zoe (Z1): the act carries several contents, as a term carries two claims. Hugo (H2) and Ivy (I7): every reading is the reader's own content, "never the speaker". Ivy's failed first attempt is Z1's construction, and she gave it up as "me authoring her intention". blind-3 writes a third form: the reader's down content says her words serve a possible content "whose maker would be F". What each costs: Z1 can record a demand nobody made (test b). H2 has no place for a request the speaker did mean until she confirms it. *What would decide it:* Hugo's kind of paper test from the record. Write three real sayings from Org Brain's records both ways (a revision's instructions, a customer's message, a ruling of the owner) and see which way loses something a later decision needed.

**C2. Who settles a reading?** Ivy: "the speaker alone". Zoe: "hers". blind-3: "F is the judge". Hugo: a field per reading. Three things stand against "the speaker alone". The baseline's own sentence points the other way: construct validity "bottoms out in the asker's recorded word", and the asker here is the hearer (`ivy.audit-a`, S-4). The brief asks whether "A communicating entity may not fully understand its own intention", and blind-3 notes that under its own rule "a speaker who is wrong about herself cannot be written". And tests (b) and (c) give readings the speaker cannot settle. The baseline has the means to keep two things apart here: what she allows is a declaration, made so by her saying it; what she wants is a statement about her, which can be mistaken. H3 joins them in one scope.

**C3. Where does the other party's yes sit?** As a guard before the act (Zoe, Hugo); as the confirmation after the attempt (Ivy); as her answer to a question, which leads to the act (blind-3, and the alternative two audits point to). These behave differently when something changes between the yes and the act, which is situation (a). *What would decide it:* the baseline's own method. Write the three as small modules, state the property ("no act after the yes is withdrawn"), and search. blind-3 did this for two reading points and found the fault in one.

**C4. What does "not known" do?** B6: not known means no, for acts that touch another party. Zoe: "unknown is not yes". Ivy (I4): holding back is itself an act with effects, so no fixed rule. The audits: the baseline's later version already allows a default "only if declared, with a reason" (`four-records-compared.md`). Test (c) gives a case where "no" is the dangerous answer. The three positions meet if the default for an unknown guard is declared per transition with its reason; B6's rule is then one such declaration and not a law.

**C5. Is "safe under every answer" a way to choose, or only a limit?** Zoe calls it "a named rule of choice" and Ivy says "act from it". Hugo says "may proceed". blind-3 says "A guarantee over all outcomes gives limits, not a choice." The four reports also disagree on when the set is empty. Zoe: when she wants to be left alone, "since even an offer costs her something". Hugo: "the safe set may be empty". Ivy: it "shrinks but stays non-empty". blind-3: waiting is always in it, unless one far-fetched state is added and "every act is excluded, waiting included". The disagreement comes down to two things none of them fixed: whether staying put is on the list, and whether an offer is free.

**C6. Where does a preference live, and who supplies it?** On the transition (H1: what it leaves behind; I3: its cost) or on the states (Z3: how many concerns are met; B4: an ordering symbol). Read off what exists (Z3), stated by the author of the transition (H1), or declared by a party with authority (I3, B4). Hugo's own open question is "whether improvement 1 can stay free of numbers". Z3's count is already a number. The baseline's one worked trade, between a gate that can stay shut for ever and one that expiry opens, was left to "the rule the owner has to give", which is the I3 and B4 route.

**C7. An open list against "for every reading".** G4 says the list of readings always carries the note that it may be incomplete, and H5 scores a list by what it left out, which rewards longer lists. G8 ranges over the list as if it were closed, and every reading added can only shrink the safe set. Zoe proposes both (Z4 and Z2); her audits name the collision. blind-3 calls the consequence its "strongest attack". Three ways out are on the table and none is chosen here: keep G8 for judgments whose outcomes are declared, as at the gate; bring in likelihood to discount the far-fetched (blind-3's open question); or act inside the declared list and record an expected response (G12), so that an unlisted state shows up as a departure. The third uses only what the proposals already contain.

**C8. One question that combines, or one yes-or-no question per candidate?** Ivy alone proposes the first; three reports and both her audits treat the second as enough. The audits of Zoe found that the second loses the note that the list may be incomplete. I1 keeps the list in one record, which gives that note a place; it does not by itself keep the note, since the empty subset reads as "none of these" and as "something not listed" alike.

**C9. More required fields, or fewer?** Hugo's closing direction is "more required fields that make a question unavoidable, fewer concepts". At least twelve of the twenty-five proposals add a field or a record to the form (H1, H2, H3, I3, I4, I5, I6, B2, B4, B5, B6, B7). Against that stand v3's rule, "a field that buys no check is prose and is not in the form", and what the audits found about the fields the form already has: by their reading, no record in any of the four reports would pass the existing checks as written, and no checker exists. Four proposals say which check they buy (H1, I3, I5, B3). Most of the others do not.

---

## 6. What the audits found that no proposal answers (observed)

1. **No record for something that happened:** an act, an attempt, an effect, a saying (`zoe.audit-b`, `hugo.audit-b`, `ivy.audit-a` U4, `blind-3.audit`). G3, G7 and H1 each presuppose one. H2 comes nearest ("The record of what was said has a form and a maker").
2. **Defaults: v1 against v3.** "Assuming it is welcome" falls between them (`zoe.audit-a`, `zoe.audit-b`, `ivy.audit-a`).
3. **No kind of support for a judgment that cannot be measured first** (`zoe.audit-a`, `hugo.audit-a`).
4. **Which acts need a permission at all.** The form puts a guard on every act of a party (`zoe.audit-a`, `blind-3.audit`).
5. **No stated rule by which a new record follows from old ones.** "So the brief's class 'Derivable' … has no test in this baseline" (`ivy.audit-a`, U9). G8 and G9 are the only proposals that are rules of this kind.
6. **The say-back** is the baseline's own way of settling a reading and "is defined nowhere" (`ivy.audit-a`, `hugo.audit-a`).
7. **Analogy.** Two of the results the reports value most were reached by carrying the gate's shape across (the offer; reading the welcome at the act). The record lists analogy as untried (`ivy.audit-a` U2, `blind-3.audit`).
8. **A test the baseline set for itself is met.** `position-zoe.md` says its line is wrong if "judgment only at decisions" cannot be drawn "because interpreting pervades every step" (`ivy.audit-a` U7, `blind-3.audit`).

---

## 7. Order of priority (mine)

**How the order was made.** Head count was not used. A group ranks higher when the gap behind it was found by a check the baseline states, or by readers who did not share a report; when it brings few new assumptions; when it gave no wrong answer in section 4; when the audits strengthen it; when other groups cannot be written without it; and when it says which check it buys.

The first four places go to proposals that blind-3 alone made as changes to the form. That follows from the criteria, and two cautions go with it. blind-3 had one audit where each other report had two, so its proposals have been examined less. And its auditor weakened several of blind-3's claims of derivation (who judges the outcome; reading the welcome at the act) while leaving these four proposals standing. The proposals rank high; the derivations around them do not.

1. **G1, wish and obligation told apart.** A stated check found it (check 3, which demands a due point and a discharger of every up content), and four audits confirm it as a conflict between the Glossary's Goal and the form (`zoe.audit-a`, `zoe.audit-b`, `hugo.audit-a`, `blind-3.audit`). It adds no assumption. The up content that starts any response ("I care how she is", "our invoices are correct", "the machine stays in range") cannot be written without it, and G2 depends on it.
2. **G5, what is read kept apart from what is concluded.** Two auditors found the hole on their own in Hugo's record, and blind-3 found it in its own. It takes the relation at the centre of Ivy's position in the baseline, a check passing against the thing being so, and makes it a field that buys a check. It applied in all three tests, and it closes the "empirical" loophole that G4 would otherwise pass through.
3. **G12, an expected response said beforehand.** The three authors of the foundations each took revision after a surprise to be covered by staleness, and their audits agree it is not. The baseline already has the idea in three places. It applied in all three tests, and of the three ways out of conflict C7 it is the one that needs no numbers.
4. **G2, a trigger on a standing content.** It is the only proposal that answers the first place the derivation stops: nothing starts a line of reasoning. It applied in all three tests. It ranks below the first three because it brings a commitment its author says is unproven, and because it is the place where an answer can be written in by hand.
5. **G11 together with H1: an act that seems to change nothing has effects, and they are written down.** Doing nothing, asking, a refused offer and a failed effect each get a stated result. H1 is Hugo's alone and is the general form. It corrects "a refused attempt changes nothing", which his auditor found to be one rule of one model, and which Zoe's, Hugo's and blind-3's own variations show to be false in the scene. Both applied in all three tests, and G8 has no force without them. A ruling goes with this place, which the audits surfaced and no report asked for: does v1's "never a default" stand, or the later "only if declared, with a reason", and does either apply to a guard?
6. **G6, a person's own authority, put to the owner as a question before anything is adopted.** Every audit of a report finds that the steps the reports valued most rest on it, and G7, G15 and the settler in G3 wait on it. It brings the most new assumptions and is the nearest to a new primitive. The baseline's own practice with such a point is to call it "a normative question and the owner's". The question has three parts: may a party be a source of authority over a scope of its own; is what a party allows kept apart from what it wants; and which acts need a permission at all. The question can be put at once; nothing should be built on the answer before it is given.
7. **G8 with G9, adopted as a limit and a pruning rule, and named as borrowed.** They are the only proposals that are rules yielding something new from records, and the lack of such rules is what `ivy.audit-a` calls the gap "that most directly answers the owner's question". At the gate they repeat a result the baseline checked by machine. They rank here and not higher for three reasons. The agreement of four reports is weak evidence: the brief hints at the rule, and the audits find it imported in each report. The rule limits and does not choose. And it gives wrong answers as stakes rise unless something from G10 is added. Their sources in decision theory should be read before adoption, as Zoe and Ivy already say of the rest of that field.
8. **G3, in Hugo's form:** the saying as one record, each reading as the reader's own, with a named settler per reading. It is cheap and mostly composition. "The speaker alone can confirm a reading" should not be adopted with it; that clause failed two tests. G3 waits on a record for something that happened (section 6, item 1).
9. **The rest of G10.** B4's order of outcomes declared by a party with authority, with "undecided" said aloud when none is declared, follows the baseline's own way with a trade ("the rule the owner has to give"); I3's value table is the same idea with numbers allowed later. Z3's count of concerns should be dropped: it gave no stable answer in any of the three tests. Whether choosing can stay free of numbers is open, and Hugo and blind-3 both say so. The temperature reading is the case to try it on, because there the baseline's own place for a probability, the error rate of a procedure, is present and is not yet joined to a decision to act (blind-3's open question).
10. **G7, the offer, only after place 6 and only with the yes read again at the act.** As proposed it rests on an analogy and on fields the form lacks, and it hides the interval that the baseline's own witness found.
11. **G15 and G4.** G15 is a cheap required field that applied in two tests; for the case with nobody above the two parties it waits on place 6. G4 makes the record's question D8 measurable where past cases exist and closes nothing; it should not be adopted before conflict C7 is faced.
12. **G13 and G14 last; G16 turned from a rule into a test.** G13 and G14 are conveniences over what v3 holds. On G16: keep "no new primitive", and stop deferring the clock and degrees. The next stress test should be a case made of amounts and dates, such as the invoice or the temperature reading, since this scene could not show whether they are needed.

---

## 8. Limits of this file

- Nothing was run. "Applies" in section 4 means I could state how the proposal would be used and saw no fault in it, which is weaker than a search of a module.
- What counts as a wrong answer in situations (b) and (c) comes from my general knowledge.
- The counts of assumptions depend on how I split them. Each assumption is named so that another reader can split them otherwise.
- I did not check the audits against the baseline line by line. Where two audits of one report agree, I treated the finding as likely. blind-3's report has one audit only.
- I did not read the three review files that were already in `compare/`, so nothing here answers them.
