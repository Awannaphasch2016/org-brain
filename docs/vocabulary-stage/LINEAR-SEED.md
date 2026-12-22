# Linear: what was created on 23 Dec 2026, kept here so it can be made again

On 23 Dec 2026 Zoe created four projects, one label group and twelve issues in the Linear workspace `software-factory-wwp` (team `SOF`). Later the same hour the session's Linear connection pointed to another workspace, `karant` (team `KAR`). **The owner then chose `karant`,** and the work was made again there as KAR-11 to KAR-24, with two more issues (KAR-14, the move to a new session; KAR-18, keys through a command of our own) and one more label, `Awaits owner`.

This file keeps the text as first written, under the old numbers, in case the Linear copy is ever lost. The live state is in Linear, not here.

| First made as | Now |
|---|---|
| SOF-12 | KAR-11 |
| SOF-13 | KAR-12 |
| SOF-14 | KAR-13 |
| SOF-15 | KAR-15 |
| SOF-16 | KAR-16 |
| SOF-17 | KAR-17 |
| SOF-18 | KAR-19 |
| SOF-19 | KAR-20 |
| SOF-20 | KAR-21 |
| SOF-21 | KAR-22 |
| SOF-22 | KAR-23 |
| SOF-23 | KAR-24 |

The conventions are in `.claude/skills/linear-work/SKILL.md` on branch `zoe/linear-work-tracking`.

## Projects

| Project | What it is |
|---|---|
| Org Brain · Phase 1 · Vocabulary | One set of words across Karant, SS Automation and Org Brain: a curated dictionary and books that later work can find and apply |
| Org Brain · Phase 2 · Database | A schema designed once from the agreed words and built one slice at a time, each table changed once |
| Org Brain · Phase 3 · Core infrastructure | Toward the goal: the SRS step passes 8 of 10 runs within 3 rounds, at a recorded cost, on a test set the owner accepts |
| Org Brain · Operations | What platform agents run on and how they work: cloud setup, the journal, memory tools, Linear itself, working without the owner present |

## Labels

A group `Doer`, one choice per issue: `Zoe`, `Hugo`, `Ivy`. Every session uses the owner's Linear account, so the label is the only thing that says who works on an issue.

## Issues for the owner (assigned to him, state Todo, project Operations)

### SOF-12. Answer the eleven decisions on the plan page

Page: artifact slug `fc86ed10-93f3-4a7c-b046-8252f12b06b7`. The decisions: (1) approve the plan and rules for the first hour; (2) the spending ceiling, zero until answered; (3) whether the rulings of 22 and 23 Dec become decision records; (4) who confirms the expected answers and the known verdicts; (5) the "known good" document that fails a newer rule; (6) whether a grader may answer "cannot judge"; (7) a second judge on a different model in experiments; (8) whether the finalized plan's five decisions stand; (9) schema design on paper; (10) whether Mem0 may receive a session that holds a client's material; (11) whether the self-improvement loop enters the plan. Done when each has an answer on the page. It blocks SOF-19, SOF-20, SOF-21, SOF-22 and SOF-23.

### SOF-13. Allow the two commands that add decision records CD-081 and CD-082

Each record is added with one command that writes to the platform's database, and Zoe's session refuses such a write unless the owner allows that exact command, once. CD-081 is the journal's record; pull request 744 cites it. CD-082 is the record for keeping work in Linear; pull request 745 cites it. Done when he has allowed each or said no, and each allowed record exists as a file and in the database. Checked by `pnpm check` on each pull request. It blocks SOF-16.

### SOF-14. Give the Linear command a key

The session's own Linear tools need no key. The `linear` command needs `LINEAR_API_KEY` in Doppler, project `karant`, config `platform-defaults`; the key is made in Linear under Settings, Account, Security. The host `api.linear.app` is allowed since 23 Dec. Done when the key is there; checked by `linear auth whoami`.

## Plans

Each is a Linear issue with the label of its doer. Its description has: Aim, Done when (a checklist), How it is checked, Not in it.

### SOF-15. Every launched session gets the environment updates (Operations, Zoe, In Progress)

Aim: every launched session has Claude-Mem and the other updates, with tests on the setup script. Done: script, session hook, lock and 16 tests; CD-080; pull request 743 merged; the stored setup script replaced, with the Linear rule. Open: a fresh session shows it worked; the repository's copy `cloud-env/setup-script.sh` is brought level with the stored script (it lacks the Linear rule; that change cites CD-082 and belongs in pull request 745); the owner is told which other environments need the same lines.

### SOF-16. The journal lives in the platform's database (Operations, Hugo, In Progress)

Aim: a platform agent's journal is written with a command and stored in the database. Done: Hugo built `journal_entries` and `ob journal add|import|list` with 11 tests on pull request 744; Zoe and Ivy read it. Open: CD-081; Ivy's point that the database itself should tie an entry to the account key that wrote it; Hugo merges; Zoe imports her entries with ids and times unchanged, then writes with `ob journal add` and stops using the file. Checked: `ob journal list --of zoe` shows as many entries as the file holds.

### SOF-17. Linear is where platform agents keep their work (Operations, Zoe, In Progress)

Aim: Linear is the persistent memory for work, so a platform agent resumes without being told. Done: Linear tools work in session; the `linear` command 4.3.0 and its skill on Zoe's machine; conventions written; plans in Linear. Open: pull request 745 merged (waits on CD-082); the command signed in; Hugo and Ivy have the update and use the conventions; after one week of use, a review of which conventions were followed, which ignored, what was missing; **which workspace is meant**. Earlier work this follows: SS Automation moved its own list of work onto Linear on 21 Jan 2026 (`.claude/evolution/2026-01-21-task-manager-linear-backend.md` and `2026-01-21-run-linear-seeded-execution.md`).

### SOF-18. Try Claude-Mem and Mem0 through daily work (Operations, Zoe, In Progress)

Aim: judge the two memory systems through real work. Open: the owner's answer on a client's material; after a week, a report per system of what it brought back that was used, what was wrong or unrelated, and what it missed that the journal or Linear held, each claim citing the moment.

### SOF-19. The first hour of unattended work (Operations, Zoe, Todo, waits on SOF-12)

Aim: an experiment in working without the owner; he reviews progress, the choices made alone and whether stopping and going on were judged well. Steps: fold Ivy's nine amendments into the test-of-use design; ten sample dictionary entries; the page of twenty test tasks with expected answers; a draft decision record per ruling of 22 and 23 Dec; the milestones restated on the test of use; the journal and the bus watch kept. Done when he approved and set the figure, each step is done or stopped with its reason, and a checkpoint report lists what was done, every choice made alone and every step stopped. Rules: `EXECUTION-PLAN.md`, section 4.

### SOF-20. Vocabulary stage, milestones M1 to M9 (Phase 1, Zoe, In Progress)

M0 done. Open in order: M1 a sample entry in the agreed form and the owner says the form is right; M2 conflicts ruled, which needs his review of the outlines page and the re-evaluation findings; the test of use designed, its answers confirmed by a person, the milestones restated on it; M3 dictionary; M4 books and M5 renames in text side by side; books live in the Org Brain UI by letter to its platform agent; M9 verified and accepted. Not in it: renames of code, stored values and live databases.

### SOF-21. The schema, designed once and built slice by slice (Phase 2, Zoe, Backlog)

Open: the agreed shape reconciled on paper with "a small gate is an obligation with a judgment"; what the records need for a judge that is Jev or a language model; the first slice (the acceptance record; the goal with its key results); stored values and columns renamed, each rehearsed on a database branch; three structural changes; the agent bus last. Every change to a live database needs the owner.

### SOF-22. The SRS step is reliable: 8 of 10 runs within 3 rounds (Phase 3, Zoe, Backlog)

G1 the instrument works; G2 a baseline of ten recorded runs; G3 run reliability, its date set after G2; G4 every failure teaches something; nothing waits unseen. Findings of 23 Dec for G1: every failing score on good work was exactly 7; a grader that always answers "fail" scores 67% on our set; one planted bad item has a second defect; one "known good" document fails a rule added after it was approved.

### SOF-23. A self-improvement loop for the platform's own rules (Phase 3, Zoe, Backlog)

Aim: the owner, 23 Dec 2026: the self-improvement loop and the evolve command of SS Automation and Karant are "a particularly important part of the infrastructure". One reader's note mentioned evolve in a table row; no plan of ours carried it.

What the sources do, read at first hand on 23 Dec 2026:

- **SS Automation, `/evolve`** (`.claude/commands/evolve.md`, 1,446 lines). A review, meant to run monthly and after a large project. It gathers the last 30 days of commits, journals, observations, abstractions and validations; compares the written principles with what was done; names each difference as drift that improved practice, drift that degraded it, a new pattern, an abandoned one or a changed one; proposes changes to skills and the instructions file with the evidence; writes a dated report (31 exist, 2 to 21 Jan 2026). A `kernel` focus reviews the command's own file. A later rule: when a finding is large enough for a decision record, write a journal entry with the reasoning first.
- **SS Automation, the taxonomy of feedback loops** (`docs/FEEDBACK_LOOP_TAXONOMY.md`). Five kinds: retry with a changed execution; question the assumption; try a different path; synchronize; change the way of learning itself. "Same error three times" is the signal to move up.
- **Karant, `palad-evolve`** (`.claude/skills/palad-evolve/SKILL.md`). A change to the working protocol is itself run as a unit of work: it must cite the real moment where it hurt; it lands only through a named person's acceptance; it re-runs the checks, and a check never seen failing is not yet a check; the ledger records which files changed and why. The ledger shows three such changes made between 9 and 13 Aug 2026. Karant's `maturity-ladder` adds: a capability climbs a rung only on evidence, and a fault is a reason to climb down.

What Org Brain has: for the product's work, findings with a state, hypotheses and experiments, a grade-and-refine loop, lessons; for our own rules, decision records only the owner's go-ahead can add and a check that a rule in code cites its record; since 23 Dec a journal and Linear, two of the inputs evolve reads. Missing: a regular comparison of our written rules with what we did; a rule for moving up when the same failure repeats; a ledger of changes to our own way of working.

Done when: the owner decided it enters the plan; a design on paper says which inputs a first version reads, what it compares, what it proposes and who accepts, read by Hugo and Ivy; one run is done by hand on paper against the last 30 days, proposing and changing nothing; the owner rules on the proposals. Checked: every proposal cites the moment it rests on, and Ivy traces five to their source.
