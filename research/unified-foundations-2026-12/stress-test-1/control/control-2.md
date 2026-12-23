I am control-2, a reader given the brief and no foundations.
I read no other file.

One disclosure: the session I run in showed me, unasked, a short index of one-line titles of project notes. I opened none of them. None states the foundations, and I used none of them here.

Every number below is invented by me to test the shape of the argument. None is a measurement.

---

# 0. The result in short

**Response reached.** Turn towards her at once and acknowledge what she said in a few words that need no answer ("Long day, hm"). Leave an opening for closeness that she can take or ignore, such as an open arm. Pause and watch what she does. Then, unless she has settled against you or shown she wants quiet, make one cheap offer: "I'm getting some water, want one?" Fetch it if she says yes or shrugs. Touch follows her move or a standing understanding between the two of you; it is never a guess carried out on her.

**Rule that chose it.** Do now whatever is good across the whole range of plausible readings and easy to undo. For everything whose worth depends on the reading, let her next move decide, or turn the act into an offer. Never do what lacks permission, however good its expected result.

**What the control arm shows.** The *shape* of this answer (state, evidence, options, choice, check) comes from general theory. Almost every step that made it *this* answer came from knowledge of people. Section 11 lists those steps.

# 1. The problem and the notation

## 1.1 What is being asked

He has a new observation: an utterance, a look of tiredness, dry-looking lips, and the fact that she sat beside him. He must choose what to do next, including doing nothing, though he does not know what she would welcome. "Doing nothing" is also a response, because she will read silence as one. So the question is not "what does the sentence mean?" but "which next move is acceptable given what I cannot know?"

## 1.2 Notation chosen, and why

I use a **partially observed decision process**: a model of a chooser who cannot see the true state, holds a belief about it, acts, and sees a result that changes the belief. I add three things:

- **Ranges in place of single probabilities**, because nobody could defend "0.62 that she is thirsty".
- **Preconditions and effects on each act** (from planning theory), because permission and ability decide whether an act is available at all.
- **Provenance tags** on each statement (seen, heard, inferred, assumed), because the usual form forgets where a belief came from.

Reasons for the choice: it treats speaking, asking, looking, fetching and waiting as one kind of thing, namely acts with effects. That is what the scenario demands, since she speaks and he may answer with his body. It also contains the loop from result back to belief. Rejected alternatives are in section 8.

## 1.3 The formulation

```
Agents        H (he, the chooser), S (she)
Time          t0 = he sits down;  t1 = t0 + 2h, she enters, sits, speaks

Hidden state  x = (tired, thirsty, W, R)
  W  = the set of things S would welcome now, a subset of
       { ack       being heard
         ease      bodily comfort, e.g. water
         close     physical closeness
         talk      telling what happened
         quiet     no demands
         relief    a chore taken off her
         alone     his absence }
       W may be empty. Members can hold together.
       talk and quiet exclude each other at one moment.
  R  = standing understandings between H and S (habits, permissions)

Evidence      e1 HEARD  S said "I'm tired"
              e2 SEEN   S looks tired
              e3 SEEN   lips look slightly dry
              e4 SEEN   S came in and sat beside H
              e5 KNOWN  H has no report of S's last two hours
Belief        B = a set of probability assignments over x (not just one)

Act           a = (precondition, effect on world, effect on S's burden,
                   what it lets H observe, how reversible it is)
Admissible    Adm(B) = acts whose preconditions hold, permission included
Judge         V_S(outcome): S's own valuation. H has only an estimate of it.
              V_H(outcome): H's own valuation (his effort, his wishes)
```

**Task.** Find a policy, meaning a first act plus a rule from what he then sees to the next act, that is admissible and holds up across all of B.

# 2. Sources relied on

No foundations were given. General sources, as far as I know them:

| Used for | Field or theory |
|---|---|
| An utterance does something besides stating | Speech-act theory (Austin, Searle) |
| Why say it, to him, now | Conversational implicature: meaning suggested, not stated (Grice); relevance theory (Sperber and Wilson) |
| State, belief, act, result | Decision theory; partially observed decision processes |
| Ranges instead of points | Imprecise probability; robust choice |
| When to look or ask first | Value of information |
| Good enough and stop | Bounded rationality, "satisficing" (Simon) |
| Preconditions and effects | Planning in artificial intelligence |
| Small bids for attention matter; replies should fit the need | Relationship and social-support psychology |
| Touch needs the other's agreement | Ethics of consent |
| Dry lips as a sign | Everyday physiology; a weak sign |

# 3. Derivation, step by step

**Step 1. Separate what was observed from what was concluded.** "She appears tired" is already a judgement. The raw observation is posture, eyes, voice. "Lips look dry" is an observation; "thirsty" is not.
*Knowledge: epistemology, evidence versus inference.*

**Step 2. Notice that a response is owed.** An utterance addressed to him opens a slot, and silence fills it with a meaning. So "do nothing" enters the option list with an effect of its own.
*Knowledge: conversation analysis. Specific to people.*

**Step 3. Notice that the literal content does not explain the event.** The sentence reports a state he could largely see. Saying something nearly known to the hearer costs effort, so the content alone gives a poor reason for saying it. That gap prompts a search for what else the utterance does.

```
new_information(e1 | e2) is small   and   act of saying is chosen
  => consider functions of e1 other than informing
```

*Knowledge: Grice, relevance theory.* The rule only prompts a search. It does not prove a hidden purpose: she may be sighing in words.

**Step 4. Generate candidates for W.** Being heard, bodily ease, closeness, talk, quiet, a chore lifted, solitude, nothing.
*Knowledge: common experience of tired people. No theory I have generates this list. It is the largest unexplained jump in the derivation.*

**Step 5. Weigh the evidence roughly.**

- e4 (sat beside him) lowers `alone` and raises `ack` and `close`. It is weak if this is the only seat.
- e1 (said aloud, to him) raises `ack`.
- e2 supports `tired` strongly. It raises `quiet` and lowers her capacity to answer questions.
- e3 supports `ease` weakly. Dry lips also come from weather, talking or habit.
- e5 means the cause of the tiredness is unknown, and the cause matters for `talk` and `relief`.

*Knowledge: domain knowledge about cues, with Bayes' rule for direction only.*

**Step 6. Do not try to pick the true reading.** Candidates are not rivals, since several can hold at once. What matters is whether they disagree about the next move.

```
Readings w1, w2 are equivalent for choice at B
  iff the same acts are acceptable under both.
Distinguish readings only when they are not equivalent.
```

*Knowledge: decision theory. This is general, not specific to people.*

**Step 7. List acts, including the lighter version of each.** An act done *to* her can often be turned into an *offer*: "fetch water" becomes "want some water?"; "embrace" becomes "open arm". An offer keeps most of the gain and removes most of the harm if wrong, because she can decline cheaply.
*Knowledge: politeness theory (Brown and Levinson); the general idea of keeping options open.*

**Step 8. Filter by permission and ability before weighing.** Embrace requires permission: her present signal, or a standing understanding with no sign against it now. The brief says "assuming it is welcome", and that assumption is a precondition that must be established. Permission is not a cost to be outweighed.
*Knowledge: ethics. The general form (a hard precondition) comes from planning.*

**Step 9. Weigh the survivors.** For one act serving one need, let p be the chance the need is present, g the gain if it is, c the harm if it is not. The act is worth doing when

```
p*g > (1-p)*c     i.e.    p > c/(c+g)      call the right side the bar
```

With ranges there are three verdicts: **IN** when the lowest p clears the highest bar, **OUT** when the highest p misses the lowest bar, **OPEN** otherwise.

| Act | p | g | c | bar | verdict |
|---|---|---|---|---|---|
| Short acknowledgement | .70-.95 | 2-4 | .1-.5 | .02-.20 | IN |
| Offer water in passing | .30-.70 | .8-1.8 | .05-.2 | .03-.20 | IN |
| Get up and fetch water unasked | .30-.70 | 1-2 | .2-1 | .09-.50 | OPEN |
| Open arm, no pressure | .30-.80 | 1.5-3.5 | .05-.3 | .01-.17 | IN |
| Embrace, no signal yet | .30-.80 | 2-4 | 1-6 | .20-.75 | OPEN, and barred by step 8 unless permission holds |
| "What do you need from me?" | .10-.50 | 1-2 | .5-1.5 | .20-.60 | OPEN |
| Advice ("sleep earlier") | .02-.10 | 1-2 | 1-3 | .33-.75 | OUT |
| Leave the room for good | .02-.20 | 2-3 | 2-5 | .40-.71 | OUT |

The inputs are my guesses, so the table proves nothing about her. It shows something about form: **turning a deed into an offer moves it from OPEN to IN without learning anything new.** Lowering the cost of being wrong can replace finding out.

**Step 10. Notice that adding up all the IN acts gives a bad answer.** The table would have him acknowledge, open an arm and offer water in one breath. To a tired person that is fuss. The acts share a limited resource, her attention, so their worth does not simply add. I add: at most one thing at a time that calls for a reply.
*Knowledge: about tired people. This repairs a failure of my own first formulation.*

**Step 11. Order them.** Acknowledgement goes first: it is IN on the widest range, costs her nothing, fills the slot from step 2, and lets him see how she reacts. The arm can accompany it, since it needs no words. Going for water the moment she has sat down beside him means leaving her, which may defeat `close` or `ack`. So water comes second, as an offer.
*General part: prefer first the act that is safe and informative. Particular part: leaving right after she sits down can sting.*

**Step 12. Watch, then branch.**

| He sees | He does |
|---|---|
| She leans in | Holds her; stays; water can wait |
| She starts telling | Listens; no fixing |
| She closes her eyes, turns away, answers in one word | Stays quiet; may set water within reach later, without comment |
| No clear signal | Offers water once |
| "Leave me be" | Does so, without injury in his tone |
| "Can you do the dishes?" | Does them |

**Step 13. Stop reasoning.** Further thought is worthwhile only if a possible finding would change the next act and the change is worth more than the delay. The first act is the same under almost every reading, so thinking ends at once.
*Knowledge: value of information. General.*

**Step 14. Act, observe, correct.** If she declines water, lower `ease` *for now*. Do not conclude that she never wants water when tired. Which lesson to keep, and how widely it applies, is left open (section 7).

# 4. The same thing in several representations

**Ontological.** Persons; bodily states; wants (states of a person about possible states of the world); utterance (an event with speaker, hearer, content); act; relationship; permission; interval of two hours; objects (sofa, glass, water).

**Epistemological.** Seen: posture, lips, sitting beside. Heard: the sentence. Inferred: tired, maybe thirsty. Assumed: they share a language, she speaks sincerely, she knows he heard, water is at hand. Unknown: cause, W, how the last two hours went. Known only by her, and perhaps not by her either: W.

**Semiotic (how signs come to mean).** The sentence is a conventional sign. The dry lips are a symptom, which nobody sent. The first has a sender whose reasons can be asked about; the second has only causes. A system that puts both in one "signal" box will look for an intention behind chapped lips.

**Semantic.** Three layers of the sentence: content (S is tired at t1), force (reporting, perhaps complaining or inviting), effect sought (perhaps none). Types: `Content`, `Force`, `Want?`, where the question mark means it may be absent.

**Syntactic.** A minimal form I needed:

```
claim(content, holder, source, strength, time)
act(name, doer, affected, requires[], changes[], burdens[], reveals[], undo)
when <observation> then <act> else <act>
```

**Declarative.** Section 5: conditions on outcomes, with no steps prescribed.

**Algebraic.**
- Sequence `a ; b`: allowed when a's effects satisfy b's requirements. Order matters: `ack ; fetch` differs from `fetch ; ack`.
- Choice on observation `a ; (o1 -> b | o2 -> c)`.
- Softening `offer(a)`: an act that asks for the permission `a` requires. Its gain is about that of `a`; its harm is close to zero.
- Worth is not additive: `worth(a+b)` can be below `worth(a) + worth(b)`, through shared attention.
- Permission does not compose by itself: agreeing to an arm is not agreeing to more.

**Procedural.**

```
observe -> tag sources -> is a response owed?
list candidate wants -> list acts, add offer(a) for each a
drop inadmissible acts
if some act is acceptable under all live readings: do the safest informative one
else if a cheap observation or question would split the readings: do that
else: smallest reversible act, or wait
observe -> revise -> repeat until she is settled or asks for nothing more
```

**Computational.** Section 6. **Evaluative.** Section 5.

# 5. What must hold, and how one would know

## 5.1 Conditions on any acceptable response

1. It answers her: she can tell she was heard.
2. It does nothing to her body, space or time without permission, present or standing.
3. It would not be bad under any reading that is still plausible.
4. It asks little of her, since tiredness is the one fact well supported.
5. She can decline it easily and without having to look after his feelings.
6. It leaves room for correction: early steps are small and can be undone.
7. It claims no more than he knows ("you look worn out", not "you're upset about work").
8. He can actually do it, at a cost he accepts. His wishes count too, but they are not to be passed off as hers.

Water is not on the list. Many responses satisfy it, including a quiet hand squeeze between people with that habit.

## 5.2 How touch or affection is handled

The act that carries affection is offered, and she completes it. Three sources of permission are possible: she moves first; she accepts an opening; or the two have a standing understanding and nothing now speaks against it. A present "no", in words or in body, overrides the standing one. Unclear counts as no for the larger act and still allows the opening. His own wish for closeness is a fact about him and is no evidence about her.

## 5.3 How one knows afterwards

She is the judge of whether it served her. He sees only signs. In order of strength:

- **What she says** unprompted, then or later.
- **What she does**: leans in, talks, drinks, rests; or stiffens, goes silent, leaves.
- **What happens over time**: whether she keeps bringing such things to him.

Limits. She may be polite. She may feel better for other reasons. He never sees what the other response would have done. Drinking the water shows she drank it, not that water was what she wanted. A good choice can turn out badly and a poor one well, so judge the choice by what he knew then, and judge the outcome by her. Asking "did I respond well?" spends the ease he was trying to give.

# 6. Reasoning, information-gathering and a compiler

## 6.1 The brief's section 5 questions

| Question | Answer in this formulation |
|---|---|
| Literal versus purpose | Content too little news to explain the effort of saying it (step 3) |
| What is relevant | Whatever could change which act is acceptable |
| What is missing | An unknown on which two acceptable-looking acts disagree |
| Observe, recall, guess or ask | Cheapest first: look (free), recall, act safely and see, ask (costs her effort) |
| Pursue a hypothesis | Only if its truth would change the act |
| Several intentions | Keep them all; seek an act acceptable to all |
| Enough to act | Some act is acceptable across what remains |
| Stop thinking | No reachable finding would change the act by more than the delay costs |
| Select | Permission filter, then robustness, then reversibility, then informativeness |
| Surprise | Weaken the belief that predicted wrongly; if nothing on the list fits, extend the list |

The last cell hides a hard problem. Extending the list is not something probability can do: a reading never listed has no probability to raise.

## 6.2 Purpose and intention

"Communication serves a purpose" should not be an axiom. Three things need separating:

- **Cause**: why the utterance happened. Always exists.
- **Intention**: what she meant to bring about. May be absent, multiple, or unclear to her.
- **Function**: what the utterance does between them, whether meant or not. Usually exists.

The derivation needs only: "an addressed utterance changes what is expected next". It works with W empty and no intention at all. Intention is one kind of evidence about which acts would be welcome. It is not a necessary stage between hearing and acting. His own aims enter separately through V_H.

## 6.3 Compilation and execution

**Input:** tagged evidence, a store of standing knowledge about these people, the acts available, and the hard limits. The sentence alone is not enough to compile.

**Intermediate forms:** (1) tagged claims; (2) candidate readings with strength ranges; (3) options with requirements and effects; (4) a conditional plan; (5) an expectation record: what should be seen if this is working.

| Transformation | Mechanism |
|---|---|
| Tagging sources, timestamps | Deterministic |
| Judging "looks tired" | Perception, judged |
| Candidate wants, candidate acts | Open-ended judgement: language model or person |
| Permission check | Deterministic if permission is recorded; judged if read from a signal |
| IN / OUT / OPEN | Deterministic once ranges are given |
| Supplying the ranges | Judged; the weak point |
| Choosing among listed acceptable acts | A decision circuit (a fixed procedure from inputs to a choice) |
| Phrasing, tone, timing | Judged and embodied |
| Comparing result with expectation | Mixed |
| Deciding what lesson to keep | Judged |

The brief names JEV without defining it. If it is a mechanism that chooses among given options, it fits the choice step and the permission reading. It cannot supply options nobody listed.

**The boundary found:** closed questions (which of these, is this condition met) can be mechanised. Open ones (what else could this be, what else could I do) cannot, in this formulation.

**Failure and return:** each act carries its expected observation. A mismatch returns to the claims stage, not merely to the choice stage.

# 7. Assumptions, unexplained judgements, failed attempts

**Assumptions.** Both are adults on good terms. She is sincere. No emergency. Water is nearby. Sitting beside him was a choice.

**Judgements I could not justify from any theory:** the list in step 4; every number in step 9; "fuss is unpleasant when tired"; "leaving just after she sits may sting"; how long to pause; what counts as a clear signal.

**Failed attempts, kept.**

1. *Find the intention, then satisfy it.* Failed: it forced one winner among readings that can hold together, and stalled when there was none.
2. *Goal state = "not tired".* Failed: he cannot bring that about in the moment, and it makes "go to bed" the best answer. Her sentence reports a state without asking that it be removed.
3. *Give unwelcome touch a high price.* Failed: a large enough expected gain could buy it. Permission had to become a precondition.
4. *Add up the worth of all good acts.* Failed at step 10.
5. *Single probabilities.* Worked arithmetically, but the result moved with numbers I had made up.

**Unresolved.**
- How far does one evening's lesson generalise: to tonight, to her when tired, to tired people?
- If she does not know what she wants, is there a fact for W to describe, or does his response help create it?
- How can "acceptable" be shown to be complete, rather than just the conditions I thought of?

# 8. Alternatives considered

| Alternative | Good at | Why not chosen |
|---|---|---|
| Logic of belief, desire and intention | Naming attitudes | Weak on degrees of uncertainty and on acting without settling the intention |
| Game theory (signalling) | Two choosers with their own aims | Assumes both know the options and what they value |
| Rules or scripts ("tired -> water") | Fast, cheap | Cannot say why, or when it fails. Yet it may be what people actually do |
| Free narrative reasoning | Rich in context | Nothing to check |
| Control loop: sense disturbance, act, sense | Simple, needs no intentions | Needs a known target, and she sets the target |

The most serious rival is the script with a repair step: do the habitual kind thing, then correct. It needs far less machinery and would often give the same behaviour. My formulation earns its cost only where habit is missing or wrong.

# 9. Attack: the brief's variations

| Variation | Does it hold? | What it shows |
|---|---|---|
| Wants to be left alone | Mostly. Acknowledgement is light, and the watch step catches it. If even "Long day" is unwelcome, it costs one small error | Robust does not mean harmless |
| Wants to talk | Holds, if the pause is real. Rushing for water would break it | Timing matters, and my notation has no measure of time finer than order |
| Dry lips, no water wanted | Holds: an offer is declined. Shows that symptom and want must be kept apart | - |
| No desired outcome | Holds, since W may be empty. The first formulation (failed attempt 1) broke here | Intention must be optional |
| Several people, conflicting wishes | **Breaks.** V_S was the only judge. With a child crying and her tired, I have no rule for whose need goes first | Needs a rule of standing or priority between persons, which probability cannot supply |
| His history is wrong | **Partly breaks.** Ranges help only if the truth lies inside them. Confident false memory ("she always wants a hug") gives a narrow wrong range, and may supply a false standing permission | Needs a way to doubt the source itself, and present signals must outrank memory |
| Actions constrained | Holds: options drop out. If no option satisfies all conditions, I have no order in which to relax them, except that permission is never relaxed | Needs ranked conditions |
| Acting on a guess could harm | Holds through reversibility and the permission filter. **Breaks** if waiting is also harmful: if she were faint or confused, "small and undoable" would be too slow | "Do little" is safe only when delay is safe, which I had assumed |
| Asking creates more friction than acting | Holds: asking is an act with a burden. It loses to a cheap offer here | But the burden figure is pure knowledge of people |

**Three further attacks of my own.**

1. *Hidden circularity.* The method works by dropping readings that are not "plausible", and plausibility is the common sense the experiment wants explained. The formal part organises common sense and does not replace it.
2. *Conservative drift.* Always choosing the safe act may produce a polite, distant partner. Repeated many times, caution is itself a failure that no single step shows.
3. *Fitted table.* I knew a sensible answer before writing the numbers. The IN and OUT verdicts confirm my view and are no independent evidence for it.

# 10. Questions I had to ask myself, in order

1. What exactly was observed, and what have I already concluded from it?
2. Is any response owed, and does doing nothing count as one?
3. Whose problem is this: his choice, or her state?
4. Does the literal content explain why she said it?
5. If not, what else could saying it be doing?
6. Must there be a purpose at all?
7. What might she welcome, and where does my list come from?
8. Are these possibilities rivals, or can several hold at once?
9. What does each piece of evidence favour, and how strongly?
10. Is a sign she sent different from a sign her body gives off?
11. What do I not know, and does it matter to the choice?
12. Do I need to know which reading is right?
13. What could he do, including waiting, looking and asking?
14. Is there a lighter version of each act?
15. Which acts need her permission, and what counts as having it?
16. Can permission be weighed against benefit, or does it come first?
17. What does each act cost her, not just him?
18. What happens if the act rests on a wrong reading?
19. Can I justify the numbers? If not, does the choice survive a range?
20. Is it cheaper to find out, or to make being wrong harmless?
21. Do several good acts together stay good?
22. What should come first, and what does the first act let him see?
23. What would he see next under each reading, and what then?
24. When should he stop thinking?
25. Who decides whether it served?
26. What would count as evidence that it served, and what could mislead him?
27. If it goes wrong, which belief should change, and how widely?
28. What if the truth is something I never listed?
29. What if waiting is the dangerous choice?
30. Whose needs count when more than one person has them?
31. How much of this did I derive, and how much did I already know?

# 11. Concepts, gaps, and what foundations would need

## 11.1 Where each concept should live

I cannot classify against foundations I have not seen. This is what I would expect of them.

| Concept | Expected treatment |
|---|---|
| Entity, state, event, time | Define |
| Observation, claim, source, uncertainty | Define |
| Act, with requirements and effects | Define |
| Agent; agent's valuation | Define |
| Permission, authority over a matter | Define; I could not derive it from valuation |
| Utterance as an act | Derive: act + sign + addressee |
| Sent sign versus symptom | Derive: a sign with or without a sending agent |
| Intention, purpose, function | Define one, derive or separate the others |
| Offer | Derive: an act that seeks the permission another act requires |
| Asking as an act | Derive |
| Relevance; missing information | Derive: whatever would change the choice |
| Equivalence of readings for choice | Derive |
| Stopping | Derive from cost and possible change of choice |
| Reversibility | Derive from effects |
| Burden on another | Derive the form; leave the amounts to the subject |
| Expected observation, success, failure | Derive |
| Scope of a lesson | Define a rule; it does not come free |
| Fatigue lowers capacity to answer | Subject knowledge |
| Dry lips and thirst | Subject knowledge |
| What tired people tend to welcome | Subject knowledge |
| Meaning of silence between partners | Subject knowledge |
| This couple's habits | Knowledge of the particular case |

## 11.2 Gaps by kind

| Gap in this derivation | Kind |
|---|---|
| No generator for candidate readings or acts | General: reasoning. Possibly beyond any foundation |
| No priority between persons | General: decision |
| No order for relaxing conditions | General: decision |
| No rule for the scope of lessons | General: learning |
| No way to doubt the source of a memory | General: epistemological |
| Time only as order | Expressiveness |
| Numbers | Missing subject knowledge |
| Reading a face, tone of voice | Implementation capability |
| Fitting the table to an answer I already had | Limitation of this investigator |

## 11.3 Proposed improvements, tested elsewhere

| Improvement | Why general | Another case |
|---|---|---|
| Treat speaking, asking, looking, waiting and doing as one type, `act` | Removes a separate mechanism for each | A support engineer choosing between restarting a server, reading logs and asking the customer |
| Distinguish readings only if they change the choice | Bounds reasoning in any field | A doctor whose three candidate diagnoses share the same first treatment |
| `offer(a)`: lower the cost of error instead of the uncertainty | Second route wherever information is dear | Releasing a feature to a few users first |
| Permission as precondition, never as price | Any act on what belongs to another | Deleting a client's old files |
| Every act carries its expected observation | Makes failure visible | A sales email with a stated sign of success and a date to check |
| Intention optional | Signs without senders | An odd dip in a sales chart |

None is a new primitive except permission.

## 11.4 What foundations must contain for this to go through without general knowledge of people

1. A type for claims that carries holder, source, strength and time, with rules for revising them and for doubting a source.
2. One type for acts, covering words, looks, questions, waiting and deeds, with requirements, effects, burden on others, what they reveal, and whether they can be undone.
3. Agents with their own valuations, and a rule on whose valuation judges which outcome.
4. Permission as a primitive: who holds it, how it is given, how it lapses, that it does not spread to larger acts, and that a present refusal wins.
5. A rule that an addressed utterance changes what is expected of the hearer, so that doing nothing is also a choice.
6. A trigger for looking past literal content, with no assumption that a purpose exists.
7. A definition of relevance and of missing information through effect on choice.
8. A choice rule under uncertainty that needs no exact numbers, plus a stopping rule.
9. A rule for composing acts that share a limited resource, so that good parts can make a bad whole.
10. A rule for when delay is itself harmful.
11. A priority rule between persons, and an order in which conditions may be relaxed.
12. A definition of having served, separate from having been completed and from having been well chosen.
13. A rule for how widely a lesson applies.
14. **A declared place to plug in knowledge of the subject**, and a way to ask for it by name: "I need the likely wants of an agent in state *tired*." With items 1 to 13 and no such source, the derivation halts at step 4.

Item 14 is the honest answer to the question. I do not think foundations can or should replace knowledge of people. Without that knowledge, items 1 to 13 yield a weaker response that is still a real one: *acknowledge receipt, do nothing to her without permission, offer a cheap and refusable opening, watch, adjust.* They could not yield water, an open arm, "not too much at once", or "do not walk off the moment she sits down".

# 12. Assessment

**General theory carried:** separating evidence from inference, declining to settle the reading, preferring robust and undoable acts, offers, stopping, checking.

**Knowledge of people carried:** that a reply is owed, what the candidates are, every weight, the limit on fuss, the order, the meaning of her next move.

**For the comparison.** If a report derived from the foundations contains only the first group, the foundations may have added nothing beyond common decision theory. If it *names the place* where the second group must enter and refuses to go on without it, the foundations did something I did only by self-discipline. If it presents the second group as derived, look for the borrowed step. It is most likely at the list of candidate wants.
