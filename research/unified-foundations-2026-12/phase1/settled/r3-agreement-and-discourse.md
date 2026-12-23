# Settled sheet: agreement between judges; the question under discussion (round 3)

**What this is.** What stands after two readings of the same sources, written so that it can be read with no other file open. Made only from the dossier `foundations/dossier-3/r3-agreement-and-discourse.md` (the *first reader*) and its check `r3-agreement-and-discourse.verification.md` (the *second reader*). No source was opened for this sheet.

**Two limits of this sheet.** The two files do not reproduce the key claims in the exact words the second reader judged; they give only the verdicts and the dossier's text. Claim statements and "was:" lines are therefore put together from both files. Where a step is mine and in neither file, it is marked **[this sheet]**.

**Terms.** *Judge*, *coder*, *annotator*: someone who puts a label on an item. *Reliability*: other judges with the same instructions would produce the same labels. *Validity*: the labelling scheme captures what is really there. *Coefficient*: a number for agreement after removing what chance would give, (observed − expected) / (1 − expected); 1 is perfect, 0 is chance level. *Alpha (α)*, *pi (π)*, *kappa (κ)*: three such coefficients. π and α treat all judges as sharing one distribution of labels; κ gives each judge her own; α also handles missing labels and partial agreement. *Common ground*: what the parties to a conversation behave as if they all hold true. *QUD*: question under discussion, an accepted question still open. *Stack*: the accepted open questions in order of time, the newest on top. *Accommodation*: letting something presupposed but not said stand, as if it had been agreed all along. *Domain goal*: something wanted in the world, apart from finding things out. *Discourse goal*: the goal of answering a question on the stack.

**Result of the check.** 16 key claims: 9 CONFIRMED, 7 CORRECTED (AD-1, 6, 9, 10, 13, 14, 15). None was NOT FOUND or COULD NOT CHECK. Every quotation attached to a key claim is in its source at the page given.

**Short names.** *A&P 2008* = Artstein and Poesio. *P&A 2005* = Poesio and Artstein. *R&C 2008* = Reidsma and Carletta. *Roberts* = the 1996/1998 text published in 2012. *Afterword* = her 2012 afterword.

## Sources

### Read by at least one reader

| Source | Where | Final status | Used for |
|---|---|---|---|
| Artstein and Poesio, "Inter-Coder Agreement for Computational Linguistics", *Computational Linguistics* 34(4), 2008, pp. 555-596 | `aclanthology.org/J08-4004` | READ WHOLE by first (not the reference list). READ IN PART by second: pp. 555-562, 568-582, 584-591; not re-read: most of sections 2.5-2.6 (pp. 562-567), a little of 4.4 | What agreement and disagreement show; coefficients; thresholds; what a study needs |
| Roberts, "Information structure in discourse", *Semantics and Pragmatics* 5(6), 2012, pp. 1-69 (a 1998 amendment of a 1996 paper) | `semprag.org`, sp.5.6 | READ WHOLE by first (not the reference list; section 2 only for unspoken questions). READ IN PART by second: pp. 1-27, 34-35, 38-40, 42 and 45 (part), 48-50, 53-56, 58-63 | What a question under discussion is; acceptance; relevance; goals |
| Roberts, "Information Structure: Afterword", *Semantics and Pragmatics* 5(7), 2012, pp. 1-19 | `semprag.org`, sp.5.7 | READ WHOLE by both (not the reference list) | Her later view: goals per party, wider relevance |
| Reidsma and Carletta, "Reliability Measurement without Limits", *Computational Linguistics* 34(3), 2008, pp. 319-326 | `aclanthology.org/J08-3001` | READ WHOLE by both as text; neither saw the graphs | The case against a cut-off; the form of disagreement |
| Poesio and Artstein, "The Reliability of Anaphoric Annotation, Reconsidered: Taking Ambiguity into Account", 2005 | `aclanthology.org/W05-0311` | READ IN PART by first: abstract, section 1, most of 2, closing discussion. READ IN PART by second: pp. 76-78 and 81-83 | Disagreement caused by real ambiguity in the text |
| Plank, "The 'Problem' of Human Label Variation", 2022 | arXiv 2211.02570 | READ IN PART by both: abstract only (round two read more) | The view that an item may have several right labels |

### Local files and calculations

| Source | Where | Final status | Used for |
|---|---|---|---|
| Round-two dossier on judges and few labels | `r2-judges-few-labels.md` | Used by first as notes, extent not stated; not named by second | Probably the finding that nine model judges carry about two judges' worth of evidence (the dossier says only "round two") |
| Its verification | not named beyond "their verifications" | As above | As above |
| Round-two dossier on where questions and goals come from | `r2-origin-of-questions-and-goals.md` | Used by first as notes, extent not stated | The finding tested here: does a theory of conversation say where a question comes from? |
| Its verification | not named beyond "their verifications" | READ IN PART by second: the passages the dossier leans on; extent by first not stated | Study of reconstructing a question from an answer (41.8% / 40.7%) |
| Round-two sorting test | `r2-sorting-test.md` | Used by first as notes, extent not stated; second cites line 12 | Lack of independence between the sorters |
| Its verification | `r2-sorting-test.verification.md` | READ IN PART by second (line 52 cited); extent by first not stated | The same; also agreement on *why* an entry fails |
| Round-two critic's notes | `_CRITIC-2.md` | READ IN PART by first: lines found by search | Background; no statement is attributed to it |
| Three recorded sorts of forty entries | `dossier-2-work/r2-sorting-test/` and its `-second-reader/` folder | Used by both as data | Input to AD-16 |
| First reader's script | `dossier-3-work/r3-agreement-and-discourse/calc/calc.py` | Written by first, run again by second | AD-16; the simulations |
| Second reader's script | `dossier-3-work/r3-agreement-and-discourse-verify/check.py` | Written and run by second | Independent recomputation of AD-16; study sizes |

### Known only through the sources above

None of these was opened in this task. Anything said of them is second-hand.

| Source | Reported by | Status | Used for |
|---|---|---|---|
| A&P's longer "extended version" | first reader tried it | NOT REACHED: `cswww.essex.ac.uk` refused | Nothing |
| Krippendorff 2004, *Content Analysis*, ch. 11 | A&P 2008 | NOT REACHED | Requirements on judges and samples |
| Bloch and Kraemer | A&P 2008 | NOT REACHED | The minimum-sample formula, which A&P do not print |
| Cohen | A&P 2008 | NOT REACHED | The coefficient κ |
| Fleiss | A&P 2008 | NOT REACHED | π for several judges |
| Scott | A&P 2008 | NOT REACHED | The coefficient π |
| Carletta (earlier work) | A&P 2008 | NOT REACHED | Named only |
| Craggs and McGee Wood | A&P 2008 | NOT REACHED | Named only |
| Uebersax | A&P 2008, note 4 | NOT REACHED | Criticism of assuming that judges label independently by chance |
| Landis and Koch | A&P 2008, p. 576 | NOT REACHED | A milder scale of values |
| Neuendorf | A&P 2008, p. 576 | NOT REACHED | A stricter threshold, .90 |
| Bruce and Wiebe 1999 | A&P 2008, p. 587, note 9 | NOT REACHED | Further reading: making sense of agreement results |
| Donner and Eliasziw 1987 | A&P 2008 | NOT REACHED | Further reading: sample sizes, judged by its title |
| Hayes and Krippendorff 2007 | A&P 2008 | NOT REACHED | Further reading: intervals for α |
| Simons and others 2010 (Roberts is a co-author) | Afterword, p. 8 | NOT REACHED | The weaker definition of relevance |
| Roberts 2004 | Afterword | NOT REACHED | Origin of the goal sets |
| Sperber and Wilson | Roberts, p. 21, note 14 | NOT REACHED | A rival theory of relevance |
| Stalnaker 1978 | Roberts, p. 4 | NOT REACHED | The assumption that discourse is communal inquiry |
| Grice | Roberts and Afterword | NOT REACHED | The stranded-motorist example |
| Lewis | Roberts and Afterword | NOT REACHED | Named only |
| Carlson 1983 | Roberts and Afterword | NOT REACHED | Dialogue as question and answer; further reading |
| Thomason 1990 | Roberts and Afterword | NOT REACHED | Accommodation and plan recognition; further reading |
| Ginzburg 2012, *The Interactive Stance* | Afterword | NOT REACHED | Further reading: an independent account of the same idea |
| Fu's survey | round two | Not opened in this round | Source of round two's second-hand account of Roberts |

No statement in the dossier carries its mark for prior knowledge.

## Claims as they stand

### Agreement between judges

**AD-1. CORRECTED.** Reliability is a prerequisite for showing the validity of a *coding scheme*, that is, for showing that the scheme captures the truth of the phenomenon, "in case this matters" (the authors' own condition). It is not a prerequisite for single labels being right: with very skewed data, coders may produce labels "that are indeed correct to a high degree, yet the reliability coefficients remain low". So a low coefficient does not show that the labels are wrong (the second reader's inference). Nor does good agreement ensure validity: two observers "may well share the same prejudice while still being objectively wrong".
- was: agreement is a prerequisite for showing that the *labels* are right, with the condition left out.
- Source: A&P 2008, pp. 557, 573.
- Mark: the source's own claim; the one inference is a reader's reading.

**AD-2. CONFIRMED.** If annotators are not consistent, "then either some of them are wrong or else the annotation scheme is inappropriate for the data". The authors give this as part of a quick recap inspired by Krippendorff.
- Source: A&P 2008, p. 557 (recap announced on p. 556).
- Mark: the source's own claim. Disputed in its field: see AD-3, where the same authors had named a further cause.

**AD-3. CONFIRMED.** The view that every disagreement points to a problem with the annotation scheme "is, in our opinion, misguided". A better approach is to find when annotators disagree because of problems in the text itself, for instance because "what is being said is genuinely ambiguous". The authors say the problem affects all types of semantic annotation.
- Source: P&A 2005, pp. 76-77.
- Mark: the source's own claim, offered as opinion. Disputed: one side keeps one right label per item and treats disagreement as error in judge or scheme (AD-2); the other accepts real plurality (P&A 2005; Plank 2022, abstract).

**AD-4. CONFIRMED.** If a threshold must be set, "0.8 is a good value", but the authors "doubt that a single cutoff point is appropriate for all purposes".
- Source: A&P 2008, p. 591. The grounds for each half are under "Added", S1.
- Mark: the source's own claim. Disputed: R&C 2008 (p. 325) reject any single threshold.

**AD-5. CONFIRMED.** When one class is very common, a low corrected score beside a high raw one is justified, because the test of reliability is then the ability to agree on the *rare* categories, "regardless of whether these are the categories of interest".
- Source: A&P 2008, p. 573.
- Mark: the source's own claim.

**AD-6. CORRECTED.** A&P summarise *Krippendorff's* requirements for data meant to measure reproducibility: three or more judges, chosen by stated criteria, working independently from written instructions fixed in advance. On the sample there are three separate points: a minimum number of units, from a formula by Bloch and Kraemer that A&P do not print; to make the sample representative, each category occurring often enough to give at least five chance agreements; and examples of all values of the categories. No number of items is given. These rules were developed for content analysis, and A&P say beforehand that some of them "may not be appropriate" for computational linguistics. They depart from the strict reading themselves: a rigorous method "does not, in our opinion, exclude the use of expert coders".
- was: the requirements were stated without the authors' reservation and without the formula, as if A&P endorsed them all (the dossier's body does mention the formula).
- Source: A&P 2008, pp. 574-575, 590.
- Mark: the source's report of Krippendorff, plus the source's own reservation. Disputed between the two on expert coders.

**AD-7. CONFIRMED.** Merging categories after the labelling "is not equivalent to running a study with fewer categories to begin with". Said about merging word senses.
- Source: A&P 2008, p. 588.
- Mark: the source's own claim. Applying it to a glossary is a reader's reading.

**AD-8. CONFIRMED, with a limit.** On one experiment α could be reported anywhere from 0.122 to 0.998. That spread is not only the effect of different weights on one question. It covers three different questions: whether coders agree on which antecedent (the earlier thing referred to) is meant, on its position in the dialogue, and on its position relative to the referring expression. For the first question alone the spread was 0.45 to 0.55, "up to 10 percentage points, depending on the distance metric chosen".
- Source: A&P 2008, p. 586.
- Mark: the source's own claim.

**AD-9. CORRECTED.** "Instead of worrying about exactly how much disagreement there is in a data set and how to measure it, we should be looking at the form the disagreement takes." The authors hold this at least where the data will feed a machine-learning process, "and quite possibly for other data uses as well".
- was: look at the form of disagreement rather than *only* at its amount, and only for training classifiers.
- Source: R&C 2008, p. 325 (also p. 324).
- Mark: the source's own claim. Disputed: A&P 2008 (p. 577) answer that reliability studies ask whether annotations "capture some kind of observable reality", not whether they can be generalised.

**AD-16. CONFIRMED as a calculation.** Forty glossary entries were sorted by three sorters as failing or not failing a narrowed rule. Raw pair agreement is 0.87 and α is 0.73 (second computation: 0.867 and 0.735). The 95% interval, from redrawing the entries, is 0.56 to 0.90 (second: 0.56 to 0.89). About 21% of redraws reach 0.8. The sorters were not independent of each other. The interval covers only the choice of entries, not that dependence, so it is if anything too favourable. These sorts therefore do not settle whether the narrowed rule is reliable.
- Source: the recorded round-two sorts; `calc.py`; `check.py`; `r2-sorting-test.md` line 12; `r2-sorting-test.verification.md` line 52.
- Mark: a calculation by both readers, and a reader's reading of what it means.

### The question under discussion

**AD-10. CORRECTED.** In Roberts a question is a set of alternative propositions. When the parties accept it, it goes on the stack and commits them to the common goal of answering it. It leaves in any of *three* ways:
1. It is answered by the common ground.
2. It is determined to be "*practically* unanswerable", or becomes clearly not "*presently*" answerable. This is weaker than proven unanswerable.
3. A question *lower* in the stack is answered. Commitment is really to the overall strategy, so commitment to one question is relative to the earlier ones below it. When a question is removed, any questions it entails go too.
- was: a question stays until it is answered or shown to be unanswerable; the third exit was left out.
- Source: Roberts, pp. 5, 7, 14 (definition 10g), 20, 22.
- Mark: the source's own claim. The third exit is in the prose; definition 10 as reported does not contain it.

**AD-11. CONFIRMED.** A move is Relevant to the question on top of the stack if and only if it introduces a partial answer to it (an assertion) or is part of a strategy to answer it (a question). A partial answer, together with the common ground, settles at least one alternative as true or false. "Introduces" is wide: asserting, contextually entailing, presupposing or conversationally implicating all count.
- Source: Roberts, p. 21 (definition 15), pp. 11-12.
- Mark: the source's own definition. Disputed: Simons and others 2010 want it weaker, a reviewer finds "partial answer" faulty, and Sperber and Wilson hold a rival theory. All three are known only as reported by Roberts.

**AD-12. CONFIRMED for the 1998 text only.** Roberts *assumes*, following Stalnaker, that the primary goal of discourse is communal inquiry into how things are. Domain goals tend to dictate which questions get taken up. This is not her last word: in the Afterword discourse goals are "presumably subservient to one's domain goals".
- Source: Roberts, pp. 4, 7; Afterword, p. 6.
- Mark: the source's own assumption, later qualified by its author.

**AD-13. CORRECTED.** A asks when B is going to China. B's stress on "China" presupposes a wider question, "When are you going to which place?", which A had not accepted. Two motives are given for A taking it up. The general one is cooperation: a hearer with no objection "will accommodate it", behaving as if the context had contained it all along, so that the utterance fits; the Afterword says of this very example that such questions are accommodated "to satisfy focal presuppositions" (presuppositions carried by stress). The other is "curiosity", which best explains why A goes on to ask where else B is going. Curiosity is named and not analysed.
- was: the hearer takes up the presupposed question out of curiosity, as if that were the only reason given.
- Source: Roberts, pp. 27, 48; Afterword, p. 7.
- Mark: the source's own claim; the division of labour between the two motives is a reader's reading (second reader).

**AD-14. CORRECTED.** Discussing "Mary *only* invited Lyn for dinner", Roberts supposes it is said out of the blue. All Mary's properties would then be Relevant to the Big Question ("What is the way things are?"), the sentence would come out false, and so "this can't be the intended context of utterance". The passage is a step towards rejecting that reading, not a general statement about remarks out of the blue. The reading that relevance selects nothing until a specific question is accepted is the readers', not hers. Its better support is p. 45: the Big Question "doesn't give us any clues about the domain restriction of *only*". On p. 55 she matches another out-of-the-blue remark, tentatively, with "Who was doing what?", which is general but is not the Big Question.
- was: Roberts says that for a remark out of the blue any information would address the Big Question, so at the top level everything is relevant.
- Source: Roberts, pp. 39, 45, 55.
- Mark: the example is the source's own; the general point is a reader's reading, judged reasonable by the second reader.

**AD-15. CORRECTED.** The Afterword gives each party a set of goals. This is not new there: it is, in slightly modified form, the extension made in Roberts 2004. The Afterword also floats a wider relevance, limited to "a collaborative, task-oriented interaction": a move is Relevant if and only if it promotes the achievement of an accepted goal of the interlocutors. She does not settle it. She does say how the two would relate: the wider notion would be over-arching and the original definition a special case.
- was: goal sets and goal-based relevance appear for the first time in the Afterword, and the wider relevance is meant for conversation in general.
- Source: Afterword, pp. 5-6, 9, 10, Appendix B (pp. 14-15).
- Mark: the source's own proposal, explicitly unsettled.

## Added by the second reader

Every entry here is **second reader only, not checked by anyone**.

- **S1. The grounds for and against 0.8.** For: in A&P's own work only values above 0.8 gave labelling "of reasonable quality" (p. 591); Krippendorff calls even .800 "a pretty low standard"; Neuendorf reports .90 as acceptable to all (p. 576). Against: "useful corpora have been obtained while attaining reliability only at the 0.7 level", and a threshold "should not be a prerequisite for publication" (p. 591). Landis and Koch's scale is milder still (p. 576).
- **S2. An independent test of use.** A&P ask for "an independent evaluation of the task for which the corpus is used" (pp. 590, 591). It is the nearest thing in these sources to a road from "we agree" to "it works". They also name a trade-off between schemes that can be replicated and schemes "sophisticated enough to be useful" (p. 590).
- **S3. Judges often do not notice an ambiguity.** In P&A 2005, of eighteen coders nine marked a pronoun as ambiguous, six gave one reading and three the other (p. 83). "Implicit ambiguity" shows only when two or more annotators disagree. Apart from careless slips, all other disagreements in that task reflected real ambiguity. The authors contrast this with dialogue acts and word senses, where subjective categories are applied. So asking sorters to flag double readings is not enough, and the finding does not carry over automatically to sorting glossary entries.
- **S4. Domain goals above discourse goals.** See AD-12. Roberts herself moved away from inquiry as the top goal (Afterword, p. 6).
- **S5. The later scoreboard, as printed, lacks the stack condition.** Clause (iii) of the 1998 definition says the complete answer to a higher question must, in context, entail a partial answer to each question below it. Appendix B of the Afterword (pp. 14-15) requires only a matching common goal for each question and that the common ground does not already answer it. It lists neither clause (iii) nor "practically unanswerable". She may simply have abbreviated (the second reader's reading).
- **S6. Goals and questions can be retired.** An accepted intention is removed once fulfilled or found impracticable, and the set of goals "is non-monotonic, like the QUD": it can shrink as well as grow (Afterword, pp. 7-8). Only for *assertions* does the theory set withdrawal aside.
- **S7. A clash between the two halves of the task.** Roberts's Retrievability principle says a speaker must reasonably expect the intended meaning to be grasped; it "leaves no room for felicitous ambiguity" (Afterword, p. 5). P&A hold that some text is ambiguous to its readers. The second reader's own reconciliation: one is a norm for cooperative speakers, the other a report about readers.
- **S8. Goals may be unshared or hostile.** The Afterword's witness who answers narrowly to protect herself (pp. 6-7) shows that individual goals matter exactly when they are not common.
- **S9. Several labels at once are already provided for.** A&P recommend α for labels that are sets or hierarchies (p. 591) and describe coders giving more than one label (p. 589). Of the two studies of separate dimensions on p. 578, one gave agreement from 0.76 down to 0.15 and the other from 0.93 down to 0.54.
- **S10. R&C call their pattern robust.** The full sentence is: "Although the graphs we show are for a specific simulation, the general pattern we describe is robust" (p. 324).
- **S11. R&C reject a single threshold outright.** The idea of one "turns out to be impossible to hold" (p. 325).
- **S12. How large a study must be.** Second reader's simulation: true value 0.8, two equally common classes, independent judges. Share of studies whose 95% interval lies wholly above 0.67:

  | Items | Two judges | Three judges |
  |---|---|---|
  | 100 | 58% | 77% |
  | 200 | 85% | 96% |

  With judges who are not independent these figures cannot be trusted at all.
- **S13. Equal effort, equal width.** In the *first* reader's own simulation, 40 items with five judges gave 0.68 to 0.91, and 100 items with two judges gave 0.68 to 0.90. Both are 200 labels.
- **S14. The class share that forty items can test depends on how pairs are counted.** About 35% of the labels for two judges; about 20% for three, if chance agreements are counted over all three pairs. Which count Krippendorff intends is unknown.
- **S15. Roberts partly saw the empty-stack point.** Her worked example says the stack ends "empty (insofar as this discourse comes out of the blue)" (p. 17).

## Not to be relied on

### Wrong or too strong

1. That reliability is needed before *labels* can be right, or that a low coefficient shows they are wrong (AD-1).
2. That Krippendorff's requirements are A&P's own, or bind a glossary because A&P endorse them. The dossier applies pp. 574-575 to the sorting test without the reservation (AD-6).
3. That "a specific simulation" is R&C's admission of a limit. The quotation was cut and reverses their point (S10).
4. That A&P and R&C "answer different questions and are compatible". They differ openly on whether a threshold makes sense (AD-4, S11).
5. That items narrow the interval more than judges do. The second reader says to withdraw it (S13).
6. That one to two hundred labelled units tell 0.8 from 0.67. Optimistic at the lower end (S12).
7. That forty entries can test only classes of about 35% or more. This holds for two judges, not three, and rests on the first reader's own interpretation of an unread rule (S14). The dossier's table of items needed per class share has the same limits.
8. That an accepted question leaves only when answered or proven unanswerable (AD-10).
9. That curiosity is the reason a presupposed question is taken up (AD-13).
10. That Roberts makes a general statement on p. 39 about remarks out of the blue (AD-14).
11. That goal sets begin with the Afterword, or that goal-based relevance is proposed for all conversation (AD-15).
12. That the Afterword shows she "changed her mind". She calls it an overview of development and current views, and keeps the original relevance; "extended" is accurate.
13. That the account gives "nothing" for P7 because what is accepted is never withdrawn. True of assertions, false of goals and questions (S6).
14. That clause (iii) belongs to her latest statement (S5). The dossier's "stack condition" can be offered as a design idea from the 1998 text only.
15. That 0.122 to 0.998 is the effect of weights on one question (AD-8).
16. That neither source offers anything between "we agree" and success in use (S2). It remains true that neither gives a road from agreement to truth.
17. That trying separate dimensions gave agreement from 0.76 to 0.15, told as the whole story (S9).

### The first reader's own argument, not a source's

These may be right. They must not be cited as findings of the literature, and the second reader gave no separate verdict on most of them.

1. That three standings (accepted between parties; applied alike by independent judges; borne out by something else) must be kept apart, and that merging any two is false.
2. That acceptance is where authority enters in an organisation, and that letting an unopposed presupposition stand is dangerous there. It is likewise the first reader's point that Roberts leaves open who accepts, what silence means and who declares a question unanswerable.
3. That the definition of relevance fails for the very first question because the stack is empty. Roberts saw part of this (S15).
4. That prose and formula differ on when a question leaves. True as an observation, but she explains the prose rule (AD-10).
5. That a sentence in a record can be sorted only relative to the question it answers, and that writing the question beside it would raise agreement. The dossier itself says nothing read shows that it would.
6. That real work has a net of open questions and not a stack.
7. That at least one judge must be a person. This rests on the first reader's inference from a round-two study of model judges; A&P say nothing about models.
8. The whole table of candidate records and mechanisms (accepted question as a record; refused moves kept; "serves which question?" as a required link; agreement report; cause of disagreement as a record; standing alternative readings). These are PROPOSED by the first reader.
9. The figures for the other sorts in the dossier's table (rule (a) as first written, α 0.89; rule (b), 0.92; rule (c), 0.83; the separate pairs). The second reader ran the script again but reports a verdict only for AD-16.

### Without a stated place

- "The app never chooses for the person" is used as an example with no file or line. The second reader traces it to entry O06 (CD-043) of the round-two material. No file of the owner's was opened for this task, so its standing (IMPLEMENTED, PROCEDURE, DESCRIBED or PROPOSED) is **not established here**. Nothing else in the dossier describes what the owner's systems do.

## What this changes in the earlier rounds

Neither file names a statement of a **round-one** dossier.

| Earlier file | Earlier statement | Effect |
|---|---|---|
| `r2-origin-of-questions-and-goals.md` | A theory of conversation does not say where a question comes from: it needs a goal or question already present, or one handed over by the speaker | **CONFIRMED** on the primary text. The second reader's form: a hearer can take on a question she did not hold before, but only by acceptance or accommodation as a cooperative party |
| Same topic (the dossier says "round two's second-hand account", from Fu's survey, and gives no file) | How a question comes to bind | **CORRECTED.** The binding step is acceptance, and a question can be refused (Roberts, p. 26). That a question was asked is recorded either way (p. 23) |
| Same | How questions on the stack relate | **CORRECTED.** The answer to the higher question must *partly* settle the lower one, given the common ground; the lower need not entail the higher (p. 19). **Limit:** 1998 text only (S5) |
| Round-two verification on the origin of questions (file not named at the place) | 41.8% of paired reconstructions of a question were rated similar, 40.7% different | **UNCHANGED.** The second reader finds the figures correctly used, as evidence about reconstructing a question from a known answer |
| `r2-sorting-test.md` and `r2-sorting-test.verification.md` | Agreement figures for the forty entries | **CORRECTED in weight.** The narrowed rule's 87% raw agreement is α 0.73, interval 0.56 to 0.90, with dependent sorters. It cannot be reported as shown reliable (AD-16) |
| Same | 98% agreement on the rule as first written | **WEAKENED** by the first reader: nearly every entry failed, so agreement was close to free. The principle is AD-5; the application has no verdict of its own |
| Same | Sorters agreed on *whether* an entry fails, much less on *why*; the unit sorted (sentence or clause) was in dispute | **Used as it stands**, with the advice to measure agreement on the reason and to test the unit first (A&P, pp. 581-582). A reader's reading |
| Same | The rule was narrowed after the entries had been read | **New consequence** (first reader): it needs a fresh run on new entries, by analogy with AD-7 |
| `r2-judges-few-labels.md` (probable; the dossier says only "round two") | Nine model judges carried about two judges' worth of independent evidence | **Used, not re-checked** in this round |

## Competing positions that would change the foundation

Costs marked † are this sheet's inference from the two files, not a statement in either.

1. **One right label, or a spread.**
   - *One label; disagreement is error in judge or scheme:* A&P 2008, p. 557, after Krippendorff. Cost: a real double meaning is recorded as somebody's mistake †.
   - *Several readings may stand:* P&A 2005; Plank 2022 (abstract). Cost: a term's record needs room for two readings, every user must handle both, and "resolve every disagreement" becomes a wrong rule.
   - Open: whether the 2005 result carries over to glossary entries (S3).

2. **What number is enough, or whether to ask for one.**
   - *0.8, with doubt about a single cut-off:* A&P. *Higher:* Krippendorff calls .800 low; Neuendorf .90. *Lower can serve:* corpora at the 0.7 level. *No threshold; study the form of disagreement:* R&C.
   - Cost of a threshold: it is cheap, but it ignores rare classes, intervals and the use made of the labels. At α 0.73 the glossary rule fails a 0.8 gate and passes a 0.7 one, and its interval contains both values †.
   - Cost of dropping it: someone must examine and classify every disagreement, and that classification needs its own agreement test.

3. **Expert judges, or replaceable ones.**
   - *Three or more judges chosen by stated criteria, for reproducibility:* Krippendorff, as reported. *Experts not excluded:* A&P, p. 590.
   - Cost of the first: judges must be found and instructed for every sample †. Cost of the second: agreement assures replication only for judges from the same population as the experts (p. 590).

4. **May a good record be ambiguous?**
   - *No room for felicitous ambiguity:* Roberts's Retrievability. *Some text is ambiguous to its readers:* P&A.
   - Cost of the first alone: ambiguity is always the writer's fault and there is no place to record it †. Cost of the second alone: no pressure on writers to be clear †. The second reader's way out, a norm for writers beside a report about readers, needs both kinds of statement.

5. **What makes a contribution relevant.**
   - *Partial answer or part of a strategy:* Roberts, retained in the Afterword. Cost: "It's cloudy" is not relevant to "Is it going to rain?"; over-informative answers pass.
   - *Raising or lowering the probability of an answer:* Simons and others 2010. Cost: a judgement of probability at each move †; Roberts declined to adopt it without careful consideration.
   - *Promoting an accepted goal:* floated in the Afterword for collaborative tasks. Cost: goals must be written and accepted, and "promotes" is as undefined as "relevant" was.
   - *Relevance not tied to the parties' immediate goals, and no common ground at all:* Sperber and Wilson, as reported by Roberts. Cost: the shared scoreboard falls away †.

6. **What stands at the top: inquiry or practical goals.**
   - *Inquiry:* Roberts 1998, an assumption. *Practical goals, with inquiry "presumably" below:* Afterword.
   - Cost of the first: work is treated as finding things out †. Cost of the second: a goal must be recorded for each party, including goals that are not shared (S8), and no rule is given by which a goal yields a question.

7. **One box, several labels, or separate dimensions.**
   - *One class per item:* the usual assumption, which A&P call "somewhat dubious" for utterances (p. 579). *Set-valued or hierarchical labels scored with α:* A&P, pp. 589, 591. *Separate dimensions:* tried in two studies with very uneven agreement (0.76 to 0.15; 0.93 to 0.54).
   - Cost of one class: entries that both rule and report are forced into one box. Cost of sets: a distance between labels must be chosen, and it moves the number (AD-8). Cost of dimensions: some may prove too unreliable to use.

## Serves

| Main result | Serves |
|---|---|
| Agreement is evidence about a scheme and its judges, not about truth; low agreement does not prove labels wrong (AD-1) | P2, P3 |
| Disagreement has several possible causes, including real ambiguity (AD-2, AD-3, S3) | P2, P3, P7 |
| No agreed cut-off; form of disagreement against its amount (AD-4, AD-9, S1, S11) | P2, P7 |
| Rare classes carry the information when one class dominates (AD-5) | P2 |
| What a reproducibility study needs, with A&P's reservation (AD-6, S12 to S14) | P2, P4 |
| Merging classes needs a new run (AD-7) | P8, P7 |
| The coefficient depends on the question asked and the distance used (AD-8) | P2, P4 |
| An independent test of use beside agreement (S2) | P2, P6 |
| The narrowed glossary rule is not shown reliable (AD-16) | P3, P7 |
| An accepted question as an object with three ways of closing (AD-10) | P1, P4, P5 |
| Relevance as a relation between move, question and common ground, not a property of the move (AD-11) | P3, P4, P8 |
| Relevance selects nothing until a specific question or goal is held (AD-14, reader's reading) | P3, P6 |
| A new question can be taken on by acceptance or accommodation (AD-13) | P3 |
| Practical goals above discourse goals; goals per party; goals retired (AD-12, AD-15, S4, S6, S8) | P3, P5, P7 |
| Clarity as a norm against ambiguity as a fact (S7) | P3, P2 |
| Several labels at once (S9) | P1, P3, P8 |
| How accepted *claims* are withdrawn; how authority is distributed; how a question is chosen from an observation | none: these sources do not answer |
