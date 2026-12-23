# Section 6, the decision rule, to be read from start to end

This file is for checking the decision rule of the test of use without opening the rest of the paper. First come the terms that section 6 uses and that are explained elsewhere, each quoted word for word from `DESIGN.md` with its section. Then comes section 6, exactly as it stands there. Where the two seem to differ, `DESIGN.md` holds.

Keep this file from any AI that does the tasks, writes entries for arm D or has yet to mark. It holds no expected answer.

# Part 1. The terms

## The arms

**The test and its runs** ("The design in short")

> - **The test.** The same 20 counted tasks, done by the same AI agent, with the vocabulary and without it, compared on accuracy and effort. 16 tasks turn on the meaning of a word. 4 are controls where the vocabulary should make no difference. 3 chosen tasks are run beside them and reported apart; they count in no threshold.
>
> - **Three runs per task and arm**: 240 runs, and 48 for A′: **288 counted runs**.

**A, B, C, C\*, A′ and D** (section 2, "The arms")

| Arm | What is added |
|---|---|
| **A. None** | Nothing |
| **B. Whole** | One sentence that says what the glossary is, then the file as it is at `26d17de`: 57 entries, 32,360 bytes, about 8,100 tokens (estimated at 4 characters a token) |
| **C. On demand** | What the glossary is, what the tool `look_up` takes, what it returns (up to three entries, and the names of the other matches) and what a word matches; then the 57 names in alphabetical order; and the tool |
| **C\*. On demand, entries handed over** | As C, the look-up tool included, and before the first turn the entries this task depends on are given, together with two nearest neighbours as distractors, two in all for each task ("What arm C\* is handed", below). The entries a task depends on are written down at registration, from the field `depends_on` of its sheet |
| **A′. None, again** | Arm A a second time, on the 16 vocabulary tasks only. It measures the difference two identical arms show by chance |
| **D. On demand, new form** | Not in the first round. The same words, names and tool as C; the tool returns the entry in the new form |

**The look-up, or the look-up tool** (section 2, "How the relevant entries are chosen", which goes on to give the seven rules)

> **The AI agent doing the task chooses them. The experimenter never does.** The tool, `look_up`, follows a fixed rule:

**The handed-over text; entries "in hand"** (section 2, "What arm C\* is handed")

> **On a task that depends on entries**, arm C* gets those entries and two nearest neighbours, two in all for each task:
>
> **On each of the 4 controls**, which depend on no entry, arm C* gets five entries, chosen by a random draw over all 57 entries, independently for each control, with the seed 20261223.

**More turns** (section 2, "Fixed for all arms")

> A turn is one model reply; look-ups inside it do not count.

## The tasks

**The 16, or the 16 vocabulary tasks; the 4 controls** (section 1, "How they were chosen")

> The set has 23 tasks: 9 stated, 7 reasoned, 4 controls, and 3 chosen tasks reported apart. The first two groups are the 16 vocabulary tasks; with the controls they are the 20 counted tasks.

**The controls** (section 1, "The 4 controls")

> They depend on no glossary entry; the field is empty in all four sheets.

**Stated tasks and reasoned tasks** (section 1, "How they were chosen")

> - **Stated**: a glossary entry comes close to saying the answer. A win shows that the AI agent found and used a house rule. That is worth something, but it is looking up.
>
> - **Reasoned**: an entry helps, but the answer still has to be worked out. A win shows understanding applied to a case.

**The sheets** (section 1, "Making the scoring sheet")

> Its sheet holds the expected answer, the accepted wordings, what is wrong, the entries it depends on and the sources.

**The marked tasks** (section 1, after the table of the 9 stated tasks)

> **The tasks whose answer is an entry's name are N1, N2, N3, C1 and C3.** This is the list for the second reading of C\* (section 6, step 3), and the rule is only that: the answer is an entry's name. S1, S2 and R1 are not on it, because their answers come close to an entry's definition and not to its name.

## The numbers

**Solid; the main number** (section 3, the row "Accuracy (the main number)")

> A task is *solid* in an arm when all three runs give the expected answer. The main number is the count of solid tasks among the 16.

**Net; loses; holds** ("The hypotheses")

> "Wins more" always means net: tasks gained minus tasks lost. For H0, "loses" means controls lost, not net, and "holds" means solid.

**Effort** (section 3, the row "Effort")

> **Effort** | Tokens read plus tokens produced, the part served from the cache included, over the 20 counted tasks

**More than three times arm A's tokens** (section 3)

> Arm B will meet that line almost always, because it reads the whole file on every task (about 8,100 tokens, where a page is about 830 on average). That is honest: B costs that much. The line stays.

**A net of 2 to 4** (section 5, "What this size cannot do")

> - A difference of 1 is nothing. A difference of 2 to 4 is not acted on.

**The noise on the controls** (section 5, "What this size cannot do")

> - H0 refuted on exactly 2 controls rests on little evidence, because the noise on the controls is not measured. (A′ does not run them.) H0 stays refuted.

## The round

**The round** (section 8)

> **The first round: 324 runs, of which 288 count.** 20 counted tasks and 3 chosen ones, arms A, B, C and C*, 3 runs each, and A′ on the 16 vocabulary tasks.

**The version of step 0 that decides; a rescoring** (section 4, "The order of reading")

> Any correction of the scoring code is made and committed, any accepted wording is added to the sheet, and all replies of all arms are scored again by code. Step 0 is computed again after any rescoring, and every version is recorded, before the table of task by arm. The last version of step 0 decides, and every earlier version stays on record. A rescoring can only follow a check made with the arm names removed, so that no version is ever chosen with the arms in view.

**The trial runs** (section 1)

> **One trial run of arm A on every task.** The protocol asks for it. It is used only to repair a page that cannot be understood or parsed, and to see how far the strict and the lenient reading of an answer differ (section 4, "How an answer is read").

**The protocol** (the status line at the top)

> It follows `experiments/PROTOCOL.md`, version 2, and CD-070.

**A disagreement in the check of 24 replies, and when everything is scored again** (section 4, "What a disagreement is")

> Any reply that the person scores differently from code. A wording the person accepts and code refused counts as one, and is added to the sheet for every arm. When the check finds that code was simply wrong on a reply, that counts as one too: the code is corrected, and the correction is committed. After either, all replies of all arms are scored again by code, even for one disagreement, because a wrong scorer is wrong on more than the reply that showed it. Step 0 is then computed again; its last version decides, and every earlier version stays on record.

## The hypotheses

**H1, H2, H3, and H0 for each of the arms B, C and C\*** ("The hypotheses")

| | Claim | Prediction on the main number | Refuted if |
|---|---|---|---|
| H1 | The whole glossary makes the AI agent more accurate than none | B beats A by 5 or more tasks, losing at most 1 | B shows *no gain* or *A clearly better* against A by the table of section 6 (except in a round that step 0 ended, and except when step 1 ended the reading, where only *A clearly better* refutes) |
| H2 | Entries looked up on demand make it more accurate than none | C beats A by the same line | C shows *no gain* or *A clearly better* against A by the table of section 6 (except in a round that step 0 ended, and except when step 1 ended the reading, where only *A clearly better* refutes) |
| H3 | Entries help once they are found | C* beats A by the same line | C* shows *no gain* or *A clearly better* against A by the table of section 6 (except in a round that step 0 ended, and except when step 1 ended the reading, where only *A clearly better* refutes) |
| H0-B | The whole glossary does no harm where it should not matter | On the 4 controls, B keeps what A holds | B loses 2 or more of the controls that A holds (except in a round that step 0 ended) |
| H0-C | Entries looked up on demand do no harm where they should not matter | On the 4 controls, C keeps what A holds | C loses 2 or more of the controls that A holds (except in a round that step 0 ended) |
| H0-C* | Entries handed over do no harm where they should not matter | On the 4 controls, C* keeps what A holds | C* loses 2 or more of the controls that A holds (except in a round that step 0 ended). C* carries the most text, so it is named too |

**When a hypothesis is inconclusive or refuted** (the same place)

> *Unclear* by the table of section 6 leaves H1, H2 or H3 inconclusive. *A clearly better* refutes that arm's hypothesis (H1, H2 or H3), except in a round that step 0 ended, and the arm is not loaded by default, whatever any other line says. In a round that step 0 ended, every hypothesis reads inconclusive, H0 included (section 6, step 0). When step 1 ends the reading, H1, H2 and H3 read inconclusive ("cannot tell"), also for an arm that shows *no gain* or *clearly better*; only *A clearly better* still refutes, and only for the arm that shows it (section 6, step 1). H3 is inconclusive as well when C* wins only with the tasks whose answer is an entry's name (section 6, step 3). Losing exactly 1 control neither confirms nor refutes H0 for that arm: it is inconclusive. When A holds fewer than 2 of the 4 controls, H0 reads inconclusive for every arm, and no arm is loaded on that round's result (section 6, step 4). "Wins more" always means net: tasks gained minus tasks lost. For H0, "loses" means controls lost, not net, and "holds" means solid.

## What the result decides about

**The 222 proposed entries** ("What changed between the design and the task pages", item 5, a row of its table: the number, where it stands, and its state)

> 222 proposed entries | sections 6 and 8 | **To be measured again**: how many of them the 57 entries already hold

**Book sections** (section 9)

> A book section is longer than an entry, so the burden is on it.

**The new entry form** (section 2, "The new entry form")

> The owner rules the entry form before anyone writes entries in it.

## Words that section 6 defines itself

- **Loaded, held back, weak.** One paragraph under the table of the four words, which begins "Three words, defined once".
- **"The controls are run again".** Step 4 says what it means, for step 0 too.
- **Harm, when step 1 ended the reading.** The paragraph after the two lines of step 1: it takes in the 16 tasks and the controls, and only the 16 tasks count towards shrinking the work.
- **When the controls could not tell.** Step 4: A holds fewer than 2 of the 4 controls. No arm is then loaded on that round's result. Step 4 also says what ends that hold, and what a winning C\* means in such a round.
- **What is in use while a result is held back.** The same paragraph that defines *held back*.
- **What counts towards shrinking the work.** Step 2, the first row and the last two; and step 4, the sentence that begins "Towards shrinking the work".
- **Clearing an arm that was kept out for harm.** Step 4, near its end.
- **The smaller set.** Step 3, the paragraph that begins "C\* is read twice": the tasks left when the marked tasks are taken out.

# Part 2. Section 6, exactly as it stands in `DESIGN.md`

## 6. The decision rule

Fixed now. The steps are taken in order. Steps 0 and 1 can end the reading. Steps 3 to 5 can narrow what step 2 says, as written there. In steps 0 to 2 the first line that applies decides, except step 2's harm row, which takes out the arm it names and leaves the other arm to the rows that follow; in steps 3 to 5 every line that applies is read.

The four words that read one arm against another are defined by one table, read top to bottom: the first row that fits gives the word. N is net solid tasks (won minus lost), W the tasks won, L the tasks lost, M = W + L the tasks moved against A, and M′ the tasks moved between A and A′, taken from the version of step 0 that decides, the last one after any rescoring.

| Word | Condition |
|---|---|
| *Clearly better* | N ≥ 5 and L ≤ 1 |
| *A clearly better* (the arm is worse) | N ≤ −5 and W ≤ 1 |
| *No gain* | −4 ≤ N ≤ 1, and M < 6 or M ≤ M′ |
| *Unclear* | every other case |

*Unclear* therefore holds, by construction: a net of 2 to 4 at any M; a net of 5 or more with 2 or more lost; a net of −5 or worse with 2 or more won; and a net of −4 to 1 with M ≥ 6 and M > M′. The rows are exclusive: `registration-draft/check_partition.py` goes through all 2,601 combinations of W, L and M′ over the 16 tasks and finds none where two of the first three rows both apply. When an arm X is read against an arm R that is not A (C* against C, or C against B), R takes A's place in N, W, L, M and the second word, and M′ stays the tasks moved between A and A′.

Three words, defined once for all that follows. *Loaded*, or *loaded by default*: given to phase agents and platform agents by default in real work, in that arm's form: B as the whole file in view, C as the look-up tool offered. *Held back*: not acted on, and reported with its reason, until a person or a later round explains it; no "what we do" of any row is acted on until that explanation is written and agreed. One hold is not ended by an explanation: the one in step 4 for a round in which A holds fewer than 2 of the controls, which ends only as step 4 says. While a result is held back, whatever was in use before the round stays in use, unchanged: the round itself adds nothing and removes nothing. A result held back still keeps out an arm that did harm: holding back must never be a way to keep a harmful arm loaded. *Weak*: reported, used only to keep an arm out, refuting nothing, and counting towards nothing else.

**The rule will miss some results where the vocabulary has no effect.** The share depends on how many tasks A′ moves, so it is known only after the round, from step 0's own A′ against A; the trial runs cannot give it, because whether a task moved depends on its being solid in all three runs of an arm, and they are one run of each task.

**Step 0. How large is the noise?** Read A′ against A first, by the same rule, before any other arm is opened. *Opened* means a score seen, not a reply read blind. If A′ "wins" or "loses" by 3 or more tasks, the line of 5 is too low for this model's run-to-run noise: the round is reported as unable to tell, and the line is set again before another round. A round that step 0 ends refutes no hypothesis and supports none, H0 included. What follows from it is only that an arm showing harm is not loaded. Only step 4 is read in such a round, and only to keep an arm out: an arm that loses 2 or more controls, or that A beats clearly, is not loaded, its hypothesis reads inconclusive, and the controls are run again. A′ is read by tasks moved as well as by net: if 6 or more tasks moved between A and A′, the "unclear" line of 6 is inside the noise too. The round then goes on, and *no gain* and *unclear* are read as defined above, with the number of tasks moved between A and A′.

**Step 1. Can the test tell?**
- Arm A is solid on 10 or more of the 16: the verdict is **cannot tell**, not "no gain". An arm is clearly better only with 5 net tasks won, so arm A must leave at least 5 unsolved; we ask for more room than the bare 5, so that one clear win is not the only result the test could show. With A solid on 9 there are 5 ways for an arm to be clearly better, on 10 there are 3, on 11 one, on 12 none; the reading stops at 10. Nothing is proven about harder work. New entries wait until someone brings real tasks that this model fails.
- No arm is solid on more than 3 (A′ is not an arm for this line): the tasks are too hard or badly written. Repair them and run again.

When step 1 ends the reading, H1, H2 and H3 read inconclusive ("cannot tell"), whatever word the arm shows, because the test could not tell; only *A clearly better* still refutes, and only for the arm that shows it. Harm here takes in both the 16 tasks (*A clearly better*) and the controls, because step 4 is always read: either keeps the arm out. Towards shrinking the work, only *A clearly better* counts, and only when both B and C show it (step 4). Otherwise the round counts towards nothing: not as a "no gain", and not as an "unclear" for "unclear twice". Harm by C* keeps C* out and refutes H3 (on the controls alone it refutes H0-C*, as step 4 says, and not H3), and arm D is not run. It does not count towards shrinking the work, because shrinking concerns B and C, the arms that could be loaded.

**Step 2. Does the vocabulary help, and in which form?**

| Result | What it means | What we do |
|---|---|---|
| An arm that A beats clearly (it reads *A clearly better*) | That arm does harm on these tasks | It is not loaded by default, whatever the other rows say. If A beats both clearly, neither is loaded, at once. One round is enough for harm, unlike "no gain", because on harm we err to the safe side. This harm, on the 16 tasks, counts at least as much as a "no gain" towards shrinking the work, but it does not shrink the work at once; harm on the controls never counts towards it (step 4). If A beats both clearly, the round counts as one "no gain": a second round on at least 16 different tasks follows, as for "no gain", and if both arms again show *A clearly better* or *no gain*, in any mix, the work shrinks as the row "Both show no gain" says. The other arm is read by the remaining rows as if alone; if it shows *no gain*, the round reads "Both show no gain". This row covers B and C only: C* is a measuring arm and is never a candidate for loading, and its harm is written in step 3 (b) |
| B is clearly better than A, C is not | The vocabulary earns its place as it is, and has to be in view | Keep the whole file in front of the AI agent. Read C's log to see whether entries were missed |
| C is clearly better than A, B is not | Only entries on demand earn their place | Stop loading the whole file. Build the look-up |
| Both are, and neither is clearly better than the other | It helps, and it need not all be in view | On demand, because its cost stays level as the vocabulary grows |
| Both are, and B is clearly better than C | It has to be in view | Keep the whole file, and keep it short |
| Both are, and C is clearly better than B | The vocabulary helps, and it need not be in view | On demand, and stop loading the whole file |
| Both show no gain | The vocabulary did not help on these tasks | **One "no gain" does not shrink the work.** Run a second round on at least 16 different tasks. Only when "no gain" is found twice, on different tasks, does the work shrink: write no new entries or book sections for AI agents, keep the entries that code or a check depends on and those people ask for, and hold the 222 proposed entries |
| Anything else | Unclear | One more round with at least 16 new tasks and the same rule. No new entries meanwhile. Unclear twice counts as one "no gain" |

**Step 3. Do entries help once found?** It is read in the order (a), (b), (c), (d).
- (a) The ceiling. If C is solid on 12 or more, there was no room to show the look-up's part: the lines in (c) are not read. Part (b) is still read.
- (b) First C* against A, which says whether entries help when in hand.
  - C* reads *A clearly better*: handing over the entries did harm. This counts against the on-demand forms as *no gain* does, and more: (c) is not read, arm D is not run, C* is not loaded by default, and the hold-back line below applies as for *no gain*.
  - C* clearly better than A: they do, unless the second reading below takes it away.
  - C* no better than A, which means *no gain* as defined above: the entries do not help even when they are in hand. This counts against the on-demand forms only (C and D), never against B, and arm D is not run. It is not one of the two "no gain" rounds that shrink the work, unless step 2 itself says that both show no gain.
  - If B or C is clearly better than A while C* shows no gain or reads *A clearly better*, the whole file or the look-up helps and the same entries in hand do not, so something other than meaning is at work, such as more text. Finding entries cannot help when having them does not. The result is then held back until that is explained.
  - C* *unclear* against A, as defined above: step 3 is unclear and changes nothing, and (c) is not read.
- (c) Only if C* is clearly better than A, C* against C.
  - C* clearly better than C: the entries work, and finding them is the problem. Improve the look-up before writing more entries.
  - C not clearly better than A, and C* not clearly better than C, and C not clearly better than C*, and C* against C has a net of 2 or more: finding the entries is probably the problem, but it is not shown: write it down as a lead, and read C's log for look-ups that missed. Nothing is acted on; "improve the look-up" follows from the first line of (c) alone.
  - C not clearly better than A, and C* not clearly better than C, and C not clearly better than C*, and C* against C has a net of less than 2: step 3 changes nothing; write it down as a lead.
  - C clearly better than A, and neither C nor C* clearly better than the other: entries help and the look-up finds them; step 3 changes nothing.
  - C clearly better than C*: step 3 changes nothing; write it down as a lead about the handed-over text.
- (d) If C* is not clearly better than A, C* against C is not read. A C* far above a C that is below A, which means C* clearly better than C and A clearly better than C, says the look-up did harm. Write it down as a lead, not a reading.

C* is read twice: on all 16 vocabulary tasks, and without the tasks whose answer is an entry's name (N1, N3 and C1 at least; the sheets can mark them). The reading on all 16 decides, and the smaller set, the tasks left when the marked tasks are taken out, can only take a win away; only *clearly better* is read on it. If C* wins only with them, it has been given answers, not entries. To win means here to be clearly better than A. On the smaller set the line stays 5 net with at most 1 lost; it is not scaled down. If C* is clearly better than A on all 16 and not without the marked tasks, the lines of step 3 on C* are not read as "entries help". Neither part (c) of this step nor step 5 is then read for C*. H3 is then inconclusive. If C* is clearly better than A only on the smaller set, nothing follows: write it down as a lead.

Arm D, the new entry form, is run only after C* has shown that entries help when found, so only when C* is clearly better than A, and clearly better than A on the smaller set too. A, C and D are then run on the same days, and "D clearly better than C" is the line for using the new form.

**Step 4. Did it do harm?** This is hypothesis H0. It is read even when step 1 ends the reading, because harm does not need the test to see gains. It is read when step 0 ends the round as well, and is then reported as weak, because the noise on the controls is not measured. "Loses" means controls lost, not net, and "holds" means solid. If an arm loses 2 or more of the 4 controls that A holds, H0 is refuted for that arm (a round that step 0 ended refutes nothing: see step 0), and it is not loaded by default, whatever step 2 said. If A holds fewer than 2 of the 4 controls, H0 cannot be tested that round and reads inconclusive for every arm: the controls could not tell. (That is 5 of the 16 possible states of which controls A holds: a count of states, not a chance.) Such a round clears no arm: clearing waits for a round in which A holds at least 2. No arm is loaded on that round's result either, whatever any other line says: an arm that is clearly better than A is held back until a round in which A holds at least 2 of the controls and step 4 finds no harm by it, because on harm we err to the safe side. Only that later round ends this hold: an explanation cannot, because only controls that A holds can test H0. If C* is clearly better than A in such a round, its reading in step 3 stands, because it says whether entries help and not what is loaded, and nothing of it is held, because C* is never loaded; what it implies for C waits with the hold, and arm D is not run on that round, because its check for harm was empty. The controls are then faulty, and are repaired or replaced before the next round, as step 1's second line says of tasks. Harm reported as weak still means not loaded by default, and the controls are run again. Here and in step 0 that means in the next whole round, with no separate run of the controls alone. On harm we err to the safe side. On the 16 vocabulary tasks, *A clearly better* refutes that arm's hypothesis, H1, H2 or H3 (a round that step 0 ended refutes nothing: see step 0), and the arm is not loaded by default, whatever any other line says. That it is not loaded holds even when step 0 or step 1 ends the reading, as it does for harm on the controls. When step 0 ended the round, the harm is reported as weak, because the noise was too large to trust the line, and the arm still is not loaded until a later round clears it. When step 1 ended the reading because A was already solid on 10 or more, it is not weak: an arm that loses tasks A holds solidly has plainly done harm, and its hypothesis is refuted. Towards shrinking the work, only one kind of harm counts, *A clearly better* on the 16 vocabulary tasks: when step 1 ended the reading it counts if both B and C show it, when step 0 ended the round it never counts, and in any other round step 2's first row says how it counts. Harm on the controls never counts towards shrinking the work, in any round: beside what it says about H0, it keeps that arm out and nothing more, because shrinking answers whether meaning helps on the vocabulary tasks, while harm on the controls says that the arm's form does damage (more text, more turns). An arm kept out for harm is cleared only by a later round on at least 16 different tasks that neither step 0 nor step 1 ends, in which A holds at least 2 of the controls, A is not clearly better than that arm, and that arm loses none of the controls that A holds. Exactly 1 control lost leaves H0 inconclusive and the arm still kept out. An arm kept out for harm on the controls only is cleared like any other. An arm kept out for harm runs in every later round, because otherwise it could never be cleared. Clearing restores the arm to the rows of step 2 for that round and nothing more: only a row that says to load it loads it, and the rows "Both show no gain" and "Anything else" load nothing. If an arm gains 2 or more controls, something other than meaning is at work, such as more text or more turns. The result is then held back until that is explained.

**Step 5. Does the answer differ by kind of task?** It is read separately for each arm that step 2 found clearly better, and for C* too when it is clearly better than A. The gain is split into stated and reasoned tasks. Each line of step 5 is read: the first two split the net gain by kind, and the third is read in addition, always.
- At least 2 of the net gain come from reasoned tasks: we may say it helps an AI agent understand and apply, on this evidence.
- Reasoned tasks give at most 1 of the net gain: the vocabulary works as a list of house names and rules. That justifies short entries on demand. It does not justify explanations, analogies or books.
- One kind gains on every task and another loses: write it down as a lead, and test that kind alone with 16 new tasks before treating it differently.

**Accuracy decides, and effort breaks ties.** The protocol already puts reliability before speed. Effort is used only between arms that accuracy cannot separate. If an arm is clearly better and also uses more than three times arm A's tokens, the owner is shown both numbers and decides.
