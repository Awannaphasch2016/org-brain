# C2: architecture and engineering critique of the foundation report

Reviewer: independent, read-only. Reviewed `/home/user/org-brain-decisions/foundation/REPORT.md` against `/home/user/org-brain` (worktrees ignored), last night's plan (`plan3/REPORT.md`) and its feasibility review. Time-boxed to about nine minutes of reading, so verb classifications were made from command names and handlers, not from running anything. Treat counts as plus or minus five.

## Verdict

The report is a good literature recovery and a weak engineering foundation. Of the seven commitments, three turn into a table, constraint or command path that something breaks without today. Four are vocabulary. The act-class table fails its own test on the real verbs (about half fit cleanly). The acceptance transaction is real only in its last step (someone else accepts), which is last night's finish check under a new name. The report changes nothing in the first two weeks of the plan, and it is itself habitual-grade prose by its own second discipline.

## 1. The seven commitments: which do work

| # | Commitment | What it turns into | What breaks today without it | Verdict |
|---|---|---|---|---|
| 1 | Standing things and occurrences | At most a label per table in a catalogue | Nothing | Vocabulary |
| 2 | Occurrence, record, projection | Append-only triggers (already in the platform database). On the bus, a finish event row | Bus work items are overwritten in place (`docs/agent-bus/schema.sql:229-232`), so a wrong "done" leaves no record | Does work, but already held where it was built; only the bus lacks it |
| 3 | Force and content | No table. One real consequence: a claim is not an observation | Nothing new: `lib/obligations.mjs:13` and `:62-65` already say "claims are not facts" and refuse self-discharge | Vocabulary |
| 4 | Declared operations | The command registry (`lib/commands/index.mjs:53`, 25 commands, one path: intent, authorise, rules, effect, record, lines 1-24) | `agentctl` has 51 verbs that call SQL functions directly, with no authorise or record step; one marks items done by plain UPDATE (`scripts/agentctl.mjs:1307`) | Does work |
| 5 | Acceptance transaction | A rule that the closer is not the doer, on `finish_work` | `finish_work` lets the claiming session close its own item (`schema.sql:223-234`; `agentctl.mjs` `done` handler) | Does work, but only its "accept" half |
| 6 | Loop levels with an authority column | Nothing yet. `decideStop` already exists and is pure (`lib/loop-policy.mjs:87`) | Nothing in this codebase: thresholds and caps are frozen constants (`loop-policy.mjs:26-52`), so a loop cannot move its goalposts here. The failure cited is January's | Vocabulary, plus one unbuilt idea |
| 7 | Standing by charter | `mayDecide` and acted-for records (exist for `ob`) | Every bus login can write any bus row (plan3 finding 4) | Does work; "charter" and "licence" are renames of role and account key |

## 2. Findings

### F1. The act classes do not classify the real verbs. Serious.

**Passage:** section 7, "Act classes decide what a command must declare… the class settles the required fields."

**Evidence.** 25 `ob` commands and 51 `agentctl` verbs, 76 in all.

`ob` (25):
- Clean, 14: the seven reads (prices list, hypotheses list, hypotheses show, findings list, findings proposals, decisions list, prompts show) as observe; findings record, hypotheses new, hypotheses link, experiments runs as claim; experiments invalidate, experiments reinstate, retire as declare.
- Two classes at once, 8: spend show (an observation of OpenRouter and a guard that refuses over the limit); prices add (a recorded observation, a claim and a write); findings mark (declares closed and claims "fixed in pull request N"); decisions add, revise, supersede (a declaration by the owner and a record written by an agent's hand); hypotheses rescope; experiments record (a pre-registration, which is closer to a commitment than a claim).
- None, 3: prompts record, findings link, decisions import (registration and bookkeeping).

`agentctl` (51):
- Clean, 24: 17 reads (whoami, mine, show, parked, requests, predecessor, runs, updates, handoff-status, status, agents, subscriptions, env-status, env-check, queue, handoff-wait, run-wait); request and work-add as request; claim as commit; env-apply, env-rollout, ingest-github, sweep as operate.
- Two at once, 12: done, fail, progress, run-step, handoff-done (a claim and a state change); own (a request to oneself and a commit); takeover (read, commit or declare depending on flags); handoff; run-start; announce (informs and demands an acknowledgement); park; profile.
- None, 15: start, join, heartbeat, watch, end, alarm, new-name, hook (liveness and session plumbing); send and publish (a message has no fixed force); release and unpark (withdrawing a commitment, for which there is no class); subscribe, unsubscribe, agent-add (standing configuration).

Total: 38 clean (50%), 20 two at once (26%), 18 none (24%). The threshold was a fifth. Even if liveness verbs are excluded as "not acts", about 40% still do not fit.

Three structural reasons:
1. A command is a bundle of acts. The report says so itself ("five acts under four forces"), which contradicts "the class settles the required fields" for a command.
2. There is no class for withdrawing or revoking (release, unpark, fail, invalidate, abandon), and none for liveness.
3. "Observe" covers reading a projection, which foundation 2 says nothing may be concluded from.

The table is also inconsistent with section 5: the forces there are observed, claimed, requested, committed, declared, supposed. The classes here drop "supposed" and add "operate". Two six-item lists, five in common.

**Repair.** Drop act classes as a foundation. Classify the rows a command writes, not the command. The existing command envelope (permission, effect, check, record) already carries the fields that matter; extend that to the ten or so state-changing `agentctl` verbs.

### F2. "One small state machine, the same for every kind of work" is the happy path only. Serious.

**Passage:** section 5, foundation 5.

**Evidence, case by case.**

| Work | Request | Commit | Perform | Claim | Accept | What the five steps lose |
|---|---|---|---|---|---|---|
| Gate decision in Slack | The gate card | Fiction: the owner never promises to decide | The decision | None | It *is* the accept step of another transaction | Three outcomes, not two: approve, reject, revise (`lib/gate-actions.mjs:7`); a send-back cap of 3 (`lib/loop-policy.mjs:43`); binding to an artifact version (`hash-mismatch`, `gate-actions.mjs:42`) |
| Step run | `startStepRun` | Fiction: the runner is fired by an HTTP call and cannot decline (`lib/step-runs.mjs:170`) | Yes | The report | The gate | Four kinds: first, continue, revision, fix (`step-runs.mjs:50`); four liveness timeouts (`:53`); a fix cap of 2 |
| Grade-refine loop | Implicit | Fiction | A round | Draft | Three graders in parallel, threshold 8 of 10 | Parallel reviewers; at the cap it stops as `budget_exhausted` and "what it has goes on" (`loop-policy.mjs:48-52`): neither accepted nor refused |
| Obligation | Created by the claimant | Fiction: imposed on the discharger, who never accepts it | Discharge | n/a | The discharge is the acceptance | States expired, waived and unknown (`GLOSSARY.md:99`) |
| Bus work item | work-add, request | Real: `claim_work` with a 15-minute lease (`schema.sql:201-202`) | Yes | `done` | Missing | attempts, a cap that parks the item (`schema.sql:505`), parked, cancelled, release |
| Pull request merge | The pull request, which is also the claim | Fiction: no reviewer promises | Review | Same object as the request | Approval | The merge after acceptance and its confirmation obligation that expires (`GLOSSARY.md:99`). The report's own section 7 example ends in a "receipt" the section 5 machine does not have |
| Experiment | Self-initiated | Pre-registration, to nobody | Runs | Findings | Conclusion | abandoned; acceptance revoked later (experiments invalidate and reinstate) |

"Commit" is a fiction in six of seven. It is real in one, where it already exists. What every case needs and the five steps lack: retries with a cap, sub-units, parallel reviewers, timeouts, a third outcome (revise, or pass on at budget), waiver, withdrawal, revocation after acceptance, and a receipt after the effect. The published source the report cites (Dietz) has decline, reject and four revocation patterns; the full pattern is a dozen or more states. The report quotes the short form and calls it the same for all work.

**Repair.** Keep one rule, not one machine: *the party that accepts is not the party that performed; a refusal carries a reason; silence is not acceptance.* That is one constraint per kind of work, and each kind keeps its own states.

### F3. "Commitment is the missing piece" is overstated. Serious.

**Passage:** section 1, "The one piece none of them has is commitment… Org Brain's glossary lists 'commitment' under words to avoid."

**Evidence.**
- `GLOSSARY.md:100` lists "commitment" as a synonym to avoid for **obligation**, alongside task, to-do and requirement. It is a naming rule, with no reason recorded. It is not evidence that the concept was considered and missed.
- The obligation was deliberately defined as a duty raised by the party who needs it ("someone other than the one who claimed it is needed", `GLOSSARY.md:99`). A commitment is raised by the party who will do it. "Generalise obligation into commitment" (section 10) reverses who creates the row. That needs new columns (accepted by, accepted at) and new states (requested, declined). It is a redesign of a table built two days ago, not a generalisation.
- `agentctl claim` already records which item, which session, and a lease renewed by heartbeat (`schema.sql:189`, `201-202`), with release, attempts and parking. What it lacks is "by when" (the lease proves liveness, not a delivery date) and the agent's choice (it takes the next item; it cannot decline one). One `due_at` column covers the first.
- "Hugo owes Ivy a review by Friday" is expressible today as a work item for Hugo requested by Ivy. What is missing is the date and anyone watching it.

**Repair.** Add `due_at` to work items and let the sweep flag overdue ones (the feasibility review already sizes due dates and escalation as L for item 2.4). Do not introduce "commitment" as a term until a case appears where an imposed duty with a due date is not enough.

### F4. "None of this needs a rewrite" hides four to nine weeks of agent work. Serious.

**Passage:** section 10, the table and the sentence after it.

| Item | Estimate (agent-days) | What breaks |
|---|---|---|
| Unify five verdict vocabularies | 1 to 2 as a read-only mapping; 5 to 8 as a schema change | They mean different things: pass and fail judge an output; valid and invalid judge an experiment; verified and rejected judge evidence. The tables are append-only, so old rows cannot be rewritten. Changing what graders emit invalidates grader calibration, which is keyed to a fingerprint. Recommend the mapping only. |
| Six decision stores | 2 to 3 as one read view; 8 to 15 to merge | The Slack gate flow, the signed record on the pull request, the web Decisions page (`lib/web-decisions.mjs:14-18`) |
| Identifiers across three databases | 5 to 10 | No foreign key can cross databases. The feasibility review already found "the cross-database check: the plan has no answer" and needed a server route with a separate login. Every bus function that takes a session id. |
| Replace free-text "done" | 8 to 12, plus the 14-day record-only period | Acknowledgement items are closed with `done` (`agentctl.mjs` claim handler); `own` items likewise; the direct UPDATE at `agentctl.mjs:1307`; every agent's start-up instructions. This is stage 1 of last night's plan, which the feasibility review rated "low" confidence for two weeks. |

Total, if all four are done properly: 25 to 45 agent-days. "No rewrite" is literally true and misleading.

**Repair.** Say which are views (cheap, do now) and which are merges (expensive, do only on a named trigger).

### F5. The report re-describes last night's plan; it does not change it. Serious.

**Passage:** sections 10 and 12.

**Evidence.** The plan's first two weeks are: a finish check (record-only, then enforced through a server route), clearing dead queues, an owner decision inbox. Under this report they become "the accept step", "expired requests" and "declarations". Nothing in the order, the tables or the sizes moves. Plan3 section 3 already adopted "implementer and validator are separate", "a work item is a contract", "a declared table of legal state changes", and discarded importing a second vocabulary beside the glossary.

What would actually be built differently because of this report, as far as I can find:
1. A due date on a work item at claim time ("every goal carries a bound").
2. An authority rule on who may change a loop's target (the "who may" column of foundation 6), if a loop ever needs it.
3. A principle record that joins incident, grade, mechanism and a must-fail fixture (section 8). This is the best new concrete idea in the report.

Everything else is naming. The risk is real: the glossary has no entry for charter, licence, oracle or amanuensis (0 hits each in `GLOSSARY.md`), and "done" is already on its avoid list (lines 194, 270). Adopting the report's words means a glossary migration and lint changes before any behaviour changes.

**Repair.** Present the report as a reading of the plan, with the three deltas above as the only proposed changes to it.

### F6. Model judgment remains at the centre in at least six places. Serious.

| Where | Passage | Code-only fallback |
|---|---|---|
| Classifying an act | Section 10, "lookup on the declared class" | Only if the class is a static field of the command. Free-text `send` needs a required `--kind` flag or a model. |
| Which loop level must change | Section 10, "a bounded judgment at most" | A fixed ladder driven by counters, which is what `decideStop` does now. No diagnosis. |
| "No progress", judged independently | Section 9 | Score difference between rounds where a score exists. Where none exists, there is no fallback but the budget. |
| A claim "stays within the evidence's span" | Section 2, Karant's model of truth | None in general. Only for claim kinds with a declared observation (merged, deployed, tests ran). Everything else must be recorded as unknown. |
| An instrument "seen failing" | Sections 2 and 7 | A planted-defect fixture per instrument. Code, but one build per instrument. |
| "Passes", when the requester did not define it | Section 7 example | None. A person writes it. |
| "The person changed nothing" | Foundation 7 | Yes: hash of what was proposed equals hash of what was approved. |
| A reasoning operation "must not change" a slot | Section 9 table | None. The report half-admits this ("type the boundary"), then prints the table anyway. |

**Repair.** For each rule, name the code-only check or mark the rule as unenforceable and leave it out of the foundation.

### F7. "Earned autonomy" is measurable only if the owner fixes the denominator. Serious.

**Passage:** section 12, first candidate goal.

**What would be counted:** per kind of decision, consecutive approvals where the approved artifact equals the proposed one; false "done" found by a later audit; owner minutes per week.

**How the measured agents can game it:**
- They choose what reaches the gate. Easy items lengthen the streak.
- They split work into units too small to refuse.
- They assign the kind of decision, so they can move a risky item into a loosened kind.
- A tired owner approving without reading counts as "changed nothing". That is silence as approval by another route.
- "Audited afterwards": by whom? If by platform agents, it is a self-claim.

**Repair.** The owner fixes the list of decision kinds. Loosening needs sampled deep checks with planted defects (the calibration set already has trap items), not a streak. Any false "done" resets the kind to Human Gate automatically. The audit is run by code or by a party with no stake.

### F8. Foundation 6's ladder is finer than its sources and unbuilt. Minor.

The report says its sources give two to four levels and it proposes five. `lib/loop-policy.mjs` has one stop function with a closed set of reasons. Nothing in the codebase needs levels 3 to 5 today. Keep "a loop may not change its own target" as one rule; drop the ladder.

### F9. The report makes a claim it has not observed. Minor, but telling.

Line 5 says three critics "attacked it, and their findings are in section 13". Section 13 reads "(Added after review.)". By the report's own foundation 3 that is a claim presented as an observation.

## 3. Answers asked for

**Keep as the foundation (three):**
- **4, declared operations.** One command path with authorise, rules, effect and record, extended from `ob` to the state-changing `agentctl` verbs.
- **5, reduced to its acceptance rule.** The accepter is not the performer; a refusal carries a reason; silence is not acceptance. Not one state machine.
- **7, authority computed at use, recorded per act.** Without the words charter and licence.

Foundation 2 (records appended, state projected) is already structural in the platform database and comes with 4 when the bus gets a finish record.

**Demote to glossary notes:** 1 (standing and occurring), 3 (force and content), 6 (loop levels), and both "disciplines" except the grade field, which decision records already carry.

**Smallest one-week test of whether the foundation earns its keep.** Build one acceptance table with one constraint (accepter is not performer, refusal needs a reason) and attach it, record-only, to two different kinds of work: closing a bus work item, and confirming a merge after approval. If one table and one state set serve both without adding states, "the same for every kind of work" has evidence. If the second kind needs its own states, the claim is false and each kind keeps its own machine. In the same week, count how many recorded closes a different party would have refused. This is stage 1 of last night's plan with one extra consumer, so it costs almost nothing beyond the plan.

**Does the report repeat the pattern its evidence warns about?** Yes. Its own evidence: ss-automation's schema was never read by code; Karant found eleven violations of rules held only by habit; "prose describing determinism is not determinism". Its own test (section 11, point 4): count the rules moved from habitual to structural. This report moves none. It has 370 lines, no table, no constraint, no fixture, and no grade recorded for any of its seven commitments, which by its second discipline puts all seven at habitual. It is the third well-argued design in the series. The way out is the one it names and does not take: pick one rule, make it structural this week, and let the vocabulary follow what the code ends up needing.

## Limits of this critique

- Verb classification was by name and a read of the handlers, not exhaustive. Counts could shift by five either way; the conclusion (well over a fifth do not fit) would not.
- I did not read R1 to R7 or R9; I used R8 for the verdict vocabularies and decision stores and did not re-verify each store in the schema.
- Day estimates are judgment, anchored on the feasibility review's sizes.
- `lib/slack-gate.mjs` and `lib/grade-refine-loop.mjs` were not opened; the gate and loop rows rest on `lib/gate-actions.mjs` and `lib/loop-policy.mjs`.
