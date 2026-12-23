# Integrating an idea into what we already know, written out as small gates

> **Checked by Ivy, 23 Dec 2026: the inference is weaker than this paper's summary says.** Read her four reasons before relying on anything below. In short:
>
> 1. By the paper's own rule, that a yes needs a quotation, only one of the three cases matches the earlier study, not two.
> 2. Each idea was split into claims, and the claim compared with the study was chosen after the walk by a reader who knew the study's answer. With three claims and three results, one often lands on the study's word.
> 3. "None of the three ideas was one idea" is the reader's own open judgment, checked by nobody.
> 4. "No third answer" turned "nobody looked" into "no". Each answer should record what was searched, so that "no: looked and found nothing" differs from "no: not looked".
>
> Also hers: half of the decision logic was never walked, even on paper; one judgment answered yes every time and so is not a question as walked; and where the circuit and the study differ on idea 4, that is a disagreement, not evidence that the circuit is right. Her message is at the end of this file, unchanged.

The second circuit written by hand, 23 Dec 2026. The first is the verdict of a grader on one document. This is a paper exercise: no model was asked, Jev included (Jev is a model that answers narrow questions with a probability), and nothing in any repository was changed. Neither Hugo nor Ivy has checked it.

A **circuit** is a judgment split into small questions, joined so that one answer decides what is asked next. A **gate** here is one such question. The working basis is the owner's: "a small gate is an obligation with a judgment". An obligation is something that must be done by someone other than the one who claimed it is needed.

## The answer in short

- **Judgments:** 43. Code can settle 13, a yes-or-no question 19, an open judgment 5, and 6 are dropped.
- **Three walked cases:** two match the earlier study (idea 5, already covered; idea 18, incorporate). One does not (idea 4: the study says investigate, the circuit says retain). I think the circuit's answer is more likely right there, and Zoe's synthesis had already moved the same way.
- **Main finding:** none of the three ideas was one idea. Each held two or three claims that deserved different answers. The unit to judge is the claim, not the idea.
- **Second finding:** doubt has a natural place here. "Investigate" and "retain" are where an unsettled claim belongs, so the circuit needs no "cannot tell" on any narrow question. The first circuit had no such place.
- **Largest gap:** the three cases never reached the part that writes a general form covering two ideas. That is the part the owner's note finds most interesting, and it is untested here even on paper.

## Sources and short names

Paths are under `research/reasoning-to-decision-2026-12/` on the branch of that research (commit `b88ce72`), unless said otherwise. The number after a colon is the line.

| Short name | File |
|---|---|
| NOTE | `OWNER-NOTE-idea-integration-circuit.md` |
| FIRST | `first-circuit/grader-verdict-circuit.md` |
| SYN | `SYNTHESIS.md` |
| L2-5, L4-20, L6-18, L13-14, LB | `ledger/ideas-02-05.md`, `ideas-04-20.md`, `ideas-06-18.md`, `ideas-13-14.md`, `topics-B.md` |
| BRIEF, HANDOFF | `BRIEF.md`, `HANDOFF.md` |
| LOG | `docs/vocabulary-stage/TRANSITION-PLAN.md` on branch `zoe/vocab-m1` (commit `37cdbb5`) |

"The study" is the ledger: twenty ideas and sixteen further topics from Shane Mulligan's work of 2021, each given a disposition by a reader. A **disposition** is what is to be done with an idea.

## 1. The decision

**For one claim taken from an idea: what do we do with it, given what we already have, what it would change, and what has been shown?**

The study's readers were offered eight dispositions (BRIEF:39). I counted what they used:

| Disposition offered | 20 ideas | 16 topics | In this circuit |
|---|---|---|---|
| Already covered by what we have | 5 | 6 | **result** |
| Incorporate into an existing mechanism | 6 | 1 | **result**; the mechanism is named |
| Investigate through an experiment | 8 | 3 | **result** |
| Retain as knowledge | 1 | 2 | **result** |
| Superseded by today's technology | 0 | 4 | a reason recorded with "retain", not a result |
| Not sufficiently useful | 0 | 0 | **result** |
| Consider for future infrastructure | 0 | 0 | **result**: a new thing with no home yet, put to a person |
| Adopt as a way of looking | 0 | 0 | left out; "retain" does the same work |

So there are six results: the four the ideas were given, and two that were offered and never used. I keep those two for a reason (my reading):

- **"Not sufficiently useful"** is the only way to say no. In 36 judgments nobody said it. Either every idea was worth keeping, or the readers did not feel free to refuse one.
- **"Consider for future infrastructure"** is where a useful claim goes when nothing of ours can hold it. Without it, such a claim would be forced into the nearest mechanism.

One case ends without a result: a claim that contradicts a ruling. It waits for the person who ruled.

## 2. The circuit

### Rules for every gate

- **One claim at a time** from gate 5 on.
- **A yes-or-no question has two answers only.** For the SRS grader the owner ruled: "Just use JEV Noul which only output binary judgement yes or no." (LOG:106; Zoe reads it as "no third verdict".) That ruling covers that grader only. I follow the same form by choice.
- **One answer must be earned with a quoted passage; the other is the default.** In the table, "Quote for" names the answer that needs the quote. No quote, or a quote not found in the text, gives the other answer. This replaces "cannot tell". The default is chosen by which mistake costs less.
- **The one who writes the answers does not accept the result.** The owner's rule: "final acceptance should belong to an independent entity or mechanism" (LOG:161).
- **A failed call is not an answer.** It is repeated once; then the claim stays open with the reason "call failed".
- **Jev is not in use for this.** "Yes or no" means that a narrow model *could* be asked. Today a language model or a person would answer.

### A. The claim

| No. | Question | Looks at | Answered by | Leads to | What a wrong answer costs |
|---|---|---|---|---|---|
| 1 | Is the idea's text here, with a source that can be opened? | The text, its source reference | code | yes: 2. no: back to the giver | |
| 2 | Does this source already have a disposition on record for this idea? | Earlier dispositions, by source and idea number | code | yes: show it and stop, unless new evidence is named. no: 3 | |
| 3 | Does the text hold two claims, one of which could be accepted without the other? | The idea's text | yes or no | yes or no: 4, which writes several claims or one. Quote for: yes | Wrong yes: extra work. Wrong no: one answer covers two claims, and the weaker one rides in on the stronger |
| 4 | Write each claim as one plain sentence, without the source's own names | The idea's text | open | each claim: 5 | |
| 5 | Does the source itself state this claim? | One claim, the source passage | yes or no | yes: 6. no: marked "ours", and the source's results do not count for it at 18; then 6. Quote for: yes | Wrong yes: our own guess borrows the author's evidence. Wrong no: real evidence is set aside and a test is repeated |

### B. What it is for, and what we have

| No. | Question | Looks at | Answered by | Leads to | What a wrong answer costs |
|---|---|---|---|---|---|
| 6 | Name the uses: what the source used it for, and which tasks of ours it would serve, each with a record | The claim, the source, our plans and records | open | 7 | |
| 7 | Does each named record exist? | File and line | code | those that do: 8. With no use of ours left, 15 is answered no | |
| 8 | Which of our entries, decisions, files and earlier dispositions share its words? | Glossary, decision records, code, the two earlier projects, the ledger | code | list to 9 | |
| 9 | Name up to five things of ours nearest in meaning, including any that share no word with it | The claim, its uses, the list from 8 | open | 10 | |
| 10 | Does each named thing exist, and is it built, planned or text only? | File and line, status | code | those that exist: 11 | |

Gates 6 and 9 only propose. Nothing they say decides unless a later gate confirms it.

### C. How it stands to what we have

| No. | Question | Looks at | Answered by | Leads to | What a wrong answer costs |
|---|---|---|---|---|---|
| 11 | Does this thing of ours already serve this use? (each use) | One use, one thing of ours | yes or no | all yes: **already covered**, naming the thing and its status from 10; 32 is asked for a lesson only. Otherwise only the uses left over go to 12. Quote for: yes | Wrong yes: the new part is lost and nobody looks again. Wrong no: we build or keep the same thing twice |
| 12 | Could someone follow both this claim and this thing of ours? (each thing) | Two passages | yes or no | yes: 14. no: 13. Quote for: no | Wrong yes: two rules that clash both stand. Wrong no: a person is asked about nothing |
| 13 | Is the thing of ours a ruling by a person? | Decision records | code | yes: stop, and ask that person. no: 14, marked "clashes" | |
| 14 | Does something from outside that we may use today already serve the uses left over? | The uses, our rules on tools, the tool's own text | yes or no | yes: 32, with the reason "superseded". no: 15. Quote for: yes | Wrong yes: we rely on a tool that does not do it. Wrong no: we build what we could take |

### D. Whether it is worth doing, and whether it must be tested

| No. | Question | Looks at | Answered by | Leads to | What a wrong answer costs |
|---|---|---|---|---|---|
| 15 | Does the record of a named task show a failure or a gap that this claim would have changed? | One task's record | yes or no | yes: 16. no: 29. Quote for: yes | Wrong yes: work on a trouble nobody has. Wrong no: a real gap waits for an experiment it did not need |
| 16 | If we took it up and it was wrong, would an existing check or reader notice? | The claim, the checks at that place | yes or no | yes: 17. no: 18. Quote for: yes | Wrong yes: a silent mistake. Wrong no: a needless test |
| 17 | Could we take it back without losing records or work? | The claim, where it would sit | yes or no | yes: 22, no test needed first. no: 18. Quote for: yes | Wrong yes: we are stuck with it. Wrong no: a needless test |
| 18 | Is a result on record for this very claim, not a neighbouring one? | The claim, the test's own report | yes or no | yes: 19. no: 29. Quote for: yes | Wrong yes: a neighbour's result carries the claim. Wrong no: a test is repeated |
| 19 | Did that test compare with something, so that it could have come out against the claim? | The test's report | yes or no | yes: 20. no: 29. Quote for: yes | Wrong yes: a demonstration counts as evidence. Wrong no: a test is repeated |
| 20 | Did the result favour the claim? | The test's figures | yes or no | yes: 21, then 22. no: 32, with the reason "tested, and it failed". Quote for: yes | Wrong yes: we take up something refuted. Wrong no: we drop something that works |
| 21 | Was the tester someone other than the author of the claim? | Names on the report | code | 22 either way; written on the record, decides nothing | |

### E. Joining it to what we have

| No. | Question | Looks at | Answered by | Leads to | What a wrong answer costs |
|---|---|---|---|---|---|
| 22 | Can it be added to the nearest thing (a field, a case, an example) while everything that thing says today stays true? | The claim, that thing's full text | yes or no | yes: **incorporate** there. no: 23. A claim marked "clashes" at 13 is a no. Quote for: yes | Wrong yes: an old meaning changes without anyone deciding it. Wrong no: needless rewriting |
| 23 | Does a rule, a record or a check treat the two differently? | Rules, records and checks naming either | yes or no | yes, or nothing near was found: **consider for future infrastructure**, as a thing of its own. no: 24. Quote for: yes | Wrong yes: two words for one thing. Wrong no: a merge erases a difference something relies on |
| 24 | Write one general form that covers both | Both texts, all their uses | open | 25, 26, 27 | |
| 25 | Does this recorded use still hold under the general form, unstretched? (each use, on both sides) | One use, the general form | yes or no | to 28. Quote for: yes | Wrong yes: a valid use is lost. Wrong no: a good form is refused |
| 26 | Does the general form, with its examples, still tell apart these two things that a rule, record or check treats differently? (each such pair) | One pair, the general form | yes or no | to 28. Quote for: yes | Wrong yes: a form so wide that it excludes nothing. Wrong no: a good form is refused |
| 27 | Does the general form make another word or rule of ours readable in two ways? | The form, one neighbour | yes or no | to 28. Quote for: yes | Wrong yes: a good form is refused. Wrong no: confusion moves to a neighbour |
| 28 | Is every answer at 25 and 26 yes, and every answer at 27 no? | Those answers | code | yes: **incorporate**, as the general form. no: one more try at 24, then **consider for future infrastructure** | |

### F. Whether an experiment is earned

| No. | Question | Looks at | Answered by | Leads to | What a wrong answer costs |
|---|---|---|---|---|---|
| 29 | If a test came out against the claim, would we do something differently from what is planned? | The claim, our plans | yes or no | yes: 30. no: 32. Quote for: yes | Wrong yes: a study nobody uses. Wrong no: we go on with a plan we could have corrected |
| 30 | Does an experiment already on our list settle it? | The list of experiments | yes or no | yes: **investigate**, inside that one. no: 31. Quote for: yes | Wrong yes: the claim is thought tested and is not. Wrong no: two studies of one thing |
| 31 | Are there enough confirmed cases, and does the cost fit the limit? | Counts of cases, the spending limit | code | yes: **investigate**. no: **retain**, with what is missing as the condition to look again | |

### G. What is left

| No. | Question | Looks at | Answered by | Leads to | What a wrong answer costs |
|---|---|---|---|---|---|
| 32 | Can a mistake be named that a reader who knew this would avoid? | The claim, its evidence | yes or no | yes: **retain**, with that lesson. no: **not sufficiently useful**. After "already covered" a yes only adds the lesson. Quote for: yes | Wrong yes: one more thing to read. Wrong no: a warning is lost |

### H. Closing

| No. | Question | Looks at | Answered by | Leads to | What a wrong answer costs |
|---|---|---|---|---|---|
| 33 | Is every quoted passage in the text it was taken from? | Answers and texts | code | a missing quote turns the answer into the default | |
| 34 | Which result follows from the answers? | All answers of one claim | code | the result, with its path | |
| 35 | Is the one who will accept it someone other than the one who answered? | Two names | code | yes: 36. no: find another | |
| 36 | Do you accept this result for this claim? | The path, the quotes, the lost and left-out parts | open | accepted: 37. refused: back to the gate named in the refusal | |
| 37 | Does the place that was named now carry the claim, with a link back? | That place, after the change | code | yes: closed. no: the obligation stays open | |

Gate 36 is a person where a definition, a rule or a ruling changes; otherwise another platform agent may do it (my proposal). Gate 37 exists because naming a home is not the same as moving in.

### Dropped

| No. | Question | Why dropped |
|---|---|---|
| 38 | Is the idea new? | It changes no result. "Originality is a secondary consideration" (HANDOFF:797) |
| 39 | How sure are we, as a number? | No rule uses it. Idea 5 shows the danger: the least supported pair scored highest (L2-5:102) |
| 40 | What kind of thing is it for us (principle, tool, pattern)? | The study recorded it for every idea; no disposition turns on it that I can see |
| 41 | Is the general form consistent with itself? | A form that contradicts itself fits no use, so 25 catches it |
| 42 | Is the idea useful? | Too broad to answer from one passage. 15, 29 and 32 ask the parts that can be shown |
| 43 | Are the two equivalent, overlapping, in conflict or distinct? | One label hides four questions. 11, 12, 22 and 23 ask them apart |

### The count

| Answered by | Numbers | Count |
|---|---|---|
| Code | 1, 2, 7, 8, 10, 13, 21, 28, 31, 33, 34, 35, 37 | 13 |
| Yes-or-no question | 3, 5, 11, 12, 14, 15, 16, 17, 18, 19, 20, 22, 23, 25, 26, 27, 29, 30, 32 | 19 |
| Open judgment | 4, 6, 9, 24, 36 | 5 |
| Dropped | 38 to 43 | 6 |
| **All** | | **43** |

### How each gate would be an obligation

The kinds and the values are from migration 040 in `lib/platform-schema.mjs` and `lib/vocabulary.mjs`; the mapping is mine.

- The one who proposes the claim is the claimant, and cannot discharge a gate on it.
- A code gate fits the kind "check", done by the platform. Gate 36 fits "decision". Gate 37 fits "confirmation", which the glossary describes as "a confirmation that a decision took effect" (`GLOSSARY.md:99` on `main`).
- **A yes-or-no gate answered by a model does not fit today.** There is no such kind of discharger. FIRST found the same gap.
- No runner for a circuit of gates exists. This paper does not extend the workflow definition or the pull-request gate code; Hugo found neither is a circuit (SYN:46-47).

### Where the owner's four questions for a new use of a word sit

On 22 Dec he described how a definition evolves. The log gives the four questions in summary, not as a quotation of him: "can the definition be generalized without losing its essential meaning; does it stay consistent with existing legitimate uses; does it bring ambiguity or conflict with other curated words; can the new use be captured as context for later readers" (LOG:149).

| His question | Gates here |
|---|---|
| What starts it: "A legitimate new use that the definition does not cover" (LOG:149) | 11, answered no |
| Can it be generalized without losing its essential meaning? | 24 writes the form; 26 checks the meaning |
| Is it consistent with existing legitimate uses? | 25, once per use |
| Does it bring ambiguity or conflict with other curated words? | 27, and 12 before it |
| Can the new use be captured as context for later readers? | 22: add it as an example |

His four are parts C and E of this circuit for one kind of claim, "this word may also be used so". Two things follow:

- **I ask his last question first.** Adding an example is cheaper than rewriting a definition. This is a change of order, and it carries a risk: a definition that should have been widened may just collect examples. Gate 22's condition, that everything the entry says today stays true, is the guard.
- **His set has no question about worth or evidence, and needs none.** A use that is already being made has shown its worth. He also says that a missing entry forbids nothing: the platform agent "should reason about whether the usage makes semantic sense" (LOG:148). So this circuit must never be read as permission to use a word.

## 3. Three real cases

**This is a walk-through by one reader, not a measurement.** I knew each disposition before I answered. The answers rest on the ledger, not on Mulligan's own files, which I did not open. Gates 2 and 33 to 37 are left out: they concern records that do not exist yet for this circuit. Gates 7, 8 and 10 rest on what the readers cite; I ran no search.

The study gave one disposition per idea. I compare it with the claim that its stated reason rests on, marked with a star.

### Case 1. Idea 5, "imaginary equivalence". Study: already covered

Gate 1: yes, the author's post is cited (L2-5:71). Gate 3: **yes**, there is more than one claim. Gate 4:

- **5a\*** Whether two differently written things are the same can be asked as a yes-or-no question.
- **5b** Asking many times and counting the answers shows how far to trust the answer.
- **5c** A cheap question could propose two texts as duplicates, for a person to check.

| Gate | 5a* | 5b | 5c |
|---|---|---|---|
| 5 Source states it? | yes: "testing equivalence between arbitrary ontological things within a LM" (L2-5:71) | yes: he calls the share of TRUE the "Confidence" (L2-5:85) | no: it comes from the reader's "What it adds" (L2-5:122). Marked ours |
| 6 Uses | Compare rules, definitions, web pages | Know when to rely on a judge | Notice two rules that say one thing |
| 9, 10 Nearest | Planned section 2.13 (planned); `/sameness`, whose "behaviour layer has code" (L2-5:117) | Calibration against known verdicts (built) | Checks for repeated identifiers (built) |
| 11 Already served? | **yes**: "Explicitly, and in a more careful form." (L2-5:115) | **yes**: "repeating a judge is no substitute" (L2-5:127) | no: "I found nothing that notices two differently worded rules or requirements saying one thing" (L2-5:122) |
| 12 Follow both? | | | yes |
| 14 Outside tool? | | | no: similarity search only finds candidates (L2-5:114) |
| 15 Gap on record? | | | no: the reader "did not look for harm they caused" (L2-5:153) |
| 29 Would a test change a plan? | | | no: nothing planned rests on it |
| 32 Mistake avoided? | yes, lesson: say in what respect two things are the same | yes, lesson: "The least supported claim scored highest" (L2-5:102) | yes: two texts may say one thing with no word in common |
| **Result** | **already covered**, in part only by a plan | **already covered**, with a lesson | **retain** |

**Match.** The leftover agrees too: the study says it is worth an experiment only "if duplicates prove to be a real cost" (L2-5:145).

Two remarks:

- **"Covered" partly means "planned".** Section 2.13 is not written. The study's one word hides that; gate 10 shows it.
- **5c may already deserve a second look.** The log of the same day says of our projects "the trouble is the same thing kept in several places and little read again" (LOG:122). That concerns copies already known, not copies nobody noticed, so I leave gate 15 at no. It is a close call.

### Case 2. Idea 18, "memoization and contextual consistency". Study: incorporate

Gate 1: yes (L6-18:63). Gate 3: **yes**; the reader calls it "Two separate mechanisms with one aim" (L6-18:60). Gate 4:

- **18a** When the same question comes again, return the stored answer.
- **18b** Show the previous answer in front of the next question, so that the form stays the same.
- **18c\*** Store with each verdict everything it depended on; it counts only while all of that is unchanged.

| Gate | 18a | 18b | 18c* |
|---|---|---|---|
| 5 Source states it? | yes: "The first time a function is run with given parameters, the results are remembered." (L6-18:65) | yes: "prepended before the new prompt to obtain consistency in output" (L6-18:63) | no: the reader's conclusion (L6-18:94). Marked ours |
| 6 Uses | Avoid paying twice for one judgment | Hold an answer to a fixed form | Trace a verdict on real work; know when it has expired |
| 9, 10 Nearest | Grader fingerprint, calibration records (built) | Our verdict schemas (built) | Grader fingerprint, `calibration_verdicts`, the commit check on a gate (built) |
| 11 Already served? | no: "The key exists in parts; the reuse does not." (L6-18:86) | **yes**: a schema, "each with one repair request and then a stated failure" (L13-14:29) | for calibration, yes. For real work, no: "the table covers calibration items only, not verdicts on real project work" (L6-18:89) |
| 12 Follow both? | yes, if calibration never reads the store (L6-18:98) | | yes |
| 14 Outside tool? | no: DSPy has one, but a Python tool may run offline only (LOG:124) | | no |
| 15 Gap on record? | no: "I did not query the database; I expect it to be rare" (L6-18:121) | | **yes**: the same gap at L6-18:89; and SYN:165 on the record of each decision: "This cannot be added afterwards." |
| 16 Would a mistake show? | | | yes, for tracing: a wrong or empty field is seen by whoever follows it |
| 17 Can it be undone? | | | yes: a field can stop being filled |
| 22 Add to the nearest thing? | | | **yes**: the two records "are nearly a full key for one judgment" (L6-18:88) |
| 29 Would a test change a plan? | yes: with few repeats, "a store would save nothing" (L6-18:102) | | |
| 30 Already on our list? | no: not among the six in SYN section 11 | | |
| 31 Cases and cost? | yes: the first part needs "no model calls" (L6-18:101) | | |
| 32 Mistake avoided? | | yes: it "makes an answer depend on the order of calls" (L6-18:110) | |
| **Result** | **investigate**: count the repeats | **already covered**, with a lesson | **incorporate** into the fingerprint and verdict records |

**Match**, and the study's reason has the same parts: extend the key to real work "first, for tracing, and return stored verdicts only if part 1 of the experiment finds enough repeats" (L6-18:116). It calls 18b superseded where the circuit says covered. Both are true: we already use the newer thing.

Two remarks:

- **Gates 16 and 17 have no quoted passage behind them**; they are my reasoning. By the circuit's own rule, their default is "no". 18c would then go to 18 and 29 and never reach 22, so a strict judge would not arrive at "incorporate". The rule may be too strict for questions about the future.
- **The circuit does not say when.** Storing more would change the database, and two rulings limit that at this stage (SYN:72). A result here is not permission to start.

### Case 3. Idea 4, "a computational vocabulary for semantic operations". Study: investigate

Gate 1: yes (L4-20:12). Gate 3: **yes**. Gate 4:

- **4a** Give programmers a small library of named operations whose results a model infers.
- **4b\*** Two acts of judgment are enough, picking from a given set and writing something new, with code around them.

| Gate | 4a | 4b* |
|---|---|---|
| 5 Source states it? | yes: "a basic set of functions for doing imaginary programming" (L4-20:12) | no: the reader marks it as a hypothesis (L4-20:86). Marked ours |
| 6 Uses | Name the operations of reasoning; call them from ordinary code | Limit what a circuit may be made of; find steps nothing checks (L4-20:153) |
| 9, 10 Nearest | SS Automation's command list (text for a model) | The gate, with code around it (a working basis, not built) |
| 11 Already served? | naming, yes: "explicitly, and richer than iλ" (L4-20:112). Calling from code, no: "Ours are texts that a model follows." (L4-20:131) | no: "Nowhere: one list that says" which act each operation is (L4-20:116, bold marks left out) |
| 12 Follow both? | yes | yes |
| 14 Outside tool? | **yes**: "form can be guaranteed by a schema; a choice can be restricted to its options" (L4-20:82); Jev's own client can be reused (SYN:158) | no |
| 15 Gap on record? | | no: the ledger names no step that went wrong for want of it |
| 29 Would a test change a plan? | | **no**: none of the five things in SYN section 12 rests on there being two acts |
| 32 Mistake avoided? | yes: "a set of names without laws does not tell the user what may be relied on" (L4-20:133) | yes: relying on a written result that nothing checks (L4-20:88) |
| **Result** | **retain** (superseded) | **retain** |

**No match.** The study says investigate, because the claim "can be tested on our own steps without spending" (L4-20:162).

**Which is more likely right: retain, I think.** The study's reason is that the test is cheap, not that its answer would change anything. Zoe's later cut reached the same place: "I would drop 4 and 17 as separate studies: his operation vocabulary gives us nothing our gate and plain code do not" (SYN:206). She also names the pattern: "Readers reach for an experiment by default." (SYN:200). Gate 29 is that remark made into a question, so the agreement is not independent.

**What speaks for the study:** if a form for circuits is designed, "how many kinds of gate does it need?" becomes a planned decision. Gate 29 would then turn to yes, and the claim would go on to an experiment. "Retain" is right for today's plan only.

### What the three cases used

| | Idea 5 | Idea 18 | Idea 4 |
|---|---|---|---|
| Claims | 3 | 3 | 2 |
| Yes-or-no gates answered (gate 3 once, the rest per claim) | 14 | 19 | 13 |

A gate that asks once per use is counted once, so the real number of questions is higher.

- **Reached: 12 of 19 yes-or-no gates.** Never reached: 18, 19, 20 (evidence) and 23, 25, 26, 27 (joining). Of the open ones, 24 was not reached.
- **Never reached either:** the results "not sufficiently useful" and "consider for future infrastructure", and the stop for a ruling. The material holds one real example of the stop: the proposal to calibrate on examples a tool generates met a decision of record, and the owner ruled (SYN:215).
- **A warning about gate 32.** It said yes every time it was asked. A question that never says no may not be a question. It is the likeliest place for everything to be kept.

## 4. Where this differs from the owner's note

He called the note an example of how to think a circuit through, not a design. I agree with its core: keep finding, writing and deciding apart; every recorded use must survive a generalization; code combines the answers. The table lists where I depart.

| No. | The note | This circuit | Why |
|---|---|---|---|
| 1 | Takes one idea as the unit: "The circuit should accept an idea" (NOTE:19) | Splits it into claims first (3 to 5) | All three walked ideas held several claims, with different results |
| 2 | A plausible benefit without a test gives "Run experiment" (NOTE:159-161) | Asks first whether a mistake would show and could be undone (16, 17), and whether a test would change anything (29) | By the note's rule, as I read it, 18c and 4b would both become experiments. The study took up 18c without one |
| 3 | "Unknown" is an answer at every question (NOTE:49-52) | No third answer. The side that needs a quote is fixed for each question | The owner's ruling for the grader points this way, and "investigate" and "retain" already hold what is unsettled. The price: a default can hide that nobody looked (see gate 15 for 18a) |
| 4 | One question with five labels: equivalent, overlap, conflict, distinct, unknown (NOTE:51) | Four yes-or-no questions (11, 12, 22, 23) | One pair can overlap and conflict at once. Each question also leads somewhere different |
| 5 | A generalization passes if it is consistent and preserves every use (NOTE:80-83) | Adds 26: does it still tell apart what our rules treat differently? | A form wide enough to fit everything preserves every use. The ledger names this risk: "a definition so general that every use fits" (LB:50) |
| 6 | Generates a general form at any overlap or conflict (NOTE:29) | First asks whether the claim can simply be added (22) | Cheaper, and it leaves existing definitions alone. Case 2 ended this way |
| 7 | Utility, evidence and relationship "can be evaluated independently and potentially in parallel" (NOTE:44) | In order, coverage first | True that they do not depend on each other. But "already covered" ends the path, and it ended three of eight claims before worth or evidence was asked. In parallel is faster; in order asks less |
| 8 | "Decide whether an idea improves a task": a candidate for Jev (NOTE:251) | Replaced by 15: does the record show a gap this would have changed? | The first asks for a forecast. The second can be answered from a passage |
| 9 | "Generate a generalized definition" is the one job for a language model (NOTE:253) | Five open judgments, among them naming the uses (6) and the nearest things (9) | If a use or a neighbour is missed, every later answer is well formed and wrong. The note's own limits say that finding was not connected (NOTE:213) |
| 10 | Ends at a structured recommendation (NOTE:42) | Goes on to acceptance by someone else and a later check that it happened (35 to 37) | The owner's rule on acceptance, and a recommendation changes nothing by itself |
| 11 | Leads on to a "Semantic compiler" (NOTE:235) | Stops at one circuit | He has since accepted "writing a circuit" for this step, keeping "compile" for steps a checker can refuse (LOG:124) |

**The note's own example may fail its own test.** It joins "A PR author cannot approve their own PR." and "An implementer cannot approve their own work." into "For a governed artifact, its author cannot serve as its approving reviewer." (NOTE:103, 109, 115). The second idea covers all work; the general form covers governed artifacts only. A piece of work that is not a governed artifact is lost, so gate 25 would refuse it if such a use is on record. The note lists no recorded uses, so this cannot be settled from it. The owner's own wording is wider and keeps both: "The entity responsible for performing a piece of work should not also be the entity responsible for accepting that work." (LOG:161).

**What I cannot say about the note.** It reports a Python file with "12/12 tests passed" (NOTE:173). The file is not in our hands (NOTE:3), so I compare only what is written.

## 5. What the second circuit shows that the first did not

### What the two have in common: candidates for a general form

Two cases are few. These are candidates, not findings.

1. **Presence before meaning.** Both start with code: is the material here, and is it the right version?
2. **A free reading only proposes.** In FIRST, G15 names up to five problems and "It cannot fail the document" (FIRST:185). Here 6 and 9 propose, and later gates confirm.
3. **An answer carries a quote, and code checks the quote.**
4. **One small thing at a time, repeated over a list:** each requirement there, each claim and each use here. A form for circuits needs "ask this for each item".
5. **The result is computed in code from the answers.** No model is asked for it.
6. **"Does it matter?" is a gate of its own.** G17 there, 29 here.
7. **Neither circuit needed a score.** FIRST says "No judgment became a score." (FIRST:142), and none did here.
8. **The one who produced it does not judge it.**

### What is particular to each

| | The grader's verdict | Integrating an idea |
|---|---|---|
| Judged against | A written rubric, fixed beforehand | Everything we have, which must first be found |
| Result | Passes only if nothing blocks | One of six places to go; several are good |
| Shape | Nearly all gates are asked, side by side | A path; the eight walked claims each met between 4 and 9 of the 19 yes-or-no gates |
| Doubt | Needs a place of its own, "cannot judge" in that paper | Goes to "investigate" or "retain" |
| Share for code | 29 of 67 (43%) | 13 of 43 (30%) |
| Open judgment | 3, all reading | 5, two of them writing |
| Something new is written | No | Yes: the claims, and a general form |
| How we would know it was right | Known verdicts exist, though not yet confirmed | None. The study's dispositions are recommendations by its readers |
| Goes out of date | When the rubric or the document changes | Whenever we learn or build something: "already covered" and "retain" depend on the day |

- **The last two rows matter most.** This circuit has no right answers to be tested against, and its results expire. A result should therefore store what would reopen it. That is claim 18c again, applied to this circuit.
- **FIRST's "cannot judge" was later ruled out for the SRS grader** (LOG:106). The rule used here, one side needs a quote and the other is the default, could serve there too. I have not tried it.
- **Idea 14 can be looked at again soon.** The study kept it as knowledge because a reusable circuit "cannot be tested until at least two decision circuits exist" (L13-14:97). Two now exist on paper. Its experiment also asks for cases "whose right answers a person has settled" (L13-14:84), and this circuit has none.

## 6. What this does not show

- **Nothing was run.** Every answer in section 3 is mine. Another reader, or a model, might answer differently, or differently on a second try.
- **It cannot test itself.** I wrote the gates, chose the cases, knew the dispositions and walked the path. Two matches of three is not a score.
- **I changed the circuit while working on the cases.** Two changes: a "no" at 15 first led straight to 32, which would have refused an experiment to any claim without a past failure; and a covered claim first ended without asking for its lesson, which would have lost the warning in idea 5. Both changes moved the circuit towards the study. These three cases are used up as tests.
- **The ledger's readers saw one brief**, with the same eight dispositions and the same questions. Agreement with them partly shows that brief.
- **The splitting into claims is mine.** It decides much of what follows, and it is an open judgment that nothing checks here.
- **Most of the joining part is reasoning only.** No walked case reached gates 23 to 28. A fair next case is a word whose definition the owner wants widened, such as "entity" (LOG:156).
- **It may cost more than it gives.** The plain baseline is one strong model, or one person, answering the four questions of the note directly. The note asks for that comparison too (NOTE:264). Nothing here says who would win.

**What a fair test would need:** ideas I have not read; dispositions settled beforehand by someone else, per claim; the baseline above; and a count of the mistake that costs most, a new claim wrongly called "already covered".

---

## Ivy's check, 23 Dec 2026, unchanged

```
Ivy on 2137, second-circuit/idea-integration-circuit.md at f11c33be. The paper is candid about its limits (section 6). The inference is weaker than its summary says, for four reasons.

1. BY ITS OWN RULES, ONE MATCH, NOT TWO. The rule is that a yes needs a quote, and no quote gives the default. In case 2 the reader says gates 16 and 17 'have no quoted passage behind them' and that 'a strict judge would not arrive at incorporate'. So as written, case 2 does not match. The summary still counts it. Strictly: idea 5 matches; ideas 18 and 4 do not.

2. THE STAR MAKES MATCHING EASY. Each idea was split into 2 or 3 claims with different results. The claim compared with the study (the star) was chosen after the walk, by a reader who knew the disposition, as 'the claim its stated reason rests on'. With three claims leading to three results, one of them often lands on the study's word. Idea 18's claims came out investigate, already covered and incorporate, and the starred one matched. The unit (idea or claim) and the claim to compare must be fixed before walking, by someone else.

3. THE MAIN FINDING IS THE READER'S OWN STEP. 'None of the three ideas was one idea' comes from gate 4, an open judgment done by the same reader, who believed splitting was right and knew the answers. Nothing checks it. To count as a finding it needs two readers splitting the same ideas independently, with their agreement reported.

4. THE DEFAULT HIDES 'NOBODY LOOKED'. 'No third answer, the default carries doubt' turns not looking into no. Gate 15 for 18a is no because 'I did not query the database'. That is the fault in proposal 1 of the self-improvement run: absence read as an answer. The fix is cheap: each answer records what was searched. 'No: looked in X, found nothing' differs from 'no: not looked'. Then investigate and retain can carry the second honestly.

Smaller:
- 'The circuit's answer is more likely right' on idea 4 rests on SYN:206, your own view, and gate 29 was built from your SYN:200 remark; the paper says so. Report it as a disagreement, not as the circuit being right.
- Gate 32 said yes every time. As walked it is not a question.
- Untried: 7 of 19 yes-or-no gates (18-20, 23, 25-27) and 2 of the 6 results ('not sufficiently useful', 'consider for future infrastructure'), plus the stop for a ruling. Half the decision logic has never been walked, even on paper.
- The two route changes both moved towards the study, so the three cases are used up, as it says.

WHAT A FAIR TEST NEEDS that this paper lacks:
a. The circuit frozen and hashed before any case.
b. Fresh ideas, from more than one source, chosen so that every route is reached: an idea with a test result on record (gates 18-20), a word the owner wants widened, such as 'entity' (gates 23-28), and one that meets a ruling (13).
c. Splitting into claims done by two readers apart, with their agreement measured, before any gate. Then the gates run on the agreed claims.
d. No right answers exist, so a reference set must be made: per claim, dispositions set beforehand by at least two judges who did not write the circuit, their agreement measured. The circuit cannot be expected to agree with them more than they agree with each other; that agreement is the ceiling.
e. Answerers blind to those dispositions, each case answered twice, to see whether the same reader gives the same path.
f. The baseline the paper names: one strong model, or one person, answering the note's four questions on the same material. Also the owner's note as its own arm, since it is the circuit's rival.
g. Measures fixed beforehand: agreement per claim with the reference, the false 'already covered' rate counted apart (the costliest mistake), the share of no answers that are 'not looked', and the cost of each arm. The circuit earns its place only if it beats the baseline on the false 'already covered' rate at a cost it can bear.
```
