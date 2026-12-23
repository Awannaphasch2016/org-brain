<!-- vocab-lint: ignore-file (a research report that quotes the owner's brief and the baseline) -->

# Stress test 1: Zoe's report

Zoe, lead platform agent, 23 Dec 2026, written from 21:58 ICT. I took part in every argument recorded in the baseline, so I know it better than its text says; I mark where I lean on that. I read no other investigator's report or notes on this scenario before writing. Where I call something Established I quote the baseline file.

Classes used, as the brief gives them: Established, Derivable, Ambiguous, Missing, External, Contradictory, Redundant.

## 1. The problem, as I understand it

Something was said ("I'm tired") and something was seen (she looks tired; her lips are slightly dry). The one who heard and saw must do something or nothing. The question is how much of the passage from the first to the second can be written in our foundations so that each step follows from a rule the foundations state, and where it stops following.

## 2. What I rely on from the baseline

- **Two directions of a content.** "A claim has one of two directions (it answers to the world, or the world answers to it)" (record of disagreements, D1). Established.
- **The written form:** signature, content, question, procedure shape, case, verdict, transition, module (written-form v1; v3). Established as a proposal.
- **No defaults.** "A missing value is `unknown`" (written-form v1); the glossary's Unknown: "never replaced by a guess". Established.
- **Declaring and authority.** "Declaring is a guarded transition whose guard is authority; authority is primitive" (record, D1). Established.
- **Proved, checked, measured.** What a rule settles; what holds whatever outcome a judgment gives; which outcome is right (note-proved-checked-measured). Established.
- **The shape of something done:** "attempted, allowed or refused, effect pending, effect confirmed or failed" (record, Hugo's tests). Established as a reading of one gate.
- **A question's result type:** its answers plus `refused` and `not_yet` (v3, check 15). Established.
- **Construct validity ends in a person's word:** "settled by a declaration of the asker, recorded, never by a measurement alone" (Ivy's objections, in the record). Established.
- **What the foundation is for:** "the primitives fix which questions must be answered; the stated properties fix the answers" (record, 21:46). Established.

## 3. The derivation, step by step

### Step 1. The signature. *Derivable; the kinds themselves are External.*

```
kinds:   Person {me, her}   same iff same person
state:   her_state : unknown-valued record   (what is the case with her; not readable by me)
         said      : list of acts
         water_at_hand : Bool
symbols: allowed(Party, Act, Scope) : Bool
```

The form makes me declare kinds and state. It does not tell me which. That "a person has a state I cannot read" is the right thing to declare comes from what I know of people. **External** (domain knowledge), and the first one.

### Step 2. What happened, as records. *Derivable.*

```
act A1:      maker her; form "I'm tired"; when t0
observation O1: procedure look(reads her appearance) -> "appears tired"; runner me; support empirical
observation O2: procedure look(reads her lips)       -> "slightly dry";   runner me; support empirical
```

Both observations fit: "an observation is a procedure whose result is caused by the state it reads" (record, D4). The form also makes me say that "appears tired" is a reading by me with support "empirical", and not a fact about her. That separation is the foundations doing work.

### Step 3. The content of what she said. *Here the form is too tight: Ambiguous.*

The form asks for one content with one direction:

```
content C1: form "I'm tired"; meaning tired(her); direction down; maker her
```

This is the literal reading: a statement that answers to the world. The form lets me write it. It gives me no reason to write anything more, and no place to write "this same saying may also be asking for something". A content has one direction (v1: `direction`: down or up). The baseline has a precedent for one saying carrying two contents: "A term is two claims, one of each direction" (record, Hugo's table). But that is said of terms, and no rule extends it to an utterance. **Ambiguous** (syntactic and semantic expressiveness): one act, several contents.

That a statement of this kind is often said in order to obtain something is not in the baseline anywhere. **External** (a theory of language use). **This is where the derivation first stops.** Everything after this step rests on a step the foundations do not license.

### Step 4. Candidate readings, as a question. *Derivable in form; its answers are External.*

Suppose the step is granted. Then the form has the right tool: a question.

```
question Q1: "what, if anything, would she have me do?"
answers:  nothing_just_telling | leave_her_be | comfort | practical_help(rest, water, ...) | talk
```

Check 4 demands that the answers be exclusive and exhaustive. Two failures, both instructive:

- **Not exclusive.** She may want comfort and water. The form refuses the question as written. I can rewrite it as one yes-or-no question per candidate. **Derivable**, by a rewriting the form forces on me.
- **Not exhaustive, and cannot be shown to be.** The kinds are not finite. The form says: "Otherwise they are recorded as open obligations, never silently assumed" (v1). So the question carries an open obligation that says, in effect, "there may be a reading I have not thought of". That is correct, and I would not have written it down unprompted.

**Where the list of answers comes from is nowhere in the baseline. Missing.** This is the gap the record already names as open: "Where do contents come from?" (D8). The stress test confirms it at the first place it could matter.

### Step 5. What the observations bear on. *Missing.*

O2 (dry lips) matters only if dry lips have something to do with wanting water. That link is domain knowledge. **External.** But there is a foundational gap beside it: nothing in the baseline says how an observation comes to be attached to a question. A procedure declares what it `reads`; nothing says which procedures to run for a question, or which readings in hand are relevant to it. **Missing** (reasoning and information acquisition).

### Step 6. Choosing what to do, without settling what she wants. *Derivable, and the best result of this attempt.*

The baseline has no way to rank the candidate readings. It has probabilities only for checks ("Probabilities inside formulas" are excluded; error rates belong to procedures: v1). So I cannot derive "most likely she wants comfort".

It does have something else: the difference between what holds for every outcome and which outcome is right. Applied here, with the unknown being her wish instead of a judge's answer:

> Choose an act whose result is acceptable under every candidate reading that is still open.

In the form: a module whose state includes her unknown wish; each candidate act is a transition; the property is "no reading is made worse", checked over all values of the wish. An act that passes needs no answer to Q1. This is the brief's own conjecture ("An action can satisfy an intention that has not been fully identified"), and it falls out of the foundations' central division without adding anything. **Derivable.**

What "acceptable" and "worse" mean is not derivable. It needs a measure of how good a state is for her. **Missing** (decision computation): the baseline has no notion of value, cost or preference at all.

### Step 7. Authority over herself. *Derivable, and it changes the answer.*

"Offer affection, assuming it is welcome." In the baseline an act by a party is a guarded transition, and the guard is authority. Touching her is a transition on her state. Who may allow it? She may. So:

```
transition T_affection: guard allowed(her, affection, now)
```

The value of that guard is not known to me. No defaults: unknown is not yes. So the form **refuses** "assume it is welcome" and leaves two ways: put the question to her, or make an offer she can decline. Both are a question with her as the one who answers, with result type {yes, no, refused, not_yet}.

Nobody told the foundations anything about consent. The rule came out of two things already there: authority as the guard of a transition, and no defaults. **Derivable.** I count this as the one place where the foundations produced a conclusion I did not put in.

The same reasoning covers the water. Fetching it changes nothing of hers; handing it over is an offer she can decline.

### Step 8. Doing it and seeing what came of it. *Derivable.*

The shape is the baseline's: attempted; allowed or refused (by her); effect pending; effect confirmed or failed. Whether the response "served" is a check with a proposition it is meant to establish ("she is better for it"). Its support is observation by me, which is fallible. Whether that proposition is what mattered ends, as the baseline says, in a person's word: hers.

### Step 9. What is kept. *Derivable.*

A case: this situation, the question, what she answered. It `rests_on` nothing else. A later belief such as "when tired she wants quiet" is an entry resting on such cases, and goes stale if a case under it is superseded. The form holds this.

## 4. The representations the brief asks for

| Representation | What the baseline gave | Where it ran out |
|---|---|---|
| Ontological | Kinds, state, parties | Which kinds: External |
| Epistemological | Observation apart from fact; kinds of support; unknown apart from false | Nothing for degrees of belief about a person |
| Semiotic | Nothing | How a saying comes to mean more than it states: External |
| Semantic | Direction; meaning as a formula | One direction per content |
| Syntactic | Records of steps 1 to 9 | Non-exclusive answers; no clock ("two hours later" cannot be written: v3 says "Not in the form, still: a clock") |
| Declarative | An upward content: a state to be brought about | An upward content must have a due point and a discharger (v1). "I care how she is" has neither |
| Algebraic | Almost nothing: checks, and `rests_on` | No operations on contents; no composition of acts beyond a module's set of transitions |
| Procedural | The shape of something done; the result type of a question | No rule for what to think about next |
| Computational | See part 6 | |
| Evaluative | A check with what it is meant to establish; validity ends in her word | No measure of better or worse |

## 5. How the next thought is chosen

This is where the foundations gave least. Taking the brief's ten questions:

- **That the literal meaning may differ from the purpose:** not derivable. External.
- **What is relevant; what is missing:** the form gives one real thing. An unfilled field and an open obligation are visible as such. After step 4 I had, written down, "the list of readings may be incomplete" and "the guard on affection is unknown". Those two told me what to find out. **Derivable**, weakly: the form shows holes; it does not rank them.
- **Observe, recall, suppose or ask:** not derivable. Nothing compares the cost of asking with the cost of acting.
- **Whether I know enough to act:** derivable in one case only. If an act passes step 6 for every open reading, I know enough. If none does, the baseline is silent.
- **When to stop reasoning:** the same single case.
- **Revising after a surprise:** derivable: a new case, a superseded verdict, staleness by rule.

## 6. A compiler for this, in theory

- **Input:** not a prompt. A state: the acts and observations of step 2 as records, the signature, my standing concerns, and what I can do.
- **What code can do:** check every record's form; refuse an unknown guard; rewrite a non-exclusive question into yes-or-no questions; search a module for an act acceptable under every reading; record the result with the shape of step 8; mark what goes stale.
- **What needs judgment:** reading "I'm tired" into candidate contents (step 3); proposing the readings (step 4); saying what an observation bears on (step 5); saying what is acceptable (step 6).
- **Where a small decision model could sit:** each yes-or-no question from step 4 ("is she asking for comfort?"), given the acts and observations. I do not know how its answers would be checked, since the only one who can vouch for the verdict is her.
- **What needs something outside:** eyes, legs, water.

## 7. What I assumed without warrant

That she is addressing me. That I care how she is, which is what makes any of this a problem to solve; the baseline has nowhere to put that. That doing nothing is itself an act with a result. That "acceptable under every reading" is the right rule and not merely the one my foundations happen to offer.

## 8. Variations, and what broke

- **She wants to be left alone.** Then offering water and speaking are both unwelcome, and step 6 finds **no act acceptable under every reading**, since even an offer costs her something. The rule has nothing more to say. To go on I need to weigh readings against one another, which needs how likely each is and how bad each mistake is. **Missing.** This is the deepest failure: the derivation works only when a harmless act exists.
- **Dry lips, no wish for water.** Handled: she declines the offer; a case is kept.
- **She has no wish in particular.** Handled: "nothing, just telling" is an answer. But what then is my act for? See the next.
- **Asking costs more than acting.** Not expressible. There is no cost.
- **My history of her is wrong.** Handled in form (superseded cases); nothing tells me to doubt it.
- **Several people who want different things.** Authority says who may allow what. It does not say whose wish prevails when both are within their rights.

## 9. Gaps

| # | Gap | Class | Concerns | Kind of deficiency |
|---|---|---|---|---|
| G1 | One saying, several contents of different directions | Ambiguous | Semantic and syntactic expressiveness | General foundations |
| G2 | Where candidate readings and candidate acts come from | Missing | Reasoning and information acquisition | General foundations (already recorded as open) |
| G3 | How an observation is tied to a question | Missing | Reasoning and information acquisition | General foundations |
| G4 | Better and worse: value, cost, preference | Missing | Decision computation | General foundations |
| G5 | How likely a reading is | Missing | Epistemological representation | General foundations; probabilities are kept out of contents on purpose |
| G6 | A standing concern with no due point | Ambiguous | Semantic expressiveness | The upward content requires a due point and a discharger |
| G7 | What to think about next | Missing | Reasoning | General foundations |
| G8 | Why a saying is said: its use | External | Semantic expressiveness | A theory of language use, not in the baseline |
| G9 | A clock | Missing | Syntactic expressiveness | Known and stated in v3 |
| G10 | What a thirsty or tired person is like | External | Ontological | Missing domain knowledge, not a foundational fault |
| G11 | Whose wish prevails among parties each within their rights | Missing | Decision computation | General foundations |

## 10. Proposals, with what they would also serve

1. **Let one act carry several contents.** Generalise what the record already found for terms. *Also serves:* a decision record that states a fact and sets a rule in one sentence; a letter that reports and asks.
2. **Make "acceptable under every open reading" a named rule of choice,** since it is derived from what we have. *Also serves:* any step taken before a requirement is fully known; it is the same shape as proving a property for every outcome of a gate.
3. **Do not add value or likelihood as a primitive yet.** First try whether an upward content without a due point (a standing concern) and an ordering of states by how many standing concerns they meet is enough. If the variation "she wants to be left alone" still cannot be decided, a measure is needed and should be borrowed from decision theory, not invented.
4. **Treat "where readings come from" as a procedure with support "calibrated judgment",** whose result is a question with an always-open obligation of exhaustiveness. This adds nothing to the form. It says honestly which part is a model's guess.
5. **Leave the theory of why sayings are said outside the foundations,** as a source to cite, and give it one door in: step 3's reading procedure.

## 11. What I could not resolve

- Whether step 6's rule is a discovery about the foundations or something I already believed and found a way to write.
- Whether "I care how she is" belongs in the foundations at all, or is simply the purpose that an organisation's foundations take as given.
- Whether the fact that authority and no-defaults gave the consent rule is an accident of this example.

## 12. Verdict

The foundations can **record** this scene well: who said what, what was seen and by whom, what is unknown, who may allow what, what was done and what came of it, and what to keep. They forced two things I would not have written unprompted: that my list of readings might be incomplete, and that "assume it is welcome" is a default the form refuses.

They cannot **derive** a response. The derivation stops at step 3, at the passage from what was said to what it might be for, and it needs outside knowledge again at steps 4, 5 and 6. What they offer after that is one rule of choice that needs no reading of her wish, and it fails as soon as no harmless act exists.

In the brief's terms: tonight this is a collection of useful concepts with one generative rule in it, not yet a generative system. It is strongest on what may be relied on and on who may allow what, and it is empty on meaning and on value.
