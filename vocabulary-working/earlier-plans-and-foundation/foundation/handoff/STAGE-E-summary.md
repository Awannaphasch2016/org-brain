# Stage E summary: the critics

Full critiques in `/home/user/org-brain-decisions/foundation/notes/E1-critic-semantics.md`, `E2-critic-schema.md`, `E3-critic-goal.md`. Below: each critic's hand-back as it arrived.

## E3 Goal and sequencing (`notes/E3-critic-goal.md`)

Verdict: two projects under one name, joined only by K5. Acceptable if recut: SRS reliability as the one goal, independent acceptance proven on that work as a pre-registered experiment, and the date set after a baseline.

Fatal:
1. K4 is not measurable today. No grader is calibrated (`evals/grader-calibration/results/2026-12-20-findings.md`). The calibration harness tests graders, not SRS runs. The Playground runs without layer 1 (`lib/agent-playground.mjs:55`). No approved list of mandatory checks, no Jev client or key, and the "fixed set" is one toy product.
2. The goal is banked only when all seven key results are verified, so an open-ended K4 can fail it for reasons unrelated to the foundations.
3. At least 24 decisions are open on day one against K7's cap of 5, and no stage builds the decision queue.

Date: the draft's own sizes give about 26 February. Critic's range for all seven: 15 March to 30 April 2027; K4 may not be reached at all.
Decoration for this goal: closed event vocabulary, signal rules, watches and routes; the slack tripwire; compiled lessons with stale detection; context rules with receipts; loadouts; gaps and intake; typed edges, queue and push. Charters, licences and the cross-database actor registry are optional. `sweep()` already handles orphaned takes; only the schedule is missing.
Best change to the order: week one = "instrument and baselines": schedule the sweep and collapse repeats; confirm known verdicts, approve the layer 1 list, recalibrate the srs-verifier, record ten baseline runs; add one record-only acceptance table. Signals before enforcement, as plan3 had them.
Dropped without saying: report lint, `/version` and the live check, the roster cut, the queue collapse, `wake`, tripwires T1 and T3 to T5, experiments E1 to E6, the one-week test.
Not read: BRIEF-1; the W, R and B notes (summaries only); C1; most of foundation/REPORT.md; any database.

## E1 Vocabulary and semantics (`notes/E1-critic-semantics.md`)

Verdict: honest about its sources (about seventy quotations opened, none misquoted; one false "absent" claim, for Stance), but not yet a base for a schema. It over-corrects against Org Brain (33 words renamed or retired, seven for no gain) and barely covers the product the goal measures.

Fatal (4):
- F1: The central rule (merge backbone 6, Stage D) lets a doer hand back and then accept its own work, because the hand-back has already ended the take ("holds no take on it" is then true of the doer).
- F2: "Judge is not doer, by identity" cannot be passed by graded SRS runs: graders are sub-agents the phase agent starts, and O9 recommends giving phase agents no identity.
- F3: Acceptance has no entry (three builders defer it to families that do not exist); refusal is listed twice with incompatible meanings.
- F4: The product layer has no vocabulary: workflow, step, round, configuration, evaluate, calibration set, error type, cost.

Serious: 12, including observation not being one row type, "basis set by the instrument" holding only in a weaker form, a re-rollable verdict, nine builder questions dropped, and a core set of 63 records and 19 projections against the claimed "about 45 and 15".
Most important dropped term: Independence (of verification), Karant CONTEXT.md line 2328, declared per axis. It is the fix for F2.
On O1-O14: O11, O12 and O13 are not real decisions; O9's recommendation is wrong until F2 is fixed; eight questions are missing.
Also: the owner's 20 Dec 2026 definitions of calibrate and evaluate (GLOSSARY.md lines 113-144) are absent from the consolidation.
Not read: most Karant entries beyond about seventy; SS Automation beyond the glossary term list and five entries; notes C2, C3, R1-R9, W1-W9.

## E2 Schema and engineering (`notes/E2-critic-schema.md`, about 3,800 words)

Verdict: the design reads the source accurately (25 of 30 citations hold), but its central security claim has nothing under it today, it is over-built (about 24 physical tables, 11 in "slice 1"), and slice 1 is not additive.

Fatal:
1. Enforcement sits in the doer's body: `ob` and `agentctl` hold the database logins and run the authorising code client-side; every platform agent's key is in one Doppler config; migrations run by themselves on a merge to `main`.
2. The key lookup to be copied takes the hash (so the hash is the credential) and uses `set search_path from current` (temporary-table shadowing; reasoned, not run).
3. Slice 1 adds a foreign key on `users`, relies on a per-statement, non-transactional, lazy migration runner, and its "useful at once" claim contradicts its own migration table.
4. The unit table is decided before C2's one-week test was run.

Theatre today: constraints 1, 7, 8, 9, and the producer side of 6. Real: 2, 5, 10, the structure of 3, and 4 for phase agents.
Minimum first slice: one record-only `acceptances` table in the platform database, written only by a server route under the owner's web sign-in, with `check (decider_ref <> doer_ref)`, attached by stable id to bus work items and obligations. Stage 1 adds one link table, `key_result_work`. No unit, take, hand-back or registry yet.
Boundary: keep the bus where it is; split its login in place; drop slice 5. The README puts both databases in one Neon project and branch.
Build or buy: no installs. Two reversals: the scheduler already exists (an Eve schedule every two minutes with a Sentry monitor, `agents/specification/agent/schedules/phase-watch.ts`); two PostgreSQL logins plus GitHub branch protection beat hand-built key-authenticated functions.
Owner's call: making constraint 1 real narrows CD-054 and CD-066 for the schema file, the acceptance route and `.github/`.
Not read: any database, role, grant or secret; E1; B and W notes beyond summaries.
