# Execution plan for working without the owner present

Written by Zoe on 23 Dec 2026, at the owner's request, before a first hour of unattended work. **Ivy has checked it and her corrections are applied (section 7). Hugo has not answered yet. Not approved until the owner says so.**

It is recovered from three records, not written afresh:

- the owner's working process of 22 Dec 2026, 13:49 ICT (`foundation/handoff/OWNER-INPUTS.md` in the decisions folder);
- the finalized plan of 22 Dec 2026 (`plan4/REPORT.md` there; the page "Org Brain finalized plan");
- the vocabulary stage plan he approved on 22 Dec 2026 (`TRANSITION-PLAN.md` beside this file), with every ruling since.

## 1. The order we agreed

The owner, 22 Dec 2026: **vocabulary, then database schema, then the rest of core infrastructure.** Bootstrap first: never build a layer and what depends on it at the same time; when in doubt, improve the lower layer. For each stage: questions in batches, an agreement (scope, approach, dependencies, deliverables, acceptance criteria), work handed to platform agents, and a check against the acceptance criteria before anything that depends on it goes on.

The goal all three serve is in the finalized plan: **the SRS step is reliable: at least 8 of 10 runs pass both layers within 3 rounds, at a recorded cost, on a test set the owner accepts.** The rule for how the work is done: nobody reports work finished without someone else accepting it on evidence.

## 2. The phases, where each stands, and what is left

### Phase 1. Vocabulary

**Objective.** One set of words across Karant, SS Automation and Org Brain: a curated dictionary and books that later work can find, understand and apply.

**Depends on.** Nothing.

| Milestone | State | What is left |
|---|---|---|
| M0 Preserve and measure | **Done**, merged to `main` | |
| M1 Entry form and a sample | **Open** | The entry form changed on 22 Dec (a general definition, then uses in context). No sample entry is written in it. The owner has not said whether the "baseline" sample is the shape he wants |
| M2 Foundations ruled | **Partly** | Seventeen books are outlined (397 sections). Rulings still open on the outlines page. The re-evaluation of 240 words is done and waits for his review; no word changes until he decides. Two pieces Ivy asked for before he relies on it are done by me and not yet checked by her: the blind pass (meanings written from uses only) and the second step on where Org Brain relies on a shared reading |
| M3 Dictionary complete | Not started | Blocked on M1 and M2 |
| M4 Books complete | Not started | Blocked on M3 |
| M5 Renames in text | Not started | Blocked on M3 |
| Books live in the Org Brain UI | Not started | By letter to the Org Brain UI agent |
| M9 Stage verified | Not started | |

**What changed tonight.** The owner ruled that a test of use replaces the coverage criteria. So a milestone is accepted on what the vocabulary does for later work, not on how much it includes. The design of that test exists, with nine amendments from Ivy not yet folded in.

**What I can do without him:** fold the amendments; write sample entries in the agreed form, as samples and not in `GLOSSARY.md`; prepare the twenty test tasks and their proposed expected answers for him to confirm; restate M1 to M9 on the new measure, as a proposal.

**What needs him:** his review of the two pages; confirming the expected answers; whether the sample entry is the shape he wants.

### Phase 2. Database

**Objective.** A schema designed once from the agreed words, built one slice at a time, with each table changed once.

**Depends on.** The words a slice uses being settled. By his ruling of 22 Dec, 22:05 ICT, the renames of code, stored values, the live databases, the Org Brain UI and the agent bus happen here (M6, M7's renames, M8).

| Part | State | What is left |
|---|---|---|
| The agreed shape | Designed in the finalized plan, section 5 | To be reconciled with tonight's ruling that a small gate is an obligation with a judgment |
| The first slice: two tables | Not built | The acceptance record, and the goal with its key results |
| Journal | **Built**, on pull request 744, not merged | Its decision record (CD-081) is not in the database yet. Ivy asks that the database itself tie an entry to the account key that wrote it; that is Hugo's to settle |
| Renames of stored values and columns | Not started | Each rehearsed on a database branch first |
| Three structural changes | Not started | A work item splits into a notification and a claim; "done" stops being a state; "expired" becomes a computed "overdue" |
| What tonight's research asks of the records | Not designed | A judge slot for Jev and a language model; the question text; a probability; the rule a known verdict was approved under |

**What I can do without him:** design on paper only. No SQL is applied and no stored value is renamed.

**What needs him:** every change to a live database.

### Phase 3. Core infrastructure, toward the goal

**Objective.** The finalized plan's stages 1 to 5.

**Depends on.** Phase 2's first slice for the acceptance record; a calibrated grader before any reliability figure means anything.

| Stage | State | What is left |
|---|---|---|
| 1. Instrument and baseline (G1, G2) | **Not started as a stage.** Tonight's paper on a grader's verdict bears on it | He confirms the known verdicts. Mandatory checks for an SRS approved and coded. The grader recalibrated. Ten baseline runs |
| 2. The SRS loop (G4, then G3) | Not started | |
| 3. Nothing waits unseen | Not started | The bus sweep on a schedule; decision requests in one queue |
| 4. Enforce | Not started, and only if the records support it | |
| 5. Judge | Not started | |

**Findings from tonight that belong to stage 1:** every failing score on good work was exactly 7, one notch under the pass line; a grader that always answers "fail" scores 67% on our set; one planted bad item has a second defect; one "known good" document fails a rule added after it was approved.

**What I can do without him:** prepare the repairs as pull requests for Hugo and Ivy to read. Nothing in the calibration set changes its verdict without him.

**The finalized plan asked five decisions of him** (section 9: the goal, who accepts, the test set, queues and roster, the unit of work). I find no record that they were answered, because the working process of 22 Dec replaced its stage 0. They are on the decisions page.

### Work in hand that belongs to no phase

| Item | State |
|---|---|
| Pull request 743: every launched session gets the environment updates | Full check passed locally. Merges when the repository's check is green. Then the environment's stored setup script is replaced, which he approves on a card |
| Pull request 744: the journal | Built by Hugo, read by Ivy and me. Waits on CD-081 |
| Research record | Complete on its branch. Four papers checked by Ivy (the synthesis, the memory synthesis, the design of the test of use, the circuit paper's inference), three of them also by Hugo |
| Claude-Mem and Mem0 | Installed on my machine; the trial has begun. Both send what passes through my session to a model by themselves. Claude-Mem uses the signed-in Claude account, by his order of 15 Dec and 23 Dec (CD-080). Mem0 sends the full text of prompts and answers to `api.mem0.ai` with the key he added, a host he approved on 23 Dec after being told so. Not yet put to him: my session can hold a client's material, which would go there too |

## 3. The first hour

Ordered. Each has what counts as done and how I check it.

| # | Work | Done when | How I check |
|---|---|---|---|
| 1 | Merge pull request 743 when the repository's check is green. A merge to `main` deploys production. The authority: it is my own pull request, a platform agent merges its own once the checks are green (CD-054) and may deploy (CD-066). It changes setup scripts, tests and one decision record, and no code the product runs | It is merged and `main`'s check is green | The check's result; `agentctl env-status` afterwards |
| 2 | Fold Ivy's nine amendments into the design of the test of use | Each amendment is in the text and no rule is left open to reading | Ivy reads it again and answers by number |
| 3 | Write ten sample dictionary entries in the agreed form, "baseline" and "agent" among them, as samples | Each has a general definition, three uses in context, and its sources; every quotation matches its source | A script checks the quotations; Ivy checks two entries against their sources |
| 4 | Prepare the twenty test tasks with proposed expected answers on a page for him to confirm. The page is private to him | The page shows each task, its source and the proposed answer | A browser test at phone width; nothing is run |
| 5 | Draft a decision record for each ruling of 22 and 23 Dec | Every ruling in the plan maps to a draft, or to "not a decision" with a reason; each draft passes a dry run | The command's dry run; a count of rulings against drafts |
| 6 | Restate M1 to M9 on the test of use, as a proposal | The proposal is in the plan, marked as proposed | Hugo and Ivy read it |
| 7 | Keep the journal; keep the bus watch | | |

**If I finish early,** I go on to the next paper work in the same phase: the grader repairs as pull requests, then the schema design on paper. The hour is a checkpoint, not a stop.

**What I will not do in the hour:** run the test of use; change `GLOSSARY.md`; change any verdict; write to a live database; spend anything on paid model calls until he has given a figure. No figure is set yet, so today the ceiling is zero.

## 4. When I go on, and when I stop

**I go on without asking when all of these hold:** the change can be undone; it stays inside an agreed scope; and it touches nothing outside this repository's working branches, my own machine, or the research record. `main` is not a working branch: I merge to it only my own pull request, with every check green and none skipped, under CD-054 and CD-066. Examples of going on: which words to sample, how to lay out a page, which of two equal designs to draft, a tool that fails for an ordinary reason. A failure is never retried by changing a setting, a flag or a check.

**I go on, and tell him at the checkpoint, when** I chose between real alternatives. I write the choice and the reason in the plan or the journal at the time.

**I stop that item and carry on with the rest when** it needs him and nobody else:

- his judgment of a verdict, an expected answer or a meaning;
- a write to a live database, or a change to stored values;
- any paid spend while no figure is set, money beyond the figure once it is, a new key, or a new host;
- a change to `GLOSSARY.md`, to a check, to a protocol or to an acceptance criterion;
- anything a permission check refuses. I do not look for a way round it.

**I do not decide alone, even where I could:**

- which framework or outside service the platform depends on;
- the shape of a table that will hold live records;
- dropping or merging words in the dictionary itself;
- anything that cannot be undone, or that other people or organizations would see;
- merging another platform agent's work.
- anything that runs on another platform agent's machine, or that sends session text off the machine.

**When something new comes up while he is away,** I write it on the decisions page with its options and my recommendation, and work on what does not depend on it.

**How he can tell whether I judged this well:** the checkpoint report lists every choice I made alone, every item I stopped, and why.

## 5. What limits me, plainly

- **A write to the platform's database is refused in my session unless he allows that exact command.** Each decision record is such a write. So I prepare them and he allows them together.
- **Readers I start run on a substitute model.** This model's allowance for them is spent until 29 Dec.
- **Two keys expire soon:** the model key on 27 Dec at 13:18 ICT, my account key on 28 Dec at 23:59 ICT.

## 6. What needs him, gathered

1. The five decisions of the finalized plan. Phase 3 cannot start without two of them: the test set, and who accepts.
2. The spending figure.
3. Allowing the command that adds CD-081, which the journal's pull request waits on, and later the batch of records for his other rulings.
4. Whether Mem0 may receive a session that holds a client's material.
5. His review of the outlines page and of the re-evaluation findings.
6. Who confirms the expected answers and the known verdicts.

## 7. Ivy's check, 23 Dec 2026

Applied above: the authority for the one merge is named; `main` is excluded from "this repository's branches"; the spend ceiling is zero until he gives a figure; the memory trial's hosts and keys are named, and the client-material question is put to him; a tool's failure is never retried by changing a setting, a flag or a check; three understatements in section 2 are corrected.

## 8. Changes of 23 Dec 2026, after Ivy's check

- **Linear now holds the state of this plan.** Each phase is a Linear project and each plan an issue with its acceptance criteria (KAR-11 to KAR-24, in the workspace `karant`). This file keeps the reasoning and the rules; Linear says where each piece stands.
- **A self-improvement loop for our own rules is added to phase 3** as a proposal, Linear issue KAR-24. The owner's two source repositories have one (SS Automation's `/evolve`, Karant's `palad-evolve`) and no plan of ours carried it. It waits on his decision.
- **Item 1 of the first hour is done:** pull request 743 was merged on his later order to update the session setup, and the stored setup script was replaced.

## 9. Hugo's check, 23 Dec 2026, after the owner approved the plan

Kept as corrections, not as a gate.

- **Section 2, phase 1.** What the first milestone built for the checks is on branch `zoe/vocab-m1` and not on `main`: the lint that reads both entry forms, Book 1 with its seven entries and its baseline, and the checks that refuse to pass on nothing (pull requests 739 to 742). Book 1's seven entries are in the entry form as it stood before the owner's dictionary method of 22 Dec. Whether that branch goes to `main`, and when, is open: M1's own acceptance asks the owner to say the form is right first.
- **Section 2, journal.** Ivy's point is settled on pull request 744: a foreign key and a trigger tie an entry to the account key that wrote it.
- **Section 3, item 1** was not simply undoable: merging pull request 743 changes what every platform agent's machine does at its next start, and replacing the stored setup script reaches every new session. The owner approved it on a card.
- **Section 4, added to "I do not decide alone":** anything that runs on another platform agent's machine, which since pull request 743 includes every file under `cloud-env/updates/` on `main`; and anything that sends session text off the machine.
- **Section 6, added to what needs him:** the two keys that run out on 27 and 28 Dec, which only he can renew; whether a pull request's preview deployment uses the production platform database, since a migration on a branch would then run before its merge; and whether `zoe/vocab-m1` goes to `main`.
- Hugo still owes two follow-ups on the checks: which other checks of `pnpm check` pass on nothing, and one planted fault per rule with its date.

## 10. Decisions for one sitting

They are on the page named in the plan's log. Each has options, a recommendation and what waits on it.

## 11. The foundation built along the way (23 Dec 2026, 16:32 ICT)

**Written by Zoe at the owner's request of 23 Dec 2026, after his brief on unifying earlier work and his message on hypotheses, datasets and decision circuits. A proposal: Hugo and Ivy have not checked it, and the owner has not approved it.** His instruction, in his words: "this does not necessarily mean that we need to introduce a separate phase ... What I envision is that we progressively build its foundational components as we continue along our existing implementation path." And: "by the time we complete our implementation path, the foundations of everything we have discussed here should have been implemented and be capable of working together as a unified system." <!-- vocab-lint: ignore (the owner's words are quoted as said) -->

So this section adds no phase. It names the pieces, says in which planned work each is built, and says how we will know they work together.

### 11.1 The records everything rests on

From the inventories of 23 Dec (Org Brain by Hugo; SS Automation, Karant and his small tools by three readers), the smallest foundation is something stated in general, and something that happened with a judgment on it. Both exist in Org Brain already, in several shapes. Hugo and Ivy, checking this section's first form at 16:33 ICT, each said the second must be three records and not one; that correction is applied here.

- **Entry**: something stated in general. A term, a pattern, a lesson, a decision, a hypothesis, the description of a dataset. One shape: that of `knowledge/README.md`.
- **Case**: a situation, the question asked of it, its kind, and the entries it bears on. It does not change.
- **Verdict**: an answer to a case, with who vouches for it, where it came from and when, what they had seen before giving it (for a person or a model; empty for code), and which earlier verdict it supersedes. A verdict is superseded and never rewritten. Org Brain's calibration tables are already split this way.
- **Attempt**: one try at a case by something, with what it was given and what it answered. A run's score is an attempt, not a verdict. A use of a pattern is an attempt too; it becomes evidence only when someone who did not apply the pattern gives a verdict on it.

Six of Org Brain's stores hold cases; the seventh, the rows of experiment runs, holds attempts (Hugo's correction of his own count). Planted faults and the scenarios of the command layer stay tests in the repository: they are made from the rule they test, so they show that a check can fail and never that a rule is right. Not yet said anywhere: who may write a case, as against who may confirm its verdict (Ivy).

Links are fields that carry a claim. A new kind of thing is a class of entry, and gets no store of its own until two uses need one.

### 11.2 Admission: one way in, for every kind of entry

What the owner saw in this afternoon's work on the test's hypothesis is general. Turning something said in ordinary words into an accepted record has four steps, the same for every kind:

1. **Read.** The words are read into the declared parts of the kind. A model does this, and it can be wrong.
2. **Say back.** The reading is shown to whoever said it, who confirms or corrects. A correction is kept as a case against the reader. Who confirmed is recorded.
3. **Gates.** Each condition of acceptance is one small decision with a declared form (a part is present; yes or no; one of several; a number against a line) and a declared voucher (code; a model or Jev; a person). Code is tried before a model, and a model before a person.
4. **Write.** A guarded command records it with a status that says it was admitted. Admitted never means true.

A kind is declared once, as one table: its parts, its gates, which cases may bear on it, and who may vouch. The tool and its gates are driven by that table. This is what the owner calls the semantic compiler. Its limit is the one his Karant glossary gives: the step that reads ordinary words cannot be guaranteed, so it is held by the say-back and by kept cases of misreading; the declared half can be exact.

**It is built for two kinds before it is made general**: the hypothesis first, because that is the problem in hand, and the glossary term second (`glossary add`).

### 11.3 The hypothesis, as the first kind

Org Brain already has most of it: seven parts by the owner's definition of 21 Dec 2026 (CD-070, `experiments/PROTOCOL.md`), a command (`ob hypotheses new`), and a status computed from findings. What this afternoon showed is missing:

- **A part for the purpose**: the decision the hypothesis serves, and what each result would make us do. Without it nothing can say whether a hypothesis serves its purpose. The test's hypothesis had all seven parts and still mixed two claims. **This adds to the owner's definition and needs his ruling.**
- **Gates.** The command takes the parts as given. The owner's five conditions become:

| His condition | As a gate | Vouched by |
|---|---|---|
| Properly formed | Every part present; one metric with a size; one claim and not two | Code; a model for "one claim" |
| Falsifiable | With the named dataset and the named rule for reading, at least one reachable result refutes it and one supports it. Counted, as the 2,601 cells of the test's rule were counted | Code |
| Serves its purpose | "Supported" and "refuted" lead to different actions in the purpose part | A model or Jev, then the one who stated it |
| Read as meant | The say-back is confirmed | The one who stated it |
| Enough to investigate | A dataset is named whose cases are admissible for this hypothesis, in a number the rule can work with | Code and a reader |

- **Admission of a case for a hypothesis.** A case counts as evidence for a hypothesis when: it happened (CD-070's grounding); its verdict is settled by a source independent of the thing the hypothesis is about; the thing under test can make a difference to it (otherwise it is a control, kept and marked); and its answer can be read whatever words the AI uses. The second condition is new: one of the test's pages was grounded and still circular.

### 11.4 The dataset

A dataset is not a store. It is **a named selection of cases for a stated purpose**: an entry that says what kind of question it supports, under what conditions it applies, who vouches for its verdicts, and what it must not be used for; with a rule of selection and, for each result that used it, the pinned list of cases and of the versions of their verdicts.

- **Shared at the source.** Cases and verdicts are held once. Datasets only point. A corrected verdict is a new version; every dataset that points to it is flagged, a hypothesis resting on it becomes "stale" (a status the protocol already has), and an earlier result keeps its pinned list, so it can be reproduced.
- **Three guards on sharing.** A case seen while an entry was being written cannot test that entry. A case whose verdict only the thing under test can settle is reported apart. Two datasets that share most of their cases are one piece of evidence, not two.
- **Enough.** The rule for reading a result must be able to reach each of its results with the cases there are; that is counted before any run.

### 11.5 Where each piece is built

| | Piece | Built as part of | Today |
|---|---|---|---|
| F1 | Entry in one shape | Phase 1, M1 (the entry form); Phase 2 (the glossary becomes records) | The glossary and the journal stand outside the shape |
| F2 | Case, verdict and attempt | Phase 1 (cases for the first words, as files); Phase 2 (one shape for the six stores of cases) | Six stores of cases and one of attempts, in five shapes |
| F3 | An entry held against its cases, run when the entry's meaning changes (the dictionary check on `zoe/vocab-m1` already detects that) | Phase 1, M3; Phase 3, stage 1 (recalibrating the grader is the same loop) | Built three times, apart |
| F4 | Admission from a declared kind | Phase 1: the hypothesis, then the glossary term; made general after both | Commands take their parts as given |
| F5 | Purpose and gates of a hypothesis | Phase 1, now: restating the hypothesis of the test of use | Seven parts, no purpose |
| F6 | Admission of a case for a hypothesis | Phase 1, now: sorting the 23 test pages | Done by hand today, by two readers |
| F7 | Dataset as a pinned selection | Phase 1 (the test pages are the first); Phase 3, stage 1 (the calibration set is the second); Phase 2 (tables) | None |
| F8 | One harness for work and for experiments, recording offered, delivered and read | Phase 1 (the first experiment); Phase 3, stages 1 and 2 (the ten baseline runs use it) | None; the Playground is a loop of our own |
| F9 | Decisions with a form and a voucher; Jev, a model and code compared on known verdicts | F6's yes-or-no decisions first; then the two decisions of `glossary add`; Phase 3, stage 5 | Jev has no key |
| F10 | Which event brings which entries | Phase 1 for platform agents (hooks); Phase 3 for phase agents (the start of a step) | Hooks exist; no list |
| F11 | Attempts at using an entry, verdicts on them, and a rule to keep or retire an entry | Phase 3 | None |

Each piece is tracked here with three marks: **built**, **held against its own cases**, and **used by a second kind**. A piece with the first mark only is not counted as part of the foundation.

### 11.6 Seven rules that keep separately built pieces fitting together

1. Entries, and cases with their verdicts and attempts. A new kind is a class of entry with its declared table.
2. Every verdict names who vouches for it, and is superseded, never rewritten.
3. Every way in is read, say back, gates, guarded write; the status says admitted.
4. What an AI is given is given the same way in work and in an experiment, and the run records what was offered, delivered and read.
5. A selection points and never copies, and is pinned for each result.
6. The rule for reading a result is fixed beforehand and counted as reachable.
7. The lightest way that serves: in context, then as a decision, then in code; and within a gate, code before a model before a person.

### 11.7 How we will know it works together

One thread, with no step done by hand outside the tools:

1. A purpose is stated in a sentence, and a hypothesis is admitted through the gates.
2. A dataset is selected from shared cases and pinned.
3. An experiment runs through the harness; a finding is recorded; the hypothesis's status is computed.
4. One verdict is corrected at its source: the dataset is flagged, the hypothesis becomes stale, and the earlier result is reproduced from its pinned list.
5. A glossary term is added through the same admission, with its own declared table.

Accepted when: the same admission serves both kinds; one case is used by two datasets and corrected once; a case seen during writing is refused as a test; and three planted bad hypotheses (two claims in one; a refuting result that cannot be reached; the same action whichever way it comes out) are each refused at the gate meant for them.

### 11.8 What I would challenge in the owner's formulation

- A tool cannot tell whether a hypothesis serves its purpose unless the purpose is a stated part. Hence the added part.
- Falsifiable is a property of the hypothesis, the dataset and the rule together, not of the sentence.
- Where the AI that wrote a hypothesis also confirms the reading of it, that is agreement with itself. The record says who confirmed, and a person's confirmation is asked where the purpose is a person's.
- Most of a hypothesis tool exists. This extends `ob hypotheses new`; it does not build beside it.
- A circuit can be derived from the declared half only. Two kinds are built before anything is made general, since in his own repositories the ideas that lasted were folded into something already there.
- Two words to rule on: Karant lists "semantic compiler" as a word to avoid, and Org Brain's glossary avoids "ground truth" in favour of "known verdict". <!-- vocab-lint: ignore (the two words are named on purpose) -->

### 11.9 What comes first

The hypothesis of the test of use, taken through 11.3 by hand, on paper: restated with its purpose, the 23 pages sorted by the admission of 11.3, and the first dataset described as in 11.4. No building and no spending. Changing `ob hypotheses new` or the protocol waits for the owner's ruling on the added part.

Done by the three of us, this shows that the path can be walked and what it costs. It is not evidence that the result is right: we would be writing, sorting and reading our own work (Hugo and Ivy, both). The pages' verdicts are two markers' verdicts until the owner or a confirmer confirms them.

**A finding that bears on the first experiment (Ivy and Hugo, one page, 16:33 ICT).** In a harness run the decision is a tool call, typed and recorded, so no prose has to be read. But the glossary's 57 entries bear mostly on what a platform agent decides; few bear on what a phase agent decides (their candidates: Unknown, Decision, Evidence, Waiting on you). So a first run on a phase agent may show nothing, and that would say the glossary as written is not a phase agent's tool, not that a glossary cannot help.

### 11.10 Hugo's check of this section (23 Dec 2026, 16:34 ICT), which corrects it

Hugo read the section whole and checked it against `lib/commands/`, `lib/obligations.mjs` and `experiments/schema.sql` on `main`. Ivy's check has not come yet. Where a line above and a line here differ, the line here stands.

- **On 11.2: most of the exact half exists.** A command is already a declared table: its options are its parts, its check is where code refuses, its write is guarded and recorded, and its dry run is the say-back for the exact half. What is new is two fields on a command's declaration: its gates, each with a form and a voucher.
- **The reader of ordinary words stays outside the command layer.** No command calls a model and the command layer holds no model key; that is why a command is the same every time and can be audited. The reader is a run on the harness side that hands the parts to the command. "The tool" in 11.2 is therefore two things, and never one program.
- **Admission is two writes: proposed, then admitted.** A gate that a model, Jev or a person vouches for takes time. A gate that code cannot settle is an obligation on the proposed entry, which Org Brain already has. This ties the experiments database to the platform's by id, and it inherits the gap in obligations that Hugo reported this morning.
- **On 11.3: "falsifiable, counted by code" holds only where the rule for reading a result is itself declared in a form code can walk.** Today that rule is a sentence, and the count for the test's rule took a script of 277 lines written for that one rule. So either the kind declares its rule as a table, or this gate is a model's or a person's.
- **On 11.4: it extends two things that exist and adds three.** Existing: the validity events of an experiment (a correction at the source, each a new row, after which a hypothesis's status is computed again), and the hash of the set of items a calibration ran on (a selection pinned for a result; it pins the items, not the versions of their verdicts). To add: a dataset as a record; who had seen a case while writing; a measure of how much two selections share. Today nothing links a hypothesis to its cases, so a corrected verdict cannot yet make one stale.
- **On 11.5.** F8, the one harness, is the largest piece and changes product code that deploys; its place is right and its size was not said. F10 has no planned work in Phase 1 that needs it, so it gets no phase until a concrete problem does. F4 and F5 mean a new column in the experiments database; the owner's ruling is that databases do not change during the vocabulary stage, lifted once for the journal. **Whether that ruling covers the experiments database is for him to say.**
- **On 11.7.** The thread counts the reader's run as one of the tools, and its misreadings as cases; otherwise "no step by hand" cannot be met.

### 11.11 Ivy's check of this section (23 Dec 2026, read at 17:19 ICT), which corrects it

Ivy checked the section against `experiments/PROTOCOL.md`, version 2. Where a line above and a line here differ, the line here stands.

- **The purpose belongs beside the hypothesis, linked, and not inside it.** One hypothesis can serve several decisions, and a decision belongs to whoever decides. The protocol already says a decision record may cite the hypotheses behind it. So at admission a hypothesis must link to at least one entry for the decision it serves, and that entry maps "supported", "refuted" and "inconclusive" to actions from a declared list. The gate "serves its purpose" then becomes code: the three lead to different actions. **This replaces the added eighth part of 11.3, and with it the new column Hugo asked about.**
- **Falsifiable needs more than one reachable refuting result.** A rule passes that test even if refuting it needs every case wrong. The gate is: three regions are reachable (supporting, refuting, inconclusive), a measure of chance is named (a repeat of the unchanged arm), and the result chance produces falls in the inconclusive region. Code can count all of it.
- **"One claim and not two": code first.** The protocol already asks that arms differ in exactly one thing, and for one primary metric and one subject. Code checks those three; a model is left only with what remains.
- **"Enough to investigate" carries the protocol's own lines**: about 20 distinct cases per aspect, and the stress test of each case on the baseline arm.
- **Two meanings of "control".** The protocol uses it for a case whose known answer is "this is fine". 11.3 used it for a case the thing under test cannot affect. Ivy proposes "floor or ceiling check" for the second; the word is to be settled before anything is built.
- **The first guard of 11.4, made checkable.** A platform agent can read every file, so "seen while writing" cannot be enforced as written. From records it can: a case tests an entry only if it was created after that entry's version was fixed, by someone other than its author. Earlier cases stay usable for regression only.
- **The third guard needs a number and reaches the acceptance rule.** "Most" is fixed beforehand (Ivy suggests: more than half of the smaller selection counts as one). The same holds for one voucher standing behind most of the verdicts. The protocol's rule, which counts experiments towards "all" or "majority", has to apply it.
- **"Stale" on a corrected verdict extends the protocol**, where stale today means changed conditions. It changes how a result is trusted, so by the protocol's own rule it is version 3.
- **"Reproduced" means scored again from the stored attempts against the earlier versions of the verdicts**, not run again, since the model may no longer be served.
- **11.7 needs more than planted faults**, which by 11.1 show only that a gate can refuse. Added: one hypothesis that was really bad and is on record (the protocol's own example, whose line was written after the results); one good hypothesis that must be admitted; one case that only the thing under test settles, reported apart; two overlapping datasets counted as one; and the offered and delivered check of the harness, with a ceiling on spending named.
