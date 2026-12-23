<!-- vocab-lint: ignore-file (an audit that quotes the baseline and a report) -->

# Audit A of Ivy's report on stress test 1

Written 23 Dec 2026, 22:20 ICT (clock read). The auditor is a fresh reader with no part in writing the foundations.

**What this audit is.** The owner asked whether his foundations, as written down, let a reader DERIVE a response to a small scenario (a woman sits down beside a man and says "I'm tired"), as against the reader already knowing the answer. Ivy wrote one report. Ivy also wrote three of the baseline files, so there is a risk that she took a step because she knows what the foundations were meant to say, and then credited the written text for it. This audit checks how much of her report follows from the baseline's words alone.

**What was read, whole:** `BRIEF.md`, `BASELINE.md`, all fifteen files in `baseline/`, and `reports/ivy.md`. **Not read:** any other file under `reports/`, `audits/` or `compare/`. I listed the names in `audits/` once, to check where this file goes, and opened none of them. No web, no connector, and not the other author's book.

**Words used here, said once.**
- **The written form:** the baseline's syntax (`written-form-v1.md`, `written-form-v3.md`): small typed records (a content, a question, a procedure, a case, a transition, a rule, a module) over a declared list of kinds and state variables called the **signature**, with twenty numbered checks that code can run.
- **Content:** one thing said, kept as its exact words (`form`), with who said it (`maker`) and a **direction**: "down" if it is right when it fits the world, "up" if the world is supposed to come to fit it.
- **Guard:** the condition that must hold before a change (a **transition**) may happen.
- **Module:** a starting state, a set of transitions, and the properties claimed of them. An **invariant** is a property claimed of every state that can be reached.
- **Envelope:** Hugo's word in the baseline for what can be proved to hold whichever way each judgment comes out.

## The short verdict

The report is honest about its largest borrowing: the list of acts, the list of needs and the yes-or-no table of which act suits which need are all marked as coming from the author's own knowledge of people. Its prediction, that the baseline gives an envelope and not a response, is supported.

What is not supported is the report's list, in its section 12, of six things the foundations "derived here without my supplying it". Checked against the baseline's words:

| # | The report's claim | Verdict |
|---|---|---|
| 1 | The maker field refused to let me write her intention as hers | Half. The form makes the writer name a maker. No check refuses a false one. |
| 2 | Only she can settle what she needs | Not derived. The baseline's words point at the hearer, and the rest is ordinary knowledge about persons. |
| 3 | An offer is an attempt whose effect waits on her acceptance | An analogy with the gate, drawn by the author. The baseline says analogy is something nobody has tried. |
| 4 | Nothing reaches her unwelcomed, for every choice; "proved" | Not proved. Nothing was run, the module is not well formed, and the property holds because the author left the offending act out. |
| 5 | An act acceptable under every reading needs no decision about the reading | The rule is not in the baseline. The brief itself hints at it and decision theory states it. |
| 6 | Later evidence supersedes earlier belief, and stale beliefs are found by rule | The rule is in the baseline. The records it would run on were not written. |

Strictly, the derivation ends at step 3 of ten.

---

## 1. Established: is each one in the baseline's words?

`BASELINE.md`, rule 4: "'Established' needs a quotation. If you call something Established, give the file in `baseline/` and the words. If you cannot, it is not Established."

### Found (22)

| # | What the report uses | Where the words are |
|---|---|---|
| 1 | A content has a written form and a direction | Record of disagreements: "**D7, settled:** a content has two levels, its written form and, where it has one, the set of behaviours it allows"; "A claim has one of two directions." |
| 2 | An observation | Record: "An observation is a procedure whose result is caused by the state it reads." |
| 3 | A procedure with a declared shape | Record: "procedure is the primitive, with its declared shape (what it reads, what it may answer, what it is meant to establish, its scope, who runs it)." |
| 4 | A question, and a case as a state plus a question | Record: "'A case is a state plus a question', and a question divides the states into its possible answers." The report rightly adds that this is on the candidate list, "not adopted". |
| 5 | A decision is a transition with declared ways, chosen by judgment | Record: "a decision is then a transition of that kind whose way is chosen by a party's judgment, recorded with what stood behind the choice." |
| 6 | Declaring is a guarded transition | Record: "Declaring is a guarded transition whose guard is authority; authority is primitive." |
| 7 | The envelope | `note-proved-checked-measured.md`: "(ii) the envelope round each judgment, meaning its declared outcomes and what each can lead to: ALSO executable and provable". |
| 8 | Which outcome is right is not derived | Same note: "(iii) which outcome is the right one in a given case: still only cases, vouched verdicts and a measured rate." |
| 9 | Module, invariants, assumptions, fairness | `written-form-v3.md`, check 20: "Every invariant and assumption is a property formula over the module's state. Every assumption is marked `fairness` or `environment`." |
| 10 | Dependence and supersession | v3, checks 8 and 9: "A record is STALE when a record it rests on has a later version superseding the one named"; "Nothing is rewritten." |
| 11 | The two quotations on probability (the report classes probability Ambiguous) | v1: "Error rates and base rates belong to procedures and their calibration records, not to contents." Protocol: "It answers with a probability; code decides with fixed lines (yes at 0.7 or above, no at 0.3 or below, in between goes to a person)." The report's clipped quotation ("Probabilities inside formulas … belong to procedures") changes the subject of the sentence: it is error rates that belong to procedures. |
| 12 | A hypothesis, for experiments only | Protocol: "a claim that can fail. It has seven parts". |
| 13 | Error rates need the base rate | Record: "error rates do not give reliance without the base rate of the population". |
| 14 | Force was removed | Record: "**D1, fully settled** (Ivy and Hugo, Zoe agreeing): no force is left." |
| 15 | No theory of what exists | Record: "no theory of what exists is needed". |
| 16 | A thinking mode and a quantity over time are untried | Record: "the three things nobody has tried (an analogy, a thinking mode, a quantity over time)". |
| 17 | "Judgment enters at decisions and nowhere else" | `position-zoe.md`, those words. See the unnamed gap U7 below: the same page names what would show the line wrong, and this scenario is it. |
| 18 | Where contents come from is open | Record: "**D8. Where do contents come from?**" under "New, open". |
| 19 | Finite kinds are decided by a solver | v1: "When every answer is over finite kinds, the obligations are decided by a solver". |
| 20 | Open obligations are recorded | v1: "Otherwise they are recorded as open obligations, never silently assumed." |
| 21 | "Provable whatever outcome comes" | The note has "ALSO executable and provable" and "what holds WHATEVER outcome comes". The report's quotation joins the two phrases; it is not verbatim. |
| 22 | The form has no clock | The words are in v3 ("Not in the form, still: a clock") and the worked example, not in v1, which the report cites. |

### Found, but the baseline says less than the report takes from it (7)

**S-1. The maker field, and "Check 7 of v3 refuses it".** The words are there: "`maker` | 7, extended to contents: the maker had the authority the content needs, by lookup" (v3). But check 7 looks up an authority. It does not and cannot test whether the named maker really made the content. v1 lists what the form does not check, and ends: "Whether anything is true." A record that says `maker: her` under words she never spoke would pass or fail check 7 on her authority alone. With no authority table for this household, check 7 cannot run at all, as the baseline's own worked example found ("Check 7 cannot run"). So the form did not "refuse to let me put words in her mouth". An honest writer did. What the form does is make the writer fill in a maker, which is a smaller and still real thing.

**S-2. "Never a default".** v1 says it: "our version answers `unknown` and never picks a default". But v3, the later version, allows a default when it is declared: "`default: {answer, reason}` or none | 18. If present, it is part of the result type" and `four-records-compared.md`: "Defaults are allowed only if declared, with a reason". The rule is also about what a procedure answers when it cannot tell. The report lifts it to a rule about what a person does next, and then finds the lifted rule in conflict with the world (its gap G8). The conflict is with the lifting.

**S-3. "The shape of anything done".** The words are in the record: "Zoe: takes all of it as evidence from one example each; reads items 2 and 3 of the gate together as the shape of anything done: attempted, allowed or refused, effect pending, effect confirmed or failed." That is one reader's reading of one example, in a section that ends "Nothing adopted". The report attributes it to "Hugo's tests" and classes it Established. The written form has no record or field for an attempt or an effect. And in the baseline the effect is something the platform carries out and confirms (a merge); nowhere is it another person's acceptance.

**S-4. "The asker's recorded word".** The record says: "whether a check answers the question asked bottoms out in the asker's recorded word, not in another check". The report uses this in step 6 to conclude that she alone may answer the question of what she needs. But the report itself writes that question with `(maker: me)`. The asker is the hearer. She asked nothing. By the baseline's own sentence the matter bottoms out in his word, which is the opposite of what the report takes from it.

**S-5. Known verdict.** The report quotes the Glossary as "as confirmed by a rater allowed to confirm it" and stops. The sentence goes on: "the owner, or a person the owner gave the `known_verdict_confirmer` role." In the baseline that authority comes from the owner and applies to examples in a calibration set. Nothing gives a person the standing to confirm a verdict about herself.

**S-6. Authority.** "authority is primitive" (record) and the Glossary's **Authority record** are there. But `position-ivy.md` says of authority: "It is itself created by declarations, down to a root (the owner)." A home has no root in the baseline. The report marks "she alone may allow it" as its own entry in the table (step 7, and item 9 of its section 7), and then in section 9 credits "authority over one's own intention" as something that "held" and was not designed for the scenario. It cannot be both.

**S-7. "A due point passing is a change with no party".** The words are in the record. A due point is the point at which an obligation falls due. Two hours going by is not one. What the baseline gives is "a change with no party is still a transition"; it gives nothing about time, as the report then says.

### Not found (7)

1. **"Noul-type question"** (section 6) and "A Jev Noul answer" (section 11). The word "Noul" is nowhere in the baseline. It is never explained.
2. **"Decision circuit"** (section 6). It is the brief's phrase. The baseline never defines it.
3. **"Uptake"** and **an offer as a kind of act** (steps 6, 7, 10). Neither word is in the baseline in this sense. "Uptake" is a term from the philosophy of language (the hearer's taking up of what was said); it is used twenty-one times and never explained or marked as coming from outside.
4. **The `do … od` loop, its "variant", and "Termination: derivable"** (section 4, and "What held" in section 9). The baseline names Dijkstra's guarded commands and his `if fi`. It has no loop construct and no rule for proving that a loop ends. Its one worked case of "always ends" (the gate in Maude) got there by adding three assumptions about the surroundings, and the report's own module declares "fairness: none assumed".
5. **"The first harness run", "decision D1 of that plan", "a planted right act"** (section 11). None is in the baseline. "D1" in the baseline is the question whether the force of a claim is primitive.
6. **"stays at the gate"**, given in quotation marks in section 11. The baseline's words are "effect-failed (back to the gate)".
7. **The commit `8088d5fb` and the path `stress-test-1/baseline/`** given as the baseline read. `BASELINE.md` names commits `16e6da59` and `c0302dac` and the folder `baseline/`. From the files I was given I cannot confirm that the report was written from the same frozen copy.

---

## 2. Unmarked borrowing, step by step

The test for each step: could a reader who had only the baseline, and no general knowledge of people, language or decisions, have taken it? Listed are the steps where the answer is no and the report did not mark the step External.

**B1. Step 1 and section 1: the meaning and the direction of "I'm tired".** The report writes `direction: down` and `meaning: her_tired = true` as parts of HER content. Reading the English sentence as a report about her state takes knowledge of English and a choice that it is a report and not a request. The baseline is explicit that this step is a judgment: "The step from words to formula is a procedure with support 'calibrated judgment' plus a say-back, and it is recorded as such" (v1). The report does not record it as such. The brief's whole point is that the literal reading may not be the purpose; the choice of "down" already takes a side.

**B2. Section 1: which things are in the signature.** The lists of acts and needs are marked External. The state variables are not: `water_here`, and above all `welcome(a)` with the comment "only she can settle it". That comment puts the rule about consent into the setting before any derivation starts.

**B3. Step 2: "Two sources agree on one proposition".** In the report's own signature her word is about `her_tired` and the observation is about `her_appearance`. They are two variables. Treating them as one proposition takes the knowledge that looking tired is a sign of being tired.

**B4. Step 3: the refusal credited to check 7.** See S-1. This is the first of the report's proud findings ("The form behaved correctly: it refused to let me put words in her mouth"). The refusal came from the writer's truthfulness and her knowledge that an unspoken wish is not a thing said.

**B5. Step 6: "the only party with authority to give the verdict on q_need is her".** Headed "A DERIVATION THE BASELINE DOES MAKE" and classed Derivable. See S-4, S-5 and S-6. That a person is the judge of her own needs is ordinary knowledge about persons. Section 7 marks only "her word is authoritative for her own tiredness" as External, which is a different claim (a state, not a need), and section 12 then lists this step as derived "without my supplying it".

What does follow from the baseline is the first half of step 6: an answer the hearer gives is a verdict whose rater is the hearer and which was given under no authority, so it is not a known verdict. The baseline's worked example has exactly this: "the verdict is a rater's verdict, not a known verdict. The `authority` field shows that at once."

**B6. Step 6: "there are only two ways to obtain her verdict: ask; offer something, and observe her uptake".** Nothing in the baseline lists the ways, or says the list is complete. Waiting for her to say more, and recalling earlier evenings, are two it leaves out.

**B7. Step 7: the offer.** The report calls this "the strongest derivation in this report". It marks two things External: that touching needs her agreement, and who has authority over her body. It does not mark the step that does the work: that an offer is "an attempt whose effect is pending until the other party's uptake confirms it", "the same shape as the gate, with her uptake in the place of the approval's effect". That is a mapping of one structure onto another, which is what an analogy is. The record lists "an analogy" among "the three things nobody has tried", and all three position pages name analogy as a likely point of failure. A reader with only the baseline has a gate whose effect is a merge the platform confirms. Nothing tells that reader that a person's acceptance may stand where the merge stood.

A second mapping fits as well, and the report does not consider it: the hearer proposes and she decides, as a phase agent "ends its work with an approval card" (Glossary) and a person approves, rejects or asks for a revision. Two baseline shapes fit the same event and nothing in the baseline chooses. That is the baseline's own finding about itself: "the primitives fix which questions must be answered; the stated properties fix the answers."

**B8. Step 7: "fetch_water … no consent needed: it changes only what I hold".** Ordinary knowledge, and the report's own table later says leaving to fetch water is not acceptable if she wants to be heard.

**B9. Step 8 and section 12, item 4: the property S1.** "Nothing reaches her unwelcomed" is the rule about consent, which step 7 marks External. Step 8 then says "The baseline therefore derives what NO acceptable response may do, and proves it over all choices", and section 12 lists it as derived without the author supplying it. The property was supplied. It holds only because the author wrote "impose_affection -- NOT a declared way", that is, left the offending act out of the list. See section 3 below on "proved".

**B10. Step 9: the rule for choosing.** The table `acceptable(a, h)` is marked External. The rule that uses it is not: act if some act is acceptable under every reading; if none is, seek information. The report says it is "the baseline's 'no true guard → unknown, never a default' (v1), lifted from one guard to a set of hypotheses". The lifting is the author's. The rule has two outside sources. One is the brief itself, section 6: "Multiple interpretations can lead to the same appropriate action", and its example of an act that serves "several plausible intentions simultaneously without requiring the agent to determine which intention is correct". The other is decision theory, where choosing the act that is good whatever the facts are is a standard rule. The further idea that acceptability is yes or no, with no degrees, is also a choice from outside. So "the brief's own example falls out" because the brief's own hint was written as a formula and fed a table from the author's head.

Section 12, item 5, adds "asking is needed exactly when no such act exists". "Exactly" is not derived either. The report's own section 8 calls the same behaviour "an accident of the order of the guards, not a derivation from cost".

**B11. Step 10: "taking the water confirms 'water'; declining the touch confirms 'not company now'".** Reading what she does as her verdict takes knowledge of people. By the report's own rule in step 3, the reading is the hearer's content and not hers, so this step breaks the report's own invariant S2 ("I never treat my guess as her word"). The baseline has a name for the error, in `position-ivy.md`: "A grader's pass taken as the work being good: 'C passed' read as 'P holds'". The report's own example a few lines on ("I never wanted water, I was being polite") shows that accepting is not the same as wanting.

**B12. Section 4, the declarative row: "The baseline makes my goal a content of mine, direction up: 'she is served'".** The baseline makes no goal. It gives the hearer no reason to respond at all: an **Obligation** needs a claimant ("Something that must be done by someone other than the one who claimed it is needed"), and she claimed nothing; a **Goal** is "Something the owner wants to be true". That the hearer wants to serve her is the unstated starting point of the whole derivation (the question in step 4 is "what would serve her"), and it is not marked.

**B13. Section 4, the procedural row, and "What held" in section 9: the loop and its ending.** See "Not found", item 4. This is knowledge of program verification, credited to the foundations.

**B14. Sections 6 and 11: "Noul", "decision circuit", "the first harness run".** See "Not found", items 1, 2 and 5. These are the clearest cases of the risk this audit was asked to look for: words the author knows from inside the work, used as if the baseline held them.

---

## 3. Derived or asserted: how far the derivation goes

**The last step that follows from the baseline by a rule the baseline states** is in step 3, with the first half of step 6: a reading of her purpose, once the hearer writes it down, is a content whose maker is the hearer, and his answer to the question about her is a rater's verdict given under no authority, so it is not a known verdict. The rules used are fields of the form: v3's `maker` on every content and verdict, and v1's verdict fields ("answer, rater, the authority it was given under"). Even this holds only if the writer fills the fields truthfully; no check enforces it (S-1).

Steps 1 and 2 before it are filling in records, with one unmarked judgment (B1), and step 2 stops by the report's own account: "the baseline has no rule for combining them".

**What carries the report from step 3 to its response:**
1. the lists of acts and needs and the yes-or-no table, from knowledge of people (marked);
2. the entry that she alone has authority over her needs and her body (marked in one place, credited to the foundations in two others);
3. an analogy between an offer and the gate's pending effect (not marked);
4. a property supplied by the author and then called proved (below);
5. a rule for choosing taken from the brief's own hint and from decision theory (not marked).

**On "proved".** Step 8 and section 12 say the property S1 is "proved over the module". Four things stand against that word:
- Nothing was run. v3's check 20 requires that "The module names the checker run on it and its result, which is held as a record". The module names none.
- The module is not well formed (section 4 below), so no checker could be run on it as written.
- S1 holds by omission: the one act that would break it was left off the list by the author.
- Nothing in the module ties "she accepted" to "it was welcome", or the offer to the touch. An offer of affection can itself be a touch, and an acceptance can be politeness.

**Two later steps do use rules the baseline states,** but on inputs the author supplied: the method of step 8 (state a property of a module and check it for every way the judgments go; the note's part ii and v3's check 20), and the staleness rule of step 10 (v3's check 8). The second is the cleanest: if the records carried `rests_on`, staleness would follow by code. None of the report's records carries it.

**So the report's own summary is nearly right, and a little too generous to the foundations.** It says the response shows the model and "the SHAPE … demonstrates the capabilities of the foundations". The shape, too, is mostly the author's: who may settle what (B5), what must hold (B9), and when information is needed (B10) each rest on something brought from outside. What the baseline did supply without help is narrower: every record must say who made it and on what authority; what is not settled stays "unknown"; and what rests on a superseded record is stale.

---

## 4. The written form: the report's records against the form's own checks

**Records the checks would refuse.**

| Record | Fault | The check |
|---|---|---|
| content `u1` | `meaning: her_tired = true` uses a state variable that the signature does not declare. The report says so in a comment and does not add it. | 1 and 2 (every formula type-checks; free variables are declared) |
| content `u1` | `scope: this evening, this room` is not "a formula over configuration and population". | 1 |
| content `u1` | There is no authority table, so the lookup has nothing to read. | 7 cannot run |
| procedure `look` | No `inputs`, no question it answers, no `intended`, no `scope`. Its results o1 and o2 belong to no question. | 5, 15, 16 |
| procedure `look` | The record says `support: empirical`. Section 6 of the report says the same observation is "a calibrated judgment, uncalibrated here". Under that support v1 requires a `calibration` field naming a pinned case set. | 5 |
| question `q_need` | The answers are bare labels. v1: "A finite list of answers, each a formula." | 1 |
| question `q_need` | `exclusive: NO`. Check 4 allows "discharged by the solver or listed as open", not known to fail. The report keeps this as a failed attempt, which is right, but the repair it chooses (sets of needs) is never written, and step 9 then quantifies over the six labels. | 4 |
| transitions (step 7) | None has an action formula. v1: a transition is "an action formula, a guard … and the party kind". | 1 |
| transition `offer_water` | Its guard `holding_water` does not mention `allowed(...)`, though it is an act of a party, and `holding_water` is not declared. | v1's rule for guards; 2 |
| all uses of `allowed` | Declared with three arguments, used with two. | 1 |
| module `evening-1` | `init` is prose. Five of the eight transitions it lists are never written as records, so nothing can be checked of them. | 20 |
| module `evening-1` | Invariant S1 uses `affection_touches`, not declared. S2 ("is a rater's verdict ∨ she confirmed it") is not a formula over the module's state. | 20 |
| module `evening-1` | No checker named and no result held. | 20 |
| the goal "she is served" (section 4) | Direction up, never written as a record. It would need `due` and `discharger`, and with a due point `on_due`. The report gives `answers_to: world` and then says it is "satisfied only through her uptake", which is a record of her answer. That is the looseness between "the world" and "a record" that check 10 was added to stop. | 3, 10, 12 |
| every record | None carries `rests_on` or `supersedes`, which v3 gives to "every record", although step 10's staleness depends on them. | 8, 9 |

**Fields and symbols the report uses that the form does not have.**
- `effect:` on a transition ("pending → confirmed iff her uptake"). The form has no record for an attempt or an effect.
- `maker` on a question. v3 gives `maker` to a content and a verdict only.
- `acceptable(a, h)`, `uptake(...)`, `my_belief(...)`, `budget`, `ask_cost`: none is declared in the signature.
- `robust(a) ≜ ∀ h ∈ answers(q_need) : …` quantifies over a question's answers. The form has no such construct; it would have to be rewritten over the kind `Need`.
- The guarded-command lines `if … → … ▯ … fi` and `do … od` are not a record of the form.

**A field the form has and the report did not use.** v3's `leads_to` per answer: "It names a transition that exists, and whose guard mentions that answer." That is the form's own way to tie each answer of a question to the acts it opens. The report invents `acceptable(a, h)` for the same job, and then lists "acceptability having no field" as a place where the syntax broke down.

**In fairness.** The baseline's own worked example is also written loosely, as a sketch. But the report says its records "are written in the form of `written-form-v1.md` and `written-form-v3.md`", and it rests a claim of proof on one of them.

---

## 5. The gaps

The brief asks that each gap be told apart as one of four things: a deficiency in the general foundations, missing domain knowledge, a limit of the investigator, or a missing implementation.

### The report's fourteen

| Gap | The report says | This audit |
|---|---|---|
| G1 no account of why a speaker speaks | Missing; foundations | **Agree, in part.** The baseline has no way to record what an act of saying is for (only a procedure has an `intended`). That is foundations. What people in fact mean by "I'm tired" is domain knowledge. |
| G2 nothing generates candidate readings | Missing; foundations (D8) | **Agree, in part.** But the baseline assigns this to judgment by design ("a procedure with support 'calibrated judgment' plus a say-back"). What is missing is the cases that would back such a judgment, and those are domain knowledge. |
| G3 a question must be a partition, but needs combine | Ambiguous; foundations | **Reclassify: a limit of the investigator's first formulation.** The definition is exact, not ambiguous. The baseline's worked example already handles things that combine as one yes-or-no question per item ("per criterion {pass, fail}") joined by a `rule` record (check 19). The report does the same thing later ("A yes-or-no question per need"). |
| G4 no degrees of belief; "near Contradictory" with Jev | Ambiguous, near Contradictory | **Reclassify.** There is no contradiction. v1 keeps rates out of contents and on procedures; Jev's probability is a procedure's result, and v3's check 16 (a score with a rule that maps it to answers) already holds it, as the report's own I2 admits. What is left is how sure the hearer is across the answers, which is G6 again. |
| G5 no cost, value or utility | Missing; foundations | **Agree.** "Anywhere" is too strong: the Glossary has the money cost of model calls, and the rebuild shows a trade ("A proved property has a price") settled by the owner's rule. There is no value over outcomes for choosing an act. |
| G6 no rule for combining evidence | Missing; foundations | **Reclassify to Ambiguous.** The Protocol has a rule for combining tests of one claim ("All" or "Majority", written before any run) and a rule about independence ("only distinct cases count as evidence"). They are written for experiments and not made general. The report does not cite them. |
| G7 the acceptability table | External; domain knowledge | **Agree** on the content. Disagree that the syntax has no place for it: see `leads_to` above. |
| G8 "never a default" fails where unknown is an act | Contradictory, by scope; foundations | **Reclassify: not a contradiction in the foundations.** v3 already allows a declared default with a reason. The report's own list of acts already has `stay`. The clash comes from the report's own circuit, which turns the result "unknown" into an act. At most the rule's scope is unstated (Ambiguous). |
| G9 no arbitration between equals | Missing; foundations | **Reclassify in part.** The baseline has a rule for conflict: "A conflict is escalated to the owner", a stated order of precedence (`org-brain-knowledge-README.md`), and "a step's all-or-any rule" (Glossary). All assume a root. The home has none. That is a limit on the reach of an existing rule plus a missing domain fact, not a missing primitive. |
| G10 no time or duration | Missing; foundations, known | **Agree.** What two hours mean for her is domain knowledge. |
| G11 no policy for what to think next | Missing; foundations | **Agree.** |
| G12 nothing finds the harms to declare | Missing; foundations and the agent | **Reclassify: domain and normative knowledge.** By the baseline's one tested statement, properties are stated by someone and then fix the answers; which properties to state is "a normative question" for whoever has the authority. Which harms matter between two people is not something a foundation of records should be expected to find. |
| G13 physical carrying-out | missing implementation | **Agree.** |
| G14 calibration of one's own perception | External; the agent, and missing cases | **Agree** that it is not a gap in the foundations. |

Eight agreed (two of them in part, one with a correction), six reclassified.

### Gaps the report did not name and should have

**U1. Why respond at all.** Nothing in the baseline gives the hearer a goal or a duty here (B12). The foundations say how to record a goal once someone has it, and nothing about where a party's goals come from. A gap in the foundations, under action selection.

**U2. Analogy.** The report's strongest step is one (B7). The baseline says analogy is untried and has no rule for when a shape found in one mechanism may be used for another. A gap in the foundations, under composition rules. The report cites D8 for G2 and misses that D8's own words include "seeing one structure in two problems".

**U3. Authority where there is no organisation.** Authority in the baseline is made by declarations down to the owner. Outside an organisation there is no root, and nothing says a person has standing over her own states, needs or body. The report enters this by hand and does not list it as a gap. A gap in the foundations.

**U4. The form has no record for an attempt, an effect, or another party's acceptance.** The report had to invent `effect:`. Its improvement I6 says "No new primitive", which may be right, but the form still needs the field. A gap in the syntax.

**U5. The direction of something said can itself be unknown, or double.** The form requires one direction per content and leaves the hearer to choose it. "I'm tired" may be a report and a request at once. The baseline has a precedent for one thing being two contents of opposite directions ("A term is two claims, one of each direction"), and the report does not try it. This bears on D1, which the record calls fully settled.

**U6. The say-back.** v1 names it twice as the way a reading of someone's words is settled, with "a person's recorded word". It is defined nowhere in the baseline, and the report never uses it, though confirming a reading with the speaker is what the scenario turns on. Ambiguous: it exists and is not defined.

**U7. Zoe's own test of failure is met.** `position-zoe.md` says its line would be shown wrong by "The line 'judgment only at decisions' proving impossible to draw, because interpreting pervades every step." The report's own table in section 6 has judgment at the observation, at the candidate needs and at the table, and this audit adds the reading of the sentence, its direction and the choice of signature. The report quotes Zoe's line as a deliberate choice and does not say that its own results count against it.

**U8. Relevance.** Section 5 says of what is relevant: "Nothing … Missing." It has no line in the gap table. It is the same gap as deciding what goes into the signature (B2).

**U9. No stated rule for getting a new record from old ones.** The baseline states checks that a record is well formed, a rule for staleness, a rule mapping one question's answers to another's, and the checking of a module. It states no rule by which a new content, question or act follows from existing records. So the brief's class "Derivable" ("Can be derived from existing primitives and composition rules") has no test in this baseline, and each of the report's uses of "Derivable" (the word appears twenty-one times) is the author's own composition. A gap in the foundations, under composition rules, and the one that most directly answers the owner's question.

**U10. Her word and her acceptance are not the truth of her need.** The brief's section 6 asks whether "A communicating entity may not fully understand its own intention." The report makes her the only authority and treats acceptance as confirmation. The baseline has the tools to keep these apart (a check passing against the thing being so) and the report does not apply them.

---

## 6. Best and worst

**The finding that tells the owner most about his foundations.** The report's own closing admission: "The acceptability table, the heart of the choice, is External every time", and "The brief's own example comes out as robust only because of a table I filled from my own knowledge of people." Put beside its three hard stops (no account of why she spoke, nothing that produces the candidate readings, no cost or value), it says plainly what kind of thing the foundations are tonight: a way of recording who said what, on whose authority, and what is still unknown. They are not yet a way of producing a choice. This audit's check supports that finding and makes it a little stronger than the report does.

**The claim that is least supported.** Section 12, item 4: "That nothing reaches her unwelcomed, for EVERY choice I make. Proved over the module (the note's region ii)." No checker was run, the module would not pass the form's own checks, the property rests on a rule the report itself marks External, and it holds because the one act that would break it was left off the list.

The runner-up is "Check 7 of v3 refuses it" in step 3, because it says a check does something that check does not do.
