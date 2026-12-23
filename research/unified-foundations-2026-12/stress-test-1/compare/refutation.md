<!-- vocab-lint: ignore-file (a refutation that quotes the owner's brief, the baseline, four reports, their audits and four comparisons) -->

# Stress test 1: the comparison put under attack

Written 23 Dec 2026, from 22:59 ICT (clock read), by a reader who took no part in the foundations, the reports, the audits or the comparisons.

## What this file is

On 23 Dec 2026 the owner of Org Brain set an experiment, stress test 1. He gave one small scene: he is on a sofa; his girlfriend sits down beside him and says "I'm tired"; he sees that she looks tired and that her lips look slightly dry. He asked whether a fitting response can be DERIVED from Org Brain's foundations as they are written down, as against being known already from general knowledge. Four reports were written apart. Each was audited. Four comparisons were then written, each looking through one lens.

This file attacks those four comparisons. It does five things:

1. takes their main conclusions and tries to refute each from the reports, the audits and the baseline;
2. looks for a position held by one report or one auditor that the comparisons passed over or outvoted and that may be right;
3. says, where two auditors of one report disagree, who has the baseline's words;
4. says where the audits were too strict;
5. states what I would put to the owner as established, and separately what is only a reading.

It follows two sentences of the owner's instruction (`BRIEF.md`, section 12): "Do not automatically resolve disagreements through majority voting." and "A minority formulation may reveal something fundamental that the other agents overlooked."

**Read, whole:** `BRIEF.md`; `BASELINE.md`; the fifteen files in `baseline/`; the reports `reports/zoe.md`, `hugo.md`, `ivy.md`, `blind-3.md`; `reports/BLIND-READERS.md`; the eight files in `audits/`; the seven files in `compare/` (the four comparisons, and the three reviews that Zoe, Hugo and Ivy wrote of their own reports).

**Also opened, though not on my list:** blind-3's script and its two saved outputs (`/tmp/claude-0/s/394193438995/scratchpad/blind-3-work/envelope.py`, `out.txt`, `out-first.txt`). I read them to check one sentence of an audit. I did not run them.

**Arrived while I was writing:** `compare/ivy-on-draft-1.md` (headed 22:58 ICT). It is Ivy's attack on a draft of unified findings. It was not in the folder when I began, and I read it after sections 1 to 6 were drafted. Section 3 ends with what it changes.

**Not read:** the draft that file attacks (`FINDINGS.md`, which is not on my list); the other author's book; the web; any connector.

**What I ran:** text searches over `baseline/`, `reports/`, `audits/` and `compare/`. Nothing else. There is no checker for the baseline's syntax, so "would pass" and "would be refused" below are readings of the words of a check.

**A limit to state first.** I am a language model, of the family that `compare/review-ivy.md` names for Zoe and Hugo ("Zoe and Hugo run on Fable"). When I say a step "comes from general knowledge" I recognise it with the same general knowledge they have. What does not depend on that are the quotations and the searches.

## Words used here

- **The brief:** the owner's instruction, `BRIEF.md`.
- **The baseline:** the fifteen files in `baseline/`. In this run they are the only thing that counts as "the foundations" (`BASELINE.md`).
- **The record:** `baseline/record-of-disagreements-and-what-was-settled.md`, the evening's argument among the three authors. Its questions are numbered D1 to D11.
- **The written form** (v1, v3): the baseline's proposed syntax (`written-form-v1.md`, `written-form-v3.md`): small typed records, with twenty numbered checks that code could run. No checker has been built.
- **Signature:** the list declared first: the kinds of thing, the state variables (facts that can change) and the symbols later records may use.
- **Content:** a record of one thing said, with its exact words and its **maker**. Its **direction** is **down** when it is true or false of the world, **up** when the world is supposed to come to fit it.
- **Question:** a finite list of answers that must not overlap (**exclusive**) and must cover every case (**exhaustive**).
- **Procedure:** a declared way of finding something out: what it `reads`, the question it answers, what it is `intended` to establish, and its kind of **support** (proof, a check by code, observation, a judgment measured against cases, or an authorisation).
- **Transition, guard:** a transition is a change; its guard is the condition that must hold before it may happen. `allowed(...)` is the symbol the form uses in a guard for "this party has the authority to do this".
- **Module:** a starting state, a set of transitions, and the properties claimed of them. A **safety** property says nothing bad ever happens. A **liveness** property says something good eventually happens. A **fairness assumption** says some party, or the surroundings, eventually does its part.
- **The gate, the witness:** the gate is the approval step of a project in Org Brain. The witness is the baseline's one executable example: the gate written as a module in the tool Maude and searched over every reachable state (`witness-gate-in-maude.md`, `witness-gate.maude`).
- **`rests_on`, stale:** a record names the records it depends on; it is stale when one of those has been replaced by a later version.
- **Audit:** one auditor's check of one report against the baseline. An audit can be wrong.
- **The lenses:** the four comparisons. **LA** is `compare/lens-agreement.md`; **LF** is `lens-formulations.md`; **LG** is `lens-gaps.md`; **LP** is `lens-proposals.md`.
- **The reviews:** `compare/review-zoe.md`, `review-hugo.md`, `review-ivy.md`. Each author answers the audits there. None of the four lenses read them; each says so.
- **Audits, by short name:** ZA and ZB (of Zoe), HA and HB (of Hugo), IA and IB (of Ivy), BA (of blind-3).

Verdict words: **STANDS**; **STANDS, WEAKER** (I say what is left); **FALLS**; **A READING ONLY** (the texts do not decide it).

---

## 1. The result in short

**What stands.** No report derived a response. The three results that all four reports credited to the foundations (affection is offered, not given; an act can be chosen that passes under every reading still open; she is the one who says whether it served) each needed something that is not in the baseline. The baseline holds no rule for choosing among acts, no word for consent, and no reader in this experiment can show what the baseline added over the brief and general knowledge. On these the lenses are right, and I could not move them.

**What falls.** Seven conclusions:

1. LA's pattern of "eight places" where the baseline's literal words point away from common sense. Three of the eight are silences or misread checks, and only one is clean.
2. LA's verdict that "the form refuses" is a stretch because a failed check can be "listed as open". The baseline's own worked example calls a known failure a failure.
3. LG's ruling that the record does not hold question D8 open. By the record's own first rule no entry was closed.
4. LG's statement that nothing in the baseline says where properties come from. The record says it twice.
5. LF's pattern that incidental choices "follow the model, not the role". LF's own tables show as many choices sorting across the model families.
6. The charge, in three lenses, that Zoe and Ivy claimed a contrary case makes a belief stale. Hugo wrote that. Zoe and Ivy wrote the rule as the form has it.
7. LP's count that its first-ranked proposal "adds no assumption", and the claim in three lenses that the form has no place for what an act does to another party.

**What stands only in a weaker form.** Seven conclusions: that the foundations are a checker and not a generator; that a standing wish cannot be written; that authority has one root; that a sign cannot be tied to a hidden state; that doing nothing always passes; that the negative agreement is worth more than the positive; and the weight given to all seven audits agreeing. Section 2 says what is left of each, and of six smaller ones.

**What was passed over.** Eight positions, each held by one writer or by a minority. The two that matter most: Hugo's point that the test every audit used cannot be met by any use of any formal system, the gate included; and the result that two reports on two model families reached by the same numbered check, that her welcome must be read again when the act lands. Of the results that are more than a check refusing a record, it is the one that meets most of LA's own tests of evidence, and LA ranks it eighth of twelve.

**The audits.** They are right on the large borrowings. They were too strict in about a dozen places, listed in section 5, and they disagree with one another across reports on what check 4 does and on whether a rule about obligations reaches a goal.

---

## 2. The main conclusions of the four comparisons, each tested

Each row gives the conclusion, where it is, my verdict, and the ground. "Observed" is what the texts say. "Reading" is what I make of it.

### 2.1 Conclusions that stand

| # | Conclusion | Where | Verdict | Ground |
|---|---|---|---|---|
| S1 | The response is not derived. The foundations record and constrain; they do not produce an act | LA B1; LF 2.1 row 1; LG section 1; LP throughout | **STANDS** | Observed: each report says so; each audit confirms it; the baseline says it of itself: "which outcome is the right one in a given case: still only cases, vouched verdicts and a measured rate" (`note-proved-checked-measured.md`). I looked for one act that some rule of the baseline selects once the writer's lists are granted. There is none. blind-3's script, the one thing run, ends with two acts that do no harm and a ranking that is marked External |
| S2 | The agreement of four reports on the three shared results is worth little as evidence about the foundations | LA 4.1 to 4.3, 7.1; LF 2.1 | **STANDS** | Observed: two of the three are worded in the brief (section 2: "offer her affection, assuming it is welcome"; section 6: "An action can satisfy an intention that has not been fully identified"). The three authors have each withdrawn all three as derived (`review-zoe.md`, items 1, 4, 5; `review-hugo.md`, part 1; `review-ivy.md`, part 1). One notch too strong: see W9 |
| S3 | No rule of choice is in the baseline; the one rule all four used is brought in | LA 4.2; LF 2.1 row 3; LG G7; LP G8 | **STANDS** | Observed: my search finds no "prefer", "harm", "worst", "utility" or "preference" in `baseline/`. The note's sentence is about proving: "it can say, and prove, what holds WHATEVER outcome comes" |
| S4 | A person's say over what is done to her is not in the baseline | LA B13; LG G13 | **STANDS, as an absence** | Observed: my search finds no "consent", "welcome" or "declin" in `baseline/`; LA and HB searched and found the same. No sentence gives a person authority over herself. For "one root", see W3 |
| S5 | Ranging over her unknown wish is within the baseline's method; only choosing by it is brought in | LA 4.2 ("Where I part from the audits") | **STANDS** | Observed: `witness-gate.maude` has rules that are nobody's judgment (`due-passes`, `expire`, `effect-failed`), and the search runs over them with the decisions: "PROVED for variant A, over all 170 states and every order of every party's choices" |
| S6 | The experiment has no evidence of the kinds that would show the foundations did the work on the three shared results | LA section 6 | **STANDS** | Observed: one outside report, not four (`BLIND-READERS.md`); no reader had the brief without the baseline; no rule of the baseline was changed to see whether conclusions moved. Hugo's review reaches the same by another road: on the sofa the foundations "produced nothing that surprised anyone and nothing that could be checked" |
| S7 | Check 18's declared default does not reach "assuming it is welcome" as far as the audits say | LF 2.7 item 2 | **STANDS**, and can be put more strongly | Observed: v3 puts the field on a procedure: "`default: {answer, reason}` or none … If present, it is part of the result type, and it is named in the scope of every calibration of this procedure." The guard of an act is another record, and v1 says it "must mention `allowed(...)`". A default on a procedure's answer does not fill the guard. The only default in the baseline is a cautious one ("cannot tell means not met") |
| S8 | Whether a foundation that leaves choosing to a judgment is deficient, or is doing what it set out to do, is the owner's question | LG section 6 | **STANDS**, with one text the lenses did not use | See position P4 in section 3 |
| S9 | The next test should be a scene made of amounts and dates | LP section 7, item 12 | **STANDS** | Observed: no report used "two hours later" or "slightly" in its derivation, so this scene cannot show whether a clock and degrees are needed. Hugo's review adds a second condition I would join to it: choose a scene where a conclusion can be checked against something independent, as the gate's two findings were checked against the platform's code |

### 2.2 Conclusions that fall

**F1. "Where the baseline's words and common sense part, the reports go with common sense": eight places (LA 5.2).**

LA lists eight places where "the baseline's literal words point one way and ordinary sense another", and says that most reports follow common sense while blind-3 follows the text. Row by row:

| Row | LA's claim about the literal words | What the texts show (observed) | Left of the row |
|---|---|---|---|
| 1 | Authority runs "down to a root (the owner)", and in the brief the owner is the man | The sentence is in `position-ivy.md`, a first position that `BASELINE.md` lists as "Superseded in part". The record has "authority is primitive, with a root (Ivy)" at 21:37 inside "a candidate that all three could hold; not yet put to Ivy", and the settled sentence a minute later is "Declaring is a guarded transition whose guard is authority; authority is primitive." "The owner" in the baseline is the owner of a company (`org-brain-knowledge-README.md`: "`company.json` records the company's name, its owner"). The scene has no company | Nothing. The words are silent about the scene. They do not point at the man |
| 2 | Construct validity ends in "the asker's recorded word"; he is the asker | The sentence is about what a question meant: "whether a check answers the question asked bottoms out in the asker's recorded word, not in another check". It says who settles what was being asked. It does not say who gives the answer | Half. The sentence does not give her the last word. It does not give him the last word on whether she was served either, which is how IA reads it ("By the baseline's own sentence the matter bottoms out in his word") |
| 3 | A known verdict is confirmed by the owner or someone he named | The Glossary's entry is about "an example in a calibration set" | Nothing. Out of scope, so silent |
| 4 | v1 puts the guard on every act of a party; the reports guard only touch | Two reports did write guards on his other acts: Hugo's `fetch` has "guard: allowed(M, move, M)", Ivy's `fetch_water` has "guard: allowed(me, fetch_water) ∧ water_here". The rule asks that the guard mention `allowed(...)`. It does not say whose leave is needed | Half. What was brought in is the value of the lookup, not the guard |
| 5 | v3's check 18 allows a declared default | See S7. The default is on a procedure's answer, not on a guard | Nothing |
| 6 | Zoe and Hugo say a contrary case makes a belief stale | Hugo does: "a contrary verdict makes it stale by check 8". Zoe does not: "goes stale if a case under it is superseded" (`zoe.md`, step 9), which is check 8 as worded | Hugo only |
| 7 | Check 5 forbids a look that is meant to establish a hidden state; Hugo wrote one, blind-3 applied the check | Correct as far as it goes. See W5 for what the finding depends on | Stands |
| 8 | "A discharge or release by the maker of an obligation fails"; blind-3 "applies the rule as written" | blind-3's own auditor calls this application a stretch: "The rule is about obligations. Step 7 applies it to a goal that the report elsewhere insists is not an obligation" (BA) | Nothing. The row credits blind-3 with following the text where its auditor says it stretched the text |

**Verdict: FALLS as a pattern.** One row of eight is clean (row 7), and one more holds for one report (row 6, Hugo). LA draws from this table that it "tells against the three claims having been derived". The three claims fall on other grounds (S2). This table does not add to them.

**F2. "'The form refuses': STRETCHED, since check 4 lets a failure be 'listed as open'" (LA, row A3, following ZA, ZB, HA and HB).**

Observed. v1 says a question "carries two proof obligations: the answers are mutually exclusive, and together they are exhaustive", and that when a solver cannot decide them "they are recorded as open obligations, never silently assumed". An obligation the writer knows to be false is not open. The baseline's own worked example says so of its record 2: "As written above it fails exhaustiveness. The form catches that, which is what it is for." (`four-records-worked-example.md`). Three audits read check 4 this way: IA ("not known to fail"), IB ("Exclusiveness is known to be false, not merely open"), BA (step 9 is among the "real applications of stated rules").

**Verdict: FALLS.** Given the knowledge that wants can coincide, "the form refuses the question" is what the baseline's words and its own example say. What stays true in LA's row is the other half: that wants coincide came from the writer.

**F3. "On the words, the stricter reading is right: the record does not say it is open at its end" (LG section 5, on D8, "Where do contents come from?").**

Observed. The record's first paragraph gives its own rule: "An entry is closed only by evidence or by the owner, and says which." No sentence closes D8. What the record says later is "D8, partly answered by Ivy against her own list" and "D8, answered by Hugo against all three lists: DEPENDENCE between records is missing". Both report a thing found missing when a test sentence was tried. D8 as posed has three parts: "Reading ordinary words, fixing a word's edge by cases, seeing one structure in two problems". The two answers bear on the second. The third, analogy, is in the record's own list of what is "Still open". Nothing addresses the first.

**Verdict: FALLS.** The three reports that cite D8 as open have the record's rule on their side. ZA, ZB and HB were too strict, and Zoe's withdrawal of the point in her review (item 7) concedes more than the text asks.

**F4. "Nothing says where the properties come from" (LG section 5, on its first-ranked gap; also blind-3's closing line and `review-ivy.md`, part 8).**

Observed. The record says where one came from and where the next must: "someone with the authority has to confirm the requirement … That is a normative question and the owner's." (21:45), and of a trade between two properties, "That trade is the real content of the rule the owner has to give" (21:46). The baseline also has a device for why a party acts at all, and it is not a derivation. It is an assumption written on a module: "`assumptions`: the environment eventually confirms or fails a pending effect, and A eventually decides." (`four-records-worked-example.md`). HA alone noticed this (position P3). In the witness nothing makes a party act either: `finish-work` and `raise` simply may fire. blind-3 notes that the witness's rule `raise` "fires with no reason", and BA agrees ("even the one executable example fires its `raise` rule with no ground").

**Verdict: FALLS as worded.** Reading: the gap LG ranks first, "nothing raises a question, a goal or a duty from an event", is how the baseline's one method treats every party, at the gate as on the sofa. The baseline does say where a property comes from: from whoever has the authority to state it. What the scene shows is narrower: there is nobody with that authority where there is no owner. That is the authority gap (S4), not a separate one.

**F5. "Incidental choices follow the model, not the role" (LF 2.1).**

LF notes four small choices that sort by model family (Zoe with Hugo; Ivy with blind-3) and reads them as a sign of shared model. Observed, from LF's own tables 1.1 to 1.4, five choices that sort the other way, Zoe with Ivy against Hugo with blind-3:

| Choice | Zoe and Ivy | Hugo and blind-3 |
|---|---|---|
| Names of the parties | "me", "her" | M and G; M and F |
| Why the hearer does anything | no step | a step (Hugo 4; blind-3 6 and 7) |
| The hearer's aim as a written record | no record | `care-1`; R3 |
| Where the derivation first stops | step 3, at her purpose | elsewhere: at the signature (Hugo); at "What next?", where nothing is left to be done (blind-3) |
| Reading her welcome again when the act lands | absent | present, by v3's check 11 |

**Verdict: FALLS as a pattern.** With four reports and a free choice of features, a split can be found either way. Reading: this table is the more interesting of the two lists, because its rows are matters of substance and they cut across the two model families.

**F6. Zoe and Ivy "each took revision after a surprise to be covered by staleness, and their audits agree it is not" (LP G12; LG G10; LA row A12 and 5.2 row 6 for Zoe).**

Observed. Hugo wrote the faulty claim (F1, row 6). Zoe's words are the rule as the form has it. Ivy's are too: "my earlier rater's verdicts are superseded, not rewritten (v3, `supersedes`)". Ivy's audits do not say her claim fails: IA, "The rule is in the baseline. The records it would run on were not written"; IB, "stands in part". LP cites no audit of Ivy for its sentence. The form does carry revision inside one case: a verdict has a field for "what it supersedes" (v1, part 5), and whatever rests on the superseded verdict is stale by check 8.

**Verdict: FALLS for Zoe and Ivy; STANDS for Hugo.** What stays true, and is ZB's real point: a new evening that goes another way supersedes nothing, so nothing that rests on older evenings goes stale. That is a gap. It is not something Zoe claimed to have closed.

**F7. Two claims about what the form cannot hold or what a proposal costs.**

(a) *"A place in the form for what an act does to another party under each reading" is missing* (LA 4.2; LG G23, citing IB and BA-4; LP section 3). Observed: v1 defines a transition as "an action formula, a guard … and the party kind". An action formula says what the act changes. A writer may declare `harmed` and `want_met` as state variables and write each act's effect over the hidden wants. BA uses this very argument against blind-3 elsewhere: "a signature may declare any result kind". IA says the form has a place and names `leads_to`. **FALLS.** Reading: blind-3 kept its table in a script because it did not declare the symbols. That is a limit of the writer, not of the form.

(b) *LP's first-ranked proposal, a wish told apart from an obligation, brings "New assumptions (mine): none. It removes a requirement."* Observed: the record settled that a claim has one of two directions, and counts this as support for it: "The field 'on a mismatch, who must do what' is filled by exactly the three records whose direction is 'to be', and by no other." A plain wish is an up content for which nobody must do anything on a mismatch. So the proposal divides a direction the record calls settled, on a kind of record the settling test never tried (the five records tested held no goal). It also needs a rule for sorting, which LP itself says is not given ("a blocker filed as a wish would not block"). **FALLS.** The proposal may still be right. It is not free.

### 2.3 Conclusions that stand only in a weaker form

**W1. "Nothing in the foundations produces the next record" (LG section 7, item 1); "a checker and not a generator" (`review-hugo.md`); "the brief's class 'Derivable' … has no test in this baseline" (IA, U9, which LG endorses: "I think it is right").**

Observed. IA's own sentence before U9 lists rules that do carry one record forward: "a rule for staleness, a rule mapping one question's answers to another's, and the checking of a module". v3 has more: `leads_to` gives the transition an answer opens (check 13); a score with a rule gives an answer (check 16); a checker's result on a module is "held as a record" (check 20). The protocol's status of a hypothesis is "computed from valid findings within its scope, never set by hand".

**What is left.** The baseline has rules that work out consequences inside a space someone has declared. It has no rule that opens the space: none yields a new question, a new kind, a new candidate or a new property. So "Derivable" does have a test. Hugo wrote it at the head of his report and none of the lenses used it: "each step is either a check the written form defines, a search over a module, or a rule the record of disagreements states."

**W2. "A standing wish cannot be written", "by a numbered check" (LA B9 and rank 1; LG G2, "the best-supported contradiction in the run"; LP rank 1).**

Observed, three things.

- Check 3 tests that the fields are present. The baseline's own worked record of an obligation passed "all seven checks" with a due point that its writer says it lacks: "Both versions pass all seven checks" and "**The due point.** Mine has none (I flagged 'no clock')" (`four-records-compared.md`).
- v3's check 12 says `on_due` is "Required whenever `due` is given", which reads as if `due` may be absent.
- The form does hold a standing requirement that has no due point and no discharger: a module's invariant, or a property "`[]P` (always) or `<>P` (eventually)" (v1, part 2; v3, check 20). The worked example puts an up content's meaning there ("`invariants`: obl-gate-1's meaning"). Hugo tried this road in his failed attempt D and was stopped by something else: `all_right` is not a state variable.

**What is left.** The form asks for a due point that an honest writer cannot give. It does not refuse the record; the writer's honesty does. This is the standard both of Ivy's audits applied to her maker field ("An honest writer did", IA). And a standing want can be written as a property of a module. What cannot be written is whose want it is: a module's property has no maker. LG calls this a contradiction between two baseline files. v1 states its own test, "It fails if any of them needs a field or an operator it does not have", so a goal that needs no due point is a failure of the kind the form's author asked to be shown. Calling it a contradiction is one reading; calling it a found shortfall of a draft is the other.

**W3. "Authority has one root" (LG G13; LA 5.2 row 1; LP G6: "the nearest to a new primitive").**

Observed: see F1, row 1. The settled sentence does not have "with a root". Zoe's and Ivy's reviews both make this point, and no lens read them.

**What is left.** The absence stands (S4). The doctrine does not: the settled text is silent on where authority starts. So LP's ground for calling a person's own authority "the nearest to a new primitive", that it "changes a stated property of a candidate primitive", rests on a clause that was a candidate at 21:37 and is not in the sentence settled at 21:38. Reading: Ivy's description in her review is the better one, "an External entry in an Established structure". Whether to make that entry is still the owner's to say, as LP recommends.

**W4. "Doing nothing always passes"; the rule "gives limits, not a choice"; "a treatment of doing nothing" is among what the baseline lacks (LA 4.2; LG G7; LP G8).**

Observed. The baseline has the words: "safety says nothing bad happens, liveness says something good eventually does" (`position-ivy.md`). It used both at the gate. The witness checks "the project always reaches Closure", finds it fails, and names the assumptions under which it holds: "refusals stop at some point, failed effects stop at some point, revisions stop at some point" (`witness-gate-in-maude.md`). The rebuild prices the other side: "a gate that can stay shut for ever" (`witness-rebuild-compared.md`). `position-zoe.md` has an obligation as "a liveness property with an owner". ZB says it in one sentence: "The rule is all safety."

**What is left.** That staying put passes is a fault of how four reports wrote the rule, as a safety property only. It is not a fault of the method. Reading: written the way the witness writes "the project ends", as a liveness property over a sequence (he offers; she answers; he acts or leaves), with the assumption that she eventually answers, staying on the sofa for ever fails it. Nobody ran this, and I did not. What then still lacks a rule is the choice among courses that pass both, and the case where none does. For that the baseline has only "the rule the owner has to give".

**W5. "A sign cannot be tied by rule to what it is a sign of"; check 5 "cannot hold a procedure that reads one thing and is meant to establish another" (LG G12, rank 6; LP rank 2).**

Observed. Whether check 5 fires depends on how the writer cuts the signature. blind-3 declared `face(F)` and `tired(F)` as two state variables, so "F is tired" mentions what was not read. The baseline's own worked procedure is said to pass with an `intended` that names a judged property of what is read: "the draft meets criterion c … as a person allowed to give known verdicts would judge it" (`four-records-worked-example.md`). BA made this very objection to check 4: "With one variable `purpose : {water, comfort, talk, alone, none}` the same check passes". The same holds here. And v1 says outright what the form leaves unchecked: "Whether a procedure really observes what it reads. That is a check in its own right".

**What is left.** Two things. The kind of support called "empirical" has no required field, so any guess passes under it (blind-3's gap 12; this is firm). And a judgment that cannot be measured against cases has no kind of support at all (ZA, HA). The check itself is doing the job its author gave it, which is to stop a procedure claiming what it did not read. Reading: LP's second-ranked proposal, a new field `concerns`, has to show which check it buys beyond check 5. v3's own rule is "a field that buys no check is prose and is not in the form".

**W6. "The negative agreement is worth more than the positive" (LA 7.3).**

Observed. The headline negative (S1) is firm. The single gap claims are not firmer than the positive ones. By my count the audits reclassified, split or gave another class to 5 of Zoe's 11 gap rows (ZA), 9 of Hugo's 14 (HA), 6 of Ivy's 14 (IA) and 8 of blind-3's 17 (BA). Sweeping words were wrong each time they were checked: "no notion of value, cost or preference at all" (the baseline has a spend cap, an Efficiency aspect, goals defined by evidence); "No operation composes" (v3 has a `rule` record and `leads_to`); "no rule" between two parties (the knowledge file has precedence and escalation). The run's own rules push towards finding gaps: "Do not try to make the scenario come out" (`BASELINE.md`, rule 2).

**What is left.** The reports overclaimed in both directions. Prior knowledge fills a gap without seeing it. An instruction to find gaps finds them. LA names the second caution and still ranks the negatives above the positives.

**W7. "All seven audits" as weight (LA 4.1, 4.3, 7.4; LF 2.1 row 3: "Seven audits, each blind to the others").**

Observed. Six audits state one test in nearly the same words. Three have it word for word, "could a reader with only the baseline, and no general knowledge of people, language or decisions, have taken it?"; a fourth differs by two words; two shorten it. So the test was handed to them. At least one auditor ran on a model family that two report writers use: `review-zoe.md` describes `audits/zoe.audit-b.md` as "by an auditor on Opus", and `review-ivy.md` says "blind-3 ran on Opus, the same family as mine". LF asks "How independent are the audits of one another?" and answers "The files do not say which model each auditor ran on." One file in `compare/` does.

**What is left.** Where an audit says a word or a sentence is absent, a search can confirm it, and I did for the ones I use. Where an audit says "borrowed" or "stretched", seven agreeing is seven readers applying one supplied test, on shared models. The lenses apply the brief's doubt about agreement to the reports and not to the audits.

**W8. "One conclusion, several routes", so "the conclusion came first" (LA 5.1); "One premise, one rejection" (LF 2.1).**

Observed. The two lenses disagree on a fact and use opposite patterns as evidence for one thing. LA says that on the rule of choice "three go through Hugo's note and Ivy goes through v1's rule". LF says "All four, all from the note's part (ii)". Ivy's step 9 supports LA: "It is the baseline's 'no true guard → unknown, never a default' (v1), lifted from one guard to a set of hypotheses." LA then takes differing routes as a sign that the conclusion came first; LF takes one shared route as a sign of the same.

**What is left.** The routes do not carry the argument either way. What carries it is that each cited sentence says less than the conclusion, and that part is shown.

**W9. "'That someone is she': BORROWED" (LA 4.3).**

Observed. LA grants that the baseline's words carry "someone other than him must judge". Every report declares a kind with two members (`Party = {M, G}` and the like), and v1 says "Finite kinds are written as their members". Someone other than him, in a kind of two, is her.

**What is left.** "She" follows by elimination, given a signature the writer chose. "Only she", and the further step that what she says is the truth about what she needs, are brought in, and the brief itself asks the opposite question ("A communicating entity may not fully understand its own intention").

**W10. The four formulations "would behave differently"; "Four builders did differ" (LF 2.2 row 8).**

Observed. All four place her agreement differently in the records. In all four nothing touches her without her yes. A difference in behaviour is shown on one point only: what happens if she withdraws between her yes and the act. Two formulations settle that (Hugo, blind-3). Two have no time in them and say nothing (Zoe, Ivy).

**What is left.** Four ways of recording one behaviour, and one real difference, between two that specify a point and two that are silent on it. The rebuild test in its fair form (each builder gets the primitives and the properties the mechanism must have; the record, 21:37) was not run here. LF says as much two lines later.

**W11. "None needs materially fewer assumptions": 16, 16, 17 and 18 of 18 (LF 2.4).**

Observed: the list of eighteen is drawn from what the four reports used, so each report scores near the top by construction. **What is left:** the rows under it (how much each report marks as outside against how much it credits to the baseline), which LF itself calls the finding.

**W12. "No record in any of the four would pass the form's checks as worded" (LF 1.2), and HA's "even 'the baseline can hold the scenario' is not shown".**

Observed. The baseline's own records are sketches and are said to pass: a scope in prose ("one project, one step, gate-sig v1"), a procedure that reads things its signature does not declare, a due point described and not given, and then "Both versions pass all seven checks". ZA and IA both concede it ("a lenient reader would pass more than I do"; "The baseline's own worked example is also written loosely").

**What is left.** By the checks as worded, none passes. By the standard the baseline applies to itself, the scene is held. HA's sentence is too strict.

**W13. "The reader who did not write the foundations found the gaps that sit under the authors' best results" (LG section 4).**

Observed. Eight of the seventeen gaps found by one report are blind-3's. But the authority gap is stated inside two of the authors' reports, though not in their gap tables: Hugo's improvement 3 says her allowance rests "on a sentence in a superseded position", and Ivy marks it "my entry in that table". blind-3 had one audit where the others had two. Its auditor downgraded two of the three contradictions it claimed (its gaps 4 and 9). **What is left:** blind-3 gave the absence a row. It did not alone see it.

### 2.4 Conclusions that are readings only

| # | Conclusion | Where | Why the texts do not decide it |
|---|---|---|---|
| R1 | The stop at motive (nothing is unmet, so nothing asks to be done) lies under the stop at meaning (what the saying is for) | LF "answer in short" 2, and 2.6 item 1; LG section 7, item 1; both reviews that rank it first | The opposite reading has the same support. Hugo's failed attempt A: "I first wrote 'I'm tired' as an obligation raised by G with M as discharger. It gives M a reason to act and fills every field." He dropped it only because "she claimed nothing is needed", which is the literal reading. So a reading of the saying as a request would supply the motive through the Glossary's Obligation. Each stop closes the other in part. LF says the two cases that would show which is deeper were not tried |
| R2 | The order of the gaps and of the proposals | LG section 7; LP section 7 | LP's order rests on three tests whose "wrong answer" comes from the lens's own general knowledge ("the kind of borrowing this experiment is about", LP's words). No audit examined any proposal: the audits' six checks stop at the gaps. blind-3's proposals take the first four places and had the least scrutiny |
| R3 | blind-3's formulation is the one to build from | LF 2.8 | It is the only one run. Its computation is outside the form. By F7(a) it need not be, and nobody has written it inside |
| R4 | The baseline "presupposes an organisation"; it is "tuned for settings where stopping and asking are cheap" | LG section 5; LF 2.6 item 4; `review-ivy.md` | Some texts fit it. Others do not: the protocol puts a person last among judges (position P5), and the witness prices a gate that stays shut |
| R5 | The gaps reduce to four roots | LG section 1 | One reader's grouping, as LG says |

---

## 3. Positions held by one, passed over or outvoted, that may be right

None of the four lenses read the three reviews. P1 comes from there, and so does the defence of P2.

**P1. The test every audit used cannot be met by any use of any formal system (Hugo, `review-hugo.md`, part 7, item 3).**

His words: "The audit asks whether 'a reader with only the baseline, and no general knowledge' could have taken a step. No application of any formal system passes that: someone must always say which things in the world the symbols stand for. A usable test has two parts. (a) Every fact about the world that the step needs is written as a record and marked External. (b) Given those records, the conclusion follows by a rule the baseline states."

The case for it. The baseline's best result, the gate, fails the audits' test too. Hugo wrote of the witness: "The definition is mine, written from reading four functions". The properties it checks were stated by him. The record's one surviving sentence about itself says that this is how the foundations work: "the primitives fix which questions must be answered; the stated properties fix the answers". A test that the gate and the sofa both fail cannot tell them apart, and telling them apart is what the owner asked for. Hugo's two-part test can. By it:

- affection as an offer is derived on a condition (given the outside record that she holds authority over that scope);
- the set of acts that keep a stated property under every listed reading is derived as a computation and not as a choice;
- "only she can say" is not derived;
- the result of P2 is derived on a condition, and it is the only one that was run.

That is, in Hugo's words, "a smaller credit than the three of us claimed and a larger one than the audit allows." The lenses took the audits' test as given. LA's three verdict words (licensed, stretched, borrowed) come close to the two-part test in practice. None of the four says that the measuring stick was itself in dispute.

Against it: Hugo is an author defending his own report. The argument does not depend on who makes it.

**P2. Her welcome must be read again when the act lands: the one positive result that meets the lenses' own tests (Hugo, step 8; blind-3, step 14; defended in `review-ivy.md`, part 3).**

LA ranks this eighth of twelve: "carried over by likeness and … built into the script that confirmed it".

Observed:

- **One route.** Both cite the same numbered check, v3's check 11, and the same finding of the witness. LA's own test (b) asks for that.
- **Not in the brief.** My search of `BRIEF.md` for "withdraw", "again", "re-read" and "revoke" finds nothing.
- **Two model families, and one writer who is not an author.** Hugo runs on one family, blind-3 on the other. LA calls this pairing "the most independent pair the experiment has".
- **Not universal.** Zoe and Ivy do not have it, though Ivy wrote v3. So it is not something every model writes on meeting the scene.
- **Run by code and rerun.** blind-3's module finds the bad path with the welcome read at the decision only ("offer", "she-accepts", "decide", "she-withdraws", "touch") and none with it read at the effect. The auditor reran it with the same output.
- **The baseline's words reach further than the audits allow.** HA, HB and BA are right that `read_at` is a field of `blocks`, on a blocking obligation, and blind-3 says so itself. But the witness's second finding is stated of the guard of a transition: "the obligation is checked when the approval is allowed, not when its effect is carried out". And the record describes the platform reading a grant of authority twice: "the delegation is checked; … the delegation is checked again; the merge is carried out".
- **"Built in."** BA: "the module was written with a `she-withdraws` rule and a flag for re-reading at the effect, so the answer was built in." I read the script, and both are there. The witness's own finding was reached the same way: "Variant B adds one rule: an obligation may be raised while an effect is pending", under the heading "TWO THINGS IT FOUND THAT I DID NOT PLAN". If adding the rule that exposes the fault disqualifies the sofa result, it disqualifies the gate result.

Reading. The form asked a question (where is this read?). Two readers apart were stopped by it. One answered it by search against a property it stated. That is the record's surviving sentence at work, and it is what Ivy's review calls "a generative role of a weaker kind: it generates questions, not answers".

Against it, and I cannot remove this: that a yes can be taken back is common knowledge about people; the property searched (that no touch happens after she has withdrawn) was supplied; Hugo wrote both the field and the finding he applied; and unlike the gate's finding, nothing independent exists to check it against. So I put it forward as the best candidate in the experiment for something the foundations gave, and not as established.

**P3. The baseline's device for a party acting is an assumption on a module (HA alone, on Hugo's gap 6).**

"The baseline's actual device for a party acting is an assumption on a module, as in 'A eventually decides'; the report used it for G and not for M."

LG quotes HA's reclassification and drops this sentence. It answers the gap LG ranks first. See F4: in the baseline nobody is ever made to act; a module says what may happen, a property says what must come about, and an assumption says who eventually does their part. Why he responds at all is then not a missing derivation. It is a property nobody stated and an assumption nobody wrote. The reports looked for a rule that would make him act, did not find one, and called that a gap. HA's sentence says they were looking for the wrong kind of thing.

**P4. In the baseline, candidates come from stored knowledge and from the model, and both have a stated standing (HA alone, on Hugo's gap 2, extended by the file HA cites).**

HA: "in the baseline candidates come from stored knowledge (the class Default is 'The usual answer to a question every project must answer. A proposal until a person confirms it for the project', `org-brain-knowledge-README.md`), a file the report did not read."

The same file, in force by the owner's ruling, gives an order of precedence that ends: "then approved company knowledge (guidelines, defaults, decisions, lessons), then model suggestions."

The case for it. All four lenses record as a gap that nothing produces a candidate. The in-force foundations do say where candidate answers come from, and what they are worth: a stored default, or a model's suggestion, each a proposal that ranks last and binds nobody until a person confirms it. The owner's brief draws a line between what the model knows and what the foundations derive. The in-force baseline already draws that line and puts the model's knowledge on a stated rung. On that view the lists every report marked External are "model suggestions" in the baseline's own sense, and what the written form lacks is a record that says so and names who confirms. This is the textual ground for the recommendation Ivy makes at the end of her report and LG leaves open: keep the foundations a theory of what may be relied on, and treat generating and choosing as a judgment with a contract.

Against it: the README speaks of the content of a customer's project, and carrying it to a sofa is a transfer of the kind the audits call an analogy.

**P5. The protocol states a rule for choosing among ways of settling a question (IB alone, on Ivy's gap G11).**

"The protocol's judge list ('Pick the first that can do the job') is a rule for choosing among procedures, and the report missed it".

Observed. `org-brain-experiments-PROTOCOL.md`: "Pick the first that can do the job": code ("Same answer every time, free to run"), then the small decision model, then a model with a rubric, then "**A person**, for anything left, and for every case the other judges send on." That is an order among ways of finding out, cheapest first, with asking a person last. All four reports say the baseline has no rule for choosing between observing, recalling and asking, and no way to write what asking costs. It has one, scoped to judging experiment cases. It runs against the minority view the lenses promoted ("a foundation for settings where one may always stop and ask"): where the baseline does rank asking a person, it ranks it last.

**P6. "The rule is all safety" (ZB alone).** LF quotes the words in its 2.6 and no lens follows them out. See W4.

**P7. One question whose answers are sets of wants (Ivy's proposal I1; outvoted by three reports and both her auditors; withdrawn by Ivy in her review as "redundant"; ranked last by LP).**

The case for it. The majority's repair, one yes-or-no question per want, satisfies check 4 by logic and leaves no record carrying the open obligation that the list may be incomplete (ZA, ZB). Ivy's first repair keeps one question over the whole list: its subsets exclude one another by construction, and whether the list of wants is complete stays on the record as one open obligation, which is what v1 asks ("never silently assumed"). The two repairs are the same in the answers they allow. They differ in the obligations they carry, and they differ where the list is open, which is this scene. So I1 is not redundant, and Ivy's withdrawal gives up the only formulation in the four that keeps both of the form's obligations honest. LP's caution is fair and should travel with it: the empty subset reads as "none of these" and as "something not listed" alike, so the atom "something else" has to be written in.

**P8. "Never a default" needs a scope (Ivy's gap G8; both her auditors: "The conflict is with the lifting").**

The case for it. Ivy did not lift the rule from an answer to an act. The baseline did. v1's rule covers "anything that answers a question", and the baseline's second worked record is "the decision at the gate, as a question", where "the honest question is 'which decision, if any'" and both writers "reached `unknown`". And on the baseline's home ground, leaving a decision at unknown is not free: in the witness, while nobody decides, the due point passes, the obligation expires, and the gate opens (its first finding, "EXPIRY OPENS THE GATE"). So Ivy's finding is about the gate as much as about the sofa. LG keeps the finding and accepts the auditors' account of where it came from. The auditors' account is the part that is wrong.

### A file that arrived while I was writing

`compare/ivy-on-draft-1.md` attacks a draft I did not read. I had drafted the sections above before I opened it. Four things in it bear on this file.

- **Three of its points are made above, and were reached apart.** That the choices which sort by model are "one instance, not a sorting" (F5). That revision has "two cases": a new answer to the same question, which is derived, and a contrary case on another occasion, which is not (F6). That "one root" comes from her own superseded first position, while the settled text "says only: 'authority is primitive'" (W3). She runs on the other model family from mine, and on the second point she is speaking of her own report.
- **On authority she goes further than W3, and I think she is right.** "the baseline gives authority no stated origin at all. It has no rule for where any authority comes from, the owner's included." That is the form of S4 I would put to the owner: what is absent is any account of where authority starts, and her say over herself is one case of it.
- **It counts against P2.** "I do not claim the form generated anything on THIS scene that the readers would not have asked anyway", and she accepts that only a reader without the baseline could tell. P2 leans on her review for part of its defence, and she limits that defence herself.
- **It asks a question that neither the lenses nor this file had.** "Whether the foundations must cover life outside an organisation at all." If they are meant for organisations, this scene was set outside their scope, and its gaps weigh as what it would take to go further. That question comes before S8, and it is the owner's.

---

## 4. Where two auditors of one report disagree

blind-3 has one audit, so no entry.

| Report | The point | Auditor A | Auditor B | Who has the baseline's words |
|---|---|---|---|---|
| Zoe | The last step that follows by a stated rule | Step 2. The literal reading in step 3 is already a judgment | "the literal content in step 3" | **A.** v1: "The step from words to formula is a procedure with support 'calibrated judgment' plus a say-back, and it is recorded as such." |
| Zoe | Whether the Glossary's Unknown bears on doing an act | Yes: "two in-force texts say an unknown permission is not a yes" | No: "The sentence is about how a 'closed set of status words' is shown" | **A.** The entry defines a value, not only a display: "The value a status, decision or outcome takes … never replaced by a guess such as approved". And Authority record: "Every allowed action names the authority record that allowed it" |
| Zoe | What the baseline yields at step 7 | A stop: with no known permission the act is not allowed, for every act alike | A question only: "the foundations asked the question, and the author answered it" | **A.** The record: "a misfire is the guard refusing". A guard with no authority behind it refuses. B is right that no numbered check does the refusing |
| Zoe | Gap G5, how likely a reading is | Reclassify: likelihood exists by design on procedures; what is missing is cases about her and a rule for acting on a judgment that cannot be tested first | Agree as a general gap | **A.** v1: "Error rates and base rates belong to procedures and their calibration records, not to contents." |
| Zoe | Gap G8, why a saying is said | Missing in the general foundations, because "the brief asks the foundations for exactly this" | Split: the theory is domain knowledge; a missing place to receive it would be foundational | **B.** A's ground is the brief. The baseline gives the place (v1's reading procedure) and states the boundary: "Nothing I read gives meaning to a sentence in ordinary language; somebody writes the syntax and the rules." |
| Zoe | "The shape of something done" | Found; the report says it is a reading of one gate | "source blurred" | **A.** `zoe.md`, part 2: "Established as a reading of one gate." |
| Hugo | The last step that follows | "step 1, in part" | Step 3, as a kind of step | **A for the chain.** Hugo's own step 2: "the first place the derivation cannot proceed without a decision the baseline does not make". B is right that step 3's kind is v1's words |
| Hugo | Gap 2, producing hypotheses and options | Part foundations, part domain knowledge, part the investigator (the class Default, in a file he did not read) | Split two ways | **A,** which has a text B does not use. See P4 |
| Hugo | Whether the scene is "held" at all | "even 'the baseline can hold the scenario' is not shown" | Lists the same refusals and does not draw that conclusion | **B.** See W12: by the baseline's own usage sketch records pass |
| Hugo | Attempt and effect as things the baseline has | Found: "The effect is a separate record … pending, confirmed or failed" (the record) | Not found "as records *of the written form*" | **Both,** of different files. The record has the words; the form has no record of that kind. The witness holds both as state (`doing`, `last`), which the form allows |
| Ivy | The maker field and check 7 | Check 7 "cannot run at all": there is no authority table | The record "passes the lookup if she has authority over her own wishes" | **A.** The baseline's own example: "Check 7 cannot run." B's "passes" also overlooks that an up content naming him as the one to act needs authority over his acts, not over her wishes |
| Ivy | Gap G6, combining evidence | Ambiguous: the protocol has "All" and "Majority" and counts only distinct cases | Agree it is Missing | **B on the class, A on the omission.** The protocol's rules are exact and are about experiments on one hypothesis. Nothing joins two supports of one fact. A is right that the report did not cite them |
| Ivy | Gap G7, whether the form has a place for which act suits which want | Yes: `leads_to` | No: "the form has nowhere to put such a relation" | **A.** And the plainer place is a transition's action formula (v1, part 5). See F7(a) |
| Ivy | Gap G11, what to think about next | Agree | Agree in part: the protocol's "Pick the first that can do the job" | **B.** See P5 |

Two disagreements run across reports and matter more than any within one.

- **What check 4 does with a question known to overlap.** ZA, ZB, HA and HB: it may be "listed as open", so "the form refuses" is a stretch. IA, IB and BA: a known failure is not open. The baseline's worked example has the second (F2).
- **Whether "A discharge or release by the maker of an obligation fails" reaches a goal.** HA and HB apply it to Hugo's `care-1` and call the record refused. BA calls the same application a stretch when blind-3 makes it. v3's words are "of an obligation". The form gives every up content one set of fields, so both readings are open, and the auditors cannot have it both ways.

---

## 5. Where the audits were too strict

A step called borrowed, stretched or not found that the baseline's words do carry. Each line names the audit and the words.

1. **Ranging over a hidden fact as "an analogy" or "a change of subject"** (ZA, ZB, BA). The witness ranges over events that are nobody's judgment. See S5. LA and all three reviews already say this.
2. **"The form refuses" a question known to overlap** (ZA, ZB, HA, HB). See F2.
3. **That D8 is no longer open in the record** (ZA, ZB, HB). See F3.
4. **"Unknown is not yes" as a display rule only** (ZB), and "No check among the twenty does this" (ZA, ZB). The Glossary's entry names a decision and "approved". The record gives the guard its meaning: "a misfire is the guard refusing". The audits looked for the refusal among the twenty checks, and it is in the meaning of a guard.
5. **v3's declared default would let "assuming it is welcome" through** (ZA, ZB, IA, IB). See S7.
6. **Reading a permission again at the act: "NOT FOUND"** (HA; HB and BA as "stretched"). Right for the field. Too strict for the idea, which the witness states of a guard and the record states of a delegation. See P2.
7. **"'Each act has one party' … No such words"** (BA). The record: "an act is a transition a party answers for". v1: a transition has "the party kind".
8. **"Meets a want" and "does harm" have "no symbol in the signature"; "the effect of an act on another party cannot be written"** (BA; IB). A transition has an action formula, and a signature is the writer's to declare. See F7(a).
9. **"Never a default" was lifted by the report from an answer to an act** (IA, IB). The baseline's own worked record writes the gate decision as a question with unknown in its result. See P8.
10. **Zoe claimed a contrary case makes a belief stale** (ZB). Her words are check 8's. See F6.
11. **"The speaker can settle it": "the words it dropped are the abandoned part"** (HB; HA). What the record gave up is calling a declaration a force: "Zoe gives up the third force as a force. Making it so by saying it with authority is better taken as Hugo takes it: something done by a party with authority". So the row survives as: the speaker can settle a reading of her words by declaring. `position-hugo.md` has the same: "above that it is a judgment confirmed by whoever spoke." The audits are right that this covers what her words meant, and not whether an act served her.
12. **"None of the six records it writes would pass" (ZA); "even 'the baseline can hold the scenario' is not shown"** (HA). See W12.
13. **"Decision circuit, tagged [EST]"** (BA). blind-3's cell reads "[EST] by `leads_to`"; the tag is on the field.
14. **The test itself** (all six audits of a report). See P1.

**Where the audits were not too strict.** Three charges I checked hold as the audits wrote them. "Proved" (Ivy's report; her review still keeps "the proofs over a module with environment choices"): nothing was run, and the property holds because the act that would break it was left off the list (IA, IB). Her authority over herself, listed among what "held" (Ivy's report, section 9): it was entered by hand, as her own step 7 says. The quotation Zoe classed Established, "settled by a declaration of the asker, recorded, never by a measurement alone": my search finds it in `reports/zoe.md` and in no baseline file, and Zoe's review concedes it.

---

## 6. What I would put to the owner

### Established by this experiment

Each of these rests on words that can be found, or on a count that can be redone. No more than ten.

1. No report derived a response: in each of the four, the act finally named rests on a list of her possible wants, a list of possible acts and a table of which act suits which want, and each writer says these came from outside the baseline.
2. The baseline has no word for consent, welcome, declining, harm or preference and no sentence that gives a person a say over what is done to her (three separate searches agree), and all four reports needed that say to get from touching her to offering and letting her decline.
3. The baseline states no rule for choosing among acts; all four reports used the same one (act on what passes under every reading still open), the brief's section 6 words it, and the three authors have each withdrawn it as derived in their own reviews.
4. The written form asks a due point and a discharger of every content that the world is supposed to come to fit; three reports could give no honest due point for the man's care, and the Glossary's Goal has neither.
5. One numbered check, on whether a question's answers exclude one another, rejected the same record in all four reports, and it fired only because each writer already knew that wants can coincide.
6. The usual repair of that record, one yes-or-no question per want, leaves no record carrying the note that the list of wants may be incomplete, while the rule of sentence 3 ranges over that list as if it were complete.
7. No checker for the written form exists and no record in any report was checked by code; the one computation in the experiment was rerun by its auditor with the same output, and it runs on a table its writer supplied and changed once before a ranking appeared.
8. Only one prediction was written before deriving (Ivy's: the foundations give what must hold whatever is chosen, and not the response), and it held; every claim that the foundations produced something the writer "did not put in" was made afterwards.
9. The six audits of reports applied one test in nearly the same words, and at least one of them ran on a model family that two of the report writers use, so their agreeing with one another cannot be counted as seven independent readings.
10. The experiment has one outside report where four were meant, no reader who had the brief without the baseline, and no run on a changed baseline, so for every positive result it cannot separate what the baseline gave from what the brief and the models' general knowledge gave.

### Only readings

These may be right. The texts do not settle them, and I would not put them to the owner as findings.

1. **That the foundations are "a checker, not a generator".** They have rules that carry one record forward to the next. What they lack is a rule that opens a new question, candidate or property (W1).
2. **That the deepest stop is at motive and not at meaning** (R1).
3. **That "authority has one root".** The sentence is from a first position and a candidate clause; the settled sentence is silent (W3).
4. **That a standing wish "cannot be written".** It can be written as a property of a module with no owner; it cannot be written as somebody's (W2).
5. **That reading her welcome again at the act was given by the foundations** (my case, P2) **or carried over by likeness** (the audits).
6. **That check 5 cannot tie a sign to a hidden state.** It depends on how the signature is cut (W5).
7. **That the baseline is tuned for settings where asking is cheap** (R4, P5).
8. **The order of the gaps, the order of the proposals, and which formulation to build from** (R2, R3).
9. **That choices sort by model family** (F5).
10. **Three of my own:** that the first-ranked gap reduces to the question of who may state a property where there is no owner (F4); that Ivy's withdrawn proposal I1 is right (P7); and that a liveness property with the assumption that she eventually answers would get him off the sofa by the baseline's own method (W4). The last was not run by anyone.

---

## 7. Limits of this file

- **One reader, on a model family that two of the report writers use.** Where I say a lens or an audit misreads a sentence, I am a fifth reading and not a ruling.
- **I did not read the draft of unified findings.** It was being written while I worked. Nothing here answers it.
- **Nothing was checked by code.** I read blind-3's script and did not run it. "Would pass" and "is refused" are readings of the words of a check.
- **I looked for what is wrong.** That was the task, and it tilts the file. The four lenses are careful work, most of their observations are accurate, and the large conclusions (S1 to S9) survived every attack I could make. A reader should not take the length of sections 2.2 and 2.3 as a measure of how much of the comparison fails.
- **The counts in W6 are mine.** Another reader would split some gap rows differently.
- **Three of my own arguments carry a rule or a text across from one setting to another** (F4, P4, W4). That is the move the audits call analogy, and the record lists analogy among "the three things nobody has tried". I have marked each as a reading.
