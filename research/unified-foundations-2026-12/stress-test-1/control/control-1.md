I am control-1, a reader given the brief and no foundations.
I read no other file.

# Control report 1: deriving a response to "I'm tired" from the brief and general knowledge

**Conditions.** Read: `BRIEF.md`, whole. Not used: any other file, repository, web page or search. One small calculation was run (section 5); its input numbers are my inventions. Words marked *judgment* are places where I used ordinary human sense and could not derive the step. The person on the sofa is called **I**; his girlfriend is **she**.

**The result in brief.** Turn to her, acknowledge what she said in a few words, and stay. Watch what she does. Then take the smallest further step her behaviour supports: be quiet with her, listen, put water within her reach, or offer closeness that she can decline without effort. Water and affection are possible second steps, not the answer. The structure of this derivation is general. Its content (what tired people tend to want, what touch means, what a sentence costs a tired person) came almost entirely from general knowledge of people.

## 1. The problem and its formal statement

### 1.1 Understanding

She has done two things: sat down beside me and said two words. I have seen two things: she looks tired, and her lips look slightly dry. I must choose what to do next, and doing nothing is also a choice she will notice. I do not know what she wants, or whether she wants anything. What I do will help or not help her, and will also show me more about her state.

So this is not "decode the sentence, then act". It is a choice under uncertainty in which each act both changes the world and produces information.

### 1.2 Notation, and why

I use a **decision problem with hidden state**: a list of possible situations, a list of observations, a list of acts, and a rule for choosing. Each act is written with **preconditions** (what must be true before it may be done) and **effects** (what it changes), as in automated planning. Each statement carries a **standing**: observed, reported, inferred or assumed.

Reasons:

- Her needs cannot be seen, so a notation that assumes a known state would hide the main difficulty.
- An act may be forbidden, not just unattractive. Preconditions express that; scores alone do not.
- I use ordered comparisons rather than probabilities where I can, because I have no source for the probabilities.

I rejected pure logic, because it has no natural place for "probably" or "at small cost". I rejected a full probabilistic model as the main form, because its numbers would be invented and would look like knowledge.

### 1.3 The formulation

```
Problem P = (Agents, H, O, K, A, C, R, choose, revise)

Agents = { I, she }
H   possible needs of hers. Several may hold at once, so a situation is a SUBSET of H:
    h1 quiet rest in company     h4 practical relief (thirst, a chore lifted)
    h2 being heard               h5 nothing wanted; she is only saying it
    h3 physical closeness        h6 to be left alone
    h7 something more serious (illness, distress)
    h0 something not on this list
O   observations, each with a standing
K   background knowledge, each item with source and age
A   acts; each act a = (pre, effects on world, signals it sends, what it could reveal,
                        cost to her, cost to me, how it can be undone)
C   constraints no benefit can buy off (her consent over her body; no deception; safety)
R   what I am trying to do: serve her, while also having needs of my own
choose : (beliefs, A, C, R) -> act
revise : (beliefs, act, new observation) -> beliefs
```

## 2. Concepts and sources relied on

No foundation was available, so every source is a field of general knowledge, recalled without looking anything up.

| Concept | Field or theory |
|---|---|
| Saying something is doing something; literal content differs from the act performed | Philosophy of language: speech act theory (Austin, Searle) |
| Hearers infer more than is said, from the assumption that speaking was worthwhile | Pragmatics: Grice; relevance theory (Sperber and Wilson) |
| Belief, hidden state, choice by consequences | Decision theory; partially observable decision processes |
| Choose the act whose worst shortfall is smallest | Decision theory under ignorance: minimax regret (Savage) |
| Seek information only if it could change the act | Value of information |
| Stop when good enough | Bounded rationality (Simon) |
| Acts with preconditions and effects | Automated planning |
| Small disclosures as openings, and turning toward them | Psychology of close relationships ("bids", Gottman; responsiveness, Reis) |
| Help matched to the kind of support wanted | Social support research |
| Consent belongs to the person touched, is specific, and can be withdrawn | Ethics |
| Correcting course from observed effect | Control theory: feedback |

## 3. Derivation, step by step

**Step 1. Record what happened, separating kinds of evidence.**

```
o1 she entered and sat beside me                 observed
o2 she said "I'm tired"                          observed (that she said it)
o3 she is tired                                  reported by her
o4 she looks tired                               my reading of her appearance
o5 her lips look slightly dry                    my reading, "slightly"
g1 I have been here two hours; I do not know what she did in that time   known gap
```

*Knowledge used:* the difference between an event, a report and an inference (theory of knowledge). o3 and o4 agree, so tiredness is well supported. It is not explained: tired from what, and in what sense, is open.

**Step 2. Ask what the sentence does, not only what it says.** Its literal content is a state. I could already see that state, so the content alone adds little. She also said it to me, at the moment of sitting down. This makes it likely, not certain, that saying it had some function: sharing, explaining her mood, opening a conversation, asking indirectly, or simply letting it out. *Knowledge used:* pragmatics. *Limit:* "speaking has a purpose" is a useful default here, not an axiom. h5 stays on the list so that the derivation does not depend on it.

**Step 3. List the possible needs, allowing several at once and leaving a place for the unlisted.** This gives H. *Knowledge used:* general knowledge of people. *Judgment:* nothing in the formalism produces this list. This is the largest import in the report.

**Step 4. Weigh the evidence, by order only.**

- Sitting beside me counts mildly against h6 (alone): she could have sat elsewhere. It does not exclude it, because this may be the only sofa.
- Addressing me counts mildly for h2 and for company in general.
- Dry lips count weakly for thirst. Weather, talking, or habit explain them as well. They count for nothing about closeness or being heard.
- Nothing points to h7, but its cost if missed is high, so it is watched for, not acted on.

Result: h1 to h5 are all live and I cannot rank them reliably. *Knowledge used:* an observation supports a hypothesis only to the degree that it would be less expected otherwise (Bayesian reasoning, used qualitatively).

**Step 5. Ask whether I must know which need it is.** Only if different needs call for incompatible first acts. So compare acts against needs before trying to reduce uncertainty. *Knowledge used:* value of information.

**Step 6. List acts, including doing nothing, asking, and combinations.**

| Act | Precondition | What it signals | Main risk |
|---|---|---|---|
| Carry on as before | none | "I did not notice" | Ignoring an opening |
| Acknowledge briefly, turn to her, stay | I am present and able | "I heard you" | Very small |
| Fetch water in silence | water available | "I saw a need", or "I left when you sat down" | Leaving; answering a remark with a task |
| Touch at once | **she welcomes it now** | closeness | Unwanted touch |
| "What do you need?" | she has energy to answer | willingness, but hands her work | Demand on a tired person |
| Advise ("go to bed") | none | "here is your solution" | Dismissal |
| Acknowledge, watch, then take a small fitting step | present, able to notice | attention, and room to steer | Too tentative if the need is obvious |

*Knowledge used:* general knowledge of how acts are read by others. *Judgment:* the "signals" column.

**Step 7. Remove what is not permitted.** Touch at once has a precondition whose truth only she can settle, and I have no evidence for it in this moment. The brief itself says "assuming it is welcome", which places the condition outside the evidence. So touch is not yet available as an act done *to* her. An *offer* of closeness is available, provided declining costs her nothing. *Knowledge used:* ethics of consent.

**Step 8. Compare what remains across the live needs.** Acknowledging and staying does something for h1, h2, h3 and h5, and harms none of them. Water serves h4 and is poor as an answer to h2 if it is all I do. Advice is no better than acknowledging under any need I listed. A sequence that begins with acknowledgment keeps every later act open, while leaving the room first does not. *Knowledge used:* robustness across cases (minimax regret). Section 5 tests this.

**Step 9. Decide whether to ask first.** Asking is itself an act, with a cost to her. Since the first act is the same under nearly all live needs, an answer would not change it, so asking has no value *before* it. After it, a light question may have value if her behaviour leaves the second act unclear. *Knowledge used:* value of information, minus cost of asking.

**Step 10. Act, and treat what follows as evidence.** Turn to her, put aside what I was doing, and say something short, such as "Long day?" or "Come here, sit." The words must be answerable with a nod or ignored without awkwardness. Then:

| What I then see | What it supports | Next step |
|---|---|---|
| She begins to talk | h2 | Listen; do not solve |
| She leans in or reaches for me | h3 | Return closeness at the level she set |
| She closes her eyes, goes quiet | h1 | Stay, be quiet, lower light or noise |
| She rubs her throat, looks about, mentions a chore | h4 | Bring water, or do the chore |
| She turns away, gives one-word answers | h6 | Give space, stay reachable |
| She seems unwell or very distressed | h7 | Ask directly; get help if needed |
| No clear sign | still open | Put water within reach without comment, or offer once: "Want anything, or just sit?" |

**Step 11. Stop deliberating when** the best next act is the same under every need still live, or when waiting costs more than the remaining risk of a cheap, reversible act. A pause of several seconds is already an answer to her. *Knowledge used:* bounded rationality.

**Step 12. Judge and learn.** See section 6.

## 4. The same formulation in several forms

**Ontological.** Agents; states of agents (tired, thirsty); events (entering, saying); acts; relations (beside, addressed-to, partner-of); permissions owned by an agent.

**Epistemic.** `standing(s) ∈ {observed, reported, inferred, assumed}`, with holder, time and source. "She is tired" and "I believe she is tired" are different records.

**Semiotic.** `meaning(utterance) = f(words, speaker, hearer, timing, place, shared history)`. The words are the smallest input. f is not computable from the words alone.

**Semantic types.**

```
Utterance : Event        Report : Agent × Proposition     Need : Agent × Condition
Hypothesis : Set(Need)   Act : State -> State × Signal × Evidence
Permission : Agent × Act × Time        (owned by the agent affected)
```

**Declarative.** What should be true, without saying how:

```
she has been acknowledged
∧ nothing was done to her that she did not welcome
∧ her effort was not increased
∧ (some live need is better served  ∨  no need existed and nothing was imposed)
∧ later options remain open
```

**Algebraic.** Two compositions matter. `a ; b` does a then b. `a ; case(o)` does a, observes o, then branches. Properties found:

- Order matters. "Acknowledge ; water" and "water ; acknowledge" have the same physical parts and different signals.
- `permitted(a ; b)` is not `permitted(a) ∧ permitted(b)` judged at the start, because a may change whether b is permitted.
- An act covers the needs it serves: `covers(a) ⊆ H`. If one act covers every live need acceptably, the need does not have to be identified. This is the exact sense in which intention can stay unknown.

**Procedural.**

```
record observations with their standing
propose needs (several may hold; keep "other")
loop:
  permitted := acts whose preconditions hold and which break no constraint
  if one permitted act is acceptable under every live need: do it
  else if some cheap observation or question could change the choice,
          and its cost to HER is less than the loss it avoids: do that
  else do the most reversible permitted act with the smallest worst shortfall
  observe; revise needs; revise permissions
until she is settled, or she signals enough, or nothing further would help
```

## 5. Reasoning, information seeking, and a check on the choice

**How the next thought is chosen.** One question drives it: *what do I not know that could change what I do next?* If nothing, act. If something, use the cheapest source in terms of cost to her: look first, recall second, ask third. This accounts for most of the brief's section 5. It does not account for *having the idea* that a need might exist; see gap G1.

**The check.** I gave each act an invented score from -2 to 2 under six needs (h1 to h6) and compared them.

| Act | Largest shortfall from best | Worst score |
|---|---|---|
| Acknowledge, watch, then step | 1 | 0 |
| Acknowledge and stay | 2 | 0 |
| Acknowledge, then water, staying open | 2 | -1 |
| "What do you need?" | 2 | -1 |
| Water in silence | 3 | -1 |
| Touch at once | 3 | -2 |
| Carry on | 4 | -2 |
| Advise | 4 | -2 |

I then drew 20,000 random weightings of the needs, first with the scores fixed, then with each score shifted at random by -1, 0 or +1.

| Act chosen as best on average | Scores fixed | Scores shifted |
|---|---|---|
| Acknowledge, watch, then step | 67% | 37% |
| Acknowledge, then water | 23% | 25% |
| Acknowledge and stay | 0% | 24% |
| Water in silence | 9% | 10% |
| All others together | about 1% | about 4% |

**What this shows.** Beginning with acknowledgment is stable: the three acts that do so win about 86 to 90 percent of the time between them. *Which* of the three is best is not stable, and depends on invented numbers. So I claim the first move and do not claim a fixed second move.

**What it does not show.** The scores hold my own view of people. The calculation tests whether my conclusion follows from my assumptions, not whether they are true. Touch was scored here for comparison only; step 7 had already removed it.

## 6. What an acceptable response must satisfy, and how to know if it served

**Any acceptable response must:**

1. Show her that she was heard.
2. Do nothing to her body without her welcome, now, not only by past habit.
3. Not add to her effort more than it relieves.
4. Be tolerable under every live reading, not only the likeliest.
5. Be easy to decline, and easy to undo or stop.
6. Leave room for her to show or say what she wants.
7. Rest on what was seen, without presenting a guess as a fact ("you're dehydrated").
8. Be within what I can actually do, and honest about my own state.

Water, a kind word, silence together, or a hand held out can all meet these. So the specification selects a family of responses, not one.

**Who judges.** She does, about whether it served her. I can judge only whether I acted well on what I knew. These come apart: a good choice may land badly, and a careless one may land well.

**How to know afterwards.** Near signs: she eases, stays, talks, drinks, leans in; or she stiffens, withdraws, or gets sharper. Later signs: she says so, or brings such things to me again. The signs are weak, since she may be polite, or feel better for another reason. An untouched glass shows that water was not wanted then, not that the response failed. Asking "did that help?" each time would defeat the purpose.

## 7. A theoretical compile and run model

**Input:** not a sentence but a bundle of the event record, background knowledge with source and age, available acts, constraints, and whose interests count.

**Intermediate forms:** (1) records with standing; (2) a set of live needs with support for and against; (3) a table of acts with preconditions, effects, signals and costs; (4) a conditional plan, which is a first act and branches on what is seen; (5) a run record.

| Transformation | Mechanism |
|---|---|
| Attaching time, source and standing | Deterministic once the kind of source is known |
| Reading tiredness from a face | Perception, uncertain |
| Proposing possible needs | Semantic judgment; open-ended |
| Rating how an act would be read | Semantic judgment |
| Checking preconditions and constraints | Deterministic **if** the facts are present; "welcome now" often is not |
| Choosing among listed acts from given ratings | Deterministic, or a decision circuit |
| Classifying her reaction into one of the branches | A bounded judgment; suits a classifier that also reports confidence |
| Doing the act | External ability |

The brief names JEV and does not define it. If it is a mechanism that picks among given options, its place is the last bounded judgments: choosing a branch and choosing an act. It could not supply the options, and supplying the options is where the difficulty lies.

**Composition:** an act may follow another when the first act's effects do not break the second's preconditions, checked at the time, not in advance. **Return path:** what is observed after the act becomes a new record, compared with what the act was expected to bring; a mismatch lowers the support of the need that motivated it.

**The boundary found:** opening the set of possibilities needs judgment; choosing within a closed set can be computed; permission needs the other person.

## 8. Assumptions, uncertainties and unexplained intuitions

- She and I are on good terms, share a language, and there is no recent quarrel. A quarrel would change nearly everything.
- I am able and willing. The brief does not say whether I am also exhausted.
- "Dry lips" was mentioned because it was noticed. The scenario may be steering the reader to water; I kept its weight low.
- *Unexplained:* why "Long day?" is light and "What do you need?" is heavy. I am confident in it and cannot derive it.
- *Unexplained:* that getting up just as she sits down can feel like leaving.
- *Unexplained:* that being heard is a need at all, on a level with thirst.
- *Unresolved:* how long to watch before the next step.
- *Unresolved:* whether my needs belong in the same comparison as hers, or only as limits on what I can offer.

**Failed attempts, kept:**

1. *Infer the intention, then satisfy it.* Failed at once: the evidence does not pick one, and she may have none.
2. *One probability per need, summing to one.* Failed: needs overlap. She can want quiet and closeness together. I changed a situation to a subset of needs.
3. *Treat touch as an act with a high possible cost.* Failed: a high enough benefit would then justify unwelcome touch. I moved it from the scores to the permissions.
4. *A fixed bundle: acknowledge, water and affection.* It covers most needs on paper. It fails h6 and h5, ignores what she shows in between, and treats covering as piling on.

## 9. Attack on the formulation: the brief's variations

| Variation | What happens | Verdict |
|---|---|---|
| Wants to be left alone | First act costs her little; her withdrawal selects "give space". A person who will not signal gets one unwanted sentence | Holds, with small harm |
| Wants to talk | Acknowledgment opens it; water first would have interrupted it | Holds |
| Dry lips, no water wanted | Water was never the first act, and declined water removes only that branch | Holds |
| No particular desired outcome | Covered by h5. But "serve her need" then has no target, and I fell back on "impose nothing" | Holds only because of an added clause |
| Several people, conflicting intentions | R names one person served. I have no rule for weighing two people's needs | **Breaks** |
| My historical knowledge is wrong | Records have source and age, so present signs should outweigh habit. But a false belief also shapes how I *read* the signs, and nothing in the loop detects that | **Partly breaks** |
| Available acts constrained | Filter removes them. If acknowledgment itself is impossible (a call, another room), the best act is a promise to return, which I had not listed | Holds in form; the act list was incomplete |
| Acting on a wrong reading could do harm | Reversible-first handles small harm. If all acts, including waiting, are irreversible, the rule gives no guidance | **Breaks at high stakes** |
| Asking costs more than a low-risk act | This is step 9 | Holds |

**Further attacks of my own:**

- **The need not on the list.** Being robust across listed needs says nothing about an unlisted one. h0 is a label, not a protection. Only watching her response helps.
- **Repetition.** The hundredth time, the same careful acknowledgment may sound mechanical. The formulation sees a single evening, not a relationship.
- **Being seen to calculate.** Part of what serves her may be that I respond because I care. The formulation describes the act and not the regard behind it.
- **Obvious cases.** If she says it while reaching for me, eleven steps are absurd. The loop should end after one pass, and it does, but only because I judged the signal to be obvious.

**The deeper problem behind the breaks:** the formulation takes three things as given: the list of possibilities, whose interests count, and how signs are read. Every serious failure is a failure of one of the three.

**Alternative formulations.** (a) *Habit:* people who know each other respond by a learned pattern, with deliberation only when it misfires. Cheaper and probably closer to real life, but it explains little. (b) *Joint activity:* the two of us work out together what is going on, so meaning is made between us, not hidden in her and decoded by me. This better fits a speaker who does not know what she wants. My loop approximates it but still treats her as a source of evidence, not as a partner in the inquiry. (c) *Duty or care:* begin from what one owes a partner who says she is tired. It gives the first act faster and needs no list of needs, but does not choose the second.

## 10. Purpose and intention

- **Purpose of a communication, its function, and the speaker's intention should be kept apart.** She may intend nothing beyond saying it, and it can still function as an opening.
- **An act can serve a need nobody identified.** Then it served by coverage, and it is wrong to record afterwards that the intention was "found".
- **Identifying the intention is worthwhile only when it would change the act.**
- **My purpose is not hers.** I may want to be a good partner, or want quiet myself. If the first replaces hers as the measure, I will count my bringing water as success whether or not she wanted it.

## 11. Gap analysis

I cannot classify concepts as established, ambiguous and so on. For each I say what I would expect of a foundational system.

| Concept used | Expected home |
|---|---|
| Event, state, agent, relation | Define |
| Standing of a statement (observed, reported, inferred, assumed), with holder and time | Define |
| Need or desired condition | Define |
| Act with preconditions and effects | Define |
| Permission owned by the person affected | Define |
| Purpose, function and intention as three things | Define |
| Support of evidence for a hypothesis | Define, or derive from a rule of evidence |
| Expression as an act that differs from its literal content | Derive from act, event and expression |
| Doing nothing as an act | Derive |
| Asking as an act with a cost | Derive |
| "Do not identify the need if the act is the same" | Derive |
| Conditional plan and return path | Derive from composition and observation |
| Sufficiency for stopping | Derive from value and cost |
| Which quantity to protect first (worst case, average, a floor) | Define as an explicit, changeable choice |
| What tired people tend to need | Subject knowledge |
| How touch, water, advice or silence are read | Subject knowledge, varying by culture and couple |
| What dry lips indicate | Subject knowledge |
| What *she* tends to want | Knowledge of this person, from history |

**Gaps in my own formulation:**

| Gap | Kind | Origin |
|---|---|---|
| G1. Nothing generates the list of possible needs or acts | Reasoning and information acquisition | General method, plus missing subject knowledge |
| G2. Nothing weighs several people's needs | Decision computation | General method |
| G3. "Signals sent" is a bare list with no way to compute it | Semantic expressiveness | Mostly subject knowledge |
| G4. Wrong beliefs distort the reading of evidence, undetected | Knowledge revision | General method |
| G5. No measure of cost to another person | Ontological completeness; decision | Both |
| G6. Success is judged by her but seen only through weak signs | Verification and feedback | Partly inherent |
| G7. Reading faces, fetching water, moving | Operationalization | Missing implementation capability |
| G8. The numbers in section 5 | Evidence | Limitation of this investigator |

## 12. Proposed improvements, with other uses

1. **Give every act four faces: what it changes, what it signals, what it reveals, and what it costs whom.** This makes speaking, asking, touching and waiting one kind of thing. *Elsewhere:* a manager asking for a status report changes nothing in the project, signals doubt, reveals progress, and costs the team an hour.
2. **Ask "would knowing change the act?" before every inquiry.** *Elsewhere:* a doctor omits a test when each possible result leads to the same treatment.
3. **Keep permission apart from benefit, with a named owner and a time.** *Elsewhere:* access to a customer's data is not justified by how useful it would be.
4. **Let several needs hold at once, and keep an "unlisted" place that forces observation after acting.** *Elsewhere:* a bug report may reflect a defect, a missing explanation and a frustrated user together.
5. **Generate possibilities by varying the parts of the situation** (who, state, relation, timing, what could be lacking) rather than by recall. This is only a partial answer to G1, since "what could be lacking" still needs content.

None needs a new primitive beyond act, state, agent, evidence and permission.

## 13. Assessment

**Can be expressed without knowing people:** the kinds of evidence; that a sentence is an act; comparison of acts across uncertain needs; when to ask; when to stop; permission; the return path.

**Cannot be produced without knowing people:** the needs, the acts, how acts are read, what they cost, and what her reactions mean.

I would have reached the same response without the formalism. What the formalism added was discipline. It lowered the weight of the dry lips, showed that touch is a matter of permission and not of score, showed that the need does not have to be identified, and showed that my preference for a particular second step was not supported.

**A warning for the comparison.** If reports from the arms that had foundations also contain "acknowledge first", "small reversible step", "consent for touch", "ask only if it changes the act" or "she judges", that is not evidence for the foundations. All of these appeared here without them. Better evidence would be a derived list of needs, a rule for conflicting people, or a derivation that names its rule at each point where I wrote *judgment*.

## 14. Every question I had to ask myself, in order

1. What exactly happened, and what is only my reading of it?
2. How well supported is each thing I think I saw?
3. What do I not know about the two hours before?
4. If I could already see she was tired, what did saying it add?
5. Did she need to have a purpose in saying it?
6. What might she want or need, and could several of these be true together?
7. Could she want nothing?
8. What if the real need is not on my list?
9. Which observation actually favours one need over another?
10. How much should the dry lips count, and am I being led by their mention?
11. Do I need to know which need it is before I act?
12. What could I do, including nothing, and including asking?
13. What would each act say to her, apart from what it does?
14. What must be true before each act is allowed, and who decides that?
15. Is touch welcome now, and how could I know without making her work?
16. Which act is acceptable under every need still possible?
17. Which acts close off later ones?
18. Does the order of the acts matter?
19. Would asking change what I do first? What would asking cost her?
20. When have I thought enough?
21. After the first act, what should I look for, and what would each sign mean?
22. What would make me stop or withdraw?
23. By what rule am I choosing, and why that rule and not the likeliest case?
24. Does my conclusion depend on numbers I invented?
25. Who decides whether it served, and how would I find out without burdening her?
26. If it goes badly, was the choice wrong or only the outcome?
27. Whose purpose am I serving, hers or my wish to be seen as helpful?
28. What about my own state and needs?
29. What should I remember for next time, and how sure should I be of it?
30. Which of these steps did I derive, and which did I simply know?

## 15. What foundations would need for this to go through without general knowledge of people

1. **A definition of agent** that includes having inner states others cannot see, needs that may conflict or be unknown to the agent itself, and limited energy.
2. **A general account of need**: a condition whose absence costs an agent something, together with a way to *generate* candidate needs from an agent's kind and present state.
3. **An account of expression as an act**, with function kept separate from literal content and from intention, and with "no purpose" allowed.
4. **Standing for every statement**: who holds it, how they came by it, when, and what would overturn it.
5. **A rule of evidence**: when an observation favours one hypothesis over another.
6. **An account of acts** covering change, signal, revelation, cost and reversibility, with doing nothing and asking included.
7. **A theory of how an act is read by another agent.** This is the hardest item. At the least: an act shows what its doer noticed and gave priority to, and leaving shows less attention than staying.
8. **Permission** owned by the agent affected, specific to act and time, and able to be withdrawn. Alongside it, the difference between doing and offering.
9. **An explicit rule of choice** under uncertainty, saying what is protected first and why, and what happens with several people.
10. **A rule for inquiry and stopping**: seek only what could change the act, at less cost than the loss avoided.
11. **A rule for judging**: who may say it served, and the separation of a good choice from a good outcome.
12. **A rule for revision** that covers beliefs, permissions and the *way of reading signs*, not only the conclusions.
13. **A declared doorway for subject knowledge**: a named place where facts such as "tired people have little energy for questions" enter, marked with source and confidence.

Even with items 1 to 12, I do not believe the foundations could produce the particular facts about tiredness, water, lips or touch, and I do not think they should try. A fair test is whether they *ask for those facts at the right place, by name*. If they do, they are generative in the sense the brief asks about. If the facts arrive unannounced, the reader's own knowledge did the work.
