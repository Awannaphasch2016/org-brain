<!-- vocab-lint: ignore-file (a comparison that quotes the owner's brief, the baseline, four reports and their audits) -->

# Stress test 1, compared through one lens: the gaps

Written on 23 Dec 2026, begun at 22:32 ICT (clock read), by a reader who took no part in the foundations, the reports or the audits.

## What this file is

The owner asked whether Org Brain's foundations, as written down, let a reader DERIVE a response to a small scene (a woman sits down beside a man and says "I'm tired"), as against the reader already knowing the answer. Four reports were written apart. This file looks at one thing only: **the gaps**. It collects every gap a report names and every gap an audit says a report should have named, groups those that are the same gap under different names, and ends with the gaps in order of how much rests on them.

It follows the owner's brief, section 12, and two of its sentences in particular: "Do not automatically resolve disagreements through majority voting." and "A minority formulation may reveal something fundamental that the other agents overlooked." (`BRIEF.md`). So a gap one reader found is not ranked lower for that reason; section 4 looks at each of those.

**Read, whole:** `BRIEF.md`, `BASELINE.md`, the fifteen files in `baseline/`, the four reports (`reports/zoe.md`, `hugo.md`, `ivy.md`, `blind-3.md`), `reports/BLIND-READERS.md`, and the eight files in `audits/`.
**Not read:** the three files already in `compare/` (they were not on my list), the other author's book, the web, any connector.
**Not done:** I ran no check by code, and did not rerun blind-3's script. Where I say a record "would be refused" I am repeating an auditor's reading.

## Words used here, each said once

- **Baseline:** the fifteen files in `baseline/`. In this run they are the only thing that counts as "the foundations" (`BASELINE.md`).
- **The written form:** the baseline's proposed way of writing things down as small typed records, with twenty numbered checks that code could run (`written-form-v1.md`, `written-form-v3.md`; "v1" and "v3" below). Nothing of it is built.
- **Signature:** the list, declared once, of the kinds of thing, the state that is recorded and the symbols every later record may use.
- **Content:** a record of something said. Its **direction** is **down** when it is right if it fits the world, and **up** when the world is supposed to come to fit it.
- **Transition, guard:** a transition is a change of state; its guard is the condition that must hold before it may happen.
- **Procedure:** a way of finding something out, with what it reads, the question it answers, what it is meant to establish, and its **kind of support** (proof, a check by code, observation, a judgment whose reliability has been measured, or an authorisation).
- **Module:** a starting state, a set of transitions, and the properties claimed of them.
- **Rests on, stale:** a record may say it depends on a version of another; it is stale when that version has been superseded.
- **The record:** `record-of-disagreements-and-what-was-settled.md`, the evening's argument among the three authors.
- **The seven classes** (brief, section 8): Established, Derivable, Ambiguous, Missing, External, Contradictory, Redundant.
- **The eleven areas** (brief, section 8): semantic expressiveness; syntactic expressiveness; ontological completeness; epistemological representation; composition rules; reasoning and information acquisition; decision computation; computational operationalization; action selection and execution; verification and feedback; learning and knowledge revision.
- **The four kinds of problem** (brief, section 8): a deficiency in the general foundations; missing domain knowledge; a limit of the investigator; a missing implementation.

## Who wrote what, and how much their agreeing is worth

- **Zoe, Hugo, Ivy** wrote the foundations and each wrote a report alone. Zoe and Hugo run on one model; Ivy on another.
- **blind-3** had seen none of the earlier work and runs on Ivy's family of model. Three other blind readers were stopped before writing and are not results (`reports/BLIND-READERS.md`).
- **The audits:** two each for Zoe, Hugo and Ivy (called A and B), one for blind-3. Each auditor read the baseline and one report, no other report and no other audit. An audit is one reader's reading and can be wrong.
- **The audit of blind-4** found no report and wrote its own list of seven gaps from the baseline. `BLIND-READERS.md` says of it: "an auditor's reading, not a blind reader's result". I list its items and count them as no more than that.

So "found independently" has three strengths here. Strongest: named by reports on both model families. Weaker: named by Zoe and Hugo only, or by Ivy and blind-3 only. Different in kind: named by an auditor, who read one report and so was led to the place by it.

Short names for sources: **Z-G1…G11** are the rows of Zoe's gap table; **H-1…14** Hugo's; **I-G1…G14** Ivy's; **B-1…17** blind-3's. **ZA, ZB, HA, HB, IA, IB** are the two audits of each insider; **BA** is the audit of blind-3; **B4** is the list in the audit of blind-4. A number after them is the item in that audit's list of "gaps the report should have named". Section 8 maps every one of these to a group.

---

## 1. The result in short

**Observed.**

1. The four reports name 56 gaps between them. The seven audits of those reports add 58 that they say should have been named, and the audit of blind-4 lists 7. They fall into 25 groups: 21 are gaps that concern the foundations; one (G20) is a result the reports left unscored; three are the other kinds of problem (domain knowledge, implementation, the investigator).
2. Eleven of the 21 were named as gaps by reports on both model families (G1, G2, G3, G5, G6, G7, G9, G10, G15, G16, G21). For six of them all four reports have a row or a plain statement: where the candidate readings and acts come from; no better or worse; why a saying is said; equals in conflict; what to think about next; time.
3. Five things were named as gaps by none of the three authors of the foundations and by several audits each: where a person's authority over herself comes from (all seven audits; blind-3 alone has a row for it); no record for an attempt or an effect (five audits; no report); the rule of choice all four reports used is not in the baseline (six audits; no report); no rule by which a new record follows from old ones, with analogy doing the work (four audits, two in their lists and two in their text; no report); the baseline's own stated tests of failure are met and not scored (four audits; no report).
4. All four reports reach the same rule of choice, in Zoe's words "Choose an act whose result is acceptable under every candidate reading that is still open", and all four class it Derivable. Six audits say outright it is not in the baseline, and four point out that the brief's section 6 words it.
5. Of the 21, the baseline had already declared nine as open, untried or a deliberate boundary, in its own words, and four more in part (section 5). The ones it had not declared are the more informative for the owner: nothing raises a question or a goal from an event; a want a party holds for itself cannot be written; authority has one root. Two more it had only half seen: a sign cannot be tied to a hidden state by the form's own check; there is no record for what is done.

**What I make of it.** The gaps are fewer than the count suggests. Most are faces of four roots: nothing in the baseline produces the next record; there is no better or worse; a party's own want and a party's own say over herself have no place, because the baseline was written for an organisation with one owner; and what is said or seen cannot be tied by rule to what it is a sign of. The order in section 7 follows from that.

---

## 2. How the gaps were collected and grouped

- **Collected:** every row of each report's gap table; gaps a report states in its text and leaves out of its table (marked "no row"); every item under each audit's heading for gaps the report should have named; and, where an audit reclassifies a report's gap, the new class and kind.
- **Grouped as the same gap** when two entries would be closed by the same change to the baseline, or when one is plainly the other seen from the next step of the derivation. For each group I say why.
- **Not merged** where two entries share a root but would need different changes. Those are cross-referred.
- **For each group:** who found it; the class each gave; the area; the kind of problem; and what I make of it, kept apart.

---

## 3. The groups

### G1. Nothing raises a question, a goal or a duty from an event ("why respond at all")

**Same gap because** each entry says that once her sentence is recorded, no rule in the baseline makes the hearer ask, want or do anything. They differ only in the noun: an act (Hugo), a goal or question (blind-3), a concern (Zoe), a reason to respond (the audits).

**Observed.**
- **Hugo, H-6** "Why a party acts at all": class "Derivable in shape, content External"; area action selection; kind "Partly foundations, partly domain". His step 4: "Nothing in the baseline makes a party act" (`hugo.md`).
- **blind-3, B-1** "Nothing raises a goal or a question from an event. The witness gate has the same hole: its rule `raise` fires with no reason": Missing; reasoning and information acquisition; general foundations. Step 6: "No rule says 'when a party asserts P, consider Q'" (`blind-3.md`).
- **Zoe:** no row. As an assumption in part 7: "That I care how she is, which is what makes any of this a problem to solve; the baseline has nowhere to put that" (`zoe.md`).
- **Ivy:** no row. Section 4 says "The baseline makes my goal a content of mine, direction up", classed Derivable (`ivy.md`).
- **Audits:** ZB-5 "No rule that makes anyone act. The rules allow, refuse and prove. None turns an open concern into a step taken"; IA-U1 "Why respond at all"; IB-7; HA reclassifies H-6 to "Missing in the written form"; HB "Agree, and it is worse than stated: the proposed shape fails check 7"; BA "Agree, F. The strongest finding" and "I found no rule in the baseline that turns an assertion by one party into a question, goal or obligation for another"; ZA-4 "No stated property for the one who responds".
- **Classes disagree:** Derivable in shape (Hugo), Derivable (Ivy, by implication), Missing (blind-3 and six audits: ZB, HA, HB, IA, IB, BA).
- **Area:** reasoning and information acquisition (blind-3); action selection and execution (Hugo, IA).
- **Kind:** the general foundations for the missing rule. That this man cares is his own input: Hugo "partly domain"; HB and BA say domain knowledge. No disagreement on the split.
- **Found independently by** Hugo and blind-3 (both model families). Zoe met it and filed it as an assumption. Ivy did not see it.

**What I make of it.** One gap. blind-3's wording is the one to keep, because it names what is absent (a rule or record from an event to a question) and not what the hearer happens to feel. The baseline's own sentence explains it: "the primitives fix which questions must be answered; the stated properties fix the answers" (the record, 21:46). The scene states no property, so nothing is fixed.

### G2. A want a party holds for itself cannot be written

**Same gap because** each entry met the same wall when trying to write the hearer's care as a record: the form gives every up content the fields of an obligation.

**Observed.**
- **Zoe, Z-G6** "A standing concern with no due point": Ambiguous; semantic expressiveness; "The upward content requires a due point and a discharger".
- **Hugo:** inside step 4, of his record `care-1`: "its `due` (required for direction up) is not a time or an event. Ambiguous."
- **blind-3, B-3** "'Up' holds wish, goal, intention and obligation, and v1 requires `due` and `discharger` of all; the Glossary's Goal has neither": Contradictory; composition rules and semantic expressiveness; general foundations. Failed attempt A: "A plain wish cannot be written."
- **Ivy:** not named. Her goal "she is served" is described and never written as a record (IA, section 4).
- **Audits:** ZA "sharper than stated … a conflict between two baseline files"; ZB "Reclassify: Contradictory"; HA "Missing in the written form … The form's only up record is the obligation"; HB-4 "A duty taken on by oneself is refused. Maker and discharger may not be the same party"; BA "Agree, F. The best gap found by a stated check" and BA-2 "A party acting on its own goal"; B4 "A wish nobody stated cannot be written as a well-formed content of direction up".
- **Classes disagree:** Ambiguous (Zoe, Hugo); Contradictory (blind-3, ZB; ZA says "conflict"); Missing (HA).
- **Area:** semantic expressiveness; syntactic expressiveness; composition rules.
- **Kind:** the general foundations. Nobody disagrees.
- **The baseline's words that collide:** v1: "`due` and `discharger` (a kind): required if and only if the direction is up." Glossary, Goal: "Something the owner wants to be true … defined by the evidence that would show it is done." v3: "A discharge or release by the maker of an obligation fails."
- **Found independently by** Zoe, Hugo and blind-3 (both families), by five audits (ZA, ZB, HA, HB, BA) and by the audit of blind-4.

**What I make of it.** One gap, and the best-supported contradiction in the run: one report (blind-3) and three audits (ZA, ZB, BA) reach the finding that two baseline files disagree, by a stated check. Zoe's first position had the two apart: its table gives Intention as "A claim of the second force with its conditions of being met" and Obligation as "A claim of the second force, with someone it is owed to" (`position-zoe.md`). The form lost the difference. It is paired with G1: G1 is that nothing raises the want, G2 is that there is nowhere to write it.

### G3. Where the material comes from: the signature, the candidate readings, the candidate acts

**Same gap because** each entry says a list the derivation runs on was supplied by the writer: the kinds and state variables, the things she might want, the things he might do.

**Observed.**
- **Zoe, Z-G2** "Where candidate readings and candidate acts come from": Missing; reasoning and information acquisition; general foundations ("already recorded as open").
- **Hugo, H-1** "Finding a signature for a new situation": Missing ("open as D8"); ontological completeness and reasoning; general foundations. "*This is already the answer smuggled in.* Writing `lips_dry` and `has_water` as state variables is the act of noticing that they matter." **H-2** "Producing hypotheses and options": Missing; reasoning and information acquisition; general foundations.
- **Ivy, I-G2** "No generation of candidate meanings or needs": Missing; reasoning and information acquisition; foundations ("D8, already open").
- **blind-3, B-15** "Which variables and acts exist; what water, rest and touch do": External; kind domain knowledge. Step 1: "nothing in the baseline says which kinds or variables a situation has." Part 7: "nothing in the method would have told me they were absent."
- **Audits:** ZA "Mixed; the report merges three things"; ZB "for *readings* the baseline has a step and a way to settle it … For *candidate acts* the gap is real"; HA on H-2 "Part foundations …, part **missing domain knowledge**, part **the investigator**" (the knowledge file's class Default, in a file Hugo did not read); HB "Split"; IA "the baseline assigns this to judgment by design … What is missing is the cases"; IB agree; B4 general foundations.
- **Classes disagree:** Missing (Zoe, Hugo, Ivy) against External (blind-3).
- **Kinds disagree:** the three authors say general foundations; blind-3 says domain knowledge; the audits split it three ways.
- **Found independently by** all four.

**What I make of it.** One gap with a real disagreement about whose problem it is, and the disagreement is worth keeping. blind-3 cuts the same ground differently from the authors: what is absent from the foundations is the trigger (G1), and the lists themselves are knowledge of the world. Hugo's H-1 is the minority wording that reaches furthest: the first thing the form asks for already holds the answer. HA calls it "the finding that tells the owner most".

### G4. The list is open: "for every reading" needs the readings declared ahead

**Same gap because** each entry is about a list of readings or states that cannot be shown complete, and what then happens to a rule that says "for all of them".

**Observed.**
- **No report has a row.** Zoe, step 4, counts it as a gain: "the question carries an open obligation that says, in effect, 'there may be a reading I have not thought of'". Ivy writes "exhaustive: NO (open-ended)". Hugo's improvement 5 treats makers of lists as procedures whose "measured rate is recall". blind-3's "strongest attack": "Add one far-fetched state in which any act harms, and every act is excluded, waiting included. Without some measure of how likely a state is, the method freezes."
- **Audits:** ZA-5 "'For every reading' needs the readings declared ahead … That is a finding against the baseline, not only against step 6"; ZA-6 "The form cannot say 'these are all the questions'"; ZB "The repair also undoes the step's other result" (splitting one question into yes-or-no questions makes each complete by logic, so the open obligation is no longer written anywhere).
- **Class:** none given by a report. ZA treats it as a deficiency of the general foundations.
- **Area:** decision computation; syntactic expressiveness (no way to say "these are all").
- **The baseline names this as what would show it wrong:** "WHAT WOULD SHOW THIS NOTE WRONG … or our own gate turning out to have outcomes that cannot be declared ahead" (`note-proved-checked-measured.md`).

**What I make of it.** One gap, seen by blind-3 as an attack on its own method and by Zoe's two auditors as a collision between two of her steps. It matters more than its lack of a row suggests: the one rule of choice all four reports reached (G7) ranges over exactly this list.

### G5. Why a saying is said: purpose, use, what the setting does to the meaning

**Same gap because** each entry says the baseline holds what the words say and holds nothing about what saying them is for.

**Observed.**
- **Zoe, Z-G8** "Why a saying is said: its use": External; semantic expressiveness; kind given only as "A theory of language use, not in the baseline".
- **Hugo, H-12** "Context changing what a form means": Missing; area written as "Semiotic" (not one of the eleven; nearest is semantic expressiveness); general foundations.
- **Ivy, I-G1** "No account of why a speaker says something": Missing; semantic expressiveness and reasoning; foundations.
- **blind-3:** no row. Part 5: "Both can be written (step 8). Nothing prompts the difference", classed "Missing: a trigger". Also: "The baseline does not hold that communication serves a purpose, and it is better for that."
- **Audits:** ZA "Reclassify … Missing in the general foundations"; ZB "Split. The theory is missing domain knowledge. That the foundations have no place to receive such a theory would be a foundational gap"; HA "Missing by design, with a place for it"; HB agree; IA agree in part; IB "what is missing is any way to arrive at one"; BA-1 "Words to meaning and direction … F"; B4 "stated by the baseline as a boundary".
- **Classes disagree:** External (Zoe) against Missing (Hugo, Ivy, and blind-3 for the trigger).
- **Kinds disagree:** Zoe leaves it unsorted; ZA and HB say general foundations; ZB splits it; HA says by design.
- **Found independently by** all four.

**What I make of it.** One gap, and a declared boundary of the baseline (section 5). What is left for the foundations after the boundary is taken at its word is small: a place to record a reading (G6) and something that prompts one to be made (G1). blind-3's minority point should be kept: "purpose is needed for judging benefit and often not for judging permission", so less rests on this gap than the three authors' reports suggest.

### G6. One saying, several readings; no record of the saying itself

**Same gap because** each entry met the same field: a content has one direction, and "I'm tired" may be a report and a request at once. The audits trace all of them to one absence: the form has no record for the act of saying, for several readings to hang on.

**Observed.**
- **Zoe, Z-G1** "One saying, several contents of different directions": Ambiguous; semantic and syntactic expressiveness; general foundations.
- **Hugo, H-3** "Direction of an utterance: by form or by use": Ambiguous; semantic expressiveness; general foundations. **H-4** "A want nobody stated": Ambiguous ("derivable only as the interpreter's own claim"); epistemological representation.
- **blind-3, B-7** "An utterance has no record of its own. Its two contents can be composed, but no rule says so": Derivable; semantic expressiveness; general foundations.
- **Ivy:** no gap. She counts the maker field as a result: "the form separates 'she said X' from 'I think she wants Y' by the maker field. That is Established" (step 3).
- **Audits:** ZA "misdescribed … The class is Missing, not Ambiguous. It bears on the baseline's open question D6"; ZB "mostly Derivable … What is missing is a record of the saying for both to rest on"; HA on H-3 "Nearer **Derivable** … The open point is D6", on H-4 "**Not shown to be a gap**"; HB "largely derivable … What is missing is a rule telling one to do it"; IA-U5 "The direction of something said can itself be unknown, or double"; IB-1 "No check that a maker made the content"; BA "Missing, not Derivable"; ZA-8 "No record for the act of saying, with whom it is said to and in what setting".
- **Classes disagree three ways:** Ambiguous (Zoe, Hugo); Derivable (blind-3, ZB, HA, HB); Missing (ZA, BA).
- **Area:** semantic and syntactic expressiveness.
- **Kind:** the general foundations. Nobody disagrees.
- **Found independently by** Zoe, Hugo and blind-3 (both families).

**What I make of it.** One gap, and the four reports propose the same remedy in different words: one saying, each reading a separate content made by the reader (Zoe's proposal 1, Hugo's improvement 2, Ivy's I7, blind-3's record R4). The class depends on what one asks for: writing two readings is possible today (Derivable); a record that ties them to one saying is absent (Missing).

### G7. No better or worse: value, cost, preference; and the rule for choosing

**Same gap because** each entry is the place where the derivation has acts left over and no ground to pick one, or no ground to say that asking, waiting or a declined offer costs anything.

**Observed.**
- **Zoe, Z-G4** "Better and worse: value, cost, preference": Missing; decision computation; general foundations.
- **Hugo, H-5** "Cost, benefit, reversibility; any order on outcomes": Missing; decision computation and action selection; general foundations.
- **Ivy, I-G5** "No cost, value or utility. No value of information": Missing; decision computation and action selection; foundations, "External theory exists".
- **blind-3, B-2** "No rule for choosing among permitted transitions; no preference, cost or degree of harm": Missing; decision computation; general foundations.
- **The rule all four used.** Each reaches the rule that one should act on what is acceptable under every reading still open, and classes it Derivable: Zoe step 6 ("Derivable, and the best result of this attempt"); Hugo step 7; Ivy step 9 ("Derivable, given the table"); blind-3 step 12. Six audits say outright it is not in the baseline: ZA "It is External"; ZB "choice by worst case, known from decision theory"; HA, among things not found, and HA-2 "No rule for choosing an act under an open question"; IA "The rule is not in the baseline"; IB-4 "No rule from stated facts to a choice"; BA "a safety-first rule of choice". The seventh (HB) says the result "was never worked out". Four audits (ZA, ZB, HB, IA) note the brief's section 6 already words the idea.
- **Faces of the same absence, each with its finder:**
  - *The cost of asking.* Zoe: "Not expressible. There is no cost." Hugo: "The baseline has no field in which those two costs could be written … It is a foundation for settings where one may always stop and ask." Ivy: "The 'ask_cost ok' guard has no definition in the baseline." blind-3: "A procedure has no cost field."
  - *Doing nothing always passes.* blind-3, failed attempt G: "A guarantee over all outcomes gives limits, not a choice." ZB: "The rule is all safety." HB: "`stay` is always safe, so the set is never empty".
  - *A declined offer is not free.* Zoe: "even an offer costs her something". Hugo, of his own assumption: "The baseline's assumption, false here." BA: by blind-3's own table an offer "fails the report's own test of permission".
  - *All harms count the same* (blind-3). *The fixed lines for a yes-or-no judge do not move with what is at stake* (blind-3, failed attempt F; Ivy, step 5).
- **Classes agree:** Missing, four times.
- **Kinds disagree.** The four reports say general foundations. Every audit agrees for choosing an act and says "at all" or "anywhere" is too strong (the baseline has a goal defined by evidence, a spend cap, an Efficiency aspect). Two auditors go further: BA "reclassify. The baseline declares this as its own boundary … a stated limit plus missing cases (K), not an oversight"; B4 "Missing domain knowledge (no cases with vouched verdicts), not a fault of the general foundations". Ivy's own section 12 says the same of her gap: "It is the owner's call, and a normative one. The baseline chose it deliberately".
- **Found independently by** all four.

**What I make of it.** One gap; the most widely agreed in the run, and the agreement is the least informative part of it, since the brief names the variations that expose it. Two things are worth more. First, the reports and the audits disagree about the rule of choice: what four reports call Derivable six audits call imported. Second, whether this is a deficiency at all is disputed, and the dispute is the owner's to settle: the baseline says "which outcome is the right one in a given case: still only cases, vouched verdicts and a measured rate" (`note-proved-checked-measured.md`), and of a trade between two properties, "That trade is the real content of the rule the owner has to give" (the record, 21:46).

### G8. "Unknown" and defaults: what the rule is, and what it means when the thing left unknown is an act

**Same gap because** each entry turns on the baseline's rule that a missing value is `unknown` and is never guessed. They are four faces of it, and I keep them under one head because the reports and audits argue about them together.

**Observed.**
- **(a) The rule changed between versions.** v1: "**Defaults.** A missing value is `unknown`". v3, check 18: "`default: {answer, reason}` or none". ZA-3 and ZB-3 call this a contradiction that Zoe's consent step stands on; IA and IB say Ivy cited the older rule. No report names it.
- **(b) A rule about records used as a rule about acts.** **Ivy, I-G8** "'Never a default' fails where `unknown` is an act": Contradictory, by scope; action selection; foundations. "The rule needs a scope: it holds where `unknown` is a record, and fails where `unknown` is an act." IA and IB: not a contradiction; "At most the rule's scope is unstated (Ambiguous)".
- **(c) No value for an unknown permission.** **blind-3, B-9** "`allowed` is yes or no in v1, while the Glossary's authority record can be unknown": Contradictory; syntactic expressiveness; general foundations. ZB-4 the same. BA: "mostly A … Not a contradiction" (a signature may declare any result kind).
- **(d) No place for "I cannot tell" in a v3 result.** HB-3 only: check 15 allows answers, `refused` and `not_yet`, while "the glossary demands Unknown in every closed set".
- **Classes disagree:** Contradictory (Ivy, blind-3, ZA, ZB, HB, each for a different face); Ambiguous at most (IA, IB); a limit of the investigator (BA, for face c).
- **Area:** action selection and execution; syntactic expressiveness.
- **Found by** Ivy alone for (b); blind-3 alone among reports for (c); auditors only for (a) and (d). Zoe and Hugo used the rule as Established and found nothing wrong with it.

**What I make of it.** Faces (a), (c) and (d) are loose ends in the form. Face (b) is Ivy's minority wording and it reaches further than its class: it says the baseline's habit of stopping at "unknown" assumes that stopping costs nothing. That is the same finding as Hugo's "one may always stop and ask" and blind-3's "doing nothing always passes" in G7, reached from the other side.

### G9. How likely a reading is, and no bridge from a rate to an act

**Same gap because** each entry asks for a degree of belief about her, and finds the baseline keeps numbers on checks and has no step from them to a choice.

**Observed.**
- **Zoe, Z-G5** "How likely a reading is": Missing; epistemological representation; general foundations, "probabilities are kept out of contents on purpose".
- **Ivy, I-G4** "No degrees of belief over a question's answers": Ambiguous, "near Contradictory" (the form excludes probabilities from contents while the protocol has a judge that answers with one); epistemological representation and decision computation.
- **blind-3, B-6** "Error rates and base rates are never joined to a decision to act": Missing; decision computation; general foundations.
- **Hugo:** no row; step 10 notes the exclusion is "on purpose".
- **Audits:** ZA "Reclassify": what is missing is "cases about her (domain knowledge) and any rule for acting on a judgment that cannot be tested first. The second is general, and it is the baseline's own stated risk ('Calibration cannot be had')"; ZB agree, "a deliberate exclusion"; IA "There is no contradiction"; IB "No near-contradiction … v3's 'score + rule' already holds a probability with lines"; BA agree; B4 "kept out on purpose".
- **Classes disagree:** Missing (Zoe, blind-3) against Ambiguous, near Contradictory (Ivy); both of Ivy's auditors reject the contradiction.
- **Found independently by** Zoe, Ivy and blind-3 (both families).

**What I make of it.** One gap. blind-3's wording is the sharpest, because it does not ask the baseline to put numbers where it has refused to; it says the numbers the baseline does keep lead nowhere. A declared exclusion (section 5).

### G10. The weight of evidence, and changing a belief

**Same gap because** each entry asks how much a piece of support counts: two sources for one thing, a rule that holds often, one contrary case.

**Observed.**
- **Ivy, I-G6** "No rule for combining evidence: her word plus my observation": Missing; epistemological representation; foundations.
- **blind-3, B-5** "No uncertain rule ('often'), and no way to combine several pieces of support": Missing; epistemological representation; general foundations.
- **Hugo, H-10** "How much one verdict should move a belief": Missing; learning and knowledge revision; general foundations.
- **Zoe:** no row. Part 8: "nothing tells me to doubt it."
- **Audits:** IA reclassifies I-G6 to Ambiguous (the protocol has rules for combining tests and for counting only distinct cases, "written for experiments and not made general"); IB agree; BA "Half": combining is general foundations, the "often" rule is by design and what is lacking is cases (domain knowledge); HA on H-10 "Ambiguous, and partly the investigator"; HB agree in part.
- **A related fault three audits found in the reports.** ZB-6 "Revision by contrary evidence. Only correction is covered"; HA and HB-5 "Contrary evidence does not trigger staleness. Only a superseding version does." Zoe and Hugo each classed revising after a surprise as following by rule.
- **Classes:** Missing (three reports); Ambiguous (IA, HA).
- **Area:** epistemological representation; learning and knowledge revision.
- **Found independently by** Hugo, Ivy and blind-3 (both families), each for a different face.

**What I make of it.** One gap with three faces. The observed fault is the telling part: the baseline's rule for staleness was credited with belief revision by two of its authors, and it does not do that.

### G11. Nothing is said beforehand about what would count as the response failing

**Observed.**
- **blind-3, B-14** "No recorded expected response, so a surprise is not detectable": Missing; verification and learning; general foundations.
- **Audits:** ZA-10 "Without it 'revising after a surprise' has nothing to be surprised against"; BA "Agree, F. The Record already has the candidate field"; HA-7 "A resource not used, not a gap."
- **The baseline has the idea as a candidate:** "A candidate field: 'what would count against it, said beforehand'. Only the hypothesis declares its check ahead of the evidence" (the record, Hugo's two tests).
- **Found by** blind-3 alone among the reports; ZA independently.

**What I make of it.** A gap of its own, close to G10. See section 4.

### G12. From a sign to a hidden state; a judgment that cannot be tested first

**Same gap because** each entry concerns the step from what the hearer can read (a face, lips, her taking the glass) to what he cannot (she is tired, thirsty, pleased), and what support such a step can claim when there are no cases to test it on.

**Observed.**
- **blind-3, B-4** "Check 5 either forbids inferring a hidden state or lets it be claimed as read": Contradictory; epistemological representation; general foundations. **B-12** "`support: empirical` has no required field, so any guess passes under it": Ambiguous; verification. **B-16** "Cases to calibrate a reading of F": External; domain knowledge. In its signature: "hidden from M ! no way to mark this".
- **Ivy, I-G14** "Calibration of my own perception": External; epistemological; "limitation of the agent, and missing cases".
- **Hugo:** no row. Step 1: "nothing makes the check sound".
- **Zoe:** no row. Part 6: "I do not know how its answers would be checked, since the only one who can vouch for the verdict is her."
- **Audits:** HA-6 "A procedure that reads an appearance and is meant to establish an inner state fails check 5 as written"; HB-2 "close to a contradiction with the definition of a check, which exists to link the two"; HA-5 and ZA-7 "A judgment that cannot be tested first has no kind of support"; BA on B-4 "it is Missing, not Contradictory … What is missing is a record for inferring an unread state from a sign", on B-12 "Agree, F. A real loophole", and BA-7 "What M knows as against what is so".
- **All four reports wrote the hearer's glance with support "empirical"** (`zoe.md` step 2; `hugo.md` step 1; `ivy.md` section 1; `blind-3.md` record R2). Only blind-3 said why that passes.
- **Classes disagree:** Contradictory (blind-3; HB "close to") against Missing (BA).
- **Kind:** the general foundations for the missing record; domain knowledge for the missing cases. Nobody disagrees on the split.
- **Found by** blind-3 alone among the reports; the two auditors of Hugo each reached the check-5 fault without seeing blind-3.

**What I make of it.** One gap, and the one the baseline's authors were least placed to see. Ivy wrote check 5; her own observation record leaves out the field the check tests (`intended`; IA, section 4), so the clash never arose for her. Hugo's record has the field and fails the check (HA, HB), and he did not run it. The form's rule is: "A procedure's `intended` mentions only what it `reads`" (v1, check 5). The foundations' own central relation is the gap between a check passing and the thing it is meant to establish. The check as worded cannot hold a procedure that reads one thing and is meant to establish another, which is every reading of a person and, as blind-3 notes, a grader that "reads a document and concludes 'the author understood'".

### G13. Authority has one root: a person's say over herself; permission, consent and plain liberty

**Same gap because** each entry needs a premise the baseline does not hold: that she is the one who may allow what is done to her. In the baseline authority comes down from the owner.

**Observed.**
- **blind-3, B-10** "One root of authority (the owner); two people each sovereign over themselves are not covered. `read_at` exists for blocks, not for grants": Ambiguous; ontological completeness and action; general foundations. Part 7: "Here each person seems to be the root for themselves, and two roots are nowhere discussed."
- **Hugo:** no row. Improvement 3 proposes "First-person authority as an authority record" and says it today rests "on a sentence in a superseded position". Left unresolved: "whether 'first-person authority' is one more authority record or a different thing."
- **Ivy:** no row. Step 7 marks as External "who has authority over her body … my entry in that table"; section 9 then credits "authority over one's own intention" as something that held.
- **Zoe:** no row. Step 7: "Who may allow it? She may", classed Derivable, and called "the one place where the foundations produced a conclusion I did not put in".
- **All seven audits name it:** ZA-1, ZB-2, HA-1, HB (not found, 1), IA-U3, IB-2, BA (on B-10: "More than one root … agree, F").
- **Faces:**
  - *Which acts need whose leave.* v1 puts the guard on "an act of a party", which is every act. ZA: "What the foundations produce is a blanket stop." ZB: "Applied evenly, the rule blocks asking as well." BA-3: "The baseline has authority and no notion of plain liberty." ZA-2 "Which acts need a permission". blind-3 saw it in one sentence of step 6: "no act towards her is shown to be allowed either."
  - *Authority to act against another's consent.* HB-1 "Authority to act and another's consent are not told apart. The baseline has only the first." IB-6 "Consent before an act and confirmation after it are not told apart."
  - *The setting.* HA-3 "The baseline presupposes an organisation: a store of records, and one root of authority. The scene has neither."
- **Class:** Ambiguous (blind-3). The audits say not found.
- **Area:** ontological completeness; action selection and execution.
- **Kind:** the general foundations for the missing origin. That touch needs her leave and speech does not is knowledge of people: BA "K, and unmarked"; Ivy marks it External.
- **The baseline's words:** "It is itself created by declarations, down to a root (the owner)" (`position-ivy.md`); "authority is primitive, with a root" (the record, 21:37).
- **Found by** blind-3 alone as a gap. Hugo and Ivy each half-saw it. Every auditor saw it.

**What I make of it.** One gap, and the clearest case in the run of the risk the audits were set to catch. The result three of the four reports are proudest of (affection is offered, not given) stands on this premise, and the three authors of the foundations did not list its absence as a gap. Not declared by the baseline anywhere.

### G14. Who judges the outcome: her word, her acceptance, and the truth of her need

**Same gap because** each entry concerns who may say whether the response served, and what follows if she is polite, silent or mistaken.

**Observed.**
- **All four reports conclude that she judges.** Zoe step 8 ("in a person's word: hers"); Hugo step 10; Ivy step 6 ("A DERIVATION THE BASELINE DOES MAKE"); blind-3 step 7 ([DER]). Hugo doubts his source: "If it is not, step 10 is **Ambiguous**, not Established." blind-3 leaves open: "what follows if she is mistaken about herself?" and notes "a speaker who is wrong about herself cannot be written".
- **Every audit says this was not derived.** ZB: "The baseline says the *asker's* word. Whoever asks 'did my response serve?' is the man on the sofa." IA: "By the baseline's own sentence the matter bottoms out in his word". HA, HB and IB: the glossary gives a known verdict to "the owner, or a person the owner gave the `known_verdict_confirmer` role". BA calls blind-3's step 7 "The least supported claim".
- **Named as a gap only by audits:** ZA-11 "A speaker who does not know her own wish"; IA-U10 "Her word and her acceptance are not the truth of her need"; IB-8 "What someone does is not told apart from what they say as a verdict."
- **Area:** verification and feedback.
- **Kind:** the general foundations (the same missing root as G13).

**What I make of it.** The same root as G13, kept apart because it sits in a different part of the brief (evaluation) and because blind-3's open question shows the fix for G13 does not close it: giving her authority over herself still leaves "she said yes" apart from "it was so". The brief's section 6 asks exactly this ("A communicating entity may not fully understand its own intention").

### G15. Equals in conflict: whose wish prevails

**Observed.**
- **Zoe, Z-G11:** Missing; decision computation; general foundations. **Hugo, H-11:** Missing; decision computation; general foundations. **Ivy, I-G9:** Missing; decision computation and composition; foundations. **blind-3:** no row; in the variations, "**Breaks.** … The baseline knows one owner", and inside B-10.
- **Audits narrow it:** ZA "The baseline is not silent … The gap is narrower: two parties with no root above them"; HA "A rule exists and needs a root"; IA "a limit on the reach of an existing rule plus a missing domain fact, not a missing primitive"; HB and IB agree for equals.
- **The baseline's rule:** "the agent records a conflict and escalates it" (`org-brain-knowledge-README.md`).
- **Classes agree** (Missing, three times). **Area:** decision computation; Ivy adds composition rules. **Kind:** general foundations in the reports; the audits say an existing rule that stops where there is no owner.
- **Found independently by** all four.

**What I make of it.** The same root as G13 (one owner), a different fix. The brief put it in its list of variations, so four readers finding it is weak evidence of anything but that.

### G16. What to think about next; what is relevant; when to stop

**Same gap because** each entry is an answer to the brief's section 5, and each says the baseline shows what is unfilled and does not say what to attend to.

**Observed.**
- **Zoe, Z-G7** "What to think about next": Missing; reasoning; general foundations. **Z-G3** "How an observation is tied to a question": Missing; reasoning and information acquisition.
- **Ivy, I-G11** "No policy for what to think next: a thinking mode as a module is a shape with no policy": Missing; reasoning. Relevance is called Missing in her section 5 and has no row (IA-U8).
- **blind-3, B-8** "Relevance and stopping: `leads_to` exists, but the rule 'drop a question whose answers change nothing' is not stated": Derivable; reasoning; general foundations.
- **Hugo:** no row. Part 5 counts which of the brief's ten questions the baseline raises: "Four of ten. The four are all of one kind: they concern *records already made*. The six it does not raise are all about producing the next record."
- **Audits:** ZA agrees on Z-G7 ("The baseline says so itself") and calls Z-G3 "Partly a limit of the investigator"; ZB reclassifies Z-G3 to Ambiguous; IA agree; IB "Agree in part" (the protocol's "Pick the first that can do the job" is a rule for choosing among procedures); BA on B-8 "Missing, with an External source"; B4 "declared as untried".
- **Classes disagree:** Missing (Zoe, Ivy) against Derivable (blind-3; its auditor says Missing).
- **Found independently by** all four.

**What I make of it.** One gap, declared by the baseline as untried. It is mostly downstream: Hugo's improvement 4 and blind-3's improvement 3 both get the question worth settling from a goal, a list of acts and a test of what changes (Hugo: "the question it depends on is the one worth settling"), so this closes when G1, G3 and G7 do, and not before.

### G17. No record for what is done: an occurrence, an attempt, an effect, another party's acceptance

**Observed.**
- **No report names it.** All four use "attempted, allowed or refused, effect pending, effect confirmed or failed" as given. Ivy's I6 proposes to name the offer shape; Hugo's improvement 1 calls the attempt "an existing record"; blind-3 flags in its own record "! read_at: effect -- only a blocking content has this field, a grant has not".
- **Five audits name it:** ZB-1 "No record of an occurrence. The form cannot hold 'this was said' or 'this was seen'"; HB-6 "No record kind for an act, an attempt, an effect or an utterance"; IA-U4; IB-5 "The effect of an act has no field"; ZA, section 4, "The form has no record called an act."
- **The source the reports relied on** is one reader's reading of one example: "Zoe: … reads items 2 and 3 of the gate together as the shape of anything done … Nothing adopted" (the record, Hugo's two tests).
- **Class (audits):** missing from the syntax. **Area:** syntactic expressiveness; action selection and execution; computational operationalization. **Kind:** the general foundations.

**What I make of it.** A gap the authors could not see because they know the shape from the platform. The record half-names it: "A refused attempt is recorded … So the record of an act is not the transition", and Hugo "thinks both 'act' and 'transition' are needed" (same entry). The form never took that in.

### G18. Putting things together: operations on contents, questions, procedures, acts in order

**Observed.**
- **Hugo, H-9** "Composing contents, questions, procedures": Missing; composition rules; general foundations.
- **Zoe:** no row; part 4: "no composition of acts beyond a module's set of transitions" (ZA-9 says it should have had a row). **Ivy:** no row; section 4: "No algebra of contents … **Missing.**" **blind-3:** no row; its algebra is "ordinary set theory".
- **Ivy, I-G3** "A question must be a partition, but needs combine": Ambiguous; syntactic and semantic; foundations. The other three met the same thing and counted it as the form working (one yes-or-no question for each candidate; Derivable). IA: "a limit of the investigator's first formulation"; IB: "Expressible today".
- **Audits on H-9:** HA "Overstated; partly the investigator … What is missing is composing two procedures"; HB "Agree in part" (the `rule` record was overlooked).
- **Area:** composition rules; syntactic expressiveness for I-G3. **Kind:** general foundations (Hugo, Ivy); partly the investigator (HA, IA, IB).
- **Found by** Hugo as a row; all four in their text.

**What I make of it.** A real and modest gap. The larger thing behind it is G19.

### G19. No rule by which a new record follows from old ones; analogy doing the work

**Same gap because** each entry says the baseline's rules accept or refuse a record that someone has written, and none yields the next one; and that where a report did get something new, it got it by carrying a shape from the baseline's one worked mechanism (the gate) across to the sofa.

**Observed.**
- **No report names it as a gap.** Two verdicts come close. Hugo: "**Cannot derive:** any of the things it must be given." blind-3: "a good system for *constraining and recording* action and not yet one that *generates* it".
- **Audits:** IA-U9 "No stated rule for getting a new record from old ones … So the brief's class 'Derivable' … has no test in this baseline"; BA "Every step that follows from a rule the baseline states is a check that accepts or refuses a record; none of them produces an act"; HA "The foundations check records; nothing in them makes the next one."
- **Analogy.** Each report's proudest positive result is called an analogy by its own auditor: Zoe's step 6, from a judge's answer to her wish (ZA); Hugo's step 8, the gate's check-then-act fault "carried … over to a sofa by likeness" (HA); Ivy's step 7, the offer as "the same shape as the gate" (IA-U2, IB); blind-3's step 14, reading welcome at the effect (BA-5). The record lists analogy among "the three things nobody has tried".
- **Area:** composition rules. **Kind:** the general foundations.

**What I make of it.** The widest statement of G1 and G3, and the only gap that also bears on the measuring stick of the experiment: if nothing in the baseline says when one record follows from others, every "Derivable" in the four reports is the author's own composition (IA counts the word twenty-one times in Ivy's report alone). Only one auditor puts it that way. I think it is right, and section 4 says why.

### G20. The baseline's own stated tests of failure, met here and not scored

**Observed.** The baseline's pages say what would show them wrong. The audits find four of those conditions met in this scene; no report scores its result against any of them.
- "The line 'judgment only at decisions' proving impossible to draw, because interpreting pervades every step" (`position-zoe.md`): IA-U7, IB-3, BA-6. Ivy's report quotes the line as a deliberate choice.
- Thinking modes, "a policy over what to attend to, which is neither claim nor act" (`position-hugo.md`): BA-6.
- "outcomes that cannot be declared ahead" (`note-proved-checked-measured.md`): ZA-5, ZB.
- "Calibration cannot be had" (`position-ivy.md`): ZA, on Z-G5.

**What I make of it.** Not a new gap but a result the reports left on the table, and a kind one to the baseline: it predicted where it would break.

### G21. Time, duration, degree

**Observed.** Zoe, Z-G9 (Missing; syntactic expressiveness; "Known and stated in v3"); Hugo, H-8 (Ambiguous / Missing; syntactic); Ivy, I-G10 (Missing; ontological and syntactic; "already known"); blind-3, B-11 (Missing, "declared by v3"), with one addition: "An interval that has already passed is not a due point, so v3's workaround (due points as events) does not cover it." Degrees ("slightly") are Hugo's alone; HA says the missing rule is domain knowledge and HB says it is "not a gap". All audits agree on the clock. **Area:** syntactic expressiveness (all four); Ivy adds ontological completeness. **Kind:** the general foundations, known.

**What I make of it.** Found by all four, declared by the baseline, and nothing in any of the four derivations hung on it.

### G22. Names taken, and terms used and never defined

**Observed.**
- **"Hypothesis".** blind-3, B-13: Ambiguous; "The word is taken, and the ordinary idea has no home." Hugo files the same fact as his one candidate for Redundant. BA: "Not a gap of the foundations. A collision of names".
- **"Say-back".** v1 names it twice as how a reading of someone's words is settled and defines it nowhere: HA-4, IA-U6 (Ambiguous). Hugo uses it and finds it "absurd in this room".
- **"Decision circuit".** The brief's phrase; not in the baseline (IA, BA).
- **Area:** epistemological representation (blind-3, for "hypothesis"); semantic expressiveness (the say-back). **Kind:** the general foundations, as loose wording; BA says the first is not a gap at all.

**What I make of it.** Local, except that the say-back is the baseline's only stated way to settle what someone meant, and it is a form of asking (see G7).

### G23. Domain knowledge: not a gap of the foundations

**Observed.** Zoe, Z-G10 (External); Hugo, H-7 (External; "not a defect"); Ivy, I-G7 (External; the table of which act suits which need); blind-3, B-15 and B-16 (External). All audits agree. Two entries near the border:
- **Ivy, I-G12** "No finding of harms to declare as invariants": Missing; verification; "foundations, and the agent's knowledge". IA reclassifies it to "domain and normative knowledge"; IB "The foundations lack only a prompt to look".
- **No place in the form for the table itself** (what each act does to her in each state). Ivy: "acceptability having no field". IB: "That the form has nowhere to put such a relation is a foundation gap". BA-4: "the central computation is outside the syntax". IA disagrees: v3's `leads_to` is the form's own way.

### G24. Missing implementation

**Observed.** Hugo, H-13 (seeing, moving); Ivy, I-G13 (physical carrying-out); blind-3, B-17 (no checker for v3; "I checked records by hand and may have erred"), and "nothing states what a runner is able to do". Zoe has no entry of this kind (ZA-12, ZB-7). Every audit notes that no checker exists and that the reports' records would not pass the checks as worded.

### G25. Limits of the investigator

**Observed.** Hugo, H-14 ("My choosing every formal step knowing the answer"); Ivy's declared bias ("I am testing work I wrote") and I-G14; blind-3's closing doubt ("Where we agree on the gaps, that may be the model speaking"); Zoe's opening note and no row. The audits add: Zoe drew on five of fifteen files (ZA-13); Hugo did not read two (his own note); and eight report gaps are reclassified as partly or wholly the investigator's (Z-G3, H-2, H-9, H-10, I-G3, I-G14, B-9, B-17).

---

## 4. Gaps only one investigator found: fundamental or local

"Investigator" here means the author of one of the four reports. For each I give which audits reached the same place without seeing that report, and my judgment. A gap is **fundamental** if other gaps or results in this run rest on it, and **local** if closing it changes one record or one field and nothing else.

| Gap | Found by | Reached independently by | Fundamental or local, and why |
|---|---|---|---|
| A sign cannot be tied to a hidden state by the form's own check (B-4, in G12) | blind-3 | HA-6, HB-2 | **Fundamental.** Every observation record in all four reports depends on it, and it touches the relation the foundations call central. |
| Support "empirical" needs no field, so any guess passes (B-12, in G12) | blind-3 | ZA-7 and HA-5 for the neighbouring point | **Local as a field,** and the visible end of the fundamental one above. All four reports used the loophole. |
| Authority has one root; nothing covers a person's say over herself (B-10, G13) | blind-3 as a gap | all seven audits | **Fundamental.** The consent result in three reports and "she judges" in all four stand on the missing premise. |
| No recorded expected response (B-14, G11) | blind-3 | ZA-10 | **Local in remedy** (one field, already a candidate in the record), **wide in reach:** without it the brief's last transformation, "Observed changes into evaluations and new knowledge", has nothing to compare against. |
| Rates are never joined to a decision to act (B-6, in G9) | blind-3, in this wording | none | **Fundamental.** It is the form of the likelihood gap that does not ask the baseline to undo a deliberate choice. |
| `allowed` has no value for "not known" (B-9, in G8) | blind-3 | ZB-4 | **Local.** Its auditor says a signature may declare it. |
| "Hypothesis" is taken (B-13, G22) | blind-3 (Hugo saw the same fact as Redundant) | none | **Local.** A name. |
| A speaker mistaken about herself cannot be written (in G14) | blind-3, in its text | ZA-11, IA-U10, IB-8 | **Fundamental for evaluation.** It is what remains of G14 after G13 is closed. |
| Finding a signature is itself the gap (H-1, in G3) | Hugo, as a foundations gap | HA agrees and calls it the most telling finding | **Fundamental.** It moves the first stop of the derivation to before the first record. |
| How much one verdict should move a belief (H-10, in G10) | Hugo | none | **Fundamental for learning, not for this derivation.** Nothing in the four responses hung on it. |
| What an attempt leaves behind; a refused attempt counted as free (Hugo's improvement 1, in G7) | Hugo, in this wording | none | **Fundamental as a route:** it is the one proposal for cost that needs no numbers. |
| "Never a default" fails where `unknown` is an act (I-G8, in G8) | Ivy | none; both her auditors downgrade the class | **Fundamental in what it shows, overstated as Contradictory.** It says the foundations treat waiting as free. Hugo and blind-3 reached the same finding from the side of cost. |
| Nothing finds the harms to declare (I-G12, in G23) | Ivy | none; both auditors say domain knowledge | **Local as stated.** It is one instance of blind-3's wider point: "What is missing is an account of where the properties come from." |
| A question must be a partition, but needs combine (I-G3, in G18) | Ivy | none; both auditors say a limit of her first attempt | **Local.** The other three did it with the form as it is. |
| Probabilities excluded, yet one judge answers with one (I-G4, "near Contradictory") | Ivy | none; both auditors say no contradiction | **Local as a contradiction.** The real gap is G9. |
| How an observation is tied to a question (Z-G3, in G16) | Zoe, as a row | none; ZA says partly her own limit | **Partly fundamental.** What survives the audit is a bearing that is a matter of degree, which is G10. |
| Hypothesis in the glossary is a special case (Hugo's "Redundant") | Hugo | none | **Local.** The only use of the class Redundant in the run. |

**Gaps only one auditor found.**

| Gap | Found by | Fundamental or local |
|---|---|---|
| No rule for getting a new record from old ones, so "Derivable" has no test (IA-U9, G19) | Ivy's audit A | **Fundamental.** It is G1 and G3 stated once, and it questions what every report's "Derivable" means. Two other audits and two reports say the same thing more loosely. |
| The baseline presupposes an organisation: a store of records and one root (HA-3, in G13) | Hugo's audit A | **Fundamental.** It names the common root of G2, G13, G14 and G15. |
| The form cannot say "these are all the questions" (ZA-6, in G4) | Zoe's audit A | **Local in the form;** it is how the fundamental point in G4 shows up in the records. |
| No place for "I cannot tell" in a v3 result (HB-3, in G8) | Hugo's audit B | **Local.** A loose end between v3 and the glossary. |
| No check that a maker made the content (IB-1, in G6) | Ivy's audit B | **Local,** and inside a limit v1 declares: it does not check "Whether anything is true." |
| No record for whom a saying is addressed to and in what setting (ZA-8, in G6) | Zoe's audit A | **Middling.** The brief asks for "Information into contextual understanding"; no report has a place for it. |
| Consent before an act and confirmation after it are not told apart (IB-6, in G13) | Ivy's audit B | **Local, and sharp.** It bears on whether permission belongs in the guard or in the effect, which blind-3's search also met. |

**What I make of it.** Two things stand out.

*Observed:* of the seventeen single-investigator gaps, eight are blind-3's, and they include the two that auditors of the other reports also reached without seeing blind-3 (G13, by all six; G12, by three). *My reading:* the reader who did not write the foundations found the gaps that sit under the authors' best results. That is a reason, in the brief's words, not to settle by majority: on a count of reports, G12 and G13 would rank near the bottom.

*Observed:* all four of Ivy's single-investigator gaps (I-G3, I-G4, I-G8, I-G12) are downgraded by both her auditors. *My reading:* three are local as stated. The fourth, I-G8, should survive its downgrade, because what it reveals does not depend on the class she gave it.

---

## 5. What the baseline itself already declares

For each group: whether the baseline says, in its own words, that this is open, or untried, or kept out on purpose, or is a condition that would show it wrong.

| Group | What the baseline says of it | Its words, and the file |
|---|---|---|
| G3, readings | A deliberate boundary | "The form is kept and shown, never parsed into the meaning. The step from words to formula is a procedure with support 'calibrated judgment' plus a say-back, and it is recorded as such." (`written-form-v1.md`) |
| G3, the question in general | Raised as open, then treated as answered by something else | "**D8. Where do contents come from?**" under "New, open" (the record, 21:37); then "D8, partly answered by Ivy" (21:38) and "D8, answered by Hugo against all three lists: DEPENDENCE between records is missing" (21:40). It is not in the list headed "Still open". Three reports cite D8 as open; ZA, ZB and HB say that stretches the text; IA, IB and BA read it as open. On the words, the stricter reading is right: the record does not say it is open at its end. |
| G3, kinds | Unwritten, and said to be | "Beside them, unwritten: a system of kinds, each with its rule of sameness." (the record, 21:40) |
| G4 | Named as what would show the baseline wrong | "our own gate turning out to have outcomes that cannot be declared ahead" (`note-proved-checked-measured.md`) |
| G5 | A deliberate boundary | "Nothing I read gives meaning to a sentence in ordinary language; somebody writes the syntax and the rules." (`note-proved-checked-measured.md`). "It is formal from the first typed representation downward, and above that it is a judgment confirmed by whoever spoke." (`position-hugo.md`) |
| G6 | Open | "**Still open:** D6 (is claim primitive or the content of an act)" (the record, 21:38) |
| G7 | A deliberate boundary, and the owner's to fill | "(iii) which outcome is the right one in a given case: still only cases, vouched verdicts and a measured rate. Nothing I read touches this." (`note-proved-checked-measured.md`). "That trade is the real content of the rule the owner has to give" (the record, 21:46) |
| G9 | Kept out on purpose; an early doubt recorded | "**Probabilities inside formulas.** Error rates and base rates belong to procedures and their calibration records, not to contents. A content is true or false; a check is reliable to some degree." (`written-form-v1.md`). "Whether standing needs numbers (a probability) or only kinds and an order." (`position-zoe.md`, "Where I am least sure") |
| G11 | A candidate, not adopted | "A candidate field: 'what would count against it, said beforehand'." (the record, Hugo's two tests) |
| G12 | Half declared: the form says what it does not check | "**Whether a procedure really observes what it reads.** That is a check in its own right: change the state, and the reading should change." (`written-form-v1.md`). And as a test of failure: "**Calibration cannot be had.**" (`position-ivy.md`). The clash with check 5 is not declared. |
| G16 | Untried, and said to be | "the three things nobody has tried (an analogy, a thinking mode, a quantity over time)" (the record, 21:38) |
| G17 | Noticed, not taken into the form | "A refused attempt is recorded … So the record of an act is not the transition." and "Nothing adopted." (the record, Hugo's two tests) |
| G18 | Kept out on purpose, in part | "**Nested temporal, epistemic or deontic operators** … nesting them buys proof burdens with no decision that needs them yet." (`written-form-v1.md`) |
| G19, analogy | Untried, and said to be | The same sentence as G16; and all three first positions name analogy as where they expect trouble. |
| G20 | These are the baseline's own words | See G20. |
| G21 | Declared | "**Not in the form, still:** a clock. Due points are events (state formulas), not times … I keep it until a case needs a real time." (`written-form-v3.md`) |
| G23, G24 | By design | "no theory of what exists is needed" (the record); "Nothing in it is built." (`written-form-v1.md`) |
| **G1** | **Not declared.** The nearest words are the baseline's account of itself: "the primitives fix which questions must be answered; the stated properties fix the answers." (the record, 21:46). Nothing says where the properties come from. | |
| **G2** | **Not declared.** The form's rule and the glossary's Goal are each stated; nothing notes that they collide. | |
| **G8** | **Not declared.** v3 changes v1's rule without saying that it does. | |
| **G10** | **Not declared,** beyond "error rates do not give reliance without the base rate of the population" (the record, 21:37). | |
| **G13, G14, G15** | **Not declared.** The baseline states the single root as a fact ("down to a root (the owner)", `position-ivy.md`), not as a limit. | |
| **G22** | **Not declared.** | |

**What I make of it.** The baseline's own page says "It is young: one evening old" (`BASELINE.md`), and on this evidence it knew much of its own outline: nine of the 21 groups are declared in its words (G3 for readings, G4, G5, G6, G7, G9, G16, G19 for analogy, G21) and four more in part (G11, G12, G17, G18). For those the stress test confirms a boundary; it does not discover one. What the test **discovered** is the list in bold at the foot of the table (eight groups), and of those G1, G2 and G13 carry the most. Each of the three comes from the same fact, which only one auditor states outright (HA-3): the baseline was written for an organisation, where a goal, an owner and a question are handed over at the start.

---

## 6. Where reports and audits disagree on the kind of problem

The brief: "These are fundamentally different problems and should not automatically lead to the same solution."

| Gap | The report says | An audit says | What turns on it |
|---|---|---|---|
| G7, no better or worse | General foundations (all four) | A stated limit plus missing cases, so domain knowledge (BA, B4). Ivy's own section 12 leans the same way. | Whether to add a theory of choosing to the foundations at all. Ivy recommends not: "A theory of choosing would import decision theory whole". |
| G3, candidates | General foundations (Zoe, Hugo, Ivy); domain knowledge (blind-3) | Split three ways: foundations, domain knowledge, the investigator (ZA, HA, HB) | Whether the remedy is a mechanism that generates, or a store of cases and a prompt to consult it. |
| G5, why a saying is said | Unsorted (Zoe); general foundations (Hugo, Ivy) | General foundations (ZA, HB); split (ZB); by design (HA) | Whether a theory of language use belongs inside the foundations or is given "one door in" (Zoe's proposal 5). |
| G15, equals in conflict | General foundations, Missing (three reports) | An existing rule that needs a root; "not a missing primitive" (IA) | Whether to add a rule of arbitration or to say where a root comes from when there is no owner (G13). |
| G10, "often" rules | General foundations (blind-3) | By design; what is lacking is cases (BA) | The same as G7. |
| G23, finding the harms | Foundations and the investigator (Ivy) | Domain and normative knowledge (IA, IB) | Whether a foundation should be expected to find properties, or only to require that someone state them. |
| G16, tying an observation to a question | General foundations (Zoe) | Partly the investigator: "'Nothing in the baseline says' is wrong" (ZA) | Small. |
| G18, composition; G10, revision | General foundations (Hugo) | Partly the investigator, who did not read the protocol in full or the knowledge file (HA) | Small, but it shows the two in-force product files hold more than the reports used. |
| G8, `allowed` yes or no | General foundations, Contradictory (blind-3) | Mostly the investigator (BA) | Small. |
| G21, degrees | General foundations (Hugo) | Domain knowledge (HA); not a gap (HB) | Small. |

**What I make of it.** One disagreement in this table is large and runs through four rows (G7, G3, G10, G23): **is a foundation that leaves choosing, generating and weighing to a judgment, and only says how that judgment is recorded and checked, deficient, or is it doing what it set out to do?** The reports mostly say deficient. Two auditors, and Ivy against her own gap table, say it is a boundary the baseline drew on purpose. The texts cannot settle that. It is the question Ivy puts to the owner at the end of her report, and I think it is the right one to carry out of this lens.

**How the seven classes were used (observed).**

| Report | Missing | Ambiguous | Contradictory | Derivable | External | Redundant |
|---|---|---|---|---|---|---|
| Zoe (11 rows) | 7 | 2 | 0 | 0 | 2 | 0 |
| Hugo (14 rows) | 7, and 1 split with Ambiguous | 2 | 0 ("Nothing **Contradictory** found") | 1 | 2 | 1 candidate, outside the table |
| Ivy (14 rows) | 8 | 2 (one "near Contradictory") | 1 | 0 | 2 | 0 |
| blind-3 (17 rows) | 6 | 3 | 3 | 2 | 2 | 0 |

Three rows carry no class and are not counted: H-14, I-G13, B-17. The audits found contradictions in the ground Zoe and Hugo covered (defaults between v1 and v3; the result type against the glossary's Unknown; the up form against the glossary's Goal), and downgraded three of the four that Ivy and blind-3 claimed. The one contradiction that survived an audit is blind-3's B-3 (G2). I draw no conclusion about models from four reports.

---

## 7. The gaps in order of how much rests on them

**How the order was made.** Three questions, in this order: how many of the four derivations stop or borrow at this gap; how many other gaps cannot be closed until this one is; whether a result the reports counted to the foundations' credit depends on a premise this gap withholds. A count of who found a gap was not used. The top four are firm. The order within 5 to 9 is a judgment and could be argued by a place either way.

1. **Nothing in the foundations produces the next record (G1, G19, and the trigger half of G3).** No rule turns an event into a question, a goal or a duty; no rule says when one record follows from others; where something new appeared it came by carrying the gate's shape across. *Observed:* the four reports name their first stop differently. Zoe and Ivy put it at the step from what she said to why she said it (step 3 in each); Hugo at the signature (step 0) and again at the direction of her sentence (step 2); blind-3 at "What next?" (step 6). *My reading:* these are one stop seen from three sides. Once the literal content is on record, nothing in the baseline yields a further record, whether that is a reading, a variable or a question. blind-3 says so of the reading: the form "gives no reason to look for the second", and adds that without its own recollection of how people talk "step 8 would not have been written". Every later step in all four runs on material brought in by hand. Not declared by the baseline; predicted by its own sentence about stated properties.

2. **A want a party holds for itself cannot be written (G2).** The record that sets each derivation going is ill formed in every report that wrote it. The cheapest remedies proposed for 1 (blind-3's standing content with a trigger) and for 3 (Zoe's ordering by standing concerns) both need it first. The one contradiction in the run supported by a stated check. Not declared.

3. **No better or worse, and no rule for choosing (G7, with G8's face b).** All four derivations end with acts left over and nothing to pick by. The brief's variation "Asking for clarification creates more friction than taking a low-risk action" cannot be expressed in any of the four reports, and "She is tired but wants to be left alone" either fails (Zoe, Hugo) or holds only by a table the writer supplied (Ivy, blind-3). Asking, waiting and a declined offer all count as free, so the baseline's own remedies (ask; stay `unknown`; say it back) cannot be weighed against acting. Declared by the baseline as a boundary; whether to move the boundary is the owner's.

4. **The list is open (G4).** The one rule of choice the four reports reached ranges over a list none of them can show complete, and the baseline names this as what would show its method wrong. One unlikely state added to the list stops every act. It ranks here because 3 cannot be repaired by a rule that ranges over every reading alone, while this stands.

5. **Authority has one root (G13, G14, G15).** A person's say over herself, the difference between permission, consent and plain liberty, who judges the outcome, and what happens between equals. The results three reports are proudest of stand on a premise that is not in the baseline. Not declared.

6. **A sign cannot be tied by rule to what it is a sign of (G12).** The form's own check refuses a procedure that reads a face and is meant to establish a state of mind, and lets the same step through under a kind of support with no required field. The observation records in all four reports depend on it, and they are the first records any of the derivations writes. Half declared.

7. **Why a saying is said, and no record of the saying (G5, G6).** The first stop named by three reports. It ranks below 5 and 6 for two reasons: it is a boundary the baseline drew in so many words, and blind-3's derivation shows a response can be bounded without settling her purpose. What is left for the foundations is narrow and agreed: one saying, each reading a separate content made by the reader.

8. **Likelihood, the weight of evidence, and revision (G9, G10, G11).** No degree of belief about her; no way to combine two supports; a contrary case changes nothing by rule; nothing is said beforehand about what failure would look like. The reports' claims that a surprise revises belief "by rule" do not hold. Mostly declared.

9. **No record for what is done (G17).** The shape every report used for an offer and its outcome is one reader's reading of one gate and has no field in the form. Small to mend, and everything said about execution rests on it.

10. **What to think about next (G16).** Named by all four and declared as untried. Low here because it is downstream: it closes when 1, 3 and the candidates of G3 do.

11. **Loose ends in the form (G8 faces a, c, d; G18; G22).** Defaults between v1 and v3; no "not known" for a permission; no "cannot tell" in a v3 result; no operations on contents or procedures; "say-back" undefined; "hypothesis" taken.

12. **Time, duration, degree (G21).** Found by everyone, declared by the baseline, and nothing in any derivation depended on it.

**Outside the order, because they are not gaps of the foundations:** domain knowledge (G23, with the material half of G3); missing implementation (G24: no checker, no body); limits of the investigator (G25). And **G20**, which is a result and not a gap: four of the baseline's own stated tests of failure are met in this scene.

---

## 8. Index: every gap named, and its group

**Zoe's rows.** Z-G1 → G6. Z-G2 → G3. Z-G3 → G16 (and G10). Z-G4 → G7. Z-G5 → G9. Z-G6 → G2. Z-G7 → G16. Z-G8 → G5. Z-G9 → G21. Z-G10 → G23. Z-G11 → G15.

**Hugo's rows.** H-1 → G3. H-2 → G3. H-3 → G6. H-4 → G6. H-5 → G7. H-6 → G1 (and G2). H-7 → G23. H-8 → G21. H-9 → G18. H-10 → G10. H-11 → G15. H-12 → G5. H-13 → G24. H-14 → G25. His Redundant candidate → G22.

**Ivy's rows.** I-G1 → G5. I-G2 → G3. I-G3 → G18. I-G4 → G9. I-G5 → G7. I-G6 → G10. I-G7 → G23. I-G8 → G8. I-G9 → G15. I-G10 → G21. I-G11 → G16. I-G12 → G23. I-G13 → G24. I-G14 → G12 and G25.

**blind-3's rows.** B-1 → G1. B-2 → G7. B-3 → G2. B-4 → G12. B-5 → G10. B-6 → G9. B-7 → G6. B-8 → G16. B-9 → G8. B-10 → G13 (and G15). B-11 → G21. B-12 → G12. B-13 → G22. B-14 → G11. B-15 → G3 and G23. B-16 → G12 and G23. B-17 → G24 and G25.

**Audit A of Zoe.** ZA-1 → G13. ZA-2 → G13. ZA-3 → G8. ZA-4 → G1. ZA-5 → G4 and G20. ZA-6 → G4. ZA-7 → G12. ZA-8 → G6. ZA-9 → G18. ZA-10 → G11. ZA-11 → G14. ZA-12 → G24. ZA-13 → G25.

**Audit B of Zoe.** ZB-1 → G17. ZB-2 → G13. ZB-3 → G8. ZB-4 → G8. ZB-5 → G1. ZB-6 → G10. ZB-7 → G24 and G25.

**Audit A of Hugo.** HA-1 → G13 and G14. HA-2 → G7. HA-3 → G13. HA-4 → G22. HA-5 → G12. HA-6 → G12. HA-7 → G11.

**Audit B of Hugo.** HB-1 → G13. HB-2 → G12. HB-3 → G8. HB-4 → G2. HB-5 → G10. HB-6 → G17.

**Audit A of Ivy.** IA-U1 → G1. IA-U2 → G19. IA-U3 → G13. IA-U4 → G17. IA-U5 → G6. IA-U6 → G22. IA-U7 → G20. IA-U8 → G16. IA-U9 → G19. IA-U10 → G14.

**Audit B of Ivy.** IB-1 → G6. IB-2 → G13. IB-3 → G20. IB-4 → G7. IB-5 → G17. IB-6 → G13. IB-7 → G1. IB-8 → G14.

**Audit of blind-3.** BA-1 → G5. BA-2 → G2. BA-3 → G13. BA-4 → G23. BA-5 → G19. BA-6 → G20. BA-7 → G12.

**The list in the audit of blind-4 (an auditor's own reading).** Words to meanings → G5. Nothing produces the question or its candidates → G3. Which response is right is on the measured side → G7. Several uncertain readings cannot be weighed inside a content → G9. "Two hours later" → G21. What to think about next → G16. A wish nobody stated cannot be written → G2.

---

## 9. What this file does not show

- **It does not check the audits.** Where an audit says a quotation is not in the baseline, or a record would be refused, I repeat it with the audit's name. I checked against the baseline only the passages quoted in section 5 and the status of D8.
- **It does not weigh the proposals.** Sections 9 to 11 of the reports are mentioned only where a proposal shows that two gaps are one.
- **It says nothing about convergence in general.** That gaps are shared tells how the gaps cluster. Whether shared gaps show the foundations or the readers' common knowledge is another lens's question; I note only that the brief itself names many of the variations that expose G7, G15 and G21, so agreement on those is the weakest kind.
- **The grouping is one reader's.** Another reader could fairly fold G4 into G3, G14 into G13, or G11 into G10. The index in section 8 lets anyone regroup.
