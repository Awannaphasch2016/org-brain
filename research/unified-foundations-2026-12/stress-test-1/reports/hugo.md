<!-- vocab-lint: ignore-file (a research report that quotes the owner's brief and the baseline) -->

# Stress test 1: Hugo's report

Written alone on 23 Dec 2026, between 21:58 and 22:02 ICT (clock read). I read no other investigator's report or notes on this scenario and wrote to nobody about it.

**The short answer.** The response cannot be derived from the baseline. The baseline can *hold* the scenario and *check* a response once someone supplies five things from outside it: what is worth noticing in the room, what she might want, what could be done, what matters, and what dry lips have to do with water. It supplies none of the five. It did contribute three steps I could not have got more cheaply: why affection is *offered* and not given; why a response can be chosen without settling what she meant; and who is entitled to say afterwards whether it served. It also gives one wrong answer of its own: under uncertainty it always says "ask", because it has no notion of what asking costs.

**What I read of the baseline.** Whole: `BRIEF.md`, `BASELINE.md`, the record of disagreements, `written-form-v1.md`, `written-form-v3.md`, the three positions, `note-proved-checked-measured.md`, the three witness files, `four-records-worked-example.md`. In part: the glossary (the entries Obligation, Authority record, Hypothesis, Unknown, Decision, Evidence), the experiments protocol (its headings and the section "The judge"). Not read: `four-records-compared.md`, `org-brain-knowledge-README.md`. Where a claim below would need those two, I say so.

**A warning about my own derivation.** I knew a sensible response before I started, as any language model does. Every formal step below was chosen with that knowledge. So nothing here shows that a system holding only the baseline would have taken the same steps. Part 7 lists where my prior knowledge did the work.

---

## 1. The problem, formulated

Two parties, M (the one on the sofa) and G. Three things reach M: an event (G comes in and sits beside him), an utterance ("I'm tired"), and two things he sees (she looks tired; her lips look slightly dry). M then does something, or nothing. The question is whether what he does can be obtained from the baseline by steps the baseline licenses.

I take "derive" strictly: each step is either a check the written form defines, a search over a module, or a rule the record of disagreements states. A step that needs a judgment is allowed only as a *procedure with a declared shape*, and then the baseline has derived the shape and not the result.

## 2. What I relied on, with the words

| Concept | Where, and the words |
|---|---|
| States, transitions, guards | record, candidate list: "states and transitions; parties and authority; procedures with a declared shape; contents with a written form and a direction; questions; dependence of one record on a version of another" (candidate, "not adopted") |
| Two directions | record, D1: "A claim has one of two directions (it answers to the world, or the world answers to it), and this is a field of the claim" |
| On a mismatch | record, D1: "An obligation whose due point passes unmet is breached, and the record stays right while the world is at fault" |
| Observation | record, D4/D5/D10: "An observation is a procedure whose result is caused by the state it reads" |
| Check, sound and complete | record: "a check C is sound for a proposition P if C passing implies P, complete if P implies C passes, and construct validity is whether P is what the question was about" |
| Words to formula | `written-form-v1.md`: "The form is kept and shown, never parsed into the meaning. The step from words to formula is a procedure with support 'calibrated judgment' plus a say-back" |
| Question | `written-form-v1.md`: "A finite list of answers, each a formula... the answers are mutually exclusive, and together they are exhaustive" |
| Decision | record, D2: "a transition may have several declared ways it can come out... and a decision is then a transition of that kind whose way is chosen by a party's judgment" |
| The shape of anything done | record: "attempted, allowed or refused, effect pending, effect confirmed or failed"; and "A refused attempt is recorded. An act that changed nothing is still a row" |
| Authority as guard | record, D1: "Declaring is a guarded transition whose guard is authority; authority is primitive" |
| Proved, checked, measured | `note-proved-checked-measured.md`: "it can say, and prove, what holds WHATEVER outcome comes"; and "which outcome is the right one in a given case: still only cases, vouched verdicts and a measured rate" |
| Where the block is read | `written-form-v3.md`, check 11: "read_at ∈ {decision, effect, both}" |
| Dependence and staleness | `written-form-v3.md`, check 8: "A record is STALE when a record it rests on has a later version superseding the one named" |
| Who settles a reading | `position-zoe.md`: "Interpretation: a claim of the first force by the interpreter: 'I read this as that'. It can be wrong, and the speaker can settle it" |
| Unknown | glossary: "never replaced by a guess" |
| What the foundation is for | record, last entry: "the primitives fix which questions must be answered; the stated properties fix the answers" |

## 3. The derivation, step by step, with where each step comes from

**Step 0. A signature.** The written form begins: "A project declares a signature once: kinds, the state it records, and the symbols over them." So I must declare, before anything else:

```
signature sofa-sig h1
  kinds:  Party = {M, G}        sameness: same person
          Place = {sofa, kitchen, elsewhere}
  state:  at : Party -> Place
          tired : Party -> Bool         lips_dry : Party -> Bool
          has_water : Party -> Bool     offered : {water, affection} -> Bool
  symbols: allowed(p: Party, act, scope) : Bool
```

*This is already the answer smuggled in.* Writing `lips_dry` and `has_water` as state variables is the act of noticing that they matter. The baseline says a signature is declared and does not say by what a signature for a new situation is found. **Class: Missing** (the record has it open as D8, "Where do contents come from?"). In Org Brain the owner and the code declare the kinds; on the sofa nobody has.

**Step 1. What M sees, as observations.** Established shape:

```
procedure look-at-G
  reads: appearance of G        answers: question {looks_tired, does_not}
  intended: (down) tired(G)     runner: M      support: empirical
```

The baseline's central relation applies at once and is useful: "appears tired" is the check passing, "is tired" is P, and nothing makes the check sound. Likewise "lips look slightly dry" against "is thirsty". **Class: Established.** Two limits. "Slightly" is a degree; the form has a score only with "a `rule` record mapping it to a question's answers" (check 16), so a degree with no rule cannot be written: **Ambiguous.** And M's glance has no calibration, so by check 5 its support is honest only as "empirical, error rates unknown".

**Step 2. The utterance, as a record.** It is an act by G whose content has the form "I'm tired". The form requires a `direction`. By its grammar it is down (true if she is tired). But the scenario's whole point is that it may be working as up (something is wanted of M). The baseline settled that direction "is a field of the claim" and gave up force. It does not say whose reading fixes the field: the speaker's purpose or the sentence's form. To file the record I must choose before I know. **Class: Ambiguous**, and it is the first place the derivation cannot proceed without a decision the baseline does not make. (Failed attempt A is my first try at getting past it.)

**Step 3. From the words to a meaning.** The baseline has exactly one thing to say: this is "a procedure with support 'calibrated judgment' plus a say-back". So `meaning: tired(G)` is supplied by a judgment, and the baseline's own remedy for doubt about it is the say-back, which here means M saying "you mean you're tired?". **Shape: Established. The operation: External** (a person or a model does it). The remedy is absurd in this room, which is the first sign of the problem in step 7.

**Step 4. Why M does anything at all.** Nothing in the baseline makes a party act: a module's transitions are enabled or not, and the rebuild readers found that "nothing happens when a due point passes (nobody is obliged to do anything)". The glossary's obligation needs "the one who claimed it is needed", and G claimed nothing. The only route I found: M himself holds a standing content of direction up, of which he is the maker and the discharger:

```
content care-1
  form: "G is all right when she is with me."
  direction: up     maker: M     discharger: M     answers_to: world
```

Then the utterance and the two observations are evidence of a mismatch, and for an up content "the world is at fault" and the discharger must act. **Class: Derivable** as a shape. **Its content is External**: that M cares is not in the baseline and cannot be derived from it. Its `meaning` I cannot write, because "all right" has no state variable; and its `due` (required for direction up) is not a time or an event. **Ambiguous.**

**Step 5. What might satisfy it: hypotheses.** I want a question "what does G want?" with answers rest, comfort, water, to talk, to be left alone, nothing in particular. The form's check 4 refuses it: the answers are not mutually exclusive (she may want two). That refusal is correct and is the form doing its job. The honest shape is one yes-or-no question per hypothesis. **Class: Derivable.** But *which* hypotheses go on the list is supplied by me. The baseline has no step that produces candidates; it has only a check, exhaustiveness, that can say a given list is incomplete when the kinds are finite. **Class: Missing** (reasoning and information acquisition).

**Step 6. What could be done: options as transitions.** `stand`, `go(kitchen)`, `fill_glass`, `return`, `offer(water)`, `offer(affection)`, `say(...)`, `stay`. Each is a transition with a guard. The shape is **Established**; the list is **External** for the same reason as step 5. That water bears on dry lips is **External domain knowledge**: no entry in the baseline connects them, and none should.

**Step 7. Choosing. Here the baseline gives one real result and then stops.**

*The real result.* The baseline's part (ii) says a judgment with declared outcomes can sit inside a definition, and that one can "prove, what holds WHATEVER outcome comes". Turn it round: treat G's unknown want as the undeclared choice, and ask which of M's transitions keep every invariant under every answer. That needs the invariants, and one of them the baseline does supply in shape: **a transition that is an act of a party must have a guard that mentions `allowed(...)`** (written form v1). Touching G is an act whose scope is G; the party with authority over that scope is G. So `offer(affection)` must be an *attempt* whose guard is G's allowing it, and by the settled shape an attempt that is refused "is recorded... nothing else changes". This is a derivation and not a paraphrase: **"offer affection, assuming it is welcome" is what the form forces an act on another party's scope to be.** The same holds for the water: fetching is within M's own authority; handing it over is an attempt she may refuse.

So the set {fetch water and offer it; offer affection} has the property that under every hypothesis in the list, including "wants to be left alone" and "nothing in particular", a refusal returns the state it started from. **Class: Derivable** (from part (ii), the guard rule, and the refused-attempt shape). This answers the brief's section 6 directly: the exact intention need not be identified when an act is safe under all of them, and the baseline can state and, for a finite module, check that.

*Where it stops.* (a) Among several acts that are safe under every hypothesis the baseline has no way to prefer one. It has no order on outcomes, no cost, no benefit. Part (iii) says so in its own words: which outcome is right is "only cases, vouched verdicts and a measured rate". **Class: Missing** (decision computation). (b) "Safe" was carried by the phrase "nothing else changes", which is false in a room: fetching water means leaving her side for a minute, and under "wants to talk" that is a cost. The baseline cannot say so, because a refused or wasted attempt is by definition free. **Class: Missing**, and see variation 2 in part 8.

**Step 8. Carrying it out.** Given the transitions of step 6, a sequence that reaches `offered(water)` is a reachability search, which the witness did for the gate ("search init =>* ..."). **Class: Derivable** for the order of steps. Version 3 then asks a question I would not have asked: where is the guard read? M judges her state when he decides; the effect lands a minute later when he returns. By check 11 he must say `read_at`, and the right answer is `both`: look again on coming back. That is the gate's second finding turning up on a sofa, and it is the one place the baseline *generated* a step. **Class: Established.**

**Step 9. What happened.** Each attempt ends "confirmed or failed", as a separate record. **Established.**

**Step 10. Whether it served, and what is learned.** A case is "a state plus a question"; the question is "did this serve?"; the verdict is G's, and she is the only party with the authority to give it, since a reading of her "can be wrong, and the speaker can settle it". M's own impression is a rater's verdict, not a known one. What M believed about her (say, "when tired she likes water") is a record that `rests_on` earlier cases; a contrary verdict makes it stale by check 8, and nothing is rewritten. **Established in shape.** The baseline says nothing about *how much* one contrary case should change a belief: **Missing** (learning), and it excludes "probabilities inside formulas" on purpose.

## 4. The representations the brief asks for

- **Ontological.** Two parties, places, a handful of state variables (step 0). The baseline deliberately has no theory of what exists ("no theory of what exists is needed", all three positions). It therefore cannot tell me the room contains a need. **Missing by design**, and step 0 shows the price.
- **Epistemological.** The strongest layer. Observed: she came in, sat, spoke, looks tired, lips look dry (procedure results). Inferred by an unsound check: she is tired; she may be thirsty. Assumed: M's care (step 4). Unknown, and kept as unknown: what, if anything, she wants. All expressible.
- **Semiotic.** Only "form kept verbatim, meaning by a judged procedure". Nothing on how context changes what a form means. **Missing.**
- **Semantic.** Formulas over the signature; one direction per content. Cannot hold "report in form, request in use" in one record (step 2). **Ambiguous.**
- **Syntactic.** Records as in steps 0, 1, 4 and below. The form held everything I asked of it except a degree, a clock ("two hours later" cannot be written: "Not in the form, still: a clock"), and an unstated want of another party.
- **Declarative.** `care-1` and the invariant `[] (touched(G) => allowed(G, touch, G))`.
- **Algebraic.** The only composition the baseline has is a module (a set of transitions over one state) and `rests_on`. No operation composes two contents, two questions or two procedures. **Missing** (composition rules).
- **Procedural.** Reachability over the module (step 8).
- **Computational.** Part 6.
- **Evaluative.** Step 10.

The module, on paper only and not run:

```
module sofa-1
  init: at(M)=sofa, at(G)=sofa, has_water(G)=false
  transitions:
    fetch        : at(M)=sofa -> at(M)=kitchen -> at(M)=sofa, M holds water     guard: allowed(M, move, M)
    offer(x)     : attempt by M; guard allowed(G, accept x, G), read_at: effect
                   allowed -> effect pending -> confirmed | failed ; refused -> recorded, no other change
    stay
  invariants:  [] (touched(G) => G allowed it)
  assumptions: G eventually answers an offer (environment)
```

## 5. How the reasoning itself is driven

The brief asks how an investigator "knows what to think about next". The baseline's one tested statement is that "the primitives fix which questions must be answered". I checked which of the brief's ten questions the form's required fields actually raise.

| The brief's question | Raised by the baseline? |
|---|---|
| Literal meaning may differ from purpose | **No.** Nothing requires asking what an utterance is for. "Construct validity" asks it of a check, not of a sentence. |
| What information is relevant | **No.** The signature is given, not found. |
| What is missing | **Partly.** A required field left empty is visible; `unknown` is never defaulted. |
| Observe, retrieve, hypothesise or ask | **No rule.** Only "an answer in between goes to a person" (protocol, "The judge"). |
| Whether a hypothesis deserves pursuit | **No.** |
| Weighing several intentions | **Turned aside, usefully:** choose what is safe under all (step 7). |
| Enough information to act | **Only as:** an act safe under every answer needs none. |
| When to stop reasoning | **No.** No cost of thinking or of delay. |
| Selecting a response | **No**, beyond the safe set. |
| Revising after a surprise | **Yes, in shape:** verdict, staleness, supersession. |

Four of ten. The four are all of one kind: they concern *records already made*. The six it does not raise are all about producing the next record.

## 6. A compilation and execution model

- **Input:** not a prompt. A signature; records of observations (procedure results with their shape); the utterance as a record of an act; the standing up-contents of the party who is to act; entries of knowledge; the authority each party has over which scope.
- **Intermediate forms:** (1) typed records in the written form; (2) a set of yes-or-no questions with their answers unknown; (3) a module; (4) the safe set, by search; (5) a path; (6) records of attempts and effects; (7) cases with verdicts.
- **Deterministic:** the twenty checks; reachability; the safe-under-every-answer search; staleness.
- **Needs judgment:** words to formula; scoring a glance; producing hypotheses and options; choosing within the safe set.
- **As decision circuits:** each hypothesis as one yes-or-no question put to a judge that returns a probability, with fixed lines. The baseline has this for judging experiment cases ("yes at 0.7 or above, no at 0.3 or below, in between goes to a person"). Using it for "is she thirsty?" is a generalisation: **Derivable**, untested. It would decide the questions; it would not write them.
- **External capabilities:** seeing, moving, handing over a glass.
- **Results return** as effect records and verdicts that other records rest on.

The boundary the brief asks me to find: the deterministic part begins only after the questions, options and invariants exist. Everything before that is judgment, and the baseline describes its shape and no more.

## 7. Assumptions, uncertainties, and judgments I could not explain

1. That `lips_dry` belongs in the signature. My prior knowledge.
2. That M cares (`care-1`). Assumed; without it the baseline derives "nothing happens".
3. The list of hypotheses and the list of options. Mine.
4. That water relieves thirst and that dry lips suggest it. Domain knowledge.
5. That a refused offer costs nothing. The baseline's assumption, false here.
6. That G's word settles whether it served. From Zoe's first position, which `BASELINE.md` lists as "Superseded in part by the record of disagreements"; I did not find it restated as settled. If it is not, step 10 is **Ambiguous**, not Established.
7. I did not read two baseline files (named above).

## 8. Failed attempts, alternatives and counterexamples

**Failed attempt A: the utterance as an obligation.** I first wrote "I'm tired" as an obligation raised by G with M as discharger. It gives M a reason to act and fills every field. It is wrong: the glossary's obligation is "something that must be done by someone other than the one who claimed it is needed", and she claimed nothing is needed. Writing it so reads the request into the record, which is the "rater's verdict taken as a known verdict" error in Ivy's list. Abandoned for step 4.

**Failed attempt B: one question about her purpose.** Refused by exclusivity (step 5). Kept as a point in the form's favour.

**Failed attempt C: deriving water.** I looked for any route from `lips_dry` to `offer(water)` inside the baseline. There is none, and there should be none: it is a fact about bodies.

**Failed attempt D: "appropriate" as a property.** I tried `<> all_right(G)` with fairness assumptions, as the witness did for "the project always ends". It needs `all_right` as a state variable, which is the thing to be found. Circular.

The brief's variations:

| Variation | What my formulation does |
|---|---|
| Tired, wants to be left alone | Offers are refused and "nothing else changes". Holds in the model; in the room the offers themselves are the intrusion. **Fails on cost.** |
| Wants to talk | Fetching water leaves her. Under this hypothesis it is no longer safe, so the safe set may be empty, and the baseline's only move is then "ask". **Fails: see below.** |
| Dry lips, no water wanted | Offer refused; one case with her verdict; M's belief goes stale. **Holds.** |
| No desired outcome | Exhaustiveness forces the answer "nothing in particular" onto the list. `care-1` still drives M. **Holds.** |
| Several people, conflicting | Authority says who may allow what in which scope. Two up-contents that cannot both be met have no rule between them. **Missing.** |
| M's history is wrong | Staleness by `rests_on`, once a contrary verdict exists. Detecting it before then: nothing. **Partly holds.** |
| Actions constrained | Guards. **Holds.** |
| Acting on a doubtful reading could harm | The invariant and `read_at`. No degrees of harm. **Partly holds.** |
| Asking costs more than a low-risk act | **Fails outright.** |

**The failure that I think is deep.** Whenever the safe set is empty or a judge's answer falls "in between", the baseline sends the matter "to a person", records it as open, or keeps it `unknown`. In an organisation that is right: asking is cheap and a wrong act at a gate is expensive. On the sofa it is backwards: "what do you mean by tired?" is the costly act and a glass of water is the cheap one. The baseline has no field in which those two costs could be written, so it cannot tell the two situations apart. It is a foundation for settings where one may always stop and ask.

## 9. Gap analysis

| # | Gap | Class | Concerns | Whose problem |
|---|---|---|---|---|
| 1 | Finding a signature for a new situation | Missing (open as D8) | Ontological completeness; reasoning | General foundations |
| 2 | Producing hypotheses and options | Missing | Reasoning and information acquisition | General foundations |
| 3 | Direction of an utterance: by form or by use | Ambiguous | Semantic expressiveness | General foundations |
| 4 | A want nobody stated | Ambiguous (derivable only as the interpreter's own claim) | Epistemological representation | General foundations |
| 5 | Cost, benefit, reversibility; any order on outcomes | Missing | Decision computation; action selection | General foundations |
| 6 | Why a party acts at all | Derivable in shape, content External | Action selection | Partly foundations, partly domain |
| 7 | Dry lips and water | External | (none) | Domain knowledge; not a defect |
| 8 | Degrees ("slightly"), a clock ("two hours") | Ambiguous / Missing (the record lists "a quantity over time" as untried) | Syntactic expressiveness | General foundations |
| 9 | Composing contents, questions, procedures | Missing | Composition rules | General foundations |
| 10 | How much one verdict should move a belief | Missing | Learning and knowledge revision | General foundations |
| 11 | Conflict between two parties' up-contents | Missing | Decision computation | General foundations |
| 12 | Context changing what a form means | Missing | Semiotic | General foundations |
| 13 | Seeing, moving | External | Operationalisation | Implementation capability |
| 14 | My choosing every formal step knowing the answer | (not a gap in the baseline) | Verification | Limitation of the investigator |

Nothing **Contradictory** found. One candidate for **Redundant**: the glossary's Hypothesis ("a claim about karant.ai that an experiment can refute") is a special case of "a content with its check fixed before"; the general one is in Ivy's position and the special one in force.

## 10. Proposed improvements, most general first

None adds a primitive. Each is a refinement, a separation or a rule.

1. **Say what an attempt leaves behind.** *Refinement of an existing record.* The settled shape says a refused attempt changes nothing. Make that a required, checked field of every transition that is an attempt: what a refusal leaves changed, what a failed effect leaves changed, and whether the transition can be undone. Then "prefer the act whose refusal returns the prior state" is a rule the search can apply, and "ask" becomes one transition among others with its own entry. This is gap 5 at its smallest, without numbers.
2. **Take direction off the record of an utterance and put it on each reading.** *Separation of two things wrongly combined.* The record of what was said has a form and a maker. Each reading of it is a separate content, made by the reader, resting on the utterance, with its own direction and a field naming who can settle it. Gaps 3 and 4.
3. **First-person authority as an authority record.** *Generalisation.* Each party has authority over a declared scope of its own states (what it wants, what it allows). That is what makes G's word settle the reading and G's allowance guard the touch; today both rest on a sentence in a superseded position.
4. **A rule for acting under an unsettled question.** *A composition rule.* Given a set of open yes-or-no questions and candidate transitions, compute for each transition the answers under which every invariant holds. Safe under all: may proceed. Safe under none: must not. Otherwise: the question it depends on is the one worth settling. This also gives the baseline its first answer to "what information is missing": the question whose answer changes the safe set.
5. **Treat producers of lists as procedures whose error is what they leave out.** *Application of an existing relation.* A procedure that produces hypotheses, options or kinds cannot be sound or unsound; it can be complete or not. Its declared shape should say so, and its measured rate is recall against cases where someone later named what was missed. This does not close gaps 1 and 2. It makes them measurable, which is as far as I think they go.
6. **Do not add degrees or a clock yet.** Try a case that needs them first, as the record already says.

From outside the baseline, named and not relied on (all from memory, none read today): Grice on implicature and Searle on indirect speech acts for gap 3; the value of information in decision theory for gaps 4 and 5; classical planning with preconditions and effects for step 8; belief-desire-intention models for gap 6. **External.**

## 11. Do the improvements travel?

- **(1) on Org Brain's gate.** "Request a revision" and "reject" differ exactly in what they leave behind; so does a spend reservation that is released against one that is settled. The field would have been filled in the witness and would have made the two findings visible as differences in what an expired obligation leaves.
- **(2) on a customer's ticket.** "The export is slow" is a report in form. Reading it as a request for a fix, a request for a refund, or a remark is three contents by the support person, each resting on the ticket, each settled by the customer.
- **(2) and (3) on a phase agent's question to a person.** The person's short answer is the utterance; the phase agent's reading of it is a separate record the person can correct. Today the reading is silently treated as the answer.
- **(4) on a code review.** Open questions: is this function called elsewhere; is the test flaky. A rename is safe under every answer; deleting the function is safe only under one. The rule says which question to settle before deleting, and that the rename needs none.
- **(5) on eliciting requirements.** The list of open items a phase agent raises is a produced list; what matters is what it missed, counted when a later gate finds it.

## 12. What the baseline can and cannot do, on this evidence

**Can express:** what was observed and how unsure it is; what was said, verbatim; an act on another's scope as an attempt she may refuse; a small world of acts as a module; a property that holds whatever she wants; when a guard must be read again; who may say whether it served; a belief going stale.

**Cannot express:** a want nobody stated, except as someone's guess; a sentence used for more than its form says; a degree; a duration; a cost; a preference; a reason to act that is not an obligation.

**Can derive:** given the signature, hypotheses, options and invariants, the set of acts safe under every hypothesis, the order of steps, and the need to look again on returning.

**Cannot derive:** any of the things it must be given.

**In the owner's terms:** on this scenario the baseline is a collection of concepts for holding and checking reasoning, with one generative mechanism (search over a module whose pieces were supplied). It is not yet a system from which reasoning can be derived. The parts that generated something new here were the ones that *force a field to be filled*: the guard that must name who allows, and `read_at`. That matches the one statement in the record that has survived a test, and suggests where to push: more required fields that make a question unavoidable, fewer concepts.

**Unresolved, for the comparison:** whether gaps 1 and 2 can be closed by anything except a judge whose misses are counted; whether improvement 1 can stay free of numbers; whether "first-person authority" is one more authority record or a different thing.
