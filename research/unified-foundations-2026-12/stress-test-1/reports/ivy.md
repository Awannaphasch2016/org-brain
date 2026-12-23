<!-- vocab-lint: ignore-file (a stress-test report that quotes the owner and the baseline) -->

# Stress test 1: Ivy's report

Written by Ivy, 23 Dec 2026, from 21:58 ICT by the clock. Alone: I read no other investigator's report or notes on this scenario, and wrote to nobody about it. Baseline: `stress-test-1/baseline/` at commit 8088d5fb, read for this run. Three of its files are mine (`position-ivy.md`, `written-form-v1.md`, `written-form-v3.md`) and two are worked examples I took part in. **That is a bias to declare:** I know the foundations from the inside, and I am testing work I wrote.

**Conventions.**
- **Quotations:** every claim marked **Established** quotes the baseline file and its words.
- **External:** marks every step that uses what I know about people, language or decisions from outside the baseline. Where it matters, the note says where that knowledge comes from.
- **Records:** formal records are written in the form of `written-form-v1.md` and `written-form-v3.md` (cited as v1 and v3). Their formulas are in the TLA+ expression subset that v1 names.

---

## 1. My understanding and formal formulation of the problem

**The question as I take it.** Given:
- a speaker (her) who sits down and says "I'm tired";
- two observations by the hearer (me): she appears tired, and her lips look slightly dry;

can the baseline DERIVE a response, or at least derive what any acceptable response must satisfy, without my supplying the reasoning from my own knowledge of people?

**My framing, before I begin, so it can be attacked.** I read the baseline as a theory of reliance:
- **what is the case;**
- **what is said, by whom;**
- **what is made so, by whom with authority;**
- **how one layer may support another, through checks with named support.**

It says of itself that the right answer of a judgment is not something it derives: "(iii) which outcome is the right one in a given case: still only cases, vouched verdicts and a measured rate" (`note-proved-checked-measured.md`).

So my prediction, written before deriving: **the baseline can derive the ENVELOPE of an acceptable response** (what must hold whatever is chosen, and what kind of support each step has), **but not the RESPONSE.** The test is whether that prediction is too pessimistic or too generous.

### The formal setting

```
signature home-1 v1
  kinds:
    Party = {me, her}                                   sameness: same person
    Act   = {stay, ask_what_she_needs, fetch_water, offer_water,
             offer_affection, acknowledge, leave_alone, talk}   -- the declared ways (External: chosen by me)
    Need  = {rest, water, company, solitude, to_be_heard, none}   -- answers to "what would serve her" (External)
  state:
    her_appearance : {tired, not_tired, unknown}      -- read by an observation
    her_lips       : {dry, not_dry, unknown}          -- read by an observation
    water_here     : Bool
    welcome(a)     : {yes, no, unknown}  for a ∈ Act  -- whether she welcomes act a; only she can settle it
  symbols:
    allowed(p, a, scope) : Bool                        -- authority (Established, see 2)
```

**The utterance is a content with a maker:**
```
content u1
  form: "I'm tired."
  maker: her
  direction: down
  meaning: her_tired = true        -- its literal content; a separate state variable her_tired, which nobody observes directly
  scope: this evening, this room
```

**The observations are procedures with results:**
```
procedure look   reads: [her_appearance, her_lips]   runner: me   support: empirical (an observation)
  result o1: her_appearance = tired      result o2: her_lips = dry
```

**What the problem asks for:**
- a transition (or a module of transitions) chosen by me, from the declared `Act`;
- a criterion for whether it served its purpose.

---

## 2. The foundational concepts relied on, with sources

| Concept | Class | Source and words |
|---|---|---|
| Content with a written form and a direction | Established | `record-of-disagreements…`, D7: "a content has two levels, its written form and, where it has one, the set of behaviours it allows"; D1: "A claim has one of two directions." |
| Maker of a content, with an authority check | Established | v3: "`maker` … the maker had the authority the content needs, by lookup." |
| Observation | Established | record, D4/D5/D10: "An observation is a procedure whose result is caused by the state it reads." |
| Procedure with a declared shape | Established | record: "procedure is the primitive, with its declared shape (what it reads, what it may answer, what it is meant to establish, its scope, who runs it)." |
| Question, and a case as a state plus a question | Established (candidate) | record, D8: "'A case is a state plus a question', and a question divides the states into its possible answers." It is on the candidate list, "not adopted". |
| Result type including unknown; no default | Established | v1: "The result type of anything that answers a question is its answers plus `unknown`. Dijkstra's `if fi` with no true guard aborts; our version answers `unknown` and never picks a default." v3 splits unknown: "result type = answers + `refused` + `not_yet`". Glossary, Unknown: "never replaced by a guess". |
| Decision as a transition with declared ways, chosen by judgment | Established | record, D2: "a decision is then a transition of that kind whose way is chosen by a party's judgment, recorded with what stood behind the choice." |
| Declaring as a guarded transition, with authority as the guard | Established | record, D1: "Declaring is a guarded transition whose guard is authority; authority is primitive." |
| The shape of anything done | Established | record (Hugo's tests): "attempted, allowed or refused, effect pending, effect confirmed or failed." |
| The envelope round a judgment | Established | `note-proved-checked-measured.md`: "(ii) the envelope round each judgment, meaning its declared outcomes and what each can lead to: ALSO executable and provable"; "(iii) which outcome is the right one … only cases, vouched verdicts and a measured rate." |
| Module, invariants, assumptions and fairness | Established | v3: "`module` … `init`, `transitions`, `invariants`, `assumptions` … Every assumption is marked `fairness` or `environment`." |
| Dependence and supersession | Established | v3: "`rests_on` … A record is STALE when a record it rests on has a later version superseding the one named"; "`supersedes` … Nothing is rewritten." |
| Construct validity rests on the asker's word | Established | record: "whether a check answers the question asked bottoms out in the asker's recorded word". |
| Probabilities | Ambiguous (see 9) | v1 excludes them from contents: "Probabilities inside formulas … belong to procedures and their calibration records". The protocol has Jev: "It answers with a probability; code decides with fixed lines (yes at 0.7 or above, no at 0.3 or below, in between goes to a person)." |
| Hypothesis | Established, for experiments | Protocol: "a claim that can fail. It has seven parts". It is written for experiments, not for a hearer's guesses. |

---

## 3. A step-by-step derivation, with every step classified

**Step 1. The events become records.**
- Her sitting down and speaking is an act. Its result is content u1, with maker her. **Established** (content, maker).
- My looking is a procedure; o1 and o2 are its results. **Established** (observation).
- **Unknown:** the error rate of `look`, that is, of how well I judge tiredness and dry lips. Calibrating it would need cases with verdicts. **External** at this point: we have none.
- Two hours passing: a transition with no party, a "due point passing" kind. **Established** (record, D2: "a due point passing is a change with no party").
  - **Its meaning is not derivable.** It might mean she was away, or working. Nothing in the baseline relates elapsed time to state, so that inference is **External** and also **Missing** (quantity over time: the record lists "a quantity over time" as untried).

**Step 2. u1's literal content is set against o1.**
- u1 has direction down and meaning `her_tired`. o1 reads `her_appearance = tired`.
- Two sources agree on one proposition: her word and my observation. **Derivable:** two records that rest on different procedures, about one state.
- **But the baseline has no rule for combining them.** Whether agreement raises reliance needs the two sources' error rates and their independence: my own S1, "error rates do not give reliance without the base rate". Here neither exists. **Missing** (epistemological: how evidence combines).

**Step 3. From "what she said" to "why she said it". THE FIRST HARD STOP.**
- The brief's question: is there a communicative purpose beyond the literal content? The baseline has the content's form, maker, direction and meaning. **It has nothing for the purpose of saying it.**
  - D1 removed force as a primitive: "no force is left".
  - Nothing replaces force with an account of why a speaker says a down-content to a hearer.
- **First failed attempt (kept).** I tried to write her purpose as a content of hers, direction up: "me to bring water", with maker her.
  - **Check 7 of v3 refuses it:** she did not make that content. Writing it with maker her would be me authoring her intention.
  - Writing it with maker me makes it MY content, a guess about her. It must then be a down-content with maker me: "her purpose is P". That is a hypothesis, whose verdict only she can give (Step 6).
  - **The form behaved correctly:** it refused to let me put words in her mouth. **Finding: the form separates "she said X" from "I think she wants Y" by the maker field. That is Established, and it is exactly the line the scenario turns on.**
- **What is missing** is any rule that generates candidate purposes from an utterance in a context. **Missing** (semiotic and semantic: implicature). **Every candidate I list next is External,** from my knowledge of how people talk.

**Step 4. The space of purposes, as a question.**
```
question q_need   (maker: me)
  answers: rest | water | company | solitude | to_be_heard | none          -- External, from me
  exclusive: NO (she may want water AND company)  → the answers are not a partition
  exhaustive: NO (open-ended)                     → recorded as an open obligation (v1)
```
- **Second failed attempt (kept).** A question must partition its states (record, D8). Her needs are not exclusive. So either I make the answers sets of needs (2^6 answers, each one a combination), or I admit that a "question" in the baseline's sense cannot hold "what would serve her". **Ambiguous:** a question is defined only as a partition, while needs combine. I chose sets of needs, and noted that this makes the question exponentially larger and every answer External.

**Step 5. Weighing the hypotheses. THE SECOND HARD STOP.**
- To choose, I would weigh how likely each answer is, given u1, o1 and o2. The baseline excludes probabilities from contents (v1). The only probability it holds is Jev's answer to a yes-or-no or pick-one question, with fixed lines (protocol). So:
  - **Derivable:** "Ask a calibrated judge the question 'does she want water?' and act on yes at 0.7 or above." This composes procedure, question and the protocol's Jev lines.
  - **Not derivable:** where 0.7 comes from for THIS act. The protocol's lines are for judging experiments, not for acting on a person. The cost of acting wrongly is what should set the line, and **the baseline has no cost, value or utility anywhere.** **Missing** (decision computation).
  - That dry lips make thirst more likely is **External** domain knowledge (physiology, as everyone knows it).

**Step 6. Who can settle the question. A DERIVATION THE BASELINE DOES MAKE.**
- **Established:** construct validity "bottoms out in the asker's recorded word", and a verdict counts as known only when given by someone with the authority to give it (Glossary, Known verdict: "as confirmed by a rater allowed to confirm it").
- **Applied:** the only party with authority to give the verdict on q_need is her.
- **Derived:** every answer I hold to q_need is a rater's verdict, never a known verdict, until she confirms it. And there are only two ways to obtain her verdict:
  1. ask;
  2. offer something, and observe her uptake.

  **Derivable**, and it is the baseline's own idea applied to a new domain.

**Step 7. Declared acts, guards and authority.**
```
transition fetch_water     party: me   guard: allowed(me, fetch_water) ∧ water_here        -- no consent needed: it changes only what I hold
transition offer_water     party: me   guard: holding_water
   effect: pending → confirmed iff her uptake(take) ; failed otherwise
transition offer_affection party: me   guard: allowed(me, offer_affection)
   effect: pending → confirmed iff her uptake(accept) ; failed otherwise                   -- the offer is an attempt whose effect needs her
transition impose_affection   -- NOT a declared way: there is no transition that touches her without her uptake
```
- **Derivable, and the strongest derivation in this report.** The baseline's shape of anything done ("attempted, allowed or refused, effect pending, effect confirmed or failed") applies unchanged.
  - An **offer** is an attempt whose effect is pending until the other party's uptake confirms it, or fails.
  - The brief's "offer her affection, assuming it is welcome" turns into a transition whose effect cannot be confirmed without her. "Assuming it is welcome" stops being an assumption: it becomes the confirmation step.
  - **The same shape as the gate,** with her uptake in the place of the approval's effect.
- **What is External:**
  - that touching another person needs her uptake. This is a norm of consent, from ordinary ethics, not from the baseline;
  - who has authority over her body. The baseline's authority is a lookup table; that she alone may allow it is my entry in that table.

**Step 8. Properties that hold for every way the judgment goes: the envelope.**

Write the acts as a module:
```
module evening-1
  init: me on sofa, her beside me, u1 recorded, o1 and o2 recorded
  transitions: fetch_water, offer_water, offer_affection, acknowledge, ask_what_she_needs, leave_alone, talk, stay
  invariants:
    S1  [](affection_touches ⇒ welcome(offer_affection) = yes)        -- nothing reaches her unwelcomed
    S2  [](my_belief(q_need) is a rater's verdict ∨ she confirmed it)  -- I never treat my guess as her word
  assumptions:
    environment: her uptake is one of {accept, decline, no_answer}
    fairness:    none assumed -- she owes me no answer
```
- **Derivable:** S1 holds for every way my judgment goes, because no declared transition touches her without a confirmed uptake. This is exactly the note's "(ii) … provable whatever outcome comes".
- **The same holds of S2**, if every belief record carries its maker and its verdict's authority (v3, `maker`).
- **The baseline therefore derives what NO acceptable response may do,** and proves it over all choices. It does not derive which response to choose.

**Step 9. Choosing, when the intention is unknown: the brief's section 6.**
- The brief's question: can an act serve several possible intentions without deciding which is true?
- **Derivable as a formula**, over the answers of a declared question:
  ```
  robust(a) ≜ ∀ h ∈ answers(q_need) : acceptable(a, h)
  ```
  It is first-order over a finite kind: checkable by code, decidable by a solver (v1, finite kinds).
- **But `acceptable(a, h)` is not in the baseline.** It is a table of 8 acts × 6 needs (or ×64 combinations) whose entries come from my knowledge of people. **External.**
- **With my External table** (for example, fetching water is acceptable under every need except "to be heard now"; an offer of affection is acceptable under every need, because an offer can be declined):
  - **when the robust set is non-empty:** act from it. With my table it holds acknowledge, offer_water after fetch_water, and offer_affection.
  - **when it is empty:** no act is safe under every reading, so information is needed. Ask, or observe more.

  **This criterion is Derivable, given the table.** It is the baseline's "no true guard → unknown, never a default" (v1), lifted from one guard to a set of hypotheses.
- **So the brief's own example falls out.** "Fetch water, and offer affection if welcome" is robust under my table. And the reason it can be done without knowing her exact intention is derivable: it is acceptable under every answer.

**Step 10. Execution, and the return to reasoning.**
- Each act is a transition. Its effect is confirmed or failed by her uptake: **Established** (shape of anything done).
- **The update:**
  - her uptake is an observation;
  - it becomes her verdict on part of q_need: taking the water confirms "water"; declining the touch confirms "not company now";
  - my earlier rater's verdicts are superseded, not rewritten (v3, `supersedes`).

  **Derivable.**
- **Learning across evenings:**
  - each evening is a case, a state plus a question, with her verdicts;
  - a later evening's `acceptable` table may rest on those cases (v3, `rests_on`);
  - if one turns out wrong (she says "I never wanted water, I was being polite"), everything resting on it goes stale.

  **Derivable.**
- **The physical carrying-out** (standing, walking, the glass) is outside: an environment in the module's sense, not something the baseline represents. **A missing implementation capability, not a foundational gap.**

---

## 4. The representations the brief asks for

| Representation | In this run |
|---|---|
| Ontological | Kinds `Party`, `Act`, `Need`; state variables; sameness by person. Enough for this scenario. No entity or property ontology was needed beyond kinds and symbols (record: "no theory of what exists is needed"). |
| Epistemological | Every fact carries its maker and its support: o1 and o2 (observation, uncalibrated); u1 (her word: authority over her own state, for her own tiredness); q_need (my rater's verdicts; known only when she confirms). **Missing:** degrees of belief, and how evidence combines. |
| Semiotic | u1's form, maker and literal meaning are Established. Why it was said is Missing. The maker field keeps "she said" apart from "I infer", and that is the only semiotic machinery the baseline has. |
| Semantic | Content = form + meaning + direction. The meaning of u1 is a state formula. The meaning of "would serve her" is a question whose answers combine, which the baseline's partition cannot hold as such (Step 4). |
| Syntactic | v1 and v3 records, as above. Where the syntax broke down: needs that are not exclusive; acceptability having no field; probability being excluded; no clock or duration. |
| Declarative | The goal is not a content of hers (she made none). The baseline makes my goal a content of mine, direction up: "she is served", with answers_to "world", and satisfied only through her uptake. That is Derivable, and it shows that the goal is mine, not hers: a finding for the brief's section 6. |
| Algebraic | Composition is through the module (transitions, invariants) and through quantification over a question's answers (robust). Supersession and `rests_on` give an order on beliefs over time. No algebra of contents (conjunction of needs, refinement of an intention) exists. **Missing.** |
| Procedural | A Dijkstra loop, derivable from the module: `do q_need open ∧ budget > 0 → observe ▯ ask ▯ act_robust od`. Variant: the budget. Termination: derivable. Whether one more step is worth its cost: not derivable. |
| Computational | Section 6 below. |
| Evaluative | Her uptake confirms or fails each effect: her verdict. Whether the evening went well is a question whose only authorised rater is her (Step 6). |

---

## 5. Reasoning and information acquisition: the brief's section 5

| Brief's question | What the baseline gives | Class |
|---|---|---|
| Literal meaning against communicative purpose | Form and maker are kept apart from my inference (Step 3). Nothing detects that a purpose exists. | Missing (semiotic) |
| What is relevant | Nothing. Relevance would be "bears on an answer of an open question", but there is no rule of bearing. | Missing |
| What is missing | Derivable, once a question is declared: the answers not ruled out, and the guards whose truth is `unknown`. Example: welcome(offer_affection) = unknown, so the guard is not evaluable. | Derivable (given the question) |
| Observe, retrieve, hypothesise or ask | Each is a procedure with a declared shape (Established). Choosing among them needs cost and value. | Missing (decision computation) |
| Whether a hypothesis deserves investigation | The protocol's "Refuted if" and "Judge" apply to experiments. For a hearer's guess there is no rule. | Missing; External if borrowed from decision theory (value of information) |
| Weighing several plausible intentions | Robust(a) avoids weighing when the robust set is non-empty. Otherwise probabilities are needed, and they are excluded from contents. | Derivable in part; otherwise Missing |
| Enough information to act | Derivable: when the robust set is non-empty, or when all guards of the chosen act are decided. | Derivable (given the acceptability table) |
| When to stop reasoning | A loop variant (budget) gives termination. Worthwhileness is not derivable. | Derivable for termination; Missing for value |
| Selecting the response | Inside the robust set, nothing ranks acts. | Missing (no value) |
| Revising after a surprise | Supersession and staleness through `rests_on` (v3). | Established and Derivable |
| "How does it know what to think about next?" | A module whose transitions are procedures that produce records. Its guards are "question still open". This is a thinking loop as a module. The record lists "a thinking mode" as untried. | Derivable as a shape; Missing as a policy |

---

## 6. A theoretical compilation and execution model

**The input** is not a sentence. It is a set of records:
- **records of what happened:** u1 with its maker; o1 and o2 with their procedure;
- **the signature;**
- **the declared module of acts:** transitions with guards;
- **case sets:** the `acceptable(a, h)` table, as cases with verdicts.

**The intermediate representations:**
1. **Typed records:** contents, observations.
2. **Questions** generated from them, with answers. Generating them is a judgment.
3. **The module,** with its invariants.
4. **The robust set:** a solver computes it from the table.
5. **The chosen transition.**
6. **The effect record.**

| Transformation | Deterministic? | Mechanism |
|---|---|---|
| Recording events and observations as typed records | Yes, once read | code |
| The observation itself (she looks tired) | No | perception: a calibrated judgment, uncalibrated here |
| Generating the candidate needs from u1, o1 and o2 | No | judgment (a model, or a person). The baseline does not derive it |
| Filling `acceptable(a, h)` | No, unless taken from cases | cases with verdicts, or a judge |
| Computing robust(a), and checking guards | Yes | solver over finite kinds |
| Checking invariants S1 and S2 over all behaviours | Yes | model checker on the module (as the gate witness) |
| Choosing within the robust set, or asking when it is empty | No | a decision circuit can encode the second; the first needs a value |
| Physical carrying-out | n/a | an environment capability |
| Uptake back into verdicts, and supersession | Yes | code |

**Decision circuits, and where Jev fits:**
- **A yes-or-no question per need.** "Does she want water?" is a Noul-type question with the protocol's lines, if a calibrated judge exists.
- **The decision circuit:**

  ```
  if robust ≠ ∅ → act on robust  ▯  robust = ∅ ∧ ask_cost ok → ask  ▯  otherwise → unknown (do nothing new)
  ```

  Its last branch is v1's "never a default".
- **The "ask_cost ok" guard has no definition in the baseline.**

---

## 7. Assumptions, uncertainties and unexplained intuitive judgments

**Every one of these is External:**
1. The list of acts.
2. The list of needs.
3. The acceptability table.
4. That dry lips bear on thirst.
5. That touching needs consent.
6. That an offer can be declined at low cost.
7. That fetching water is quick, and that leaving briefly is not abandonment.
8. That "two hours later" carries no particular meaning.
9. That her word is authoritative for her own tiredness.

The last is an entry I make in the authority table; the table itself is Established.

**Unexplained intuitive judgments:**
- that "I'm tired", said while sitting down BESIDE me, is a bid for company rather than a report;
- that the expected cost of an unwanted glass of water is small.

I used both when filling the table, and neither is derived.

---

## 8. Alternative formulations and counterexamples: the brief's section 10

| Variation | What the formulation does | Coherent? |
|---|---|---|
| She is tired but wants to be left alone | "Solitude" is an answer of q_need. Under it, offer_affection is acceptable only as an offer. Fetch-and-return interrupts briefly. With my table, `acknowledge` and `leave_alone` stay robust and fetching water is borderline. The robust set shrinks but stays non-empty. | Yes, but it depends wholly on the External table |
| She wants to talk | "to_be_heard" makes leaving to fetch water unacceptable. The robust set loses fetch_water and keeps acknowledge and talk. The derivation changes because the table changes; the baseline adds nothing. | Yes |
| Dry lips, but she does not want water | offer_water's effect fails on her uptake (decline). That supersedes "water" in my verdicts, with no harm, because it was an offer. Derivable. | Yes: this is where the offer shape pays off |
| She speaks with no desired outcome | q_need's answer "none". acknowledge is acceptable under every answer, so it is robust. | Yes |
| Several people with conflicting intentions | Two parties, each with authority over their own content and both direction up, can be unsatisfiable together. The baseline has authority per party, and no rule for conflict between equal authorities. | Fails: **Missing**, arbitration between up-contents of equal authority |
| My historical knowledge is wrong | Earlier evenings' cases are superseded by her later verdict. What rests on them goes stale (v3). Derivable. | Yes |
| The acts available are constrained | The declared Act shrinks, and the robust set may become empty. The circuit then asks, or does nothing new. Derivable. | Yes |
| Acting on an uncertain reading could cause harm | S1-style invariants rule out the harmful acts for every choice. That is derivable only if the harm is declared as a property. Nothing in the baseline finds the harms to declare. | Yes for the declared harms; Missing for finding them |
| Asking costs more than a low-risk act | The circuit as written asks only when the robust set is empty, which happens to prefer the low-risk act. That is an accident of the order of the guards, not a derivation from cost. | Fragile: Missing (cost) |

**The counterexample that matters most for the foundations: the robust set is empty, and asking is costly.** For example, she is upset and a question would hurt.
- **What the baseline offers:** only "do nothing new", by v1's rule. Doing nothing is itself an act with consequences.
- **Where the rule fails:** "never a default" is right for a record system, where Unknown is shown honestly. It is not right for an agent in the world, where inaction is a choice.
- **Contradictory, in a precise sense:** v1's rule ("answers `unknown` and never picks a default") meets a domain where every branch, including no-branch, changes the world. The rule needs a scope: it holds where `unknown` is a record, and fails where `unknown` is an act.

---

## 9. Gap analysis

| # | Gap | Class | Concerns | Kind of problem |
|---|---|---|---|---|
| G1 | No account of why a speaker says something: purpose, or implicature | Missing | semantic expressiveness; reasoning | foundations |
| G2 | No generation of candidate meanings or needs from an utterance in context (record, D8: "Where do contents come from?" is open) | Missing | reasoning and information acquisition | foundations (D8, already open) |
| G3 | A question must be a partition, but needs combine | Ambiguous | syntactic and semantic | foundations (the definition of question) |
| G4 | No degrees of belief over a question's answers. Probabilities are excluded from contents (v1), yet the protocol already has Jev's probability with lines | Ambiguous, near Contradictory | epistemological; decision computation | foundations |
| G5 | No cost, value or utility. No value of information | Missing | decision computation; action selection | foundations; External theory exists (decision theory) |
| G6 | No rule for combining evidence: her word plus my observation | Missing | epistemological | foundations |
| G7 | `acceptable(a, h)` has no source but my knowledge | External | domain knowledge | missing domain knowledge, not foundations |
| G8 | "Never a default" fails where `unknown` is an act | Contradictory, by scope | action selection | foundations (scope of a rule) |
| G9 | No arbitration between up-contents of equal authority | Missing | decision computation; composition | foundations |
| G10 | No time or duration ("two hours later"); the record lists quantity over time as untried | Missing | ontological; syntactic (v1 has no clock) | foundations (already known) |
| G11 | No policy for what to think next: a thinking mode as a module is a shape with no policy | Missing | reasoning | foundations (record: "a thinking mode" untried) |
| G12 | No finding of harms to declare as invariants | Missing | verification | foundations, and the agent's knowledge |
| G13 | Physical carrying-out | n/a | computational operationalisation | missing implementation capability |
| G14 | Calibration of my own perception | External | epistemological | limitation of the agent, and missing cases |

**What held, and should be credited:**
- the maker field;
- the offer shape (attempted, effect pending until the other party's uptake);
- authority over one's own intention;
- the envelope proved over all choices;
- robustness as quantification over a question;
- supersession and staleness;
- the Dijkstra loop for termination.

None of these was designed for this scenario, and each did work here.

---

## 10. Proposed improvements, each first sought by composition, refinement or reuse

**I1. A question may have answers that combine.**
- **Refinement of "question", not a new primitive.** Allow a question over a finite set of atoms whose answers are subsets; exclusiveness holds over subsets.
- **What it buys:** "which criteria failed", "which needs she has", and "which obligations block" all become one question each.

**I2. Beliefs as a typed result of a procedure, kept out of contents.**
- **Refinement of the procedure's result type (v3 check 16), and reuse of Jev's established form.** A procedure may return a distribution over a question's answers, with declared lines that map it to an answer, `refused` or `not_yet`. A content stays true or false, as v1 wants; the belief is a result, not a content.
- **This removes G4's near-contradiction:** the protocol's Jev rule is already exactly this, for one kind of judge.

**I3. Cost and value as declared fields of a transition, with each field buying a check (the v3 rule).**
- **Composition, plus reuse of established theory** (expected value; value of information: decision theory, External, to be read in its own sources before adoption).
- **The check it buys:** a decision circuit that chooses an act must name the value table it rests on (`rests_on`). That table is a case set with verdicts from whoever has authority over the values: here, her.
- **Before adopting, test whether "acceptable(a, h)" (a yes-or-no table) is enough without numbers.** In this scenario it nearly was. If yes-or-no acceptability plus robustness covers most decisions, numbers are a later refinement.

**I4. Scope the rule "never a default".**
- **Refinement.** It holds for records (Unknown is shown). For an agent choosing an act, the declared module must name its explicit no-op act and its effects. "Doing nothing new" is then a declared way with its own acceptability, not an escape.
- **The gate already has this in spirit:** a failed effect leaves the project at the gate.

**I5. Arbitration between equal authorities.**
- **Composition from authority and modules.** Declare, per module, a rule for conflicting up-contents of equal authority. Examples: ask both; prefer the non-harming act; escalate to a declared arbiter.
- **The check it buys:** a module with two or more parties that hold up-contents must name its rule.

**I6. The offer shape, named.**
- **No new primitive. The existing "shape of anything done" with confirmation by another party's uptake,** written once as a pattern: attempt → allowed or refused → effect pending → uptake by party P → confirmed or failed.
- **What it buys:** a test result needing a reviewer's acceptance; a delegate agent's proposal; an invitation; a merge needing a check. It turns "assuming it is welcome" into a confirmation step, for any domain.

**I7. Do not add "purpose" or "implicature" as primitives yet.**
- G1 and G2 are where contents come from, which is D8, already open. The honest position: generating candidate readings is a judgment with a contract (cases and verdicts), like any other.
- What the foundations can require of that judgment:
  - its output is a question with declared answers;
  - the maker of each reading is the hearer, never the speaker;
  - the speaker alone can confirm a reading.

  That is derivable today (Step 3 and Step 6).

---

## 11. Generalisation: the same improvements in different scenarios

- **I1 and I2 in Org Brain's own work:**
  - The srs-verifier's findings fit I1: a question over a set of criteria, whose answer is the subset that failed.
  - A Jev Noul answer fits I2: a distribution with lines.
  - The same mechanism serves "what does she need" and "what is wrong with this document".
- **I3 in the first harness run:** whether to ask a person or decide alone (decision D1 of that plan) needs exactly a cost of asking against a cost of being wrong. The plan had it as a planted right act, a verdict, because the foundations have no cost.
- **I4 at a gate:** with no applicable branch, the gate "stays at the gate". Written as a declared no-op with its consequences (the project waits, someone's obligation runs on), the cost of waiting becomes visible. That is the same trade as tonight's expiry question.
- **I5 on a project:** two people each with authority over different steps make conflicting demands. Today nothing decides between them. A module rule would.
- **I6 in a delegate agent's proposal to a person, or an offer of help in a support ticket:** an attempt whose effect is confirmed only by the other party's uptake.

---

## 12. What the foundations can and cannot currently express or operationalise

**They can, and derived here without my supplying it:**
1. **That my reading of her is mine.** The maker field refused to let me write her intention as her content.
2. **That only she can settle what she needs,** so everything I hold about it is a rater's verdict until she confirms it. From "known verdict" and "asker's recorded word".
3. **That an offer of affection is an attempt whose effect waits on her uptake,** so "assuming it is welcome" becomes a confirmation step. From the shape of anything done.
4. **That nothing reaches her unwelcomed, for EVERY choice I make.** Proved over the module (the note's region ii).
5. **That an act acceptable under every reading needs no decision about which reading is right,** and that asking is needed exactly when no such act exists. Robust(a) over a question, given a table.
6. **That later evidence supersedes earlier belief,** and stale beliefs are found by rule.

**They cannot:**
1. say why she spoke, or generate the candidate readings (G1, G2);
2. weigh readings (G4);
3. value outcomes or the cost of asking (G5);
4. combine evidence (G6);
5. know what to think about next, beyond a loop shape (G11);
6. state time (G10);
7. arbitrate between people (G9).

The acceptability table, the heart of the choice, is External every time.

**My prediction against the result.** It held, and was slightly too pessimistic. The baseline derives more of the ENVELOPE than I expected: items 3 to 5 above were not obvious to me before writing them down, and they are the kind of thing the brief calls derivation. It derives none of the RESPONSE. The brief's own example comes out as robust only because of a table I filled from my own knowledge of people.

**In the brief's terms:**
- **The response.** The CONTENT of the response here demonstrates the capabilities of the model that wrote this report.
- **The envelope.** The SHAPE (who may settle what, what must hold whatever is chosen, when information is needed, how a surprise revises belief) demonstrates the capabilities of the foundations.

**Is that a deficiency?** It is the owner's call, and a normative one. The baseline chose it deliberately ("Judgment enters at decisions and nowhere else", `position-zoe.md`; "(iii) … only cases, vouched verdicts and a measured rate", `note-proved-checked-measured.md`).

**The question for him:** should the foundations include a theory of practical reasoning (belief, value, choice: G4, G5, G11)? Or should they stay a theory of reliance that treats choosing as a judgment with a contract, and require only that the judgment state its readings, its acceptability table and its confirmation step?

**My recommendation:** the second, with I1 to I6 added. A theory of choosing would import decision theory whole; its own sources would have to be read and attacked first, and the scenario shows that the envelope alone already removes the worst errors: acting on a guess as if it were her word, and touching without uptake.
