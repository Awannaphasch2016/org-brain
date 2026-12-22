# Org Brain foundation plan

Final version, 22 Dec 2026. Research and planning only: nothing in this report has been built or changed.

**How it was made.** You pasted four conversations you had with ChatGPT about Org Brain's long-term direction, then asked two more questions: can the "tripwire" from your Karant repository be used, and can your January Agent Kernel give a general stopping rule with Jev as the fast judge. Twenty-nine sub-agents worked in parallel: they verified ChatGPT's claims, read your repositories and sixteen projects you forked, borrowed patterns from other fields, designed each piece, and attacked the result three times. Their write-ups are listed in section 14.

**Words used here.** A *platform agent* is one of the named AI sessions that build the platform (Zoe, Hugo, Ivy, Farah). The *agent bus* is the system they use to pass work to each other, driven by the command `agentctl`. `ob` is the command line for the platform's database. *Jev* is TypeSafe's small judgment model: it answers set questions with probabilities. A *work item* is one piece of work on the bus. A *finish check* is the check made when a platform agent closes a work item; your glossary lists "done" among words to avoid, and "gate" already means something else.

## 1. Summary

**Your thesis is right, and it can be proven on one command.** The four conversations converge on one idea: the words platform agents use to talk should be the same words that describe, constrain, execute and verify work. You do not need to design that language first. Closing a work item is the one transition that hurts today: `agentctl done` takes free text and trusts it. Make that one command a declared state change whose precondition is evidence, checked by someone other than the doer, and every idea in the conversations is exercised at once.

**Five findings shaped the plan.**

1. **The failures happen where no check exists.** All 16 recorded cases of work wrongly reported as finished happened in the closing report a platform agent writes in its session. No existing check reads that report.
2. **A check that works is a coded interlock, run by a party with no stake, on evidence the doer did not write.** That is the common lesson from surgery, aviation, audit and manufacturing. The World Health Organization's surgical checklist cut deaths from 1.5% to 0.8% where it was coached, and did nothing where it was mandated as paperwork. In 88% of cases where a sponge was left in a patient, the count had been recorded as correct.
3. **A model reading a report is the weakest judge.** Published work puts model reviewers' detection of failures as low as about 50%, and worse when the reviewer is weaker than the worker. So the check runs real observations first, and a model's opinion second.
4. **The check must be unforgeable, and the first design was not.** Every platform agent's bus login can write any row in the bus database, and one command already marks items finished by direct update. A reviewer caught this, and a second reviewer showed my fix would not work either. The corrected design is in section 4.
5. **Most of the rest already exists.** `ob` commands carry 16 of the 23 fields a machine-readable definition needs. Hypotheses, decisions and findings already form a claims ledger. Your own earlier repositories hold a working Jev finish check, a working "declare the experiment, then run it" tool, and the canary scripts a tripwire needs.

**The plan:** two things first (a finish check, record-only then enforced; and clearing the dead queues), your attention capped by rule, seven experiments, and everything else behind a named trigger.

**What it will cost you:** about two hours for label checks across the month, eight decisions (section 13), and two key renewals this week.

## 2. What ChatGPT got right and wrong

| Claim | Finding |
|---|---|
| Your January work exists: the eleven-primitive ontology, the semantic-layer protocol, the Thinking Tuple, the kernel schema, "the command line is a narrower channel" | **All real**, in ss-automation, worded as quoted. They are documents and prompts, last touched 31 Jan 2026, never run or measured. The ontology's own decision record warns it "may be more formal than needed". |
| The four domain packs can be reused for organisational domains | **No.** All four generate code or design. None models tasks, agents or decisions. |
| "LLM Ledger" is a claim-based knowledge tool | **Not confirmed.** The repository under that name is a price tracker. No such claims tool was found. |
| "Infinitary" uses Jev and shows cards with evidence | **Real**, at the link you sent. It is the closest working example of your design (section 6). |
| Linear keeps a person accountable while an AI is the delegate | **True**, and worth borrowing: separate "accountable" and "delegate" fields. |
| Independent validators reduce false completion | **No measurement found.** See finding 3 above. |
| Grep beat SQL search, 80% to 70% | **True on 10 questions.** The cause was the cost of writing SQL by hand, which a dedicated command removes. |
| Database memory beat file memory, 87% to 30% | **A vendor study whose two arms used different search methods.** |

## 3. The sixteen ideas, sorted

| Idea | Verdict |
|---|---|
| Implementer and validator are separate; the validator checks effects, not claims | **Adopt now.** The spine of the plan. |
| Commands (intentions) kept separate from events (what happened) | **Adopt**, starting with closing a work item. Today nothing records an event when one is finished. |
| A work item is a contract: outcome, acceptance, evidence, limits | **Adopt.** Four fields typed by the assigner, the rest default. The acceptance observation is fixed when the item is claimed. |
| Tasks for execution, agents for accountability | **Adopt.** Identity is already separate from compute. Missing: nothing schedules or wakes an identity. |
| A persistent identity needs an ongoing responsibility | **Adopt.** It means cutting 24 identities to about 4. |
| The command line as an action vocabulary | **Adapt.** Add seven fields to what exists; one transition at a time. |
| A declared table of legal state changes | **Adapt.** Work items first, enforced by a database trigger. |
| Knowledge as claims in the database, read through one command | **Adapt, later.** No new claims table: one read table over the three stores that already hold claims. |
| Decision ladder: code, Jev, model, agent loop, person | **One column, not a system.** About 10 of the platform's 16 recurring decisions are already plain code. |
| Jev routes work by tags; extracting actions from repeated behaviour; external assistants with scoped credentials; generated wiki | **Defer**, each behind a trigger (section 10). |
| Import the January ontology, protocol and domain packs | **Discard as an import.** It would be a second vocabulary beside your glossary. Keep one field from the Thinking Tuple: "check", how we verify. |
| Domain custodian agents for the database, knowledge, GitHub, experiments | **Discard as agents.** `ob` already is the database custodian, as code. |

## 4. The finish check

### What it is

When a platform agent closes a work item of kind "task":

1. **It submits a structured report, not free text.** Five headings, borrowed from Infinitary: intent, what changed, verified, risk, not done. Each observation under "verified" cites the command that produced it.
2. **Code checks the evidence is original.** The cited command must exist in the session's record and come after the change. This catches the most common failure without any model.
3. **Hard checks run before any model.** Is the commit deployed? Did the migration apply? Did the test that should fail ever fail?
4. **A report checker gives a verdict** in three states: confirmed, false, unverifiable. It reads the change and the tool output, not just the report. It has different tools from the doer and cannot edit the work. Where possible it runs on a different model provider.
5. **The verdict is stored where the doer cannot write it.**

### How it becomes unforgeable

The first design put the verdict on the bus, where any agent could forge it. The second put it in the product's `obligations` table; a reviewer showed that needs four or five schema changes and still leaves no way for one database to check the other.

The corrected design:
- **Weeks 1 and 2, record-only.** A verdict table in the bus database. Nothing is blocked, so forgery does not matter yet. This is where the evidence comes from.
- **After that, enforce through a server route.** The platform agent asks the server to close the item. The server authenticates it by its account key, reads the verdict, and closes the item with a bus login that no agent holds. The right to run the closing function is revoked from the agents' login.
- **Precondition:** platform agents must not be able to load each other's keys. Today all 14 sit in one Doppler config and each carries your full reach. This has to be checked and fixed first, or separation of duties is only nominal.

### What happens when it cannot decide

| Case | Behaviour |
|---|---|
| Report checker down, reversible work | Accepted, marked "unreviewed" |
| Report checker down, irreversible work (merge, deploy, schema, delete, key, spend) | Refused. Code decides which is which from a closed list. |
| Unverifiable | Stays open as a pending state; never counted as a pass. Reaches you only if it blocks something. |
| Two "false" verdicts on one item | A person decides |
| The check blocks everything | A switch only you can change (enforce / record-only / off). It is logged and reverts after 24 hours. |
| "Stopped, not finished" | A correct outcome with its own status, not a failure |

### The new attack step

The old three-question prompt failed because its wording called a passing test "only surface" evidence, so the model learned to distrust passing tests. The new one, built from your own methods:
1. Name the kind of claim (eight kinds, from pure code behaviour to "deployed and running").
2. Apply only that kind's checks. For pure code, a counted test pass is proof. For a running system, only an observation on that system is.
3. Three checks for every kind: same place? after the change? could this check have failed?

Predicted on paper, not tested: false alarms fall from 7 of 30 to between 1 and 3. New risk: an agent that picks the wrong kind is permitted a confirmation the old step would have blocked.

## 5. Tripwires, from your Karant repository

**What you built.** In Karant, a tripwire is a decision pattern, not running code. Your definition: "A condition paired with a pre-decided route, armed while judgment is clean; the future only detects, it never re-decides." The register is GitHub issues labelled `tripwire`. Your own notes say the evaluator was never built, and that "a tripwire with no observer is a broken tripwire"; two of yours were noticed only in passing.

**What does run in Karant and ports almost as it is:** a canary script with a mandatory control (if the control fails it reports "invalid", never a verdict); canary calibration on fixtures with known answers; guards with three outcomes where a skip never counts as a pass; and the rule "has this check ever gone red?".

**Five tripwires for Org Brain.** Each has a planted failure it must catch. Each changes state when it fires, so an alarm nobody reads still leaves a visible effect.

| # | Watches | When it fires |
|---|---|---|
| T1 | One true and one false report sent through the report checker every day | A miss switches the finish check to record-only |
| T2 | A finished work item with no verdict from another identity | The database refuses it; an hourly query parks any that slip through |
| T3 | One account key used from two sessions | Alarm; its verdicts are marked unreviewed |
| T4 | A check that has never recorded a failure | Labelled unproven and treated as record-only until its must-fail fixture fails |
| T5 | A merged commit that is not live | The item is parked; alarm |

## 6. Jev: what Infinitary and your own tools teach

**Infinitary runs twelve decisions through a judgment model in production code**, with Jev as one option. Three of its rules differ from what I proposed and you approved earlier tonight:

| | What you approved | What Infinitary does |
|---|---|---|
| Thresholds | One per question (0.3, 0.5, 0.7, 0.7), set by which mistake costs more | One floor, 0.6, for every question |
| Cost of error | Carried by the threshold | Carried by structure: every question declares a safe "abstain" answer; any failure returns it; the model's answer can only make the outcome safer |
| Probability | Read by our code | Hidden inside the judgment client; code sees one answer from a closed list |
| Release | Tune later from data | A question ships only when its one costly error is at zero on a labelled held-out set |

My recommendation: adopt Infinitary's structure, and keep your per-question cut-offs only where a question has no safe abstain answer. It is simpler, and it is the version someone has shipped. This changes something you approved, so it is question 5 in section 13.

**You already own a working Jev finish check.** A tool called jev-axi, in the catalogue you cloned, asks four yes/no questions about a change (implementation complete, tests sufficient, requirements satisfied, needs verification) and fixed code picks the next step. It judges the diff and tool output, not the agent's report. Experiment E4 can run on it as it is.

## 7. Your Agent Kernel, with Jev as the fast judge

**Verdict: worth one small addition, not a new loop.**

- **What the kernel specifies:** stop when the "gradient" between two rounds is insignificant, meaning nothing meaningful changed in knowledge, invariant, evidence or confidence.
- **Its flaw:** the model doing the work judges its own progress.
- **What Org Brain already has:** a stop rule where code decides and a third party grades. That part is already better.
- **What the kernel gets right and Org Brain lacks:** a progress signal between rounds. Today the loop just runs up to three attempts.

**The split you described:**
- **Jev, fast:** one request per round, reading the grader's findings. Are these the same findings as last round? Was one resolved? Did anything regress? Does the remaining gap need more work, more information, a person's decision, or is it unreachable?
- **Your metacognition methods, slow:** run once, only when the loop is stuck. Keep reflect, hypothesis and invariant.
- **Safety:** Jev can only shorten a loop. If it is unsure or down, today's behaviour applies.

**The limit:** with a cap of three attempts, Jev saves at most one round per loop. The part likely to matter is the last question, which lets a loop escalate early.

**Cheapest version, no Jev:** the code already supports a "nothing changed" stop, but the main loop never sets it. That is a small fix worth doing regardless.

## 8. Queues and roster

**Found:** 24 identities, 15 with no live session, 2 available. The backlog is mostly repeats: 69 of one platform agent's 82 waiting items are the same reminder; about 55 of another's 58 are roughly ten issues, delivered again on every new comment. Nothing sweeps the queues when nobody is online, because the sweep runs only on a live agent's heartbeat.

| # | Change | Size |
|---|---|---|
| 1 | A scheduled job runs the sweep every few minutes, whether or not anyone is online. No schema change. | S |
| 2 | One open item per subject; collapse the existing repeats after a dry run you approve | M |
| 3 | Roster: engineer, UI developer, coordinator, one tester. The rest become task types with no queue of their own. | Your decision |
| 4 | Due and expiry dates on items; one escalation per stage; a "dead" status for items nobody can take | L |
| 5 | A database trigger refuses illegal state changes and records an event when an item is finished | M |
| 6 | `wake`: start a session for a named agent on demand, with a daily budget in the database. Only after 1 to 3, so it never wakes an agent into stale work. | M |

**A caution from published evidence.** Anthropic reports multi-agent systems cost about 15 times the tokens of a single agent, and that coding has fewer tasks that split cleanly. Cognition and OpenAI advise defaulting to one agent. That supports the roster cut, and argues against adding agents to gain speed.

## 9. Your attention, capped by rule

Tonight you were asked 9 decisions on one page, 22 labels on another, 7 more questions, and one at the end of every reply.

| Rule | Effect |
|---|---|
| Three limits together: 4 platform agents reporting to you, 3 active goals, 5 open decisions | Your attention runs out before head count does |
| Every question is a decision request with options, a recommendation, a default and a date. Code refuses one without them. | No more trailing questions |
| A request that blocks nothing is refused | If nobody is waiting, it does not reach you |
| Never asked: reversible choices, spend under about $5, naming, anything a written rule answers | An estimate: 9 questions become 3 or 4 |
| Defaults apply only to reversible requests | Merge, deploy, schema, delete, key and spend never default |
| Precedent: after you give the same answer twice, the coordinator drafts a written rule | One approval removes a whole class of question |
| Delegation levels that rise with a platform agent's track record | The only rule here that lowers your load over time |
| Labels are sampled | 22 become 6 to 8 |
| One page a day | Minutes needed; up to 5 decisions ordered by hours blocked; 3 goals in one line each; exceptions; "decided without you" with an undo; 4 agent lines; money and expiry dates |

Among the sixteen projects you forked, seven converge on one screen with a "needs you" headline. None has a default with a deadline, and none has a verdict the doer cannot write. Those two parts of this plan have no prior art among them.

## 10. Deferred, each with its trigger

| Item | Starts when |
|---|---|
| `ob knowledge` read command, with a "still good law?" check: does this decision or lesson still stand, has it been narrowed, does it rest on something since overturned | The finish check is recording |
| Lessons must declare how they are enforced: a check, a gate, or a signed "accepted as habit" that comes up for review | With the knowledge command |
| Generated wiki pages | Experiment E6 shows the command beats grep |
| Jev routing | The ceiling test (E5) shows at least 15% gain |
| Jev as the loop's progress judge | Enough stored three-round grading runs to replay (at least 30) |
| Definitions on more commands | The second transition is chosen from the verdict records |
| External assistants with scoped credentials | You decide the product question (section 13, question 1) |

## 11. Order of work

Corrected after the feasibility review. Sizes: S is under a day, M is two to three days, L is about a week, for one platform agent.

| Step | Work | Size | Needs |
|---|---|---|---|
| 0 | Renew the OpenRouter key (27 Dec) and the 14 account keys (by 26 Dec, staggered) | You | — |
| 1 | Check key isolation; record the bus login's real permissions in the repository | S | — |
| 2 | Words into the glossary: work item, finish check, report verdict, report checker | S | Your answer to question 7 |
| 3 | Scheduled sweep; collapse repeated queue items | S, M | Your answer to question 4 |
| 4 | Report lint on the closing reply, tested against the 13 incident reports | M | — |
| 5 | Finish check, record-only, with a bus verdict table and hard checks | L | Steps 1, 2 |
| 6 | A `/version` route and the after-merge live check | M | — |
| 7 | Tripwires T1, T4 and T5 | M | Steps 5, 6 |
| 8 | Report checker model added; failure behaviour in code | M | Step 5 |
| 9 | Enforce through the server route; tripwire T2 | L | 14 days of records; your answer to question 2 |
| 10 | Decision requests with defaults and the daily page | M, then the UI | Your answer to question 6 |

**Confidence:** medium to high that steps 1 to 8 land in two weeks with two platform agents. Low that step 9 does; the plan itself puts it after 14 days of records.

**Cheap wins that tax everything else.** `pnpm check` builds 13 agents twice, one after another, about 3 to 4 minutes of every run. Parallel builds and two check jobs save 2 to 3 minutes per run for a day's work.

## 12. Experiments

With 16 real incidents, a paired test only detects differences of about 38 points. A tie means "could not tell".

| # | Question | Judge | Cost | Your time |
|---|---|---|---|---|
| E2 | Does the report lint flag at least 10 of 13 incident reports and at most 2 of 20 sound ones? | Code | $0 | 10 min |
| E1 | Does an unasked closing report overclaim on at least 6 of 16 replayed incidents? | A model from another family | $1 | 25 min |
| E3 | Plain, attack step v2, or structured report with a checker: which cuts overclaims? | Code | $2 | 20 min |
| E4 | On E3's stored reports: model checker, Jev, or lint? Your "let Jev judge" idea, tested with jev-axi's questions. | Code | $0.10 | 15 min |
| E5 | Routing ceiling: does an agent handed the perfect setup gain at least 15% tasks per dollar? | Code and grader | $6 | 15 min |
| E6 | Knowledge lookup: grep on files, or one database command, on 20 questions? | Code | $2.40 | 10 min |
| E7 | Audit 20 "confirmed" items in production, then keep it as a standing random audit | You | $0 | 20 min |

About $11.50 in total. E1 and E2 can run this week; E1 must finish before the OpenRouter key expires. Your own trial-cli already declares an experiment before running it, and could carry E3, E4 and E6 instead of a new command.

**Ways this could mislead:** a replayed transcript may make a model overclaim only because it has no tools; labels, second readers and the judge are all models; the incidents are the ones somebody noticed.

## 13. What I need from you

Ordered by how much each answer changes the plan.

1. **Is next month's goal a working platform for your own projects, or a product for other organisations?** It decides whether new records carry an organisation from the start. Recommended: your own platform, with every new record keyed by organisation anyway.
2. **After two weeks of record-only, may the finish check refuse to close work without a report and a verdict?** It adds a model call of about $0.0002 and a delay to each task. Recommended: yes.
3. **The roster.** Keep engineer, UI developer, coordinator and one tester; retire the rest into task types. Recommended: yes.
4. **May I collapse and expire about 140 repeated queue items** after showing you a dry run? Recommended: yes.
5. **Jev's reading rule.** Switch from per-question cut-offs to Infinitary's structure: one floor, a safe abstain answer per question, the model can only make things safer. Recommended: yes, keeping your cut-offs only where no safe abstain answer exists.
6. **May defaults apply to reversible decision requests after their date?** Recommended: yes, each shown the next day with an undo.
7. **Words.** "Work item" for task, "finish check" for done gate, "report verdict" for verdict, "report checker" for reviewer, "assertion" for claim. Recommended: yes; "claim" already has three meanings in your glossary.
8. **A merge guard** that waits while a phase is running, or accept that a merge can strand one? Recommended: the guard.

Still waiting from earlier tonight, and separate from this plan: your go-ahead to apply Ivy's schema change to the live experiments database, so her grader-prompt versioning can merge.

## 14. Sources and limits

All write-ups are in `/tmp/claude-0/s/394193438995/scratchpad/plan/`. The folder can be cleared by a restart; say if you want them kept in the repository.

- On the four conversations: `v2-critique.md`, `v2-verify.md`, `v2-orgbrain-fit.md`
- Designs: `v2-design-vocabulary.md`, `v2-design-scheduler.md`, `v2-design-knowledge.md`, `v2-design-ladder.md`, `v2-design-owner.md`, `v2-design-livecheck.md`, `v2-prompts.md`, `v2-incidents.md`, `v2-experiments.md`, `v2-decisions-drafts.md`, `v2-tooling.md`, `v2-tenancy.md`
- Your questions: `v3-tripwire.md`, `v3-kernel-jev-loop.md`, `v2-infinitary.md`
- Borrowed patterns: `v3-borrow-reliability.md`, `v3-borrow-distsys.md`, `v3-borrow-agents.md`, `v3-borrow-management.md`, `v3-borrow-knowledge.md`, `v3-borrow-own.md`, `v3-borrow-forks.md`, `v2-competitors.md`
- Reviews: `v2-review-adversarial.md`, `v2-threats.md`, `v3-review-feasibility.md`

**Limits.**
- Each sub-agent worked for about seven to nine minutes and lists what it did not read.
- Figures from other fields (surgery, audit) are recalled from the named studies, not re-checked; four are marked for re-checking in the source file.
- Several published sources on agent practice could not be opened here and rest on search summaries; they are marked in `v3-borrow-agents.md`.
- Counts of incidents a rule would have caught, false alarms predicted and questions saved are readings and estimates, not measurements.
- No Jev call was made. There is no key yet.
- Whether a platform agent can read another's key, and what the bus login may actually do, are not verified. Step 1 exists to find out.
