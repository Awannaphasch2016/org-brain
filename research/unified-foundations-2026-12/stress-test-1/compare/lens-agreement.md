<!-- vocab-lint: ignore-file (a comparison note that quotes the owner's brief, the baseline, four reports and their audits) -->

# Stress test 1, comparison lens: what the agreement between the four reports is worth

**What this file is.** On 23 Dec 2026 the owner of Org Brain set an experiment, called stress test 1. He gave one small scene: a man sits on a sofa, his girlfriend sits down beside him and says "I'm tired", and he sees that she looks tired and that her lips look slightly dry. He asked whether a fitting response can be derived from Org Brain's foundations as they are written down, as against being known already from general knowledge. Four reports were written apart from one another. This file takes one question from section 12 of his instruction: "Whether apparent agreement reflects foundational adequacy or merely shared LLM prior knowledge." It lists every point on which two or more reports agree and says what each agreement is worth as evidence about the foundations.

Written 23 Dec 2026, 22:31 ICT (clock read), by a reader who took no part in the foundations, the reports or the audits.

**Read, whole:** `BRIEF.md` (the owner's instruction), `BASELINE.md`, the fifteen files in `baseline/`, the four reports in `reports/` (`zoe.md`, `hugo.md`, `ivy.md`, `blind-3.md`), `reports/BLIND-READERS.md`, and the eight files in `audits/`. I ran text searches over `baseline/` wherever a claim below says a word or rule is absent.

**Not read:** the three files that were already in `compare/` (`review-hugo.md`, `review-ivy.md`, `review-zoe.md`), the book by another author that `BASELINE.md` excludes, the web, any connector.

**A limit of this file.** I am a language model, as the four writers are. When I say a step "comes from general knowledge", I recognise it with the same general knowledge they have. The parts of this file that do not depend on that are the quotations and the text searches.

## Words used here

- **The brief:** the owner's instruction, `BRIEF.md`.
- **The baseline:** the fifteen files in `baseline/`. In this run they are the only thing that counts as "the foundations" (`BASELINE.md`).
- **The record:** `baseline/record-of-disagreements-and-what-was-settled.md`, the evening's argument among the three platform agents.
- **The written form (v1, v3):** the baseline's proposed syntax, `written-form-v1.md` and `written-form-v3.md`: small typed records with twenty numbered checks that code could run. No checker has been built.
- **Content:** a record of one thing said. Its **direction** is **down** when it is true or false of the world, **up** when the world is supposed to come to fit it. Its **maker** is who said it.
- **Transition, guard:** a transition is a change; its guard is the condition that must hold before it may happen. `allowed(...)` is the symbol the form uses in a guard for "this party has the authority to do this".
- **Module, invariant:** a module is a starting state plus a set of transitions; an invariant is a property claimed of every state the module can reach.
- **The envelope:** the baseline's word for what can be proved to hold whichever way each judgment comes out.
- **`rests_on`, stale:** a record names the records it depends on; it is stale when one of those has been replaced by a later version.
- **Audit:** one auditor's check of one report against the baseline's words. An audit can itself be wrong.
- **Prior knowledge:** what a language model knows from its training, before it reads the baseline.

The three verdicts, as the task sets them:

- **LICENSED:** the baseline's words carry the point.
- **STRETCHED:** the words say less; I say what was added.
- **BORROWED:** general knowledge presented as derived.

## 1. Who wrote what, and what any two writers share

| Report | Writer | Model | Helped to write the baseline? |
|---|---|---|---|
| `zoe.md` | Zoe, a platform agent (a named AI worker that builds and runs Org Brain) | model A | Yes; took part in every argument in the record |
| `hugo.md` | Hugo, a platform agent | model A, the same as Zoe | Yes; wrote his position, the note on proved, checked and measured, and the gate witness |
| `ivy.md` | Ivy, a platform agent | model B | Yes; wrote her position and both versions of the written form |
| `blind-3.md` | blind-3, a reader who had seen none of the earlier work | model B's family (`BLIND-READERS.md` names it "Opus") | No |

Three other blind readers were stopped before writing and are not results (`BLIND-READERS.md`).

**What every pair shares, whatever the model:** the brief, the baseline, and training on much the same human writing. `BLIND-READERS.md` quotes the safeguard notice for "the session's model" as naming "Claude", and names blind-3's model "Opus", which suggests that all four reports come from one maker's models. No file I read says so outright.

**The pairs, from least to most independent:**

1. Zoe and Hugo: one model, both authors, one shared day of conversation. The record itself says of this pair: "That closeness shows that one model, given the same material, says the same thing twice. It does not show the thing is right."
2. Ivy and blind-3: one model family; one is an author and one is not.
3. Zoe or Hugo with Ivy: two models, both authors. The record: "better evidence than Zoe and Hugo agreeing, and still weak".
4. Zoe or Hugo with blind-3: two models, and one of the two is not an author. This is the most independent pair the experiment has.

There is one non-author among four. No report was written by a reader who had the brief without the baseline, and none by a reader who had the baseline without the brief.

## 2. Three questions asked of each agreement

Besides the verdict, I asked of each point:

1. **Is the conclusion already worded in the brief?** If the owner's instruction says it, four readers saying it shows that four readers read the instruction.
2. **Did the reports reach it through the same words of the baseline, or through different ones?**
3. **Do the baseline's literal words point the same way as common sense, or another way?**

Section 5 says why the second and third questions matter.

## 3. Every point on which two or more reports agree

Z is Zoe, H is Hugo, I is Ivy, B3 is blind-3. "All" means all four.

### 3a. Positive points: "the foundations yielded this"

| # | The point | Who | Words of the baseline | Verdict | What the audits found |
|---|---|---|---|---|---|
| A1 | What he sees is written as his reading, apart from the fact about her | All | "An observation is a procedure whose result is caused by the state it reads" (record, 21:38) | LICENSED as a shape. The brief already says "appears tired" and "look slightly dry", so the distinction was handed over | Found by every audit. `zoe.audit-a`: the kind of support, "empirical", is chosen without argument |
| A2 | Her sentence is written as: exact words, maker her, direction down, meaning "she is tired" | All | v1 part 2; v3 `maker` | STRETCHED. v1: "The step from words to formula is a procedure with support "calibrated judgment" plus a say-back, and it is recorded as such". No report records it as such at that step. Added: a reading of English | `zoe.audit-a`, `ivy.audit-a`, `ivy.audit-b`, `blind-3.audit`, `hugo.audit-b` |
| A3 | One question, "what does she want?", fails because wants can coincide; it becomes one yes-or-no question per want | All | v1 part 3: "The question carries two proof obligations: the answers are mutually exclusive, and together they are exhaustive" | The demand to state it: LICENSED. That wants coincide: BORROWED, and worded in the brief ("Communication can serve multiple purposes simultaneously"). "The form refuses": STRETCHED, since check 4 lets a failure be "listed as open" | `zoe.audit-a`, `zoe.audit-b`, `hugo.audit-a`, `hugo.audit-b`; `blind-3.audit`: with one variable per person the same check passes |
| A4 | The list of readings cannot be shown complete, and that stays on the record | Z, I, B3; H in his part 8 | v1: "Otherwise they are recorded as open obligations, never silently assumed" | LICENSED for the single question. Lost after A3: each yes-or-no question is complete by itself, and the form has no record that says "these are all the questions" | `zoe.audit-a` calls it the one result the brief did not word in advance, and shows the repair erases it; `zoe.audit-b` and `hugo.audit-a` agree |
| A5 | His reading of why she spoke is his own statement, which can be wrong, kept apart from what she said | H, I, B3 | v3: every content has a `maker`. `position-zoe.md`: "by the interpreter: "I read this as that". It can be wrong" | LICENSED in this weak form. Ivy's strong form, "Check 7 of v3 refuses it", is STRETCHED: check 7 looks up an authority and does not test who made a content | `ivy.audit-a` and `ivy.audit-b` both name this the last step that follows from a rule the baseline states |
| A6 | Touching her must be an offer she can decline | All | See 4.1 | STRETCHED: the question is LICENSED, the answer is BORROWED | See 4.1 |
| A7 | An act can be chosen that is acceptable under every reading still open, without settling which is right | All | See 4.2 | The check is LICENSED on conditions; the rule of choice is STRETCHED; the content is BORROWED | See 4.2 |
| A8 | Only she can say whether the response served | All | See 4.3 | "Not he alone": LICENSED. "She", and "only she": BORROWED | See 4.3 |
| A9 | The response has the shape: attempted, allowed or refused, effect pending, confirmed or failed | All | Record, 20:32: Zoe "reads items 2 and 3 of the gate together as the shape of anything done", then "Nothing adopted" | STRETCHED. One reader's reading of one software gate is used as a settled rule, and the form has no record for an attempt or an effect | `zoe.audit-b`, `hugo.audit-a`, `hugo.audit-b`, `ivy.audit-a`, `ivy.audit-b` |
| A10 | Her welcome must be read again when the act happens | H, B3 | v3 check 11: "`blocks: [(transition T, read_at)]` with read_at ∈ {decision, effect, both}"; `witness-gate-in-maude.md`, "CHECK, THEN ACT" | STRETCHED. The field belongs to a blocking obligation. Both put it on a permission; blind-3 says itself the form has no such field there. The carrying over is by likeness, and the record lists "an analogy" among "the three things nobody has tried" | `hugo.audit-a`, `hugo.audit-b`; `blind-3.audit`: its script was written with her withdrawal and the re-reading flag built in |
| A11 | A property can be shown to hold whichever way things go ("no touch without her welcome") | H, I, B3 | `note-proved-checked-measured.md`, part (ii); v3 check 20 | The method: LICENSED. The property: BORROWED (Ivy marks the norm External). "Proved": STRETCHED for Hugo and Ivy, who ran nothing | `ivy.audit-a`: it holds "because the author left the offending act out"; `hugo.audit-b`: no variable stands for what she wants |
| A12 | A later correction supersedes, and what rested on the corrected record goes stale | All | v3 checks 8 and 9 | LICENSED for a corrected record. STRETCHED where a new contrary case is said to make an older belief stale (Z, H) | `zoe.audit-b`, `hugo.audit-a`, `hugo.audit-b`. blind-3 kept to the rule as written |
| A13 | What is missing shows as an unfilled field or an unknown guard | All | The required fields of v1 and v3; glossary, Unknown | LICENSED. The stronger rule in H (as a proposal) and B3 (as derived), "a question matters when its answer changes which acts are permitted", is BORROWED | `blind-3.audit` names it the value of information, from decision theory |
| A14 | A small yes-or-no judge with fixed lines could answer "does she want X?" | All | Protocol, "The judge": "yes at 0.7 or above, no at 0.3 or below, in between goes to a person" | LICENSED as a thing that exists for judging experiment cases. All four add that nothing could calibrate it here | Agreed |
| A15 | Code can do the checks, the search and the staleness; reading the words, listing candidates and saying what is acceptable need judgment | All | The note, parts (i) to (iii) | LICENSED. The brief asks for this division in its section 7 | Agreed |

### 3b. Negative points: "the foundations cannot do this"

| # | The point | Who | Words of the baseline | Verdict | What the audits found |
|---|---|---|---|---|---|
| B1 | The response is not derived. The foundations record and constrain; they do not produce an act | All | Record, 21:46: "the primitives fix which questions must be answered; the stated properties fix the answers". The note, part (iii): "which outcome is the right one in a given case: still only cases, vouched verdicts and a measured rate" | LICENSED | All seven audits of a report confirm it. Three (`zoe.audit-a`, `hugo.audit-a`, `blind-3.audit`) put the last derived step earlier than the report does |
| B2 | Nothing produces the kinds, the candidate readings or the candidate acts | All | v1: a signature is declared. Record, D8: "Where do contents come from?" | LICENSED as an absence. "Already open as D8" is STRETCHED: the record later calls D8 "answered by Hugo" with another answer | `zoe.audit-a`, `hugo.audit-b`. Several: partly by design (a judgment plus a say-back), partly knowledge about people |
| B3 | No better or worse: no cost, value or preference. So there is no choice among permitted acts, and "asking costs more than acting" cannot be written | All | The note, part (iii). My search found no "prefer", "harm" or "worst" in the baseline | LICENSED as an absence. "At all" and "anywhere" are too strong | `zoe.audit-a`, `ivy.audit-a`, `hugo.audit-b`: the baseline has a spend cap, an "Efficiency" aspect, goals, and "That trade is the real content of the rule the owner has to give" |
| B4 | No likelihood of a reading, and no rule for joining two supports | All | v1: "Probabilities inside formulas. Error rates and base rates belong to procedures" | LICENSED. The baseline keeps it out on purpose | Likelihood exists for procedures. What is missing is joining it to an act, and cases about her |
| B5 | No account of why a thing is said, or of how the setting changes what words mean | All | The note: "Nothing I read gives meaning to a sentence in ordinary language; somebody writes the syntax and the rules" | LICENSED as an absence. The names the reports give the gap (implicature, indirect request) are BORROWED | Agreed, as a gap of the general foundations |
| B6 | Nothing says what to think about next | All | Record: "the three things nobody has tried (an analogy, a thinking mode, a quantity over time)" | LICENSED. The baseline says so itself | Agreed |
| B7 | No clock: "two hours later" cannot be written | All | v3: "Not in the form, still: a clock" | LICENSED. The baseline says so itself | Agreed |
| B8 | No rule between two parties of equal standing | All | `position-ivy.md`: authority runs "down to a root (the owner)" | LICENSED in that narrow form. "No rule" is too strong | `org-brain-knowledge-README.md` has an order of precedence and "A conflict is escalated to the owner". The gap is two parties with no root above them |
| B9 | A standing wish cannot be written, because an upward content must have a due point and a discharger | Z, H, B3. Ivy writes such a goal and does not notice | v1: "`due` and `discharger` (a kind): required if and only if the direction is up" | LICENSED, by a numbered check (check 3) | `zoe.audit-a`, `zoe.audit-b`: sharper than stated. The glossary's Goal has no due point, so two baseline files disagree |
| B10 | Why he responds at all is brought in from outside | Z, H, B3. Ivy credits the baseline: "The baseline makes my goal a content of mine" | Glossary, Obligation: "done by someone other than the one who claimed it is needed". She claimed nothing | LICENSED as an absence | `ivy.audit-a`, `ivy.audit-b`. `blind-3.audit` names blind-3's version as the finding that tells the owner most |
| B11 | When no harmless act exists, or when asking is itself the burden, the foundations have nothing to say | All | Follows from B3. The variation is the brief's own (section 10) | LICENSED as a consequence of B3. Hugo's "under uncertainty it always says "ask"" is STRETCHED: the source is one line about one judge of experiment cases | `hugo.audit-a`, `hugo.audit-b`. `zoe.audit-b`: it already holds in the original scene |
| B12 | That dry lips have to do with water is knowledge about bodies | All | Nothing, and nothing should be there | LICENSED | Agreed |
| B13 | A person's authority over what is done to her, and over her own wants, is not in the baseline | H (his improvement 3), I (step 7, marked External), B3 (gap 10) | `position-ivy.md`: "down to a root (the owner)". My search found no "consent", "welcome" or "decline" anywhere in the baseline | LICENSED as an absence | All seven audits name it. The same three reports also class A6 or A8 as derived, which needs this authority |

## 4. The three claims that several reports make

### 4.1 An act that touches another person must be an offer she can decline

**What the reports say.**

- Zoe, step 7 (`zoe.md`): "Who may allow it? She may." Then: "No defaults: unknown is not yes. So the form **refuses** "assume it is welcome" and leaves two ways: put the question to her, or make an offer she can decline." And: "I count this as the one place where the foundations produced a conclusion I did not put in."
- Hugo, step 7 (`hugo.md`): "Touching G is an act whose scope is G; the party with authority over that scope is G." And: "This is a derivation and not a paraphrase".
- Ivy, step 7 (`ivy.md`): "Derivable, and the strongest derivation in this report." She puts the permission after the act, as a confirmation, and marks the norm itself: "that touching another person needs her uptake. This is a norm of consent, from ordinary ethics, not from the baseline".
- blind-3, step 14 (`blind-3.md`): "An act needs `allowed(M, touch, F)`. F has recorded no grant, so touch is not available. What is available is an *offer*". Tagged as derivable.

**What the baseline says.**

- v1, part 5: a transition has "a guard (a formula that must mention `allowed(...)` when the transition is an act of a party)".
- `four-records-worked-example.md` glosses that symbol: "authority, a lookup".
- `position-ivy.md` on where authority comes from: "It is itself created by declarations, down to a root (the owner)."
- Glossary, Authority record: "Every allowed action names the authority record that allowed it". Glossary, Unknown: "never replaced by a guess such as approved, running, ok or 0".
- Glossary, Acted-for record: "on what authority (their own right or a grant)". This is the only phrase I found that names an authority nobody granted. It does not say what falls under a person's own right.
- v3, check 18, allows a procedure "`default: {answer, reason}` or none". No report mentions it.
- The brief, section 2, already has the wording: "offer her affection, assuming it is welcome".

**What the words carry.** Two things. Every act of a party must have a guard that names a permission, so the question "by whose leave?" cannot be skipped. And a permission that nobody recorded is not to be shown as a yes.

**What was added.**

1. That she is the one who gives leave for what is done to her.
2. That touch needs leave while fetching water, speaking and offering do not. v1 puts the guard on every act of a party alike.
3. That an offer or a question is itself free and needs no leave. Three reports withdraw this in their own variations: "even an offer costs her something" (`zoe.md`, part 8); "the offers themselves are the intrusion" (`hugo.md`, part 8); asking harms in four of twenty states (`blind-3.md`, part 6).
4. That her declining leaves things as they were. The nearest words, "recorded, nothing else changes", describe one rule in Hugo's model of one software gate (`witness-gate-in-maude.md`), where a refusal means the actor lacks authority.

**Exactly what is missing for the baseline to carry it.**

1. A second origin of authority: that a party holds authority, by nobody's grant, over acts whose effect falls on its own body or state.
2. A test for which acts fall under another party's say and which are at the actor's own liberty. Without it the guard rule stops every act alike. blind-3 writes that consequence in one sentence and then sets it aside: "Since no grant has been recorded, no act towards her is shown to be allowed either."
3. A record for an offer: a question put to another party with what each answer leads to, a rule that putting it is itself permitted, and a field for an effect that waits on the other party.
4. A value for "permission not known" and a rule for what a guard does with it, and one answer between v1 ("never picks a default") and v3 (a default is allowed if declared with a reason).

**Verdict.** STRETCHED. The question is LICENSED; the answer, "she, for touch, through an offer", is BORROWED from ordinary knowledge about people and was worded in the brief.

**The audits.** All seven say her authority over herself is not in the baseline. `zoe.audit-a`: "What the foundations produce is a blanket stop. Turning the blanket stop into a consent rule about one act, with two polite ways round it, is the author's." `zoe.audit-b`: "the foundations asked the question, and the author answered it." `hugo.audit-b`: "The words "consent" and "welcome" occur nowhere in the baseline." My search agrees.

**Who agrees, and how independent they are.** All four. The two on one model, Zoe and Hugo, are the two who call this the foundations' own product in the strongest words. Ivy, on the other model, marks the norm as External at the step. blind-3 derives it and then doubts the ground: "each person seems to be the root for themselves, and two roots are nowhere discussed" (`blind-3.md`, part 7). So the four agree on the conclusion and disagree on its class, and the audits side with Ivy's marking.

### 4.2 An act can be chosen that is acceptable under every reading still open

**What the reports say.**

- Zoe, step 6: "Choose an act whose result is acceptable under every candidate reading that is still open." She gets it from the baseline's division "with the unknown being her wish instead of a judge's answer", and says it "falls out of the foundations' central division without adding anything". She also writes "This is the brief's own conjecture", and in part 11: "Whether step 6's rule is a discovery about the foundations or something I already believed and found a way to write."
- Hugo, step 7: "Turn it round: treat G's unknown want as the undeclared choice, and ask which of M's transitions keep every invariant under every answer." He also proposes the same rule as something to add (improvement 4, "A rule for acting under an unsettled question").
- Ivy, step 9: "robust(a) ≜ ∀ h ∈ answers(q_need) : acceptable(a, h)", with "`acceptable(a, h)` is not in the baseline." Her route is another sentence: "the baseline's "no true guard → unknown, never a default" (v1), lifted from one guard to a set of hypotheses."
- blind-3, step 12: "Here the envelope is used to choose an act instead of to prove a property." And in its failed attempt G: "Doing nothing always passes. A guarantee over all outcomes gives limits, not a choice."

All four say in their own words that they are putting a sentence of the baseline to a new use: "instead of a judge's answer", "Turn it round", "lifted", "instead of to prove a property".

**What the baseline says** (`note-proved-checked-measured.md`, written by Hugo).

- "A judgment whose possible outcomes are declared ... can sit INSIDE an executable semantics as a non-deterministic step. The semantics then cannot say which outcome comes, but it can say, and prove, what holds WHATEVER outcome comes".
- "which properties of the workflow hold for EVERY decision, and so need no experiment at all".
- Part (iii): "which outcome is the right one in a given case: still only cases, vouched verdicts and a measured rate."
- What would show the note wrong: "our own gate turning out to have outcomes that cannot be declared ahead."

The brief, section 6, has the idea: "An action can satisfy an intention that has not been fully identified", and an act that serves "several plausible intentions simultaneously without requiring the agent to determine which intention is correct".

**What the words carry.** A conditional. If someone states a property, declares the possible readings, and says what each act does under each reading, then whether an act keeps the property under every declared reading can be checked without knowing which reading is true. For that property the reading need not be settled: this is the note's "and so need no experiment at all".

**Where I part from the audits.** `zoe.audit-a` and `zoe.audit-b` count the move from a judge's answer to her hidden wish as an analogy and a main fault. I think it is the smallest stretch of the five below. Hugo's gate witness already ranges over events that are nobody's judgment, such as a due point passing and an effect failing, "over all 170 states and every order of every party's choices" (`witness-gate-in-maude.md`). A hidden wish can be written the same way.

**What was added.**

1. The step from "this can be shown to hold" to "so choose it". The note is about proving a property of a mechanism. On choosing it says only part (iii).
2. The property. Zoe: "What "acceptable" and "worse" mean is not derivable." Ivy: the table is "External". blind-3: the effects table is "mine".
3. A closed list of readings. Every report says its list is open or supplied (A4, B2). The rule then covers "every reading I listed". The note names outcomes that cannot be declared ahead as the thing that would show it wrong.
4. That such an act exists. All four withdraw this in a variation (B11).
5. A treatment of doing nothing, which passes any "no harm" test.

**Exactly what is missing for the baseline to carry it.**

1. A stated property of what is acceptable to her, given by someone entitled to give it. The baseline's own sentence is that "the stated properties fix the answers".
2. A place in the form for what an act does to another party under each reading. `blind-3.audit`: "meets a want" and "does harm" have "no symbol in the signature".
3. A rule that goes from "holds under every outcome" to "may be done", and that says what follows when several acts pass, when none passes, and when only doing nothing passes. That is a rule of choice.
4. A way to close the list of readings, or to bound it.
5. A way to mark a state as hidden from one party.

**Verdict.** In two parts. That an act's fit under every declared reading can be checked, and that for this the reading need not be settled: LICENSED, on three inputs that every report marks as supplied from outside. That this yields a choice of response: STRETCHED, by a cautious rule of choice from decision theory, which the brief also hands over. The content of "acceptable" is BORROWED and all four say so.

**The audits.** `zoe.audit-a` gives five reasons a reader with only the baseline could not take the step. `zoe.audit-b`: "As worded, sitting still satisfies it." `hugo.audit-b`: "`stay` is always safe, so the set is never empty". `ivy.audit-b`: Ivy's worked result contradicts her own table. `blind-3.audit`: the rule that an act which may harm is out "is a safety-first rule of choice".

**Who agrees, and how independent they are.** All four, across both models, with one non-author. Hugo wrote the sentence the route runs through. The brief words the conclusion, so the agreement cannot separate the baseline from the instruction.

### 4.3 Only she can say whether the response served

**What the reports say, and the baseline sentence each one cites.**

| Report | Its words | The baseline sentence it cites |
|---|---|---|
| Zoe, step 8 | "ends, as the baseline says, in a person's word: hers" | The asker's word |
| Ivy, step 6 | "the only party with authority to give the verdict on q_need is her" | The asker's word, and the glossary's known verdict |
| Hugo, step 10 | "she is the only party with the authority to give it, since a reading of her "can be wrong, and the speaker can settle it"" | A row of Zoe's first position |
| blind-3, step 7 | "F is the judge of whether it worked, and M's own satisfaction does not count" | v3: "A discharge or release by the maker of an obligation fails" |

Four reports reach one conclusion through four sentences of the baseline, and only Zoe and Ivy share one of them.

**What those sentences say.**

- Record, 21:37: "whether a check answers the question asked bottoms out in the asker's recorded word". The one who asks "did my response serve?" is the man. Ivy writes her own question "(maker: me)".
- Glossary, Known verdict: "as confirmed by a **rater** allowed to confirm it: the owner, or a person the owner gave the `known_verdict_confirmer` role".
- `position-zoe.md`: "It can be wrong, and the speaker can settle it by the third force". Hugo's quotation stops before the last four words. The record gave the third force up: "no force is left". The row is about what words mean, and says nothing of whether an act served. Hugo flags the weakness himself (part 7, item 6).
- The v3 rule is about obligations, and a discharger is the one who does what is owed. blind-3 applies it to a goal it has just said is not an obligation.

**What the words do carry.** That his own impression is not enough. Several texts in force say the doer is not the judge of his own work:

- Glossary, Stop reason: "only "verified", given by a judge other than the run itself, means the work is done."
- Glossary, Obligation: "The claimant never discharges its own obligation".
- `org-brain-knowledge-README.md`: "An agent proposes a change in a pull request. It never approves its own change."
- `four-records-worked-example.md`: "the verdict is a rater's verdict, not a known verdict. The `authority` field shows that at once."

Each is written for runs, obligations or changes, so applying them to a person's response widens their scope. The pattern is consistent across them.

**Exactly what is missing for the baseline to carry it.**

1. The same origin of authority as in 4.1: that a party has the last word on its own states and wants. The baseline's authority starts from the owner, and its nearest sentences name the asker, who is the man.
2. A rule that says who judges whether a wanted state of a person has come about. In v3 an upward content has the field `answers_to`, whose value is `world` or a named record. With `world` the form names no judge.
3. Grounds for "only". Nothing in the baseline sets her word above what he observes, and the brief asks the opposite question: "A communicating entity may not fully understand its own intention." Ivy's own example shows the difficulty ("I never wanted water, I was being polite"), and blind-3 notes that under this reading "a speaker who is wrong about herself cannot be written".

**Verdict.** "Someone other than him must judge": LICENSED, by widening four statements in force. "That someone is she": BORROWED. "Only she": BORROWED, and at odds with a question the brief itself raises.

**The audits.** `ivy.audit-a`: "By the baseline's own sentence the matter bottoms out in his word, which is the opposite of what the report takes from it." `zoe.audit-b`: the report "moves the last word to her without saying so". `hugo.audit-a` and `hugo.audit-b`: the quotation is cut before the abandoned words. `blind-3.audit` names this blind-3's least supported claim: "ordinary sense given the look of a derivation".

**Who agrees, and how independent they are.** All four. This is the one of the three claims that the brief does not word, so the instruction does not explain the agreement. That leaves the baseline or prior knowledge. The baseline's words point elsewhere. blind-3 wrote none of the baseline and still reached the same conclusion, so it did not come from an author's memory of what the text was meant to say. What remains is knowledge about people that all four models hold.

## 5. Two patterns across the agreements

### 5.1 One conclusion, several routes

Observed: on claim 4.3 the four reports cite three different sentences for one conclusion. On claim 4.1 three reports go through the guard and Ivy goes through the effect. On claim 4.2 three go through Hugo's note and Ivy goes through v1's rule about a question with no true answer. In each case the audits find that the cited sentence says less than the conclusion, or names someone else.

What I make of it: if the baseline's words carried a conclusion, readers working apart would tend to arrive at the same words. Where the conclusion is fixed and the citations vary, the conclusion came first and a route was found for it. The opposite pattern is in A3 and B9: four reports, and then three, cite the same numbered check and it rejects the same record.

### 5.2 Where the baseline's words and common sense part, the reports go with common sense

Observed: there are eight places in this scene where the baseline's literal words point one way and ordinary sense another.

| # | The baseline's words, read literally | Ordinary sense | What the reports did |
|---|---|---|---|
| 1 | Authority runs "down to a root (the owner)" (`position-ivy.md`). In the brief the owner is the man: "Imagine that I am sitting on a sofa" (`hugo.audit-a` reads it so too). In a home with no authority records, the other literal reading is that nobody holds it | She decides what is done to her | All four give it to her |
| 2 | Construct validity ends in "the asker's recorded word" (record). He is the asker | Her word counts | Z, I: hers |
| 3 | A known verdict is confirmed by "the owner, or a person the owner gave the `known_verdict_confirmer` role" (glossary) | She knows best what she needs | H, I: hers |
| 4 | A guard "must mention `allowed(...)` when the transition is an act of a party" (v1): every act | Only touch needs leave | All four treat touch as needing her leave and his other acts as his own to do. B3 notes the wider result once and sets it aside |
| 5 | v3 check 18 allows a declared default with a reason | Never assume she welcomes it | Z and I cite v1's older rule. No report mentions check 18, though Ivy wrote v3 |
| 6 | A record is stale when what it rests on "has a later version superseding the one named" (v3) | A contrary evening changes what he believes | Z, H: a contrary case makes the belief stale. B3 keeps to the rule |
| 7 | A procedure's "`intended` mentions only what is read or given" (v3, check 5) | A look tells you she is tired | H writes a look at her face that is meant to establish "tired". B3 applies the check and reports that the honest record is ill formed |
| 8 | "A discharge or release by the maker of an obligation fails" (v3) | A person can meet his own aim | H makes the man both maker and discharger of his care. B3 applies the rule as written |

What I make of it: a reader who derives from a text follows the text into an odd result and reports it. A reader who knows the answer follows the answer and cites the text. In rows 1 to 6 at least half of the reports do the second; in rows 7 and 8 Hugo does. blind-3, the one reader with no part in the baseline, does the first in rows 6, 7 and 8 and in one sentence of row 4, and its findings on check 5 and on what staleness does not cover come from there. This is evidence from inside the experiment, and it tells against the three claims having been derived.

## 6. What kind of evidence would show that the foundations did the work, and whether there is any here

| Kind of evidence | Why it would count | Is it in this experiment? |
|---|---|---|
| **a. A surprise set against a prediction written beforehand.** The reader writes what it expects, derives, and gets something else that the brief did not word | The baseline uses this test on itself: the rebuild test had three predictions written before the result, and Hugo then wrote "MY CLAIM BEHIND THE PREDICTION WAS WRONG" (`witness-rebuild-compared.md`). Zoe's first position: "if nothing can be derived from it that was not obvious without it, it has not earned its place" | One prediction was written beforehand, by Ivy, an author: an envelope and no response. It held. Each report names something it says the foundations produced unprompted (Zoe: "a conclusion I did not put in"; Hugo: "the one place the baseline *generated* a step"; Ivy: "not obvious to me before writing them down"; blind-3: "that I had not put in"). These are reported afterwards, and the audits find each one worded in the brief, carried over by likeness, or built into the reader's own setup |
| **b. One route.** Readers apart cite the same numbered check, and it does the same thing to the same kind of record | The check can be named and re-run by anyone | Yes, twice: check 4 on the single question (A3, four reports) and check 3 on a wish with no due point (B9, three reports, one of them the non-author). Both are refusals of a record |
| **c. The text against common sense.** Where the two part, the reader follows the text | Prior knowledge cannot explain a result it would not have produced | Eight such places (5.2). Most reports follow common sense. blind-3 follows the text in three |
| **d. A reader with the brief and no baseline** | If that reader writes the same three claims, the baseline added nothing to them | No. Every reader had the baseline |
| **e. A changed baseline.** Alter one rule, for instance who the root of authority is, and see whether the conclusions move | Conclusions that track the text come from the text | No |
| **f. A scene where common sense gives no answer, or a wrong one** | The protocol in force says of test cases: "A case every arm passes, or every arm fails, cannot separate them" | No. Hugo: "I knew a sensible response before I started, as any language model does." For the positive claims this scene is such a case |
| **g. Carrying out by code,** which knows nothing about people | What code produces from the records alone is the foundations' work | Almost none. No checker exists for the form. blind-3 ran a script of about sixty lines, and its auditor re-ran it with the same output. It shows that a permitted set follows from a table of effects. The table was the reader's, and was changed once before the ranking appeared (`blind-3.md`, failed attempt H) |

**The answer.** The experiment contains evidence that the foundations did three kinds of work: numbered checks rejected records that several readers tried to write (b); the absences in 3b can be confirmed by anyone who searches the text; and a supplied table yields a permitted set by code (g). For the three positive claims in section 4 it contains no evidence of kinds a, d, e or f, and the tests of kinds b and c, applied to those claims, tell against them.

## 7. What I make of it

Everything above this line that is not marked "what I make of it" is observation: quotations, counts and searches. What follows is my reading.

1. **The agreement on the three claims is worth little as evidence about the foundations.** Two of the three are worded in the brief. All three are common knowledge about people and about cautious choice. The reports reach them by different sentences, the literal text points elsewhere on two, and the one reader who wrote none of the baseline reaches all three as well.

2. **Each claim has a kernel that the baseline does carry, and the kernel is a question.** Who permits this act? What holds whichever way this goes? Who gave this verdict, and on what authority? Four readers were stopped at the same three questions and answered them from what they know about people. This matches the one sentence in the record that has survived a test, with the readers' knowledge standing where the "stated properties" should be. I cannot tell whether the form made them ask or whether they would have asked anyway; evidence of kind d would settle it.

3. **The negative agreement is worth more than the positive.** Prior knowledge works against it: a model that knows the answer tends to fill a gap without seeing it, and the audits show that happening. The absences can be checked in the text. The audits, by readers who wrote none of it, confirm the headline, and three of them move the stopping point earlier. Two cautions. B6 and B7 are gaps the baseline declares itself, so agreeing on them shows only that four readers read the same sentence. And the brief asks for insufficiencies, and its own headings (information, hypotheses, decision, evaluation) follow the textbook division of practical reasoning, so the list of gaps may owe its shape to the instruction and to shared training.

4. **One absence sits under two of the three claims.** Claims 4.1 and 4.3 both need authority that starts in the person and comes from no grant. Hugo proposes it as an addition, Ivy marks it External, blind-3 lists it as a gap, and all seven audits name it. Both models and both kinds of reader arrive at it, and a text search confirms it. I rate it the best-supported single finding in the set.

5. **Minority views that the majority should not outvote.**
   - blind-3 puts the first stop where nothing turns her statement into a goal or a question for him. The three authors put it at the passage from her words to their purpose, which is where the brief's section 5 begins. blind-3's stop is earlier, and it is stated in the baseline's own terms.
   - blind-3: a guarantee over all outcomes "gives limits, not a choice", because doing nothing always passes. Two audits make the same point against Zoe and Hugo.
   - Ivy: the consent norm is External. The audits side with her against the two reports on one model.
   - blind-3: check 5 makes it impossible to write honestly that a look at her face establishes that she is tired.
   - Zoe, against herself: step 6 may be "something I already believed and found a way to write".
   - Ivy: "never a default" suits a record and fails for someone who must act, since doing nothing is an act. Hugo and blind-3 say something close in other words: the baseline was built for settings where the goal, the moves and the question are handed over.

## 8. The agreements in order of what they are worth as evidence about the foundations

Most first.

1. **B9, a standing wish cannot be written.** One numbered check, three reports including the non-author, not worded in the brief, sharpened by two audits.
2. **B1, the response is not derived.** All four reports and all seven audits; the baseline's own sentence predicts it; prior knowledge works against it.
3. **B13, authority has no origin in the person.** Three reports and seven audits, both models, confirmed by search. It undoes the "derived" label on A6 and A8.
4. **B10 and B2, nothing raises a goal or produces a candidate.** Absences that can be checked.
5. **B3, no better or worse.** An absence that can be checked, once "at all" is corrected.
6. **A3 with A4, the form made all four state whether the answers exclude one another and whether they are complete.** One check, four reports. The answers came from knowledge of people, and the repair for the first erases the second.
7. **A5, his reading of her is his own statement.** The words carry the weak form, and two audits place the last derived step here.
8. **A10, read her welcome again at the act.** Two models, one non-author, not in the brief, traceable to one worked example. It was carried over by likeness and was built into the script that confirmed it.
9. **A7, acceptable under every reading.** The check is carried on three supplied inputs; the choice is not carried; the brief words the conclusion.
10. **A6, an offer she can decline.** The question is carried; the answer is borrowed; the brief words the conclusion.
11. **A8, only she can say.** The baseline's nearest sentences name the man or the owner, and four reports cite three different sentences for it.
12. **B6, B7, A1, A15.** The baseline declares the first two and the brief hands over the last two, so agreement on them shows nothing either way.
