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
