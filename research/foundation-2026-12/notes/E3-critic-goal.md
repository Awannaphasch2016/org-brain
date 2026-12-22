# E3: critique of the goal and the staged plan (STAGE-D-goal.md)

Independent, read-only review, 22 Dec 2026 (Bangkok). No code run, no database queried. Bare paths are in `/home/user/org-brain`.

## 1. Verdict

The draft is two projects under one name, tied by one key result (K5) and one sentence of intent. Its product half rests on a claim that is false today: success is "measured by instruments that already exist (graders, calibration sets)", yet no grader is calibrated, the calibration harness measures graders and not SRS runs, and the layer of mandatory checks has no approved list. Its platform half quietly drops about half of the earlier plan's order of work, including every experiment and the two queue clean-ups that the new stage 1 depends on. Of the eight "forced" foundations, three are on the path, and the rest are optional or decoration that no key result would notice missing. I would accept the plan with SRS reliability as the one goal, independent acceptance proven on that work as a pre-registered experiment, a repaired instrument and a baseline in week one, and a date set after the baseline.

## 2. Fatal problems

**F1. Key result K4 cannot be measured today, and the draft says it can.**
Quote: "its success is measured by instruments that already exist (graders, calibration sets)"; K4's check is "The calibration harness on the fixed SRS set", judged by "Calibrated graders (code first, then Jev, then a model)".
Evidence:
- `evals/grader-calibration/results/2026-12-20-findings.md`: "**No grader is calibrated** under the pre-registered rule". The srs-verifier passed good work in 6 of 9 repeats; `2026-12-20-full.md` shows srs-3-reference, a document the owner approved, graded "fail, pass, fail".
- The calibration harness grades fixed documents to test a grader (`evals/grader-calibration/README.md`, "each grader grades items whose right verdict is known"). It does not produce ten SRS runs. The thing that does is the Playground (`lib/agent-playground.mjs`), which the draft never names.
- The Playground runs with "no tools: no load_project, ask_question, open_items, validate_srs" (line 55), so layer 1 does not run there; its default is 2 rounds, not 3 (line 80).
- No approved list of mandatory checks for the SRS exists. "Mandatory checks" in code means technical checks on a gate card (CD-034, `lib/readiness.mjs:52`). The two layers appear only as two rows of a table in `experiments/PROTOCOL.md:95-96`.
- No Jev client exists in `lib/` or `scripts/`; plan3 section 14: "No Jev call was made. There is no key yet."
- The "fixed SRS set" is three variants of one toy product, Task Tracker Lite, not the gold standard the goal names. By the owner's standing notes (not re-checked), that folder's read-me calls itself a workshop seed set without the clients' original TORs.
Fix: make "the instrument works" stage 1: the owner confirms the known verdicts; the layer 1 list is approved and runs as code in the Playground; the srs-verifier passes its calibration; a baseline of ten runs is recorded. Only then set K4's target and the date.

**F2. The goal is all-or-nothing, and its hardest part is research with no bound.**
Quote: "The goal is **banked** when all seven are verified."
Evidence: K4 depends on things outside the plan: an OpenRouter key expiring 27 Dec and about $20 of budget (as reported to me, not verified), a $10 Playground cap (`lib/agent-playground.mjs:36`), a Jev key that does not exist, and a verifier on its writer's model ("every grader grades with its writer's model", calibration README). With a grader that fails good work a third of the time, K4 can fail with a perfect writer, and sound governance work then sits under a goal that reads "not achieved".
Fix: one goal (SRS reliability), with independent acceptance as a rule of how that work is done, reported separately. See section 7.

**F3. The plan breaks the owner's attention cap before it starts, and builds nothing that enforces the cap.**
Quote: K7, "at most 5 open decisions at any time". Count in section 10: at least 24 open on day one. No stage builds decision requests, defaults or the daily page (plan3 step 10), so K7 has no instrument either.
Fix: section 10.

## 3. Serious problems

**S1. The date contradicts the plan's own sizes.** Section 9.

**S2. Stage 1 migrates rubbish.** It ends when "every identity has one actor id" and "every open unit of platform work has a requester, a criterion naming its decider, and a link to a key result". Plan3 section 8 found 24 identities, 15 offline, and about 140 repeated queue items. The draft drops both the roster cut and the collapse of repeats, so stage 1 gives actor ids to dead identities and criteria to duplicates. It also leaves no place for work that serves no key result, such as renewing keys.

**S3. It ignores the owner's own experiment rules.** `experiments/PROTOCOL.md`: "A case invented for the test... is not grounded and does not count", and "A new prompt step, skill, hook or tool feeds the system that builds karant.ai only after a hypothesis about it is supported". K3's "Ten seeded hand-backs with a known defect" are invented cases, and stage 2 puts an unproven check on real work with no hypothesis recorded.

**S4. No baseline.** No measured rate of false "met" (16 incidents, no denominator), no SRS pass rate under two layers, no minutes per unit. Every threshold is unanchored.

**S5. K6's threshold fails by arithmetic.** Section 8.

**S6. The "one-week test" is dropped.** The foundations report (section 12) and critic C2 proposed one acceptance record, record-only, on two kinds of work, "for the price of one table". The draft replaces the smallest proposed test with the largest schema.

**S7. Independence is nominal.** Plan3: "all 14 sit in one Doppler config and each carries your full reach." Two sessions of one model family under one person's key, accepting each other's work, satisfy K1's query and prove little.

## 4. What exists for the SRS half, and the distance to K4

| Piece | Exists? | Where | State |
|---|---|---|---|
| SRS writer and verifier loop, threshold 8, 3 rounds | Yes | `lib/srs-unit-core.mjs:24-35`, `lib/loop-policy.mjs` | In production |
| Structural check of a draft (`validate_srs`) | Yes | `lib/srs-validate.mjs` | Code; not an approved layer 1 list |
| Calibration harness with a rule written first | Yes | `evals/grader-calibration/`, `lib/grader-calibration.mjs:86` | One run, $0.59; all three graders uncalibrated |
| Calibration set, SRS | Yes, small | 3 references, 3 broken twins, 3 traps | Labels seeded by a platform agent; they count only once the owner confirms them (README) |
| Block on uncalibrated graders | Record mode | `lib/grader-gate.mjs` | Logs and lets the step start |
| Playground: the SRS pair run alone, with scores, rounds and cost | Yes | `lib/agent-playground.mjs`, `docs/agent-playground.md` | No tools, no layer 1, $10 cap, DeepSeek and Haiku only |
| Experiments ledger, hypotheses, grader prompt versions | Yes | `experiments/schema.sql`, `ob experiments`, CD-070, CD-078 | Records only; `ob experiments run` is "Still to build" |
| Findings ledger; check that a lesson's cited finding exists | Yes | CD-061, `scripts/check-lesson-findings.mjs` | Kinds are "open question, platform bug, process gap, decision" (`lib/platform-schema.mjs:111`): no error types for SRS failures |
| Per-round history of real runs | No, as of 20 Dec | `evals/stop-policy/results/2026-12-20.md` | "Grade-refine loop: no per-round grades stored"; none of 8,164 model calls linked to a run |
| Jev as a judge | No | — | No key, no client |
| Gold reference for SRS | No | — | Toy product only |
| Any SRS pass rate under two layers | No | — | Nearest: 97% of gate episodes approved within three send-backs, which measures approvals, not correctness |

Honest distance: four things before the first valid reading of K4 (verdicts confirmed, layer 1 list approved and coded, verifier calibrated, a baseline run), two of them the owner's. After that K4 is a search with no known ceiling.

Two suspicions that were wrong: I expected no run instrument at all, and the Playground is most of one. I expected "8 of 10" to be the draft's invention; it is the owner's bar (20 Dec, his standing notes).

One trap: "8 of 10" already means "every criterion scores 8 out of 10" in code and prompts (`agents/specification/agent/core.md:26`). "8 of 10 runs" will be misread.

## 5. Old plan items: carried, changed, dropped

| Item (plan3 unless marked) | Status in the draft |
|---|---|
| Step 0, renew the OpenRouter key and 14 account keys | Dropped without saying; K4 depends on it |
| Step 1, check key isolation and the bus login's permissions | Changed: swallowed into "charters, licences and narrower keys"; the one-day check is gone |
| Step 2, four words into the glossary | Changed, said: stage 0, with a different and much larger word list |
| Step 3a, scheduled sweep | Carried, but moved from before the finish check to after enforcement, without saying |
| Step 3b, collapse about 140 repeats (decision 4) | Dropped without saying |
| Step 4, report lint, and experiment E2 | Dropped without saying |
| Step 5, finish check record-only, with hard checks | Carried (stage 2); now waits on stage 1's records |
| Step 6, `/version` route and after-merge live check; tripwire T5 | Dropped without saying |
| Step 7, tripwires T1, T3, T4 | Dropped without saying; stage 3 names four different tripwires |
| Tripwire T2, no finish without another's verdict | Carried as K1 |
| Step 8, report checker and its failure rules | Not mentioned; K3 still says "the finish check" |
| Step 9, enforce after 14 days | Carried, enlarged |
| Step 10, decision requests with defaults, the daily page | Dropped as a build, kept as a measurement (K7) |
| Roster cut (decision 3) | Dropped without saying |
| `wake` | Dropped; K6 detects with nobody to act |
| Experiments E1, E3 to E6 | Dropped without saying |
| E7, audit 20 confirmed items | Carried as K2 |
| Deferred items, each behind a trigger (knowledge command, lessons, wiki) | Changed without saying: stage 4 pulls knowledge forward with no trigger |
| Decision 1, organisation on every row | Decided by the draft ("cheap insurance"), not by the owner |
| Decisions 5 (Jev reading rule), 6 (defaults), 8 (merge guard) | Not mentioned; K4 and K7 depend on 5 and 6 |
| Master plan A6 (what phase agents' checks miss), D7 (database plan resets 1 Jan) | Dropped without saying |
| Foundations report: who may change a loop's target; principle record; one-week test | Dropped without saying |
| "Seed hard tasks to force escalation" | Replaced by the SRS goal, said openly |

## 6. Foundations: forced, optional, decoration

Test: could K1 to K7 be verified without it?

| Foundation | Verdict | Why |
|---|---|---|
| Judge is not doer, as a database rule on one closing path | **Forced** | It is K1 |
| Key isolation (a platform agent cannot load another's key) | **Forced** | Without it K1 is forgeable; plan3 calls it the precondition |
| Scheduled sweep | **Forced** | K6. `sweep()` already ends lost sessions, releases their work, flags stalled work and expires requests (`docs/agent-bus/schema.sql:1137-1200`); only the schedule is missing (line 441: "can be called on a schedule") |
| Findings with error types for SRS failures | **Forced** | K5 and the owner's method |
| About ten words (unit of work, take, hand-back, acceptance, evidence, instrument, verdict, key result) | **Forced** | The other hundred are not. "The goal cannot even be written down without" them is false: the owner wrote it down on 20 Dec. The vocabulary is his first priority in its own right; say that instead |
| One goal row with key results and an achievement record | Optional, cheap | `goals` and `goal_evidence` exist; no key result needs it, but it answers the brief |
| Link from every unit to a key result | Optional, risky | Only the draft's own stage 1 criterion requires it |
| Charters and licences | Optional | A server route holding a login no platform agent has passes K1 (plan3 section 4). C3: moving platform agents onto grants "is a build" |
| Actor registry across four databases | Optional | K1 needs doer and accepter in one database. C2 sized cross-database identifiers at 5 to 10 days |
| Lessons citing findings; calibration as "admission" | Optional | Half exists in CI; the second exists (`grader_calibrations`, CD-058) and is only renamed |
| Closed event vocabulary, signal rules, watches, routes | **Decoration** | K6 passes without them |
| Tripwire on a goal's slack | **Decoration** | No key result tests it; reader W1: slack is "Prose only; no code computes it" |
| Compiled lessons with stale detection | **Decoration** | No key result tests staleness |
| Context rules with receipts | **Decoration** | One step has one context; K5's check has no receipt clause |
| Loadouts | **Decoration** | One kind of work makes "computed from the kind of work" a constant; a grader's fingerprint already records what it loaded |
| Gaps and intake | **Decoration** | A failure already becomes a finding; a second entry path with a sponsor is ceremony for two platform agents |
| Typed edges, frontier, queue, push, estimates | **Decoration** | No key result reads them |

"Decoration" means for this goal, not for ever. The owner asked for no "prematurely building infrastructure that has not been validated through practical use"; these rows fail that.

## 7. One goal or two, and a better order

**The case that it is two.** Different subjects (platform agents' bus work; phase agents' documents), databases, judges and failure modes. K4 can be reached with none of the level 1 machinery, and K1 to K3 and K6 with no SRS work. Nesting adds three risks: enforcement slows the work the owner ranked first (infrastructure is "secondary to getting the ISO workflow working end-to-end"); an open-ended K4 holds the governance result hostage; SRS tuning may yield too few units to audit.

**The case that it is one.** The owner pointed at the existing plans (level 1) and ranked the ISO workflow first (level 2). Critic C3 warned that level 1 alone "can be passed by doing easy work". Real work gives the audit a real denominator. One window is cheaper than two.

**Verdict.** Two projects. The case for is good enough to run them together, not to gate them together. That is the sixth option the draft's table lacks:

**F. One goal: the SRS step reliably meets its bar. Independent acceptance is proven on the SRS work only, as a pre-registered experiment.** No separate platform backlog, no "every unit of platform work". The hypothesis, refuted-if line and judge go into `ob hypotheses new` before the first record, the form the owner's protocol recognises.

Order:

| Step | Ends when | Size |
|---|---|---|
| 0. Words and schema for the first slice only; the full design is reviewed but built stage by stage | About ten terms ruled on | Owner plus S |
| 1. Instrument and baselines | Sweep scheduled and repeats collapsed. Known verdicts confirmed, layer 1 list approved, srs-verifier calibrated, ten baseline runs recorded. One acceptance table, record-only, on SRS-work units and on merge confirmation (C2's test) | About a week |
| 2. The SRS loop, running throughout | Failures become findings with error types; one fix at a time; each change cites its finding | Continuous |
| 3. Unaccepted hand-back added to the sweep; alarm tested with nobody online | K6 | S to M |
| 4. Enforcement, only after 14 days of records and only if they show closes another party would have refused | One verb through a server route; key isolation | L |
| 5. Judge the goal; report the experiment | K4 read; hypothesis status computed | M |

Signals come before enforcement, as plan3 had them. Value in under a week: a swept queue, the first true SRS number, and a count of closes someone else would have refused.

## 8. Key results, one by one

| # | Real check? | Can be gamed by | Judge independent? | Threshold |
|---|---|---|---|---|
| K1 | Yes, for rows in the table | Work done off the record; bypass paths (`scripts/agentctl.mjs:1307` closes items by direct UPDATE); mutual passing | By identity, not by model or key | 100% is right for a rule in code |
| K2 | Yes | Flooding the sample with trivial units | Yes (the owner) | "1 in 20" has no baseline. One false in 20 leaves a 95% upper bound near 22%. A true rate of 10% still passes 39% of the time |
| K3 | Weak | Easy planted defects (the protocol's worked example hit a ceiling of 44 of 45); a checker that refuses everything scores 10 of 10 | Code, yes | A true catch rate of 70% passes 15% of the time; a true 90% fails 26%. No bound on false refusals, the failure the calibration found in graders. Build the cases from the 16 recorded incidents (CD-070) |
| K4 | Not yet (F1) | Trying configurations until one hits: five at a true 60% give a 60% chance that one "passes" | Same model as the writer | The owner's bar, but ten runs are thin: a true 80% fails a third of the time. The winner needs a fresh confirming run, and a stated number of distinct inputs: the protocol counts cases, not repeats |
| K5 | Yes, as a query | One catch-all error type; one lesson cited by everything | Code plus a sample of 5 | It checks that a citation exists, not that the change reduced that error type |
| K6 | Yes | Switching to the `dev` profile (60 seconds) | Yes | "15 minutes" equals `lost_after_seconds` 900 for `prod` (schema.sql:458). A session is lost at 15 minutes and seen at the next sweep, so "within 15 minutes" cannot pass. "Unanswered" has no stated age. Detection with no `wake` leaves nobody to act |
| K7 | No instrument | Bundling fourteen questions into one "decision"; asking in chat; splitting units so minutes per unit fall | The owner judges his own load, fairly | "Falls" has no size; nothing records his minutes |

With 20 audited units and no baseline, K2 separates "about 5%" from "above 25%" and nothing finer.

Missing key results: **cost** (a cap on model spend, and the platform agents' token cost per accepted unit; plan3 cites about 15 times the tokens for multi-agent work); **no regression** (the architecture step still accepts SRS documents that pass; `pnpm check` stays green); **false refusals** by the finish check; **delay** from hand-back to acceptance; **agreement between the graders and the owner** on a sample of real runs; and **a stop rule**.

## 9. The date

By the draft's own sizes, with nothing slipping: stage 0 (owner rulings in a week holding two key deadlines and the year end) to about 5 Jan; stage 1 to 12 Jan; record-only to 19 Jan; fourteen days of records to 2 Feb; enforcement to 9 Feb; a window in which 20 units are met under enforcement and K7 can "fall" to about 23 Feb; judging to 26 Feb. So 31 January is missed by four weeks on paper. C2 sized four of these items alone at 25 to 45 days of one platform agent's work, and the two platform agents are also each other's accepters.

My estimate for all seven as written: **15 March to 30 April 2027**, with K4 possibly not reached at all in that window; nobody can say until the baseline exists.

To hold 31 January, cut: enforcement through licences and narrower keys, the event vocabulary and signal rules, compiled lessons, context rules, loadouts, gaps and intake, the cross-database actor registry. Restate the 31 January result as: instrument repaired, baseline and at least fourteen days of acceptance records, K5 and K6 verified, K4 measured and reported truthfully. That fits.

## 10. The owner's cost

Open on day one:
- 14 vocabulary questions (O1 to O14).
- 8 decisions from plan3 section 13, of which the draft retires only number 7.
- 2 standing yes-or-no items (the `ingest_event` function; the schema change for grader prompts).
- The goal and the date.

At least 24 against a cap of 5. Then the work: confirm about nine known verdicts, approve the layer 1 list, create a Jev key, renew 15 keys, audit 20 units (K2), sample 5 (K5), judge K7, declare achievement, sample intake dispositions (O8), approve every vocabulary term (O12; 107 proposed). Plan3 promised "about two hours... eight decisions".

Staging, using plan3's own rules:
1. **Never ask naming** (plan3 section 9: "Never asked: reversible choices... naming"). O2, O3, O4, O10 and the word part of O1 take the recommendation, shown once with an undo.
2. **Batch A, five, before anything is built:** the goal's shape and date; O1 (the unit of work as the one node); O13 (what the purge may remove); queue clean-up (roster and repeats as one decision); the layer 1 list.
3. **Batch B, when enforcement is near:** O5, O14, plan3 decisions 2 and 6.
4. **Behind a trigger:** O6, O7, O8, O9, O11, O12, plan3 decisions 1, 5 and 8.

## What would make me reject this plan

Any one of: K4 kept as written with no repaired instrument and no baseline first; achievement gated on all seven with a fixed 31 January date; charters, licences and narrower keys built before fourteen days of records show a need; stage 1 run before the roster and queues are cleaned; no recorded hypothesis and no stop rule.

## 11. What I did not read

- BRIEF-1; reader notes W1 to W9 and R1 to R9, builder notes B1 to B4 (summaries only); critic C1; `foundation/REPORT.md` outside lines 440 to 520; the three published pages.
- Any database. Unverified: whether known verdicts were confirmed after 20 Dec, any calibration or Playground run recorded since, live queue counts, the money left, key expiry dates.
- `lib/intelligent-unit.mjs`, `lib/grade-refine-loop.mjs`, most of `scripts/agentctl.mjs`, org-brain-ui, the client example folder.
- The two-layer bar and the description of the client example folder come from the owner's standing notes.
- Probabilities are binomial arithmetic, done by hand.
