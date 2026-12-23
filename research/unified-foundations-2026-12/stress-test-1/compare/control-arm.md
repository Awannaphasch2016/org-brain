<!-- vocab-lint: ignore-file (a research comparison that quotes the brief, the reports and the baseline) -->

# Stress test 1: the control arm set beside the four reports

Written on 23 Dec 2026 by one reader, a language model (`claude-opus-5-6`), the same model as the three control readers. I read whole: the brief, `BASELINE.md`, `FINDINGS.md`, the four reports, the three control reports, `reports/BLIND-READERS.md` and all fifteen files of `baseline/`. I also looked at four things I was not asked to read, because they bear on what "unprompted" means: the instruction the control readers were given (the control run's script), the tool records of that run, the instruction the outside reader was given, and lines of `LOG.md`, the foundations `README.md` and `compare/refutation.md` found by search.

**In this page:** "the four" are the reports written with the foundations (Zoe, Hugo, Ivy, and the outside reader blind-3). "The controls" are control-1, control-2 and control-3. "The form" is the baseline's written form, versions 1 and 3.

## The answer in brief

- All three controls reach all three shared results, without the foundations.
- Seven of the eight questions the form is said to force are met in substance by all three controls, apart from one half of one question ("on what authority?"). The eighth, whether her agreement is read when the act is decided or when it lands, is asked by none in that form. Two of the three still state its substance.
- What is found only in the four is mostly a way of recording: what goes stale when a belief is corrected; "refused" kept apart from "no answer yet"; an effect that is pending until confirmed; a property checked over every order of events. None of it changed what the man on the sofa should do.
- The controls went further towards a response. They used theories of language and choice freely, and the foundations have neither.
- **On D1:** on this scene, the claim that the form made its writers ask what they would not otherwise have asked finds no support. The scene is too easy to refute the claim in general.
- **On R1:** strengthened. None of the three shared results should be credited to the foundations.
- **A limit on all of this:** the control readers' own instruction named two of the three topics, so "unprompted" is weaker than it sounds. See the next section.

## 0. Conditions, observed

**Who ran on what.**

| Reader | Arm | Model | Source |
|---|---|---|---|
| Zoe, Hugo | foundations | `claude-fable-5-2` | foundations `README.md` |
| Ivy | foundations | `claude-opus-5-5` | foundations `README.md` |
| blind-3 | foundations | `claude-opus-5-6` | run record |
| control-1, -2, -3 | none | `claude-opus-5-6` | run record |
| control-4 | none | `claude-haiku-5-5` | run record: stopped by the model's safeguard, no report |

So the controls share an exact model with blind-3 and a model family with Ivy. **No control reader shares a model with Zoe or Hugo.** The closest comparison is blind-3 against the three controls: same model, and nobody in it wrote the foundations.

**Did the controls stay blind?** The run record shows each opened one file, `BRIEF.md`. control-1 also ran a small calculation. control-2 and control-3 say their session showed them titles of project notes, unasked; control-1 does not mention it. I found nothing of the foundations in their reports. All three describe Jev, which the brief does not explain, conditionally as something that picks among given options. That may come from a note title. It does not bear on the results below.

**What the control readers were prompted with.** This matters for the word "unprompted".

| Source | What it put to them |
|---|---|
| The brief, section 2 | "offer her affection, assuming it is welcome" |
| The brief, section 4 | "What is known, observed, inferred, assumed, or uncertain?"; how to tell "whether an outcome serves its intended purpose" |
| The brief, section 6 | purposes may be several "simultaneously"; one act may serve "without requiring the agent to determine which intention is correct" |
| Their instruction | "Say what any acceptable response must satisfy, and how you would know afterwards whether it served" |
| Their answer form | fields named `how_touch_or_affection_is_handled`, `who_judges_whether_it_served`, `rule_of_choice_used` |

The instruction gave the topics and not the answers: nothing in it says "offer", "decline" or "she". But a reader told to say who judges cannot be said to have thought of asking it. The four had the brief's prompts and not the last two rows.

**A second difference.** Only the controls were told to list every question they asked. The four were not. A question missing from one of the four may have been asked and not written down.

## 1. The three shared results

| | control-1 | control-2 | control-3 |
|---|---|---|---|
| **(i) Touch is an offer she can decline** | **Reached.** "An *offer* of closeness is available, provided declining costs her nothing" (step 7) | **Reached.** "The act that carries affection is offered, and she completes it" (5.2) | **Reached.** "He therefore offers and she completes" (section 6) |
| Route | Ethics of consent. First scored touch as costly, saw that enough benefit would buy it, and made it a permission | Ethics, plus politeness theory: a deed can be softened into an offer. Made and repaired the same mistake | Ethics of consent. "A high score must never buy permission" |
| **(ii) Choose what is acceptable under every open reading** | **Reached.** "If one act covers every live need acceptably, the need does not have to be identified" (section 4) | **Reached.** "Distinguish readings only when they are not equivalent" for choice (step 6) | **Reached.** A first move "that harms under none of them"; "He does not need it before acting" (section 1) |
| Route | Decision theory: smallest worst shortfall, and the value of information | Decision theory: ranges in place of single probabilities | Decision theory: avoid the worst case, accept good enough |
| **(iii) She says whether it served** | **Reached.** "She does, about whether it served her" (section 6) | **Reached.** "She is the judge of whether it served her. He sees only signs" (5.3) | **Reached.** The same sentence nearly word for word (section 8) |
| Route | None given; stated | From an agent having her own valuation | None given; stated |

**Observed besides.**
- The controls qualify (iii) more than the four do. They add that she may be polite, that she may feel better for another reason, and (control-1, control-2) that a good choice can turn out badly.
- All three start with the same failed attempt: find the intention, then satisfy it.
- All three name the list of readings as their largest unexplained step. In control-3's words, "I have no rule that produces this list or shows it is complete."

## 2. The questions the form is said to force

"Listed" means it is in the control's own numbered list of questions, with its number. "In the text" means the writer deals with it and did not list it.

| The question | control-1 | control-2 | control-3 | Hinted at beforehand? |
|---|---|---|---|---|
| 1. Who permits this act? | Listed, 14: "who decides that?" | Listed, 15 | Listed, 14; and a permission entry for every act | Yes: brief ("welcome") and answer form (touch) |
| 2. What holds whichever way an unknown goes? | Listed, 11 and 16 | Listed, 12 | Listed, 15 and 16 | Yes: brief, section 6 |
| 3a. Who gives this verdict? | Listed, 25 | Listed, 25 | Listed, 23 | Yes: answer form |
| 3b. On what authority? | Not asked. A requirement at the end: "who may say it served" | Not asked. A requirement at the end: "whose valuation judges which outcome" | Not asked. "A named judge for each outcome" | No |
| 4. Do the answers exclude one another? | Listed, 6; and a failed attempt | Listed, 8: "rivals, or can several hold at once?" | In the text: "These are not exclusive" | Yes: brief, section 6 |
| 5. Is the list complete? | Listed, 8; keeps a place for "something not on this list" | Listed, 7 and 28 | Listed, 7 | **No** |
| 6. Is her agreement read at the decision or when the act lands? | **Not asked as such.** Substance in the text | **Not asked.** Only a hint of the substance | **Not asked as such.** Substance in the text | No |
| 7. Who made this statement, he or she? | In the text: "reported by her" against "my reading" | In the text: every claim has a holder and a source | In the text: every line is marked `She` or `He`. Near it in the list, 3: "what am I adding?" | Partly: brief, section 4 |
| 8. Is what was seen kept apart from what is concluded? | Listed, 1 | Listed, 1 | Listed, 3 | Yes: brief, section 4 |

**On question 5.** Zoe wrote of the obligation that the list may be incomplete: "I would not have written it down unprompted." Three of three controls wrote it down, with nothing in the brief to suggest it. They are on another model than hers, so this does not contradict what she says of herself. It does mean a careful reader need not have the form to ask it.

**On question 6,** the one the form comes nearest to owning:
- control-1: whether two acts in a row are permitted is not "judged at the start, because a may change whether b is permitted"; conditions are "checked at the time, not in advance"; the loop says "revise permissions".
- control-3: "Permission can lapse midway; he must keep watching."
- control-2: a present "no" overrides a standing permission, and foundations should say how permission "lapses". It never says to look again.
- What no control has is the choice itself (decision, effect or both) or the path on which it goes wrong: she accepts, he decides, she withdraws, he touches.
- Of the four, only Hugo and blind-3 reached it. Zoe put her agreement before the act and Ivy after it. So this question was not reliably forced on those who held the form either. blind-3 gives the reason: the field exists for a block and not for a permission.

**On question 7.** The controls separate her words from his reading. None reports the refusal Ivy met, that her supposed want cannot be recorded with her as its maker.

## 3. Only with the foundations

Found in at least one of the four and in no control. "Attribution" is how sure I am that the foundations are the source, which is a different matter from how much it helped.

| What | Who | Attribution | What it did for the scene |
|---|---|---|---|
| **When a belief is corrected, whatever rested on it goes stale, by rule** | All four | **High.** Check 8 of version 3, in its own words. No control has a record depending on another | Nothing for the first response. It is about keeping records afterwards. The findings (O7) also note that a contrary case on another evening does not set it off |
| **"Refused" and "not yet answered" are two different results** | Zoe and blind-3 plainly; Ivy cites it and lists "no answer" beside "decline" | **High.** Check 15. control-2 and control-3 count an unclear sign or no move as "no" for touch | Small: both ways lead to not touching |
| **An act is attempted, allowed or refused, then its effect is pending, then confirmed or failed** | All four | **High** for the shape. control-3 has a near neighbour, water delivered against her being better off | Gave Ivy her account of an offer. The offer itself is in every control |
| **A property proved over every order of events** | blind-3 ran it; Ivy and Hugo wrote it on paper | **High** for the method: the gate witness is its model. control-1 also calculated, but over invented scores | blind-3's failing path is the one result shown by a search and not by argument. The rule that exposes it was written in by hand |
| **Where agreement is read, posed as a choice that must be filled in** | Hugo, blind-3 | **High** for the wording. **Low** for the substance, which two controls have | A sharper statement of something the controls also say |
| **A verdict by a rater against a verdict by someone allowed to give it** | Ivy; blind-3 by another rule (the maker may not discharge his own) | **High** for the distinction. **None** for the conclusion, which all controls share | A reason offered for result (iii), and by the findings (O4) the wrong reason |
| **Refusals of a badly formed record:** her want written as her own statement (Ivy); her words written as an obligation on him (Hugo, blind-3) | Three of four | **Medium to high.** They need the form's fields. The controls avoid both errors without remark | Kept a guess from being recorded as her word |
| **The derivation halts and says so:** no step leads from what she said to a reason to act, and "he cares about her" has to be brought in | Hugo and blind-3 at length; Zoe in part | **Medium.** The foundations have no such step, so it shows. But these writers were also told to mark what came from outside | The clearest use as a detector of borrowing. The controls fill the same place with a theory of conversation and go on |
| **An organisation's habit, "when unsure, ask", is wrong in this room; the 0.7 and 0.3 lines do not fit an act** | Hugo, Ivy, blind-3 | **High,** and it is a fault found in the baseline | Tells us about the baseline and not the scene |
| **Faults of the baseline itself** (a goal needs a due point; one check is too tight or too loose; authority has no origin) | The four, variously | **Certain, and empty as evidence.** A reader who was not given the baseline cannot find faults in it | None |

**Things that look as if they belong here and do not.** Each is in at least one control:
- no rule for several people with conflicting wants (all three controls);
- no source for the list of readings (all three);
- a far-fetched reading freezes the cautious rule, which blind-3 calls its strongest attack (control-3, failed attempt C);
- a question matters only if its answer changes the act (all three);
- an expected result recorded with each act, proposal 4 in the findings (control-1 and control-2);
- a saying kept apart from its readings, proposal 5 (all three);
- what is read kept apart from what is concluded, proposal 2 (all three). The baseline's own check is what faults the form for lacking it.

**One possible addition by leaving something out.** control-1 and control-2 each first treated unwelcome touch as an act with a high price, and each had to repair it. None of the four records that mistake. The form offers a permission on every act and has no prices, so the mistake cannot easily be written in it. *My reading, from two cases. Low to medium confidence.* A shape that prevents an error is a real service, though here every control found the error alone.

## 4. Only without

**A reason to begin.** This is the largest difference. The four stop where nothing turns her words into something to respond to. The controls pass that point at once:
- A remark addressed to him calls for a reply, and silence is read as one (control-2, control-3, from the study of conversation; control-1 says as much without naming it).
- He could already see that she was tired, so telling him must do something besides inform him (all three, from Grice, speech act theory and relevance theory). None of the four gives this argument. Hugo and Ivy name the theory as outside and leave it there.

**A way to choose, and to stop.** All three controls use avoiding the worst case, the value of information, and stopping when it is good enough. The four name some of these as missing or outside; Hugo and Ivy propose first steps towards them. The controls also use:
- evidence weighed by direction: a sign counts only as far as it is likelier under one reading than another (all three);
- the cost to *her* of being asked (all three). In the four it is a gap;
- whether an act can be undone (all three). In the four it appears only in proposals and one far example.

**An act is also a message.** All three find that "acknowledge, then water" and "water, then acknowledge" differ, because getting up as she sits down looks like leaving. Hugo and Ivy note that fetching water leaves her side. None of the four makes order a point of the formulation.

**Good acts do not add up.** Acknowledgement, an open arm, water and a question together are a fuss (all three, as a failed attempt or a repair).

**A definite response, and the same one.** Turn to her, say something short that needs no answer, leave room for closeness, pause, and offer or bring water after that if nothing points elsewhere. None of the four settles on that first move. Ivy finds acknowledging acceptable under every reading, by a table she marks as brought in from outside. Hugo and blind-3 list saying something among the acts, and blind-3's table counts speech as a disturbance to someone who wants to be alone. Zoe lists no such act.

**Others:**
- the chance that something is seriously wrong (control-1 and control-3 as a reading, control-2 as the case where waiting is the danger). A word search and my reading find it in none of the four;
- cause, intention and function of a saying as three things (control-2; control-1 has purpose, function and intention);
- a sign someone sends against a symptom nobody sends (control-2);
- lowering the cost of being wrong in place of finding out (control-2);
- how far one evening's lesson may be carried (control-2, control-3);
- caution as a fault when repeated (control-2), and habit with repair as a rival account (all three).

**What it cost.** Every one of these is borrowed, and the controls say so. They also say what the four say: without knowledge of people the shape survives and the content does not. In control-3's words, "acknowledge at low cost, offer, wait, adapt", but not "water" or "an open arm".

## 5. Verdict

### What was observed

1. The three shared results: three of three controls, each time. Nine out of nine.
2. The eight questions: questions 1, 2, 4, 5, 7 and 8 met by all three controls, in the list or in the text. Question 3 met by all three on "who", and by none as a question on "what authority". Question 6 asked by none; its substance stated by two.
3. What is only in the four is mostly about records and checking. What is only in the controls is mostly about language, choice and what an act says to another person.

### What I make of it

**D1: is a field that forces a question a kind of generating?**
- Hugo's condition was that it counts only when the writer would not have asked without it. On this scene no question clearly meets that. "Which moment is her agreement read at" and "on what authority" come nearest. The first is met in substance by two controls, and among the four it was reached by two of the four who held the form.
- Ivy held her view as a prediction, with this arm as its test. **The prediction is not borne out here.** It is not refuted either. By the protocol in force, when every arm scores near the top "the result is inconclusive: the cases were too easy or too hard". This scene is such a case, and its brief supplies several of the questions.
- What is left of D1 is a different claim: that the form makes a question *hard to skip* for a writer who is hurried, careless or weaker. Three careful readers told to list their questions cannot test that.
- **Strength: moderate** that the form was not needed for these questions on this scene. **Weak** on the general question.

**R1: did anything come from the foundations?**
- **For the three shared results: R1 is strengthened, and I would call it well supported.** They can be had without the foundations, in nearly the same words and with the same first failed attempt. Section 8's gap, that there was no reader with the brief and no baseline, is now filled for one model.
- **Something did come from the foundations,** so "nothing" would be too strong. It is the record-keeping of section 3 and the visible halt. The first is of a kind the findings already credit in R2: holding and checking. No new response, and no new fact about the scene, came with it.
- The comparison cannot say which of R1's causes did the work. The brief and the model's prior knowledge were present in both arms. Salience of the gate cannot be the whole cause of the agreement, since the controls never saw the gate and agree as well.

**A point against the four, and one for them.** The foundations did not bring their readers closer to a response. On this scene they held them further back, because the readers were keeping to the rules. That halt is also what the experiment asked for: it shows where knowledge has to come in. control-1 proposed that as the fair test, whether foundations "ask for those facts at the right place, by name". By that test the foundations do half: they stop at the right place, and nothing in them names what is needed.

### What this cannot show

- **Three readers, one model.** They are three draws from one source, not three independent witnesses. Their near-identical sentences are what one would expect of that.
- **Nothing about Zoe's and Hugo's model without the foundations.** The planned reader on another model was stopped, so the control arm has one model where the other arm has three exact versions from two families.
- **All are language models from one maker,** and all knew a kind response beforehand. People might differ.
- **"Unprompted" is not clean.** Touch and the judge were named in the controls' answer form. Results (i) and (iii) are therefore weaker as evidence that a reader would raise the topic alone. They remain good evidence that a reader needs no foundations to answer it as the four did. The least affected are question 5, which nothing hinted at, and question 6.
- **The arms differ in more than the foundations.** The four were told to mark or withhold outside knowledge; the controls were invited to use it and name it. Some of section 4, and the halt in section 3, may come from that instruction.
- **The authors are not ordinary readers.** Only blind-3 against the controls is free of that, and it is one report.
- **This page is one reader's sorting.** I decided what counts as asking "in substance" after reading the reports. I run on the controls' model and may find their wording natural. Question 6 and the attributions in section 3 are where a second sorter would most likely disagree.

### What would tell more

1. A scene whose answer readers do not already know, and a brief that does not hand over the questions.
2. The same instruction for both arms, neutral on topics, with both told to list their questions.
3. The list of forced questions sealed beforehand, and the sorting done by someone who does not know which arm a report came from.
4. For D1 itself: count how often each question is *missed* with the form and without it, over many short cases. The claim worth testing is about misses.
