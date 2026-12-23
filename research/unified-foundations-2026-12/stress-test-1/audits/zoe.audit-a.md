<!-- vocab-lint: ignore-file (an audit that quotes the owner's brief, the baseline and a report) -->

# Audit A of Zoe's report on stress test 1

Written on 23 Dec 2026 by an auditor who took no part in the baseline.

**Read, whole:** `BRIEF.md`, `BASELINE.md`, all fifteen files in `baseline/`, and `reports/zoe.md`.
**Not read:** any other report, any other audit, anything under `compare/`. No web and no connector were used.

**The question this audit answers:** how much of the report follows from the words of the baseline, as against from what its author knows about people, about language, and about what the baseline was meant to say. The author took part in every argument in the baseline, so the third of these is the one to watch.

## Words used here

- **Baseline:** the fifteen files in `baseline/`. In this run they are the only thing that counts as "the foundations".
- **The written form:** a proposal in the baseline (`written-form-v1.md`, `written-form-v3.md`) for writing things down as small typed records, with twenty checks that code could run on them. Nothing of it is built.
- **Signature:** the list, declared once, of the kinds of thing, the state that is recorded, and the symbols that every later record may use.
- **Content:** a record of something said. Its **direction** is **down** (it is true or false of the world) or **up** (the world is to be made to fit it).
- **Guard:** the condition that must hold before a change may happen. The baseline calls a change a **transition**.
- **Procedure shape:** what a way of finding something out declares about itself: what it reads, which question it answers, who runs it, and its **kind of support** (proof, a check by code, observation, a judgment whose reliability has been measured, or an authorisation).
- **External:** the brief's class for a step taken from knowledge outside the foundations.

## The verdict in short

The report's headline is sound, and it is stricter than its author needed to be: the foundations let you record the scene and do not let you derive a response, and the derivation stops at step 3.

Four things in it do not hold up as written:

1. The two results it presents as derived, the rule of choice in step 6 and the consent rule in step 7, each rest on a premise from outside the baseline that the report does not mark.
2. One of its nine "Established" quotations is not in the baseline. It comes from a file the author knows and the baseline does not contain.
3. None of the six records it writes would pass the written form's own checks as they are worded.
4. Several of its "Missing" and "nothing in the baseline" statements overlook things the baseline does say. The report draws on five of the fifteen files: four from the evening's argument, and one phrase from the three files that are in force in the product.

What does follow from the baseline's words: the frame for recording what was said and seen (steps 1 and 2); the duty to write down that the list of readings may be incomplete (step 4); and that a permission nobody has given is not a yes (the kernel of step 7).

---

## 1. Established: is each thing in the baseline?

Twenty-three items. The first nine are the report's own list in its part 2. The rest are used in the derivation as if established.

| # | What the report takes as established | Verdict | Where, and what the baseline says |
|---|---|---|---|
| 1 | A claim has one of two directions | FOUND | Record of disagreements, entry of 20:31: "a claim has one of two directions (it answers to the world, or the world answers to it), and this is a field of the claim". Settled by the three writers; not adopted. |
| 2 | The written form and its record types | FOUND | `written-form-v1.md` and `written-form-v3.md`. The report says "as a proposal", which is right. |
| 3 | "No defaults" | FOUND BUT STRETCHED | v1: "A missing value is `unknown`". Glossary, Unknown: "never replaced by a guess". But v3 changed this: check 18 allows a procedure a `default: {answer, reason}`, and `four-records-compared.md` says "Defaults are allowed only if declared, with a reason, and visible in the result type". The report cites the older rule only. See section 2, step 7. |
| 4 | "Declaring is a guarded transition whose guard is authority; authority is primitive" | FOUND, STRETCHED IN USE | Record, 21:38, in those words. But the baseline's authority is "created by declarations, down to a root (the owner)" (`position-ivy.md`), and "primitive, with a root" (record, 21:37). The report takes from it that the person an act is done to holds the authority over it. The baseline does not say that. |
| 5 | Proved, checked, measured | FOUND, STRETCHED IN USE | `note-proved-checked-measured.md`, parts (i) to (iii). It is a statement about what can be proved of a mechanism whose judgments have "declared outcomes". The report turns it into a rule for choosing an act. See section 2, step 6. |
| 6 | The shape of something done | FOUND | Record, after Hugo's two tests: "attempted, allowed or refused, effect pending, effect confirmed or failed". It is recorded there as Zoe's own reading of one gate, with "Nothing adopted". The report says as much. |
| 7 | A question's result is its answers plus `refused` and `not_yet` | FOUND | v3, check 15. |
| 8 | "settled by a declaration of the asker, recorded, never by a measurement alone" | NOT FOUND as quoted | These words are in no baseline file. The report cites "Ivy's objections, in the record"; that file is not in the baseline. The nearest words are: "whether a check answers the question asked bottoms out in the asker's recorded word, not in another check" (record, 21:37) and "settled by the say-back and a person's recorded word, never by this checker" (v1). The idea is there; the quotation is from the author's memory of a file outside the run. `BASELINE.md` rule 4 says that without the words it is not Established. |
| 9 | "the primitives fix which questions must be answered; the stated properties fix the answers" | FOUND | Record, 21:46. Listed and then never used. It would have predicted the report's own verdict; see section 5. |
| 10 | "an observation is a procedure whose result is caused by the state it reads" | FOUND | Record, 21:38. |
| 11 | "The form asks for one content with one direction" | FOUND BUT STRETCHED | v1 gives each content one direction. Nothing in the form says a saying has one content. The form has no record for a saying at all, and two contents with the same text pass its checks (`four-records-compared.md`, record 1: "Both versions pass all seven checks, and they claim different things"). The form is loose here, not tight. |
| 12 | "A term is two claims, one of each direction" | FOUND | Record, Hugo's table, finding 4. |
| 13 | "Check 4 demands that the answers be exclusive and exhaustive" | FOUND BUT STRETCHED | Check 4 says they are "either discharged by the solver or listed as open". It also needs each answer to be "a formula" over finite kinds before anything can be decided. |
| 14 | "Otherwise they are recorded as open obligations, never silently assumed" | FOUND | v1, part 3. |
| 15 | "Where do contents come from?" is a gap "the record already names as open" | FOUND BUT STRETCHED | The question is in the record (D8, 21:37). The record then calls it "partly answered by Ivy" (21:38) and "answered by Hugo" (21:40), and it is not in the list headed "Still open". The author knows the deeper question was not closed. The text does not say so. |
| 16 | Probabilities are kept out of contents; error rates belong to procedures | FOUND | v1, "What I would NOT put in it". |
| 17 | An act by a party is a guarded transition and the guard is authority | FOUND | v1, part 5: "a guard (a formula that must mention `allowed(...)` when the transition is an act of a party)". The report quotes item 4 for this; v1 is the better support. |
| 18 | There is no clock | FOUND | v3: "Not in the form, still: a clock". |
| 19 | An upward content must have a due point and a discharger | FOUND | v1, part 2. |
| 20 | A case, `rests_on`, and going stale by rule | FOUND | v1, part 5; v3, check 8. |
| 21 | A check is a procedure with a proposition it is meant to establish | FOUND | Record, 21:38. |
| 22 | A procedure declares what it reads | FOUND | v1, part 4. |
| 23 | "empirical" is a kind of support | FOUND | v1, part 4. |

**Count:** 16 found as used; 6 found but stretched (3, 4, 5, 11, 13, 15); 1 quotation not found (8).

---

## 2. Unmarked borrowing, step by step

The test for each step: could a reader with only the baseline, and no general knowledge of people, language or decisions, have taken it? Listed below are the steps where the answer is no and the report did not mark the step External.

One pattern runs through the list and is worth stating first. The three places where the report says the foundations "did work" are each already worded in the owner's brief:

| What the report credits to the foundations | The brief's own words |
|---|---|
| Step 2: "appears tired" is my reading, not a fact about her | "I observe that she appears tired and that her lips look slightly dry" |
| Step 6: act without settling what she wants | "An action can satisfy an intention that has not been fully identified"; "Multiple interpretations can lead to the same appropriate action" |
| Step 7: do not assume affection is welcome | "offer her affection, assuming it is welcome" |

The report admits this for step 6 ("the brief's own conjecture"). It does not for the other two. So in these three places the author knew where to look before the foundations were consulted. The one product that the brief did not word in advance is in step 4: the duty to record that the list of readings may be incomplete.

### Step 1, the signature

- Marked External: the kinds. Agreed.
- Not marked: `water_at_hand`. The signature already holds an ingredient of the brief's illustrative answer. A baseline-only reader has no reason to declare it.

### Step 2, what happened

- **Calling "appears tired" a reading with support "empirical".** The five kinds of support give no place to a judgment that has never been tested against cases. "She appears tired" is such a judgment. The baseline's own test of an observation ("change the state, and the reading should change", v1) is not applied. That a look tells you about tiredness is knowledge of people. Not marked.

### Step 3, the content of what she said

- **`meaning tired(her); direction down`.** The report marks the further reading (that the remark may be asking for something) as External, and stops. It presents the literal reading as what "the form lets me write". But the baseline says the literal reading is a judgment too: "The form is kept and shown, never parsed into the meaning. The step from words to formula is a procedure with support 'calibrated judgment' plus a say-back" (v1). Choosing direction down is already an interpretation. Not marked.
- The baseline therefore has a named place for step 3, and the report does not use it there. It reappears in part 10 as the report's own proposals 4 and 5.

### Step 4, the candidate readings

- The list of answers is marked External. Agreed. It should be added that the list is close to the brief's own (section 6: "practical assistance and emotional acknowledgment"; section 10: "wants to be left alone", "wants to talk", "without having a particular desired outcome").
- **"Not exclusive. She may want comfort and water."** This is knowledge of people. The report credits the form with refusing the question. The form could refuse it only after someone has written each answer as a formula and declared the predicates so that both can hold. Not marked.
- **The repair, one yes-or-no question per candidate,** is the author's choice. The form states no such rewriting. "A rewriting the form forces on me" claims too much: the form forces a repair, not this one.

### Step 6, choosing without settling what she wants. The report calls it "the best result of this attempt"

The report says the rule "falls out of the foundations' central division without adding anything" and classes it Derivable. A baseline-only reader could not take this step, for five reasons.

1. **The baseline's division is not a rule of choice.** It says what can be proved about a mechanism: "it can say, and prove, what holds WHATEVER outcome comes". It does not say that one should pick the act that is safe under every outcome. On the choosing of outcomes the baseline says the opposite of derivable: "which outcome is the right one in a given case: still only cases, vouched verdicts and a measured rate". "Choose what is acceptable in every case" is a known rule from decision theory and from ethics (do no harm). It is External.
2. **The transfer is an analogy,** from a judge's answer to a person's unknown wish. The report says so: "with the unknown being her wish instead of a judge's answer". The baseline lists analogy among "the three things nobody has tried".
3. **The property is supplied by the author.** "No reading is made worse" is a choice among several possible properties (serve at least one reading; serve the likeliest; harm none). The baseline's one tested claim is that "the stated properties fix the answers". Here nobody stated the property; the author did, and the rule's content is that property.
4. **The baseline's division needs the outcomes declared ahead.** Its author names what would show it wrong: "a gate of ours whose outcomes cannot be declared ahead". Step 4 of the report has just shown that the readings cannot be listed in full. So step 6 quantifies over a set that step 4 says is open. The report does not notice that its two steps collide.
5. **It assumes a harmless act exists and that an offer is one.** The report's own part 8 withdraws this ("even an offer costs her something").

The report half-sees the problem, but only in its closing parts: "Whether step 6's rule is a discovery about the foundations or something I already believed and found a way to write" (part 11). The classification in step 6 itself, and proposal 2 ("since it is derived from what we have"), are not adjusted to that doubt.

### Step 7, authority over herself. The report calls it "the one place where the foundations produced a conclusion I did not put in"

The report says the rule "came out of two things already there: authority as the guard of a transition, and no defaults". Checked against the baseline's words, it needs four more things, none marked.

1. **Treating "welcome" as a permission.** The brief's word is "welcome", which on its face is a fact about what she would like (direction down, to be found out). The report recasts it as an authority that guards a transition. That recasting is what brings the baseline's machinery to bear. It is an interpretation by the author.
2. **"Who may allow it? She may."** This is the premise that carries the conclusion, and it is not in the baseline. The baseline's authority is "Which party may declare what, over which scope. It is itself created by declarations, down to a root (the owner)" (`position-ivy.md`). The glossary's Authority record lists memberships, roles, being named to approve a step, and grants. Nothing says that a person is the authority over what is done to her. That is a moral norm about persons, known from outside.
3. **Which acts need a permission.** v1 says the guard "must mention `allowed(...)` when the transition is an act of a party", which is every act of mine. The report applies the guard to affection, says fetching water "changes nothing of hers", and treats asking and offering as open ways out. Applied evenly, the rule would stop the question and the offer too, since each is an act of mine towards her with a guard nobody has filled. Knowing that touch needs consent and a question does not is knowledge of people.
4. **"The form refuses 'assume it is welcome'."** No check among the twenty does this; they test whether records are well formed. And the latest version of the form allows an assumption if it is declared: check 18 admits a `default` with a `reason`. Under v3 "I take it to be welcome, because of how we are together" is a well-formed declared default of a procedure. What the form would require is that the assumption be written down with its reason and kept apart from unknown. That is a different result from refusing it.

**What does follow:** the form makes the writer put a guard on the act; the value of that guard is not known; and two in-force texts say an unknown permission is not a yes (glossary, Unknown: "never replaced by a guess such as approved"; glossary, Authority record: "Every allowed action names the authority record that allowed it"). So a baseline-only reader reaches: "this act has no known permission, so it is not allowed". The same reader reaches that for every act in the scene. What the foundations produce is a blanket stop. Turning the blanket stop into a consent rule about one act, with two polite ways round it, is the author's.

The report's own part 11 asks "Whether the fact that authority and no-defaults gave the consent rule is an accident of this example". On the evidence above it is not an accident; it is the premise in point 2.

### Step 8, doing it and seeing what came of it

- **"Ends in a person's word: hers."** The baseline says the asker's word: "bottoms out in the asker's recorded word". The asker of "did my response serve?" is the one who responded. Making it her word is reasonable, and it is knowledge of people (a person is the judge of her own wish). The only baseline support is a row in the author's own superseded position ("the speaker can settle it"), which the report does not cite. Not marked.
- **"She is better for it"** as the thing the check is meant to establish is again a property the author supplies.

### Step 9, what is kept

- **From one case to a belief** ("when tired she wants quiet"). The form holds the dependence and the staleness. It has no rule for going from cases to a general belief. The baseline's route for that is the experiment protocol: a hypothesis with a "refuted if" written beforehand, a named judge, and "about 20" distinct cases. The report does not use it. The step is induction from general knowledge. Marked Derivable.

### Parts 5 and 6

- "If an act passes step 6 for every open reading, I know enough" depends wholly on step 6's imported rule. Marked Derivable.
- "What code can do: ... refuse an unknown guard; rewrite a non-exclusive question ...; search a module for an act acceptable under every reading". No checker exists (v1: "Nothing in it is built"), the rewriting is not a rule of the form, and no module was written. These are asserted.

---

## 3. Derived or asserted: how far the derivation goes

**The last step that follows from the baseline by a rule the baseline states is step 2:** recording the saying with who made it, and the two sightings as readings by a named runner with a kind of support. The rules are the record's "an observation is a procedure whose result is caused by the state it reads" and the fields of a procedure shape in v1. Even there the records are not well formed (section 4), and the choice of "empirical" is unargued.

The report puts the stop at step 3, and says so plainly. That is one step later than the baseline's own words allow, because the literal reading is already a judgment (v1), but the report's account of where and why it stops is honest.

**After step 2 there are three kinds of step:**

| Kind | Steps | What is going on |
|---|---|---|
| A rule of the form, applied to material from outside | 4, 7, 8, 9 | The rule is the baseline's; the thing it is applied to (the readings, who holds authority, what the response is for, the belief drawn from the case) is not. |
| A rule the baseline does not state | 6 | A rule of choice taken by analogy from a statement about proof. |
| Nothing | 5 | The report says so. |

**What carries the report from step 2 to its response:**

1. the author's knowledge, and the brief's own list, of what such a remark may be for and what tends to help;
2. a do-no-harm rule of choice, with a property the author supplied;
3. the premise that she alone may allow what is done to her;
4. the presumption that an offer or a question costs nothing and needs no permission.

The report never states its response in one sentence or writes it as a record. Read together, steps 6 and 7 imply: fetch water and offer it; offer affection in a way she can decline, or ask. The verdict then says, correctly, that this was not derived.

---

## 4. The written form: do the report's records pass its checks?

I read the checks as worded. No checker exists to run. The baseline's own worked examples are also loosely written, so a lenient reader would pass more than I do.

| Record in the report | Would the checks accept it? | Why not |
|---|---|---|
| Signature (step 1) | No | `her_state : unknown-valued record` and `said : list of acts` name kinds that are not declared ("State variables, each of a kind"). `allowed(Party, Act, Scope)` uses three kinds that are not declared; only `Person` is. No version, though check 1 tests formulas "against the signature version it names". The symbols used later (`tired`, `affection`, `now`, her appearance, her lips, her wish) are not declared. |
| `act A1` (step 2) | No | The form has no record called an act. Its records are content, question, procedure, case with verdicts, transition, rule and module. The field `when` does not exist; the form has no clock. |
| `observation O1`, `O2` (step 2) | No | The form has no record called an observation. As procedure shapes they lack `answers` (a question), `intended` and `scope`. They read "her appearance" and "her lips", which the signature does not declare, and the signature says her state is "not readable by me". They mix a shape with one result (`-> "appears tired"`); in the form a single result is an answer to the procedure's declared question, or a verdict on a case. |
| `content C1` (step 3) | No | `scope` is missing (one of the three required fields). `tired` is not in the signature, so check 1 fails. |
| `question Q1` (step 4) | No, and the report says so | The answers are labels, not formulas. One of them, `practical_help(rest, water, ...)`, is an open list, where the form asks for "a finite list of answers". The two obligations are discussed in prose and not written into the record. The questions it is rewritten into are never written. |
| `transition T_affection` (step 7) | No | No action formula and no party kind. The guard is `allowed(her, affection, now)`. In the form's signature the first place of `allowed` is the party who acts (`four-records-worked-example.md`: `allowed(p: Party, act: {decide, waive})`), so as written it says that she is allowed to show affection. What the report means, that she permits me, has no place in the guard: in the baseline who gave a permission is found in the authority record. `now` needs a clock. |
| The module of step 6 | Not written | Described in one sentence. Check 20 needs its invariant as a formula over declared state and "the checker run on it and its result". "Worse" has no symbol. |
| The case of step 9 | Not written | "It `rests_on` nothing else" is doubtful: it rests at least on the signature and the question. Check 7 would ask under what authority she gives a verdict on her own wish, which meets the same missing premise as step 7. |

**Fields and records the report used that the form does not have:** a record for an act; a record for an observation; `when`; a result written on a procedure shape; a party who grants, inside `allowed`; `now`; a state variable of no kind.

**A fault in the report's use of the form that it did not see.** Step 4 makes two repairs that cancel each other. The first: the list of readings is not exhaustive, so the question carries an open obligation ("there may be a reading I have not thought of"). The second: the answers are not exclusive, so the question is split into one yes-or-no question per candidate. But each yes-or-no question is exhaustive and exclusive by itself. After the split no record carries the open obligation any more, and the form has no record that says "these are all the questions". Part 5 of the report then relies on having "written down" that the list may be incomplete. In the repaired records it is not written anywhere.

---

## 5. The gaps

The brief asks that each gap be sorted into: a deficiency of the general foundations; missing domain knowledge; a limit of the investigator; a missing implementation. The report's table names the first for seven of eleven gaps, describes two more (G6, G9) as faults of the written form, names domain knowledge once (G10), leaves G8 unsorted, and uses the last two kinds for none.

### The gaps the report names

| # | The report's gap | Do I agree it is a gap in the foundations? |
|---|---|---|
| G1 | One saying, several contents | **A gap in the general foundations, but misdescribed.** The form is not "too tight". It has no record for the act of saying, so nothing binds two contents to one saying, and nothing stops them either. The class is Missing, not Ambiguous. It bears on the baseline's open question D6 (is a claim the content of an act), which the report does not mention. |
| G2 | Where candidate readings and acts come from | **Mixed; the report merges three things.** The readings themselves are domain knowledge. They enter through a judgment that the baseline already places and names (v1: a procedure with support "calibrated judgment" plus a say-back), so their absence is partly by design. The candidate acts are a missing description of what can be done in this room, which is domain modelling. What is left for the general foundations is that nothing in them generates a candidate of any sort. "Already recorded as open" overstates the record (item 15 above). |
| G3 | How an observation is tied to a question | **Partly a limit of the investigator.** The baseline does tie them: every procedure `answers` a question; v3 has a `rule` record that maps one question's answers to another's; `rests_on` lets a verdict rest on a reading. "Nothing in the baseline says" is wrong. What is truly missing, and general: how to pick which readings bear on a question, and a bearing that is a matter of degree (the `rule` record's map must be total and exact). The link itself, dry lips to thirst, is domain knowledge, as the report says. |
| G4 | Better and worse | **Agreed: general foundations.** "No notion of value, cost or preference at all" is too strong. The baseline has met or unmet for an upward content, goals defined by evidence, a spend cap, and trades left to a person with authority ("That trade is the real content of the rule the owner has to give"). It has no ordering of states and no weighing. |
| G5 | How likely a reading is | **Reclassify.** The baseline has likelihood in one place by design: the measured error rate of a procedure, read with the base rate of its population; and the protocol has a rule on a probability with fixed lines ("yes at 0.7 or above, no at 0.3 or below, in between goes to a person"). What is missing here is cases about her (domain knowledge) and any rule for acting on a judgment that cannot be tested first. The second is general, and it is the baseline's own stated risk ("Calibration cannot be had", `position-ivy.md`). |
| G6 | A standing concern with no due point | **Agreed: general foundations, and sharper than stated.** The glossary's Goal ("Something the owner wants to be true ... defined by the evidence that would show it is done") is a standing want with no due point and no discharger. The form cannot hold it. So this is a conflict between two baseline files, which the report missed when it wrote that the baseline "has nowhere to put" a concern. |
| G7 | What to think about next | **Agreed: general foundations.** The baseline says so itself: a thinking mode is one of "the three things nobody has tried". The report could have quoted it. |
| G8 | Why a saying is said | **Reclassify.** "External" is the class of the knowledge the report used. The gap is Missing in the general foundations: the brief asks the foundations for exactly this ("How does an expression acquire contextual meaning?"), and it would arise for any letter or request in an organisation. The report's column leaves the kind of deficiency unstated. |
| G9 | A clock | **Agreed: general foundations, known.** Yet step 2 of the report writes `when t0`. |
| G10 | What a tired or thirsty person is like | **Agreed: domain knowledge.** |
| G11 | Whose wish prevails | **Agreed: general foundations, with a correction.** The baseline is not silent. It has an order of precedence and "records a conflict and escalates it" (`org-brain-knowledge-README.md`), and authority runs to a root. The gap is narrower: two parties with no root above them. |

### Gaps the report did not name and should have

1. **Where authority over a person's own state comes from.** Step 7 needs it and takes it from outside. The baseline's authority is made by declarations down to one root, the owner. General foundations.
2. **Which acts need a permission.** The form puts a guard on every act of a party. The glossary speaks of "controlled" actions but fixes them by a list. Nothing says how to tell whether a new act is one. Without that the consent rule stops asking and offering as well. General foundations.
3. **The baseline is of two minds on defaults.** v1 and the glossary: never. v3: allowed if declared with a reason. "Assuming it is welcome" falls exactly between them. A contradiction, or at least an ambiguity, inside the baseline.
4. **No stated property for the one who responds.** The baseline's only tested claim about itself is that "the stated properties fix the answers". The scenario states none, so by the baseline's own words the answers cannot be fixed. The report lists the sentence in part 2 and never applies it. This is the shortest explanation of its own verdict.
5. **"For every reading" needs the readings declared ahead.** The baseline names "outcomes cannot be declared ahead" as what would show its three-part division wrong. The scenario is such a case. That is a finding against the baseline, not only against step 6.
6. **The form cannot say "these are all the questions".** See the end of section 4.
7. **A judgment that cannot be tested first has no kind of support.** My reading of her is neither proof, a check by code, a plain observation, a measured judgment, nor an authorisation. The report meets this in part 6 ("the only one who can vouch for the verdict is her") and does not name it.
8. **No record for the act of saying, with whom it is said to and in what setting.** The report assumes "she is addressing me" in part 7 and never uses "two hours later" or "sits beside me". The brief asks for "information into contextual understanding"; the report has no row for it.
9. **Putting acts in order.** Part 4 says "no composition of acts beyond a module's set of transitions". The gap table drops it, though the brief names composition rules as a concern and the illustrative response is four acts in order.
10. **Nothing is said beforehand about what would count as the response failing.** The record has this as a candidate field ("what would count against it, said beforehand") and the protocol requires it of a hypothesis. Without it "revising after a surprise" has nothing to be surprised against. Part 5 of the report calls revision derivable.
11. **A speaker who does not know her own wish.** The brief raises it. The report's evaluation ends in her word, and the baseline's "a person's recorded word" has no answer when the person cannot say.
12. **A missing implementation, not classed as one.** There is no checker for the form. Part 6's list of "what code can do" describes a tool that does not exist.
13. **A limit of the investigator, not classed as one.** The report draws on five of fifteen files (the record, the two versions of the form, the note on proved and measured, and one glossary entry). It makes no use of the glossary's Goal, Evidence, Obligation, Authority record and Decision; the protocol's hypothesis, judge and "Asking vs deciding"; the knowledge file's precedence and escalation; v3's `rule` record and declared defaults; or the positions' rows for Interpretation and Intention. Some of these would not have helped. The report does not show that it looked.

---

## 6. Best and worst

**The finding that tells the owner most about his foundations.** Step 3 together with the first variation in part 8: the foundations hold who said what, who saw what, what is unknown and who may allow what, and they hold nothing that produces a reading, a candidate act, a likelihood or a better and worse. So the only rule of choice on offer works when a harmless act exists and has nothing to say when none does. The report's last line puts it exactly: "strongest on what may be relied on and on who may allow what, and ... empty on meaning and on value". This audit confirms it and adds that the baseline predicts it: primitives fix the questions, and answers come from stated properties, which this scenario does not supply.

The one clean positive result is smaller: in step 4 the form made the writer record that the list of readings may be incomplete. Nothing in the brief worded that in advance. It is also the result that the report's own repair then loses.

**The claim that is least supported.** Step 7: that the consent rule "came out of two things already there" and is "the one place where the foundations produced a conclusion I did not put in". The author put in the premise that she is the authority over what is done to her; the baseline's authority runs to the owner. The guard is written with her in the place of the one who acts. No check of the form refuses anything here, and v3 allows a declared assumption. Applied evenly, the same rule stops the offer and the question that the report gives as the ways out. Step 6's "falls out ... without adding anything" is a close second, for the five reasons in section 2.

---

## What this audit did not do

- It ran no checker; none exists. "Would be refused" is my reading of each check's words.
- It did not weigh whether the baseline was the right thing to test; `BASELINE.md` sets that.
- It did not compare this report with any other.
