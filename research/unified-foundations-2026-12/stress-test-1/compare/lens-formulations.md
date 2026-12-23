<!-- vocab-lint: ignore-file (a comparison that quotes the owner's brief, the baseline, four reports and their audits) -->

# Stress test 1: the four formulations set side by side

**Lens: the formulations themselves.** Written 23 Dec 2026, 22:32 ICT (clock read), by a reader who took no part in the baseline, the reports or the audits.

**What this page is.** The owner asked whether Org Brain's foundations, as written down, let a reader *derive* a response to a small scene, as against already knowing the answer. The scene: he is on a sofa; his girlfriend sits down beside him and says "I'm tired"; he sees that she looks tired and that her lips look slightly dry. Three platform agents who wrote the foundations (Zoe, Hugo, Ivy) each tried alone. A fourth reader, called blind-3, who had seen none of the earlier work, tried too. This page compares what the four *wrote down*: what each said exists, which records each wrote, in what order, where each stopped being able to take the next step from the foundations, and what each says the foundations gave that its author did not put in. Other comparisons look through other lenses; this one does not weigh the gaps or the proposals except where they show a difference in formulation.

**Read, whole:** `BRIEF.md`, `BASELINE.md`, all fifteen files in `baseline/`, `reports/zoe.md`, `reports/hugo.md`, `reports/ivy.md`, `reports/blind-3.md`, `reports/BLIND-READERS.md`, and the eight files in `audits/`. **Not read:** the three files `compare/review-*.md` (they were not on my list, and I left them shut so that this reading stays my own); the other author's book; nothing on the web and no connector.

**Who wrote what.** Zoe and Hugo run on one model, Ivy on another. blind-3 ran on Ivy's family of model and is not an author of the foundations. Three other blind readers were stopped before writing and are not results. Each report has one or two audits; an audit is one reader's view and can be wrong, and where I think one is, I say so.

**Words used here.**
- **Baseline, the foundations:** the fifteen files in `baseline/`.
- **The written form** (short: the form): the baseline's proposed way of writing things down (`written-form-v1.md`, `written-form-v3.md`, cited as v1 and v3): small typed records, with twenty numbered checks that code could run on them. No checker has been built.
- **Signature:** the list declared first: the kinds of thing, the state variables (the facts that can change) and the symbols that later records may use.
- **Content:** a record of something said: its exact words (`form`), who said it (`maker`), and a **direction**. *Down* means it is true or false of the world. *Up* means the world is supposed to come to fit it (a wish, a goal, an obligation).
- **Procedure:** a declared way of finding something out: what it reads, which question it answers, who runs it, and its kind of support (proof, a check by code, observation, a judgment measured against cases, or an authorisation).
- **Question:** a finite list of answers that must not overlap (exclusive) and must cover every case (exhaustive).
- **Transition:** a change. Its **guard** is the condition that must hold before it may happen. The form says the guard of a party's act must mention `allowed(...)`, a lookup of who may do what.
- **Module:** a starting state, a set of transitions and the properties claimed of them. An **invariant** is a property claimed of every state that can be reached.
- **Envelope:** the baseline's word for what can be proved to hold whichever way a judgment comes out.
- **`rests_on`, stale:** one record depends on a version of another, and is stale when that version has been replaced.
- **External:** the brief's class for anything taken from outside the foundations.
- **The record:** `baseline/record-of-disagreements-and-what-was-settled.md`. **The note:** `baseline/note-proved-checked-measured.md`.
- **The hearer:** the one on the sofa (the reports call him "me" or M). **She:** his girlfriend ("her", G or F).

---

## The answer in short

1. **The four wrote nearly the same formulation and reached the same verdict:** the foundations can record the scene and cannot derive a response.
2. **Measured by the baseline's own rules, all four stop at the same place:** after the scene has been recorded, and before anything turns one record into the next. They name the stop differently. Three name a gap in *meaning* (what the saying is for). blind-3 names a gap in *motive* (a true statement leaves nothing unmet, so nothing asks to be done). I read the second as the one underneath the first.
3. **The one rule all four present as derived has four names and one source sentence.** The rule is: act on what passes under every reading still open. It is "acceptable under every reading" (Zoe), "safe under every hypothesis" (Hugo), "robust" (Ivy) and "permitted" (blind-3). Every auditor, each seeing one report only, found that the baseline does not state it and that the brief hints at it.
4. **They diverge where the baseline is silent,** and each divergence traces to a different sentence of the baseline: how her unknown wants are written; whether her agreement is tested before the act, inside it or after it; who may declare the hearer's own aim met; and what to do when nothing passes. On the second of these the four formulations would behave differently.
5. **Every formulation needed the same twelve things from the baseline and the same eleven things from outside it** (section 2.3).
6. **None needs materially fewer assumptions.** On a list of eighteen outside items the four use 16, 16, 17 and 18. They differ in how much they put on the page: Zoe's is the smallest (5 entries in the signature) and the least finished; Ivy's is the cheapest that carries the central rule whole (one table and one formula); blind-3's is the largest (17 entries) and the only one that was run.
7. **blind-3's offers most in what it can say and in being computable.** For composing, three contribute different things: blind-3 for narrowing the choice as answers arrive, Hugo for acts in sequence over time, Ivy for patterns that carry to other settings.

---

# Part 1. What is in the texts

Everything in this part is taken from the files. What I make of it is in Part 2.

## 1.1 What each declared to exist

Sources: `reports/zoe.md` step 1; `reports/hugo.md` steps 0 and 4; `reports/ivy.md` section 1; `reports/blind-3.md` part 4.

| | Zoe | Hugo | Ivy | blind-3 |
|---|---|---|---|---|
| Kinds | `Person {me, her}` (1) | `Party {M, G}`; `Place {sofa, kitchen, elsewhere}` (2) | `Party {me, her}`; `Act`, 8 members; `Need`, 6 members (3) | `Party {M, F}`; `Utterance`; `Content`; `Act`, 5 members; `Answer {yes, no}` (5) |
| State variables | `her_state` ("unknown-valued record … not readable by me"); `said`; `water_at_hand` (3) | `at`; `tired`; `lips_dry`; `has_water`; `offered` (5) | `her_appearance`; `her_lips`; `water_here`; `welcome(a)` for each act, each able to be `unknown` (4) | `tired`, `thirsty`, `wants_alone`, `wants_talk`, `wants_comfort`, `touch_ok` ("hidden from M"); `face`; `lips`; `water_within_reach`; `doing` (10) |
| Symbols | `allowed` (1) | `allowed` (1) | `allowed` (1) | `allowed`; `serves(Utterance, Content)` (2) |
| Her unknown wants | One opaque state variable, plus five answer labels in a question | No variable. Six hypotheses listed in prose | A kind, `Need`, whose members are the answers of one question | Yes-or-no state variables, giving 20 states after two exclusions |
| What could be done | No list; acts come up one at a time | Eight transitions named in step 6; three in the module | The kind `Act`; three written as transitions | The kind `Act`; three written as transitions; a table of effects for all five |
| The saying itself | "act A1" plus a content | An act of hers, described in prose; no record | A content with maker her | A content with maker F, and a kind `Utterance` so that a reading can point at it |
| The hearer's own aim | Not declared. Listed under what was "assumed without warrant" | A content `care-1`: up, maker M, discharger M | Named in a table ("she is served"); no record | A content R3: up, maker M, discharger F |
| Time and place | Neither | Places; no clock | Two hours as "a transition with no party"; no clock | No clock: "An interval that has already passed is not a due point" |

Three differences to carry forward.
- **Only blind-3 and Ivy give her wants a place the formulas can reach.** Hugo gives them none: "No variable stands for what G wants, so no hypothesis can change anything in the module" (`audits/hugo.audit-b.md`).
- **Only blind-3 makes the saying and a content into things with an identity** (the kinds `Utterance` and `Content`). That is what lets it write a reading as a statement about a content, `serves(u1, c)`, without the nested "it ought to be that" which v1 keeps out.
- **Only Hugo declares places.** So only his formulation can say that fetching water means leaving her side.

## 1.2 Which records each wrote in the written form

The form has eight kinds of record: signature, content, question, procedure, case with verdicts, transition, rule, module.

| Record | Zoe | Hugo | Ivy | blind-3 |
|---|---|---|---|---|
| Signature | yes | `sofa-sig` | `home-1` | `evening-sig` |
| Content: what she said | C1 | prose only | `u1` | R1 |
| Content: the hearer's aim (up) | no | `care-1` | named, not written | R3 |
| Content: the hearer's reading of her purpose (down, made by him) | no | proposed as improvement 2 | reached in a failed attempt, not written | R4(c), one per candidate purpose |
| Procedure: looking | two "observation" records | `look-at-G` | `look` | R2 |
| Question | Q1 | described, not written | `q_need` | Q1(c) and Q2 (Q2 with `leads_to`) |
| Transition | `T_affection` | three, inside the module | three | three |
| Module | one sentence | `sofa-1` | `evening-1`, two invariants | `evening-1`, one invariant |
| Case and verdict | described | described | described | not written |
| Rule | no | no | no | tried and dropped (failed attempt D) |
| Anything run by code | no | no ("on paper only and not run") | no | yes: a script over 20 states, and a search of a small module (10 and 9 states) |

**No record in any of the four would pass the form's checks as worded.** Each audit says so of its own report: "None of the six records it writes would pass" (`zoe.audit-a`); "The records the report writes would be refused by the form's own checks" (`hugo.audit-a`); a table of fifteen refusals (`ivy.audit-a`, section 4); "no content or procedure in the report is well formed, including R1" (`blind-3.audit`). No checker exists, so each of these is an auditor's reading of the checks. blind-3 is the only one that marks faults inside its own records (with `!`).

**What each had to add to the form to get through.**

| | Added |
|---|---|
| Zoe | A record for an act; a record for an observation; `when`; a mark for "not readable"; the party who grants, written inside `allowed` |
| Hugo | `read_at` on a transition's guard; "attempt by" with "allowed -> effect pending -> confirmed \| failed ; refused -> recorded" inside one transition; the support "empirical, error rates unknown"; `unknown` as a result |
| Ivy | `effect:` on a transition ("pending → confirmed iff her uptake"); `maker` on a question; several results on one procedure; a "for every" over a question's answers; guarded-command lines (`if … fi`, `do … od`) |
| blind-3 | "maker of the answer" on a question; a mark for "hidden from M"; `read_at` on a grant; "meets a want" and "does harm", kept in a script outside the form |

All four had to add a place for one party's act waiting on the other party's response. The form has none.

**Used by one only.** `leads_to` (v3, check 13: what each answer of a question leads to) is used only by blind-3. `ivy.audit-a` notes that Ivy invented `acceptable(a, h)` for the job this field has. **Used by none:** v3's check 18, a default "`{answer, reason}` or none". All four cite the older rule (v1 or the glossary's Unknown) and none mentions that v3 relaxed it.

## 1.3 The order in which each proceeded

Step numbers are each report's own.

| Stage | Zoe | Hugo | Ivy | blind-3 |
|---|---|---|---|---|
| Declare the signature | 1 | 0 | before step 1 ("The formal setting") | 1 |
| Record what was said and seen | 2 | 1, 2 | 1 | 2, 3, 4 |
| From her words to a formula | inside 3, not a step | 3, a step of its own | inside the setting | inside 3 |
| Join her word with his look | none | none | 2 | 5 |
| Why the hearer does anything | none (part 7) | 4 | none (a row in part 4) | 6 (the stop), 7 (supplied) |
| What the saying may be for | 3 | 2 | 3 | 8 |
| Her possible wants as a question | 4 | 5 | 4 | 9 |
| Which facts or questions matter | 5 | none (improvement 4) | none | 11 |
| Weighing the wants | none | none | 5 | none |
| Who can settle it | 8 | 10 | 6 | 7 |
| What could be done, as transitions | 7 | 6 | 7 | 10 |
| What holds under every reading, and the choice | 6 | 7 | 8, 9 | 12, 13 |
| Affection as an offer | 7 | 7 | 7 | 14 |
| The order of the acts; reading again when the act lands | none | 8 | none | 14 |
| The effect, her verdict, what is kept | 8, 9 | 9, 10 | 10 | 15 |

- **All four begin with the signature and end with a case and what goes stale.** The first follows v1 ("A project declares a signature once"). In between, all four keep to the order of the list in the brief's section 3. None tries another order, though the brief says "Do not assume that these transformations must occur in this particular order".
- **Where the hearer's aim comes in differs most:** never as a step (Zoe, Ivy), at step 4 before the wants (Hugo), at step 7 after a declared stop (blind-3).
- **Authority and choice come in three orders:** choice first, then authority (Zoe, blind-3); authority first, then choice (Ivy); authority as the thing that defines the choice (Hugo: the one invariant that makes an act "safe" is that she allowed it).

## 1.4 Where each derivation stops following from the baseline

| | First stop, by the author's account | The author's words | Second stop | Last step that follows from a rule the baseline states, by the audits |
|---|---|---|---|---|
| Zoe | Step 3: from what was said to what it may be for. A content has one direction and the form gives "no place to write 'this same saying may also be asking for something'" | "This is where the derivation first stops." | Part 8: "the derivation works only when a harmless act exists" | A: step 2. B: the literal content in step 3 |
| Hugo | Step 0: the signature is "already the answer smuggled in". Then step 2: the required field `direction` cannot be filled, by form or by use | "the first place the derivation cannot proceed without a decision the baseline does not make" | Step 7: nothing orders the safe acts | A: "step 1, in part". B: step 3, and only the kind of step, not its result |
| Ivy | Step 3: the baseline "has nothing for the purpose of saying it" | "THE FIRST HARD STOP" | Step 5: weighing; "no cost, value or utility anywhere" | A and B: the second half of step 3 (a reading of her is his own content) with the first half of step 6 (his answer is a rater's verdict, not a known one) |
| blind-3 | Step 6: "R1 is down. It is met by being true, and nothing in its record is unmet." No obligation, no question, and "No rule says 'when a party asserts P, consider Q'" | "The strict derivation stops here." | Step 13: the choice "hangs on one entry that I supplied" | Step 4 with nothing supplied; step 9 once the aim and the signature are supplied |

What the audits say in common, each of its own report:
- "Every step that follows from a rule the baseline states is a check that accepts or refuses a record; none of them produces an act." (`blind-3.audit`)
- "The foundations check records; nothing in them makes the next one." (`hugo.audit-a`)
- The baseline "states no rule by which a new content, question or act follows from existing records. So the brief's class 'Derivable' … has no test in this baseline." (`ivy.audit-a`, U9)
- Three of the four wrote the literal reading (`tired(her)`, direction down) as if it were read off the sentence. v1 says that step is itself a judgment: "The step from words to formula is a procedure with support 'calibrated judgment' plus a say-back". Only Hugo made it a step and said so ("Shape: Established. The operation: External").

## 1.5 What each says the foundations produced that its author did not put in

| Claimed product | Who claims it, in what words | The baseline text it is traced to | What the audits found |
|---|---|---|---|
| Affection must be an offer she can decline | Zoe: "the one place where the foundations produced a conclusion I did not put in". Hugo: "a derivation and not a paraphrase". Ivy: "the strongest derivation in this report". blind-3: step 14 | v1: a guard "must mention `allowed(...)` when the transition is an act of a party"; an unknown value is not a yes | The premise that she holds the authority over what is done to her is in no baseline file: authority there is "created by declarations, down to a root (the owner)" (`position-ivy.md`). Applied evenly, the guard rule stops asking and offering too. The brief's scene already says "offer her affection, assuming it is welcome" |
| A response can be chosen without settling what she wants | All four | The note, part (ii): "it can say, and prove, what holds WHATEVER outcome comes" | That sentence is about proving a stated property of a mechanism whose outcomes are declared ahead. It is not a rule for choosing. The brief's section 6 states the idea |
| She is the one who can say whether it served | All four | Four different texts (see 2.2, row 4) | None of the four texts supports it |
| The list of readings may be incomplete, and must be recorded as open | Zoe ("I would not have written it down unprompted"); Ivy records it too | v1: "recorded as open obligations, never silently assumed" | It stands: "The one product that the brief did not word in advance" (`zoe.audit-a`). But splitting the question into yes-or-no questions removes it from the records |
| One question about her purpose is refused, so a saying may have several purposes or none | Zoe, Hugo, blind-3; Ivy as a failed attempt | v1, check 4 | The check fires only because the writer knew that wants can hold together: "With one variable … the same check passes" (`blind-3.audit`) |
| A reading of her is his content, not hers | Ivy: "The form behaved correctly: it refused to let me put words in her mouth". blind-3 writes it (R4, maker M). Hugo proposes it | v3: every content has a `maker` (check 7) | The form makes the writer name a maker. No check refuses a false one. The distinction itself does follow from the fields |
| Look again when the act lands | Hugo: "the one place the baseline *generated* a step". blind-3: "the clearest thing the foundations gave me that I had not put in" | v3, check 11: `read_at ∈ {decision, effect, both}` | The field belongs to an up content that blocks a transition. Both carried it across by likeness to the gate. blind-3's script had the withdrawal built in |
| Which questions are worth asking | blind-3, step 11; Hugo as improvement 4 | `leads_to`, with the envelope | It "is the value of information from decision theory", and the report's "own computation never uses `leads_to`" (`blind-3.audit`) |
| Nothing reaches her unwelcomed, "proved over the module" | Ivy | The note, part (ii); v3, check 20 | Nothing was run. The property holds because the one act that would break it was left off the list |
| Under doubt the baseline "always says 'ask'" (a wrong answer of its own) | Hugo | The protocol: "in between goes to a person" | One line about one judge of experiment cases. Hugo's own table says of the same choice "No rule." |
| "Never a default" is wrong where not acting is itself an act | Ivy (gap G8) | v1: "answers `unknown` and never picks a default" | The clash is with the author's own lifting of the rule from an answer to an act; v3 already allows a declared default |

---

# Part 2. What I make of it

## 2.1 Where the four independently converge

**How independent they are.** All four had the same brief and the same baseline. Zoe and Hugo share a model and are authors. Ivy is an author on another model. blind-3 is on Ivy's family and is not an author. So an agreement among all four can come from four places: the baseline's words, the brief's words, what an author knows from inside the work, and what any language model knows about people. An agreement that includes blind-3 rules out only the third.

| # | The convergence | Who | What it can be evidence of |
|---|---|---|---|
| 1 | The verdict. "They cannot **derive** a response" (Zoe). "The response cannot be derived from the baseline" (Hugo). "It derives none of the RESPONSE" (Ivy). "a good system for *constraining and recording* action and not yet one that *generates* it" (blind-3) | All four, and every audit | The baseline. It is also what the baseline says of itself: "which outcome is the right one … still only cases, vouched verdicts and a measured rate" (the note) |
| 2 | The spine of the formulation: a signature; the saying as a down content made by her; the look as an observation with support "empirical"; her wants as a question; acts as guarded transitions; a choice that holds under every open reading; affection as an offer; her response as the verdict; a case, and staleness | All four | The form (it fixes the kinds of record) and the brief (it fixes the order: 1.3) |
| 3 | One rule under four names. "Choose an act whose result is acceptable under every candidate reading that is still open" (Zoe). "which of M's transitions keep every invariant under every answer" (Hugo). "robust(a) ≜ ∀ h ∈ answers(q_need) : acceptable(a, h)" (Ivy). "permitted(S) = { a : S ∩ H(a) = ∅ }" (blind-3) | All four, all from the note's part (ii) | The brief (section 6: "Multiple interpretations can lead to the same appropriate action") and general knowledge. Seven audits, each blind to the others, say the baseline does not state it |
| 4 | One question about her purpose fails exclusiveness | All four | A stated check, fed with outside knowledge that wants can hold together |
| 5 | Affection is an offer she can decline | All four | The form raises the question "who allows this?". The answer is outside knowledge, and the brief words it |
| 6 | She is the judge of whether it served | All four, from four different texts | Outside knowledge. See 2.2, row 4 |
| 7 | The literal reading `tired(her)`, direction down | All four | Knowledge of English |
| 8 | The same holes: no better and worse; nothing that produces candidates; no clock; no rule for what to think about next; no rule between two people who want different things; no way to write what asking costs | All four | The baseline, by absence. Several are already written in it as open or untried |
| 9 | An up content cannot hold a plain wish or aim, because the form demands a due point and a discharger | Zoe (G6), Hugo (step 4), blind-3 (gap 3); Ivy's unwritten aim would meet it | **The baseline, through a stated check on the writer's own record.** This is the strongest kind of agreement here |
| 10 | No record passes the checks; each had to add a place for an act that waits on the other party | All four | The form lacks it |
| 11 | The repairs proposed need no new primitive. "None adds a primitive" (Hugo); "None needs a new primitive" (blind-3); "No new primitive" (Ivy, of the offer); "Do not add value or likelihood as a primitive yet" (Zoe) | All four | Unclear. See 2.4 |
| 12 | The same repairs under different names: keep the saying apart from each reading of it (Zoe 1, Hugo 2, Ivy I7, blind-3 gap 7); name the rule of row 3 (Zoe 2, Hugo 4, blind-3 3 and 4); name the offer (Hugo 1, Ivy I6, blind-3 6); let a wish stand without a due point (Zoe 3, blind-3 1); treat the making of candidates as a judged step (Zoe 4, Hugo 5, Ivy I7) | Three or four each | Equivalent abstractions. Whether they come from the foundations is not shown by their agreeing |

**My reading.** The agreement is close to complete on the spine, and three things in the texts say it mostly shows a shared prompt and shared general knowledge, and only in rows 1, 8, 9 and 10 the foundations.

- **One conclusion, four premises.** That she is the judge is reached from four different baseline sentences, none of which says it (2.2, row 4). When a conclusion stays fixed while its support changes from writer to writer, the conclusion came first.
- **One premise, one rejection.** The rule of row 3 is traced by all four to the same sentence, and every auditor rejects the step on the same ground. The sentence's own author named what would show it wrong: "our own gate turning out to have outcomes that cannot be declared ahead" (the note). Here they cannot be: step 4 of Zoe's report records that the list of readings is open, and "step 6 quantifies over a set that step 4 says is open" (`zoe.audit-a`).
- **Incidental choices follow the model, not the role.** Where the baseline gives no guidance, the two readers on one model make the same small choice. Zoe and Hugo both put the party who *grants* in the first place of `allowed` (`allowed(her, affection, now)`; `allowed(G, accept x, G)`), where the baseline's worked example puts the party who *acts*. Both introduce the rule of row 3 by the same swap, her unknown want put where the note has a judge's undeclared answer ("with the unknown being her wish instead of a judge's answer"; "Turn it round: treat G's unknown want as the undeclared choice"). Ivy and blind-3 both put the actor first, both declare `Act` as a kind, both make the joining of her word with his look a step of its own, and both name the module `evening-1`. These are small, and that is the point: they are choices nothing in the foundations forced, and they sort by model family.

## 2.2 Where they diverge, and the cause of each

Cause types: **text** means two readings of a named baseline text; **assumption** means a different thing taken for granted; **theory** means a different idea brought from outside.

| # | The divergence | The positions | The cause |
|---|---|---|---|
| 1 | **What the first stop is** | Meaning: Zoe (no place for a second content), Hugo (the `direction` field), Ivy (no purpose). Motive: blind-3 (nothing is unmet, so nothing is to be done) | **Assumption, then text.** The three authors took it for granted that there is a hearer who already wants to respond, and looked next for what the brief asks about, her purpose. Zoe files it under what she "assumed without warrant": "That I care how she is, which is what makes any of this a problem to solve; the baseline has nowhere to put that". blind-3 walked the records and asked what each leaves to be done, using v1's meaning of *down* ("true if and only if `meaning` holds"), the glossary's Obligation and v3's `leads_to`. It also applied the record's last sentence, "the stated properties fix the answers", as binding: "no stated property, no answer". Zoe and Hugo quote that sentence and do not use it |
| 2 | **Whether the signature is itself a stop** | Hugo: "the answer smuggled in … Writing `lips_dry` and `has_water` as state variables is the act of noticing that they matter". Zoe and blind-3 note it in a line. Ivy presents the signature as "The formal setting" and marks only the lists of acts and needs | **Text.** v1: "A project declares a signature once". Hugo reads "declares" as a step that needs a source; Ivy reads it as setting up |
| 3 | **The hearer's aim, and who may call it met** | Zoe: no record. Hugo: maker M, discharger M. Ivy: "a content of mine, direction up", unwritten. blind-3: maker M, discharger F | **Text.** v3: "A discharge or release by the maker of an obligation fails", with v1's "`due` and `discharger` … required if and only if the direction is up". blind-3 applied the sentence to an aim and so had to name her. Hugo did not apply it, and read `discharger` as the one who acts. The form has one set of fields for an obligation, a goal and a wish, so both readings are open. Both records are refused: Hugo's because the maker is its own discharger, blind-3's because the party named as discharger owes nothing and is being used as a judge (`blind-3.audit`), and both for want of a due point |
| 4 | **Why she is the judge** | Zoe: validity "ends … in a person's word: hers". Hugo: "the speaker can settle it". Ivy: "the asker's recorded word" plus the glossary's Known verdict. blind-3: the maker may not discharge, so "The only other party is F" | **Text, four times over, for one conclusion.** The record says the *asker's* word, and the asker here is the hearer. `position-zoe.md` says "the speaker can settle it by the third force", a force the record later gave up, and it speaks of what she meant, not of whether an act served. The glossary gives a known verdict to "the owner, or a person the owner gave the `known_verdict_confirmer` role". A discharger does what is owed; it does not judge. The underlying cause is a shared **assumption** from outside: a person has the say over herself |
| 5 | **How her unknown wants are written** | An opaque state (Zoe); nothing (Hugo); a kind that is a question's answers (Ivy); yes-or-no state variables (blind-3) | **Text and assumption.** v1 offers two places, state variables and a question's answers, and keeps out "it is known that". Whether a want is a fact of the world (blind-3), an answer to the hearer's question (Ivy) or only "the interpreter's own claim" (Hugo, gap 4) is not said. The choice decides whether anything can be computed (2.5) |
| 6 | **How the overlapping question is repaired** | One yes-or-no question per want (Zoe, Hugo, blind-3). One question whose answers are sets of wants, 64 of them (Ivy) | **Text.** Ivy follows the record's D8: "a question divides the states into its possible answers". The others follow the worked example: "per criterion {pass, fail}" (blind-3 names it). The first repair loses the open obligation of row 4 in 1.5; the second keeps the question whole and makes it large |
| 7 | **One saying, two contents** | "said of terms, and no rule extends it to an utterance" (Zoe: Ambiguous). "[DER, by reuse]" (blind-3). The `direction` field cannot be filled (Hugo). The `maker` field keeps them apart (Ivy) | **Text.** The record: "A term is two claims, one of each direction". Zoe and blind-3 read the same sentence and class the step differently. blind-3 also makes `Content` a kind, a way round v1's ban on nested operators that the others did not take |
| 8 | **Where her agreement sits** | Before the act, as a guard whose value is unknown (Zoe). Inside the act, as "allowed or refused" (Hugo). After the act, as what confirms the effect (Ivy: "effect: pending → confirmed iff her uptake"). As her answer to a question, read again when the act lands (blind-3) | **Text.** The record's one sentence, "attempted, allowed or refused, effect pending, effect confirmed or failed", has two slots she could fill, and v3's `leads_to` gives a third. "Two baseline shapes fit the same event and nothing in the baseline chooses" (`ivy.audit-a`). "The baseline's own place for permission is the guard, tested before the act. The report moves it to the confirmation, after the act" (`ivy.audit-b`) |
| 9 | **What to do when nothing passes** | "The rule has nothing more to say" (Zoe). The baseline says "ask", which is "backwards" on a sofa (Hugo). Ask if asking is cheap enough, otherwise "do nothing new", and that is "Contradictory" (Ivy). Waiting always passes ("Doing nothing always passes"), so the test gives "limits, not a choice"; and were the set empty, "nothing follows; the baseline has no word for 'no good move'" (blind-3) | **Text and assumption.** Three different texts are read as the baseline's voice: the protocol's "in between goes to a person" (Hugo), v1's "never picks a default" (Ivy), the glossary's Unknown (blind-3, as a leaning). All three are about recording or judging, not about acting. The assumption that differs is whether staying put is on the list of acts and counts as harmless |
| 10 | **One test or two** | One: acceptable, safe, robust (Zoe, Hugo, Ivy). Two: a set of states where the act harms and a set where it meets a want (blind-3) | **Assumption and theory.** blind-3's supplied aim has two halves ("A want of hers is met, and nothing is done that she would not welcome"). The two halves give two sets, and the second gives an order without numbers ("12 against 4"). The rule that then prefers one act is marked External: "from decision theory, where it is called dominance". `zoe.audit-b` makes the matching point against the one-test version: "Doing nothing satisfies the second, so the rule cannot get him off the sofa" |
| 11 | **Reading her agreement again when the act lands** | Hugo and blind-3 have it. Zoe and Ivy do not | **Text and assumption.** v3's check 11 puts `read_at` on an up content that blocks. Hugo and blind-3 carry it to a guard (blind-3 says so: "only a blocking content has this field, a grant has not"). It needs acts that take time: Hugo has places, blind-3 has an offer that can be withdrawn. In Ivy's formulation her response *is* the effect, so there is nothing to read twice |
| 12 | **Whether her word and his look need joining** | A step with a missing rule (Ivy 2, blind-3 5). Not raised (Zoe, Hugo) | **Assumption.** Whether the hearer must conclude that she is tired at all. Zoe and Hugo keep "appears tired" and "is tired" apart and never join them. Ivy brings her own remark in the record ("error rates do not give reliance without the base rate") |
| 13 | **What a probability may do** | "Ambiguous, near Contradictory" (Ivy). The fixed lines "do not move with what is at stake" (blind-3). A generalisation that is "Derivable, untested" (Hugo). Not checkable, "since the only one who can vouch for the verdict is her" (Zoe) | **Text.** The protocol's section "The judge" against v1's "Probabilities inside formulas" |
| 14 | **What a check finds when run on the writer's own record** | blind-3 alone finds that an observation meant to establish a hidden state fails check 5, or passes dishonestly. Hugo wrote such a record without noticing | **Not a reading.** A difference of method: blind-3 applied the checks to its own records. `hugo.audit-b` independently names the same fault as a gap Hugo should have found |
| 15 | **What the foundations should become** | More required fields, fewer concepts (Hugo). Stay a theory of reliance, with choosing as a judgment under contract (Ivy). Hold off on value and likelihood (Zoe). Say where the properties come from (blind-3) | **Assumption.** Each author ends near the first position each wrote in the baseline (`position-hugo.md`, `position-ivy.md`, `position-zoe.md`). blind-3 has none |

**Row 8 matters beyond this scene.** The four would not behave alike. In Ivy's the offer of affection is attempted and then confirmed or failed. In blind-3's nothing touches her without an answer that is still true when the act lands. In Zoe's the act is refused until she is asked. Ivy's own first position names this as a test of a foundation: "Two engineers rebuild one existing mechanism … from the primitives alone, and their results differ in behaviour. Then the foundation does not determine what it claims to." Four builders did differ. That fits the one statement in the record that has survived a test, "the primitives fix which questions must be answered; the stated properties fix the answers": here nobody stated the property, so the answers scattered.

## 2.3 The concepts every formulation needed

**From the baseline, used by all four (12).**
1. A signature: kinds, state variables, symbols (v1).
2. A content with its words, its maker and a direction (v1, v3).
3. The two directions, down and up (record, D1).
4. An observation as a procedure with a kind of support (record, D4; v1).
5. A question with its two obligations, and a result that can be "no answer" (v1; v3, check 15).
6. A transition with a guard that mentions `allowed(...)` (v1).
7. Authority as what the guard looks up (record, D1).
8. A module with a property claimed of every reachable state (v3, check 20). Zoe describes one and does not write it.
9. "what holds WHATEVER outcome comes" (the note, part ii).
10. "attempted, allowed or refused, effect pending, effect confirmed or failed" (record, 20:32, where it is one reader's reading of one gate and "Nothing adopted").
11. An unknown is never replaced by a guess (glossary, Unknown; v1).
12. A case with a verdict, `rests_on`, and staleness (v1; v3, check 8).

**From outside the baseline, needed by all four (11).**
1. A reason for the hearer to act at all.
2. A list of what she might want.
3. A list of what could be done.
4. A relation between the two: which act is acceptable, safe, harmful or helpful under which want. This is "better and worse".
5. A rule of choice over that relation.
6. A person's say over herself: over her body, her wants, and whether she was served.
7. A record for something that happened between two parties: a saying, an attempt, a response.
8. A way to mark a state of hers as one the hearer cannot read.
9. The reading of an English sentence into a formula.
10. The knowledge that wants can hold together.
11. Facts about bodies: dry lips, thirst, water.

Items 1, 4, 5, 6 and 7 of the second list are not about this scene. Any setting with two parties and no organisation over them would need them. Items 9 to 11 are knowledge of language and of people and belong to no foundation.

## 2.4 Which formulation needs the fewest assumptions and primitives

**How I counted.** I counted what is on the page of each report. The counts are mine; another reader would split some items differently. Where a count leans on an audit I say so.

| What is counted | Zoe | Hugo | Ivy | blind-3 |
|---|---|---|---|---|
| (a) Entries declared in the signature: kinds + state variables + symbols | 1 + 3 + 1 = **5** | 2 + 5 + 1 = **8** | 3 + 4 + 1 = **8** | 5 + 10 + 2 = **17** |
| (b) Names used in records but not declared (from the audits) | 6 | 6 | 8 | 4 |
| (a) + (b): names in play | 11 | 14 | 16 | 21 |
| (c) Records or fields added to the form (1.2) | 5 | 4 | 5 | 4 |
| (d) Rules of choice brought in | 1 | 1 | 2 (robust; ask when empty) | 3 (strike out what may harm; drop questions that change nothing; dominance) |
| (e) The relation between acts and wants | not written | not written; in prose, "a refusal returns the state it started from" | named, 8 acts × 6 needs = 48 yes-or-no entries, not written out | written and computed: 6 rows over 20 states |
| (f) Outside items used, of the 18 below | 16 | 16 | 17 | 18 |
| of which the author marks as outside | 7 | 8 | 7 | 12 |
| of which marked in one place and credited to the baseline in another | 2 | 5 | 4 | 3 |
| of which credited to the baseline, or passed over | 7 | 3 | 6 | 3 |

**The eighteen outside items behind row (f).** "marked" means the author calls it External, Missing or assumed somewhere in the report. "partly" means marked in one place and classed Derivable or Established in another. "credited" means classed Derivable or Established, or used without remark.

| # | Outside item | Zoe | Hugo | Ivy | blind-3 |
|---|---|---|---|---|---|
| 1 | What goes into the signature | marked | marked | partly | marked |
| 2 | "I'm tired" reads as `tired(her)`, direction down | credited | marked | credited | partly |
| 3 | A tired look is a sign of being tired | credited | partly | partly | marked |
| 4 | The hearer wants her to be well | marked | marked | credited | marked |
| 5 | A saying may be for more than it states | marked | partly | marked | marked |
| 6 | The list of her possible wants | marked | marked | marked | marked |
| 7 | Wants can hold together | credited | credited | credited | credited |
| 8 | The list of possible acts | marked | marked | marked | marked |
| 9 | What each act does under each want | marked | partly | marked | marked |
| 10 | Dry lips, thirst, water | marked | marked | marked | marked |
| 11 | Act on what passes under every open reading | partly | credited | credited | partly |
| 12 | She holds the authority over what is done to her | credited | partly | partly | partly |
| 13 | An offer or a question is itself free, or needs no leave | partly | marked | marked | marked |
| 14 | Her response settles whether it served | credited | partly | credited | credited |
| 15 | A rule to rank the acts that pass | not used | not used | not used | marked |
| 16 | The gate's shape may be carried over to a person | credited | credited | credited | credited |
| 17 | Her word and his look bear on one fact | not used | not used | partly | marked |
| 18 | Leaving to fetch water costs little, or does not | credited | marked | marked | marked |

**What the count shows.**
- **On assumptions no formulation is cheaper in any way that matters:** 16, 16, 17 and 18 of 18. The two items blind-3 uses and Zoe and Hugo do not (15 and 17) are the price of two results the others do not reach: an order among the acts that pass, and a statement that two pieces of support cannot be combined.
- **On primitives Zoe's is the smallest on the page:** 5 signature entries, one rule, no table. It is also the least finished. Its central rule runs on a module that is one sentence long, and "The report never names an act that passes its own rule" (`zoe.audit-b`). The small count measures how early it stops, not how little it needs.
- **Hugo's is the smallest that writes a module and names acts:** 8 entries, one rule, no table. It is small because it leaves her wants out, and then the rule has nothing to range over. The economy is bought with the thing the rule is about.
- **Ivy's is the cheapest that carries the central rule whole:** two finite kinds, one yes-or-no relation and one first-order formula. If the question is which is the least machinery in which acting without settling her purpose can be stated and decided, this is the answer: 8 signature entries plus one relation.
- **blind-3's is the largest, 17 entries and three rules, and the most open about its load.** It marks 12 of 18 items as outside, against 7 or 8 for the others, and it writes its relation out as data. It is the only one where a reader can change one entry and see the result change, as its own failed attempt H shows.

**My answer to the brief's question.** By count, Zoe. By the least that carries the shared result, Ivy. I would not rank on this axis at all without saying which is meant, because the four stop at different depths. The finding I would carry forward is another one: **the four need the same outside kit, and differ only in how much of it they hide in prose.** Row (f) is nearly flat; the rows beneath it are not.

**On whether a new primitive is needed.** All four say their repairs need none. The second list of 2.3 holds four things all four needed and the baseline's six candidate primitives do not plainly give: a record of something happening between two parties; an aim held by one party with no due point; a root of authority other than the owner; an order of better and worse. Each report treats one or more of these as a refinement. Whether four refinements that every writer needed amount to missing primitives is the question the count leaves open.

## 2.5 Which offers most in expressive power, in composing, and in being computable

**Expressive power: what can be said in it.**

| | What it can say that the others cannot | What it cannot say |
|---|---|---|
| blind-3 | Any mix of wants, or none, as a state. Harm apart from benefit. A reading as a statement about a content (`serves(u1, c)`). His aim apart from her purpose. Where it fails to say something, a `!` in the record | A degree, a duration, "usually", a cost |
| Ivy | Whether each act is welcome, as a state with `unknown`. An invariant about the hearer's own beliefs ("I never treat my guess as her word"). What the surroundings may do ("her uptake is one of {accept, decline, no_answer}"). A loop with a budget | Harm apart from benefit: one table holds both. An order among the acts that pass |
| Hugo | Where people are, so that leaving has a meaning. What an attempt leaves behind when it is refused. The standing concern as a record | Her wants. So it cannot state the thing its rule ranges over |
| Zoe | That her state is not readable (in a comment) | Almost everything after step 4 is in prose |

**Most: blind-3.** Reason: it is the only one in which the scene's central unknown, and the two ways an act can go wrong or right, are each a thing a formula can mention. Ivy's is second and has one thing blind-3's lacks, the invariant that keeps a guess from being treated as her word.

**Composing: do the pieces join with each other and with other things.**
- **blind-3: the choice narrows as answers arrive.** Its three definitions are all functions of S, the set of states not yet ruled out: what is permitted, which question matters ("permitted(S∩x) ≠ permitted(S∩y)"), and which act is at least as good. An answer cuts S down and the same definitions apply again. This is the nearest any of the four comes to the brief's "Algebraic" row. Its limit is the report's own strongest attack: "Add one far-fetched state in which any act harms, and every act is excluded, waiting included."
- **Hugo: acts in sequence over time.** He is the only one who orders the acts, by a search for a path to `offered(water)`, and the only one whose acts take time. The brief's sample response is four acts in a row; `zoe.audit-a` lists "Putting acts in order" as a gap Zoe did not name. His improvement 4 is the same rule as blind-3's test of which question matters.
- **Ivy: patterns that carry to other settings.** The offer, written once as a pattern, is applied to a reviewer's acceptance, a delegate agent's proposal and a merge. Her repairs I1 and I2 join to things the product has (a grader's findings; the yes-or-no judge with fixed lines). The limit: the pattern needs an `effect:` field and a "for every" over a question's answers, and the form has neither.
- **Zoe:** proposals only.
- **All four agree the baseline has almost nothing to compose with.** "Almost nothing: checks, and `rests_on`" (Zoe). "No operation composes two contents, two questions or two procedures" (Hugo). "No algebra of contents" (Ivy). "The notation is ordinary set theory" (blind-3).

**Most: no single one.** blind-3 for joining information to choice, Hugo for joining act to act, Ivy for carrying one shape into another setting. A joined formulation would want all three, and they do not conflict.

**Being computable.**
- **blind-3 ran it.** Twenty states enumerated; a small module searched in two versions; the auditor "read and reran the report's own script … its output is identical". Two cautions from the same audit: the computation "lives in the script, outside the written form", and "the module searched in the script … is not the module written in part 4".
- **Ivy's could be run and was not.** Its kinds are finite, so the rule "is first-order over a finite kind: checkable by code". Running it would have caught a fault that reading did not: fetching water is acceptable "under every need except 'to be heard now'", and yet "offer_water after fetch_water" is placed in the set of acts that pass under every need (`ivy.audit-b`).
- **Hugo's cannot be run as written.** There is no variable for a want, and the module was "on paper only and not run".
- **Zoe's has nothing to run.**

**Most: blind-3,** with Ivy's the only other that is decidable as it stands. The gap between "could be run" and "was run" turned out to matter: one hand-worked result was wrong and nobody saw it until an audit.

## 2.6 Minority formulations that should not be voted down

The brief: "Do not automatically resolve disagreements through majority voting" and "A minority formulation may reveal something fundamental that the other agents overlooked." These are the positions held by one or two that I think go deeper than the majority's.

1. **The stop is at motive, not at meaning (blind-3; Hugo names it second, as step 4).** "Nothing in the baseline turns a true statement by one party into something another party wants, owes or should think about." The audit checked the baseline for such a rule "and found none; even the one executable example fires its `raise` rule with no ground". I read it as the deeper stop for one reason found in blind-3's own text: "purpose is needed for judging benefit and often not for judging permission." A reader with an aim and no theory of what sayings are for can still get to an act. A reader with such a theory and no aim cannot start. This was not tested (2.7, item 3).
2. **The signature already contains the answer (Hugo).** Three note that the signature's contents come from outside. Only Hugo says what follows: the first thing the form asks for is the act of noticing what matters, so "the deterministic part begins only after the questions, options and invariants exist". `hugo.audit-a` calls this the finding that tells the owner most.
3. **The rule everyone derived cannot stand on a list that is open (blind-3's attack, with Zoe's step 4).** The rule of 2.1, row 3 needs the readings listed in full. The one thing the form did force, by a check, is the record that the list may be incomplete. The majority's best result and the form's cleanest result contradict each other, and only blind-3 says where that leads: "Without some measure of how likely a state is, the method freezes."
4. **A foundation for settings where one may always stop and ask (Hugo).** All four note that the cost of asking cannot be written. Hugo alone draws the general point: in an organisation "asking is cheap and a wrong act at a gate is expensive", on the sofa it is the other way round, and the baseline "cannot tell the two situations apart". His auditor adds the matching point about authority: the baseline "presupposes an organisation: a store of records, and one root of authority".
5. **"Never a default" needs a scope (Ivy).** "The rule needs a scope: it holds where `unknown` is a record, and fails where `unknown` is an act." Both her audits reclassify this, fairly, since she lifted the rule herself. The point under it survives the reclassifying: Zoe assumes that "doing nothing is itself an act with a result", and blind-3 finds that "Doing nothing always passes". Three reports meet the same fact, that not acting is a choice, and each gives it a different name (2.2, row 9).
6. **Harm and benefit are two tests (blind-3).** With one test, staying on the sofa always passes. With two, an order appears without any number. Words for the pair were in the baseline already: "safety says nothing bad happens, liveness says something good eventually does" (`position-ivy.md`). The three authors used only the first.
7. **An observation cannot be aimed at a hidden state (blind-3).** Check 5 says a procedure's `intended` "mentions only what is read or given". So it refuses a look at her face that is meant to establish that she is tired; or, if the writer lists the hidden state as read, it passes, and "By the same licence I can list `want(F)`, and mind-reading passes too." It was found by running a check, not by reasoning about the scene, and it touches every grader the product has.
8. **The list of readings is open and must be recorded so (Zoe; Ivy records it).** It is small, and it is the one product that neither the brief nor general knowledge handed over.

## 2.7 What I could not settle

1. **Is her agreement a guard read before the act, her answer to a question, or the confirming of an effect afterwards?** Four formulations give three placements and would behave differently (2.2, row 8). Nothing in the baseline chooses, and by the record's own finding nothing will until someone states the property the mechanism must have.
2. **Does v3's declared default reach "assuming it is welcome"?** Four audits (both of Zoe's and both of Ivy's) say the reports ignored that v3 allows a default with a reason. I think the audits go a little too far: check 18 puts the default on a *procedure's answer*, and says it must be "named in the scope of every calibration of this procedure". A guard is a lookup, not a procedure, and the glossary says "Every allowed action names the authority record that allowed it". So the answer depends on item 1: a guard may not be defaulted; a judged answer may be.
3. **Is the stop at motive the same stop as the stop at meaning?** I read it as the one underneath. No formulation tried the two cases that would show it: an aim supplied and no account of what sayings are for; and the reverse.
4. **Can the rule of 2.1, row 3 be used at all without some measure of how likely a reading is?** blind-3's attack and Zoe's open list say perhaps not. No report tried it with a likelihood.
5. **Can an aim that one party holds and acts on be written in the form?** Hugo's record (maker and discharger the same) and blind-3's (the other party as discharger, read as judge) are both refused, the first for naming himself and the second for naming her.
6. **Would the agreement shrink with a reader on a third model?** The small choices sort by model family (2.1). There is one blind report, not four, and it is on a family that an author also uses.
7. **How independent are the audits of one another?** Each read one report only, and they agree closely on what each report borrowed. The files do not say which model each auditor ran on.

## 2.8 The four formulations, ordered by what they offer on the brief's three properties

This is my ordering, on expressive power, composing and being computable taken together. It is not a ranking of the reports as reports.

1. **blind-3's.** It says the most (her wants as states; harm apart from benefit; a reading as a statement about a content), it is the only one that was run and rerun, and its choice narrows as answers arrive. Its weaknesses: the computation sits outside the written form, and the method freezes if one far-fetched state is added.
2. **Ivy's.** It is the least machinery in which the shared rule can be stated and decided (two finite kinds, one relation, one formula), and it alone states as a property that a guess must not count as her word. Its weaknesses: nothing was run, one hand-worked result is wrong, and harm and benefit share one table.
3. **Hugo's.** It alone orders the acts and lets them take time, and its proposal to record what a refused attempt leaves behind is the smallest way to write a cost. Its weakness: her wants have no variable, so its central rule ranges over nothing.
4. **Zoe's.** It stops earliest and writes least, so there is little to compose or compute. It gives the plainest statement of the limit ("the derivation works only when a harmless act exists") and the one product nobody handed over (the open list).

Each of the four holds something the other three lack. The order says which to build from, not which to discard.

---

## Limits of this page

- **One reader, and the counts are mine.** The eighteen items of 2.4 are my list. A different list would move the numbers by one or two and, I think, not the finding that row (f) is flat.
- **Nothing was checked by code.** There is no checker for the form. "Would be refused" is each auditor's reading, and I did not redo it.
- **Where I think an audit errs or overreaches.** `hugo.audit-a` says it traced 46 items at the top and 35 at the end. The same audit says the baseline's one root of authority, "the owner", is "in this scene … the man on the sofa"; that is the auditor's own reading across from the product to the scene, and the baseline does not say it. On check 18, see 2.7, item 2.
- **Left unread:** `compare/review-hugo.md`, `compare/review-ivy.md`, `compare/review-zoe.md`. If they contain each author's answer to the audits, some rows in 1.5 may already be conceded or disputed there.
