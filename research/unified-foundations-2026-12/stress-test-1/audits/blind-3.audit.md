# Audit of the report by blind-3 (stress test 1, "I'm tired")

**What this is.** One report in the stress test asks whether Org Brain's foundations, as frozen in `baseline/`, let a reader derive a response to the scenario in `BRIEF.md`. This page checks how much of the report `reports/blind-3.md` is derived from the baseline and how much comes from the reader's general knowledge. I read `BRIEF.md`, `BASELINE.md`, all fifteen files in `baseline/` and the report, whole. I read no other report and no other audit. I also read and reran the report's own script (`/tmp/claude-0/s/394193438995/scratchpad/blind-3-work/envelope.py`); its output is identical to the saved `out.txt` and matches every number in the report.

**Verdict in four sentences.** The report is honest about its two stops and marks its largest imports (the goal, the list of acts, the effects table, the rule of dominance) as External. What it does not mark is a second layer of imports inside steps 7 to 14, which it tags Derivable: two rules of choice from decision theory, the human norm that touch needs consent, and an analogy with the gate. Every step that follows from a rule the baseline states is a check that accepts or refuses a record; none of them produces an act. The unconditional result is smaller than the report says, because the one record it calls well formed (R1) lacks a required field and rests on a reading of English that the baseline itself classes as a judgment.

Short names below: *Record* is `record-of-disagreements-and-what-was-settled.md`; *v1* and *v3* are the two written forms; *Glossary* and *Protocol* are the two Org Brain files.

---

## 1. Established: is it in the baseline?

### The thirteen concepts the report's table classes Established

| Concept | Verdict | Where, and what is taken beyond the words |
|---|---|---|
| Transition, act | FOUND | Record, 20:31: "Transition is primitive, and an act is a transition a party answers for." The report notes it is a candidate, not adopted |
| Two directions | FOUND | Record, 21:38: "A claim has one of two directions." |
| Observation | FOUND | Record, 21:38: "An observation is a procedure whose result is caused by the state it reads." |
| Question | FOUND | v1, part 3: "A finite list of answers, each a formula." |
| No answer | FOUND | v3, check 15: "result type = answers + `refused` + `not_yet`". Used loosely once: step 6 says her purpose is `not_yet` known while the same step says no question has been asked |
| Dependence and staleness | FOUND | v3, check 8. The report gives no words, which rule 4 of `BASELINE.md` requires; the words exist |
| Unknown | FOUND BUT STRETCHED | Glossary: "shown as 'Unknown', never replaced by a guess such as approved, running, ok or 0". This is a rule for displaying a status word. The report uses it as a rule of conduct ("the baseline's own values lean to" asking before acting) |
| Envelope | FOUND BUT STRETCHED | Record, 21:30: "what holds whatever outcome comes". In the baseline it surrounds a judgment with declared outcomes and is used to prove a stated property. The report applies it to unknown facts about a person and uses it to strike acts off a list |
| Guard and authority | FOUND BUT STRETCHED | v1, part 5: a guard "must mention `allowed(...)` when the transition is an act of a party". The baseline's authority is an organisation's ("down to a root (the owner)"). The report makes it one person's consent to another, and applies the requirement to touch only, although v1 states it for every act |
| Effects may fail | FOUND BUT STRETCHED | Record, 20:32: "On this platform nothing is made so by saying it: saying it makes a pending effect that may fail." One example, said of the platform. The report applies it to any physical act |
| Where a block is read | FOUND BUT STRETCHED | v3, check 11: `read_at` is a field of `blocks` on an up content. The report says in step 14 "v3 forces me to say where the welcome is read" and, in its own record of `touch` in part 4, that a grant has no such field |
| What an answer leads to | FOUND BUT STRETCHED | v3, check 13 only checks that the named transition exists and its guard mentions the answer. The report builds a rule of relevance on it, and its own computation never uses `leads_to` |
| What the foundation is for | FOUND BUT STRETCHED (mildly) | Record, end: "the primitives fix which questions must be answered; the stated properties fix the answers". Said of rebuilding one mechanism. The report reads it as a prediction of its result, and does not notice that its first stop (nothing raises a question) goes against the first half |

Six found as used, seven stretched, none missing.

### Baseline items used as established in the body of the report

**Found (16):** the Glossary's Obligation and Goal; v1's "`due` and `discharger` required if and only if the direction is up"; v1's requirement of a pinned case set for calibrated judgment; v3 check 19 (a rule's map is total); the Glossary's and Protocol's Hypothesis; the Protocol's fixed lines for Jev (0.7, 0.3, a person in between); "'no finding' read as 'fine'"; "a thinking mode" among things nobody has tried; position-zoe's pattern ("in such a situation, proceed so"); position-ivy's "partial, fallible reading"; "down to a root (the owner)"; position-hugo's "confirmed by whoever spoke"; v3's "Not in the form, still: a clock"; the words of checks 5 and 7; the per-criterion question of the worked example. Interpretation and Intention (position-zoe) are found and correctly classed Ambiguous.

**Found but stretched (4):**
- *"A discharge or release by the maker of an obligation fails"* (v3). The rule is about obligations. Step 7 applies it to a goal that the report elsewhere insists is not an obligation, and reads `discharger` as "the one who judges it met". In the Glossary the discharger is the one who does the thing owed.
- *"A term is two claims, one of each direction"* (Record). Step 8 carries this over to an utterance. A term's two claims are how a word is used and how it is to be used; an utterance's content and its purpose are a different pair. This is an analogy.
- *"A content is the set of behaviours it allows"* (step 11). Misquoted. Record, D7: "a content has two levels, its written form and, where it has one, the set of behaviours it allows".
- *"The baseline makes the speaker the one who settles what she meant"* (part 5). v1 says the agreement of `form` and `meaning` is "settled by the say-back and a person's recorded word". The report extends that from what the words mean to why she said them.

**Not found (2):**
- *"Each act has one party"* (step 10). No such words. The nearest text points the other way: "Two parties: who acts and for whom" (Record, 20:32).
- *"Decision circuit"*, tagged [EST] in part 6. It is the brief's term. The baseline has `leads_to` and Jev; it has no decision circuit.

---

## 2. Hidden borrowing, step by step

The test for each step: could a reader with only the baseline, and no general knowledge of people, language or decisions, have taken it? Listed are the steps where the answer is no and the step is not marked External where it is taken.

| Step | What is borrowed | How the report tags it |
|---|---|---|
| 3 | Reading "I'm tired" as the formula `tired(F)` with direction down. v1 says this step "is a procedure with support 'calibrated judgment' plus a say-back, and it is recorded as such". No such procedure is recorded. The whole first stop depends on the direction chosen here | [EST]; called a judgment only later, in part 6 |
| 6 | "F claimed no need" is a judgment of what her sentence does. "F's purpose is `not_yet` known" brings in *purpose*, which the baseline has only as `intended` on a procedure, and presupposes a question the same step says nobody asked | Presented as what "the baseline yields on its own" |
| 7 | "F is the judge of whether it worked." This is ordinary sense about who knows her wants. The route given for it (an obligation rule applied to a non-obligation, with `discharger` read as judge) does not hold. See section 6 | [DER] |
| 8 | That words may be said *for* something, and the symbol `serves`. The report admits in part 7, item 8, that without this recollection "step 8 would not have been written" | [DER] at the step |
| 9 | "The form itself refuses the assumption that a communication has exactly one purpose." The refusal comes from the independent yes-or-no variables the reader declared, knowing that wants can coincide. With one variable `purpose : {water, comfort, talk, alone, none}` the same check passes | [DER] |
| 11 | The rule "a question whose answers change no act may be dropped" is the value of information from decision theory. The finding "permission depends on two variables only" is read off the reader's own table, where harm was written with exactly those two variables | [DER, "nobody has stated it"] |
| 12 | "An act that harms in any state not excluded is out" is a safety-first rule of choice. So is the ranking of harm above benefit. The baseline's envelope proves a property someone stated; it does not say how to choose | [DER]; only dominance, one step later, is marked External |
| 14 | That touch, alone among the five acts, needs her grant; that she can withdraw; that the proper move is an offer. These are norms of consent between people. By v1 every act needs `allowed(...)`, and nothing in the baseline says who grants what about a person | [DER]; part 7 lists "unwelcome touch is a harm" and an "Unsure" note |
| 14 | "Read the welcome at the effect." Reached by analogy with the gate's check-then-act fault, not by a rule. The script shows the module was written with a `she-withdraws` rule and a flag for re-reading at the effect, so the answer was built in. The Record lists analogy among the things nobody has tried | [DER]; "the clearest thing the foundations gave me that I had not put in" |
| Part 5 table | "Do not choose; quantify over them", "enough information to act", "when to stop reasoning". All three follow from the borrowed rules of steps 11 and 12 | Derivable |
| 2, 10 (minor) | Parsing the story into three acts of F; knowing that drinking is something she does | [EST], [DER] |

Marked properly as External, and not counted above: the signature's contents (step 1), the goal (step 7), the acts and the effects table (step 10), dominance (step 13), and the eight items of part 7.

One internal inconsistency follows from the borrowing. By the report's own table an "ask" harms in the four states where she wants to be alone, so it is not permitted in every state. An offer of affection is an ask. The headline result "only an offer" therefore fails the report's own test of permission, and the `offer` transition has no guard for it.

---

## 3. Derived or asserted: where the derivation stops

**With nothing supplied,** the last step that follows from a rule the baseline states is step 4: check 5 applied to M's observation ("`intended` mentions only what is read or given"). Step 5 attaches `rests_on`. Step 6 is a finding of absence, and I confirm it: I found no rule in the baseline that turns an assertion by one party into a question, goal or obligation for another.

**With the goal and signature supplied from outside,** two more steps are real applications of stated rules: step 7's check 3 (an up content needs `due` and `discharger`, so the goal cannot be written) and step 9's check 4 (one question for her purpose fails exclusiveness). Step 9 is the last.

**All of these are checks that accept or refuse a record.** None produces an act, a question to ask or an order among acts.

**What carries the report from there to its response:**
1. a goal and an effects table written by the reader (marked External). The table was changed once after its first version gave no ranking: `out-first.txt` shows water meeting a want in 10 states with no inclusion; the changed table gives 12 and the inclusion. The report says so in failed attempt H;
2. two rules of choice the baseline does not state (strike out what may harm; drop questions that change nothing), tagged Derivable;
3. the rule of dominance (marked External);
4. human norms of consent, tagged Derivable;
5. an analogy with the baseline's one worked mechanism.

The exhaustive search uses the baseline's method (search a small module against a property). The module, its transitions and its property are the reader's, and the module searched in the script (state: doing, grant, count of offers) is not the module written in part 4.

---

## 4. The syntax: records checked against the form

The word "scope" does not occur anywhere in the report. v1 makes `scope` a required field of every content and every procedure shape. So no content or procedure in the report is well formed, including R1, which step 3 calls well formed.

**Records the form's checks would refuse**

| Record | Why |
|---|---|
| signature | `face(F)`, `lips(F)` have no kind (v1: "state variables, each of a kind"). The third argument of `allowed` has no kind and takes both `home`, which is declared nowhere, and `F` (check 1) |
| R1 | No `scope`. Check 7 (the maker's authority, "by lookup") cannot run: there is no authority record to look up. The report calls the same check Ambiguous two lines after calling the record well formed |
| R2 | No `scope`, no `inputs`, no `rests_on`. The answers `{yes, no}` are not formulas and carry no statement on exclusiveness and exhaustiveness (check 4). `intended` is a sentence, not a down content, and names nothing in `reads` as a formula, so "passes check 5" is unshown. The dry lips are read and nothing is answered about them |
| R3 | No `due` (check 3; the report flags this), no `scope`, no `meaning`. With `answers_to: world` the form has no judge at all, which contradicts the reading of `discharger: F` as judge |
| R4(c) | `u1` is free and undeclared (check 2). `c` ranges over content records that are never written. No `scope` |
| Q1(c), Q2 | Answers are not formulas; exclusiveness and exhaustiveness are neither discharged nor listed open (check 4). Q2's `leads_to` names `decide_touch` and `leave`, which are defined nowhere, and no guard mentions the answer (check 13) |
| `offer` | The guard has no `allowed(...)`, which v1 requires of every act of a party. `Q2 = not_yet` uses a question as a state variable (check 2) |
| `touch` | No action formula |
| `put_water` | `home` is undeclared |
| module `evening-1` | No `init`, no `transitions`. The invariant "touch happens ⇒ touch_ok(F) at that moment" is not a formula over the module's state. The assumption "F answers or leaves an offer unanswered" is not a formula and is true whatever happens. No checker and result are named (check 20) |
| never written | The transitions wait, say and ask, and every act of F (enter, sit, speak, accept, withdraw), although step 2 tags them [EST] and the search uses them |

**Fields used that the form does not have**
- `maker of the answer` on Q2. v3 dropped exactly this: "Dropped: `who_may_answer`."
- A mark for "hidden from M" (flagged by the report).
- `read_at` on a transition (flagged by the report).
- "Meets a want" and "does harm". They have no symbol in the signature. The whole computation of the permitted set lives in the script, outside the written form, and the report's "algebraic" part does not say so.

The report flags three of these faults itself with `!` and says in gap 17 that it checked by hand and may have erred.

---

## 5. The gaps

The brief asks that a deficiency of the foundations (F) be kept apart from missing domain knowledge (K), a limit of the reader (A) and a missing implementation (I).

**Gaps the report names**

| # | The report's gap | My verdict |
|---|---|---|
| 1 | Nothing raises a goal or question from an event | Agree, F. The strongest finding. The content of the goal is the agent's own input (K); what is missing is any record or rule for a standing "when this, I want that". The Record's own open item D8 ("Where do contents come from?") names the same hole and the report does not cite it |
| 2 | No rule for choosing among permitted acts | Agree it stops the derivation, but reclassify. The baseline declares this as its own boundary: "which outcome is the right one in a given case: only cases, vouched verdicts and a measured rate". It is a stated limit plus missing cases (K), not an oversight |
| 3 | "Up" holds wish, goal and obligation, and all get an obligation's fields | Agree, F. The best gap found by a stated check |
| 4 | Check 5 forbids or fakes inference to a hidden state | Agree there is a gap, F, but it is Missing, not Contradictory. v1 says outright that it does not check "whether a procedure really observes what it reads". What is missing is a record for inferring an unread state from a sign |
| 5 | No "often" rule; no way to combine support | Half. Combining two pieces of support: agree, F. The "often" rule: by design the baseline puts error rates on procedures and their calibration, so what this scenario lacks there is cases (K) |
| 6 | Error rates never joined to a decision to act | Agree, F |
| 7 | An utterance has no record | Agree, F. Missing, not Derivable: the report itself says no rule composes the two contents |
| 8 | The relevance rule is unstated | Reclassify: Missing, with an External source. The baseline has no rule of composition that yields it |
| 9 | `allowed` is yes or no, the authority record can be unknown | Reclassify: mostly A. `allowed(...) : Bool` is an example line in v1; a signature may declare any result kind, and v1 says "a missing value is `unknown`". Not a contradiction |
| 10 | One root of authority; no `read_at` for grants | Split. More than one root, and `read_at` on a grant: agree, F. That touch needs her grant and speech does not: K, and unmarked |
| 11 | No clock | Agree, F; v3 declares it |
| 12 | `support: empirical` needs no field | Agree, F. A real loophole, and R2 uses it |
| 13 | "Hypothesis" is taken | Not a gap of the foundations. A collision of names: position-ivy ("a claim with a check fixed before") and position-zoe give the general notion |
| 14 | No recorded expected response | Agree, F. The Record already has the candidate field, "what would count against it, said beforehand", which the report missed |
| 15, 16 | Which variables and acts exist; cases to calibrate a reading of her | Agree, K |
| 17 | No checker to run | Agree, I and A |

**Gaps the report did not name and should have**

1. **Words to meaning and direction.** The baseline has no derivation for this step, only "a calibrated judgment plus a say-back", and R1 and the first stop both rest on it. It appears in part 6 and not in the gap table. F.
2. **A party acting on its own goal.** If "the maker never discharges" is applied as written, M may not himself bring about what he wants, or F becomes the one who owes it. The form cannot hold a goal its holder acts on. The report read this as a result. F.
3. **What a party may do without a grant.** v1 demands `allowed(...)` for every act and nothing grants M anything, so strictly speaking fetching water and speaking are as unlicensed as touch. The baseline has authority and no notion of plain liberty. The report notes it in one sentence of step 6 and then drops it. F.
4. **The effect of an act on another party cannot be written.** "Meets a want" and "harms" have no place in the form, so the central computation is outside the syntax. F.
5. **Analogy.** The report's one positive result that goes beyond its own table was obtained by carrying the gate's fault across. The Record lists analogy as untried and the report does not count the transfer as a borrowed step. F.
6. **The baseline's own stated tests.** position-zoe says the position is wrong if "judgment only at decisions" cannot be drawn "because interpreting pervades every step". The report's steps 3, 4, 8, 9 and 10 are that evidence, and position-hugo's first test (thinking modes) is met as well. The report does not score its result against either.
7. **What M knows as against what is so.** It is in the list of things that cannot be expressed and is absent from the gap table. F.

---

## 6. The report's best and worst

**The finding that tells the owner most.** Step 6 with gap 1: from a true statement by one party the baseline yields a record and then nothing, because no rule or record turns an event into a question, a goal or a duty for another party. I checked the baseline for such a rule and found none; even the one executable example fires its `raise` rule with no ground. Put beside the Record's surviving statement ("the stated properties fix the answers") it says exactly what is missing: an account of where the properties come from. Gap 3 is the best finding reached by a check the baseline states.

**The least supported claim.** Step 7: "F is the judge of whether it worked, and M's own satisfaction does not count", tagged Derivable. It applies a rule about obligations to a goal the report itself says is not an obligation. It reads `discharger`, the party who does what is owed, as the party who judges. And the record R3 sets `answers_to: world`, under which the form has no judge. The conclusion is ordinary sense given the look of a derivation. A close second is step 14's claim that the read-at-effect result was something "I had not put in": the script puts in both the withdrawal and the flag.
