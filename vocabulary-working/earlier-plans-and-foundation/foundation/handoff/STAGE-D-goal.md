# Stage D: the goal the plan is organised around (Zoe's draft, before critics)

## 1. Where the goal comes from

The owner said the goal "is pretty much in this plan, which is not yet complete" (see `OWNER-INPUTS.md`). The existing plans state it at one level: no work reported finished when nothing shows it is. Two other things the owner has said bear on it (from earlier sessions, recorded in the owner's standing notes):

- 18 Dec 2026: agent-to-agent infrastructure is "secondary to getting the ISO workflow working end-to-end". (The ISO workflow is the product: a client project's documents produced step by step by phase agents, each step graded.)
- 20 Dec 2026: the grading approach. Layer 1: mandatory checks, all must pass. Layer 2: a quality score. "Reliably" means at least 8 of 10 runs pass both layers within 3 loops; among configurations that meet the bar, the cheapest wins. The main effort goes to the SRS step (software requirements specification). The minimum standard is WeWeb+'s real client examples. Wanted: one standard per-step harness (input gate, mandatory checks, quality grader, gold reference); failures sorted into error types, each type's known fixes researched and applied one at a time.

The research adds one finding that changes the goal's shape: the plans guard a single piece of work, but Org Brain's goals connect to no work at all (reader W9), and none of the systems studied separates "tasks closed" from "goal achieved" except Karant (reader W1). So the goal needs two levels.

## 2. The goal, completed

**Level 1, how the platform works (the plans' existing goal).** No unit of the platform's own work is met unless someone other than its doer accepted it, on evidence an instrument produced.

**Level 2, what the platform works toward (new: the first goal recorded in the work graph).** The SRS step of the ISO workflow reliably meets the gold standard: at least 8 of 10 runs pass both layers within 3 loops, at the cheapest configuration that does.

**The two are one goal because the second is the hard, real work that the first is proven on.** The foundations report recommended running the platform's own changes under the rules and seeding hard tasks to force escalation. The SRS goal is better than seeded tasks: it is real, it is hard, its success is measured by instruments that already exist (graders, calibration sets), and it is what the owner said comes first.

### Why this goal forces every foundation

| Foundation | What the goal needs from it |
|---|---|
| Vocabulary | The goal cannot even be written down without key result, unit of work, take, acceptance, evidence, instrument, verdict, achievement |
| Work graph | The goal is the first goal row; each key result names its check, producer and judge; every unit of platform work serves a key result; a failure found in a calibration run is discovered work (a gap, admitted by intake) |
| Judge is not doer | Every unit is met by an acceptance from an identity holding no take on it; key results are judged by graders that did not produce the output |
| Actors and authority | The doer must be unable to write the acceptance, so platform agents need their own identities, charters, licences and keys narrower than the owner's |
| Roles and loadouts | "One standard per-step harness, each step free to add or swap its own checks" is a loadout computed from the kind of work; a grader's calibration is its admission to the judge part |
| Signals | An orphaned take, a hand-back nobody accepted, a stalled run and a goal whose slack fell below its buffer must be detected with nobody online: a scheduled sweep and tripwires |
| Knowledge | The owner's chain, literally: a failed run (raw) → a finding with an error type → a lesson compiled from findings → a change to a prompt, check or skill that cites it → the phase agent given it through a context rule → new runs → evidence that updates the lesson |
| Goal achievement against tasks closed | The goal can be banked and then declared achieved only through verified key results; all units can be met while the goal is not, and the plan must show that state honestly |

### What it does not force (said plainly)

- Plural authority and a second organisation. Only "the sovereign is data" and "organisation on every row" are built, as cheap insurance.
- Embedding search. Context selection starts as rules over declared properties of the work.
- Any external component (Windmill, Fortémi, Paperclip, mcp-roles). Nine readers recommended borrowing ideas only; a critic re-tests that.
- Steps of the ISO workflow after SRS, and the generated wiki for people.

## 3. Key results (each names its check, who produces the evidence, who judges)

| # | Key result | Check | Producer | Judge |
|---|---|---|---|---|
| K1 | Every unit of platform work met in the measuring window has an acceptance by an identity holding no take on it | A query over units, takes and acceptances; plus a planted self-acceptance that must be refused | Code | The database constraint; the owner sees the refusal once |
| K2 | False "met" among audited units is at most 1 in 20 | A random audit of 20 met units against their evidence | Platform sampler | The owner |
| K3 | Planted false hand-backs are caught: at least 9 of 10 | Ten seeded hand-backs with a known defect, run through the finish check | A platform agent that is not the checker | Code, against the known answers |
| K4 | SRS reliability: at least 8 of 10 runs pass both layers within 3 loops, at a recorded cost | The calibration harness on the fixed SRS set | Phase agent runs | Calibrated graders (code first, then Jev, then a model) |
| K5 | Every SRS failure in the window has a finding with an error type, and every prompt, check or skill change cites a lesson that cites findings | A query: failures without findings; changes without a cited lesson | Platform agents | Code; the owner samples 5 |
| K6 | Nothing waits unseen: an orphaned take and an unaccepted hand-back are each detected within 15 minutes with no platform agent online | Kill a session holding a take; leave a hand-back unanswered | Code | Code, against the clock |
| K7 | The owner's load: at most 5 open decisions at any time, and a measured number of minutes per accepted unit that falls across the window | The decision queue; time stamps | Code | The owner |

K1 to K3 and K6 prove level 1. K4 and K5 prove level 2. K7 is the cost of both. The goal is **banked** when all seven are verified and **achieved** only when the owner declares it, citing the verdicts. When achieved it leaves two **invariants** behind: SRS stays reliable (a weekly reading), and no unit is met by its doer (a standing check).

## 4. The plan as stages, each ending in something true about the goal

Sizes: S under a day, M two to three days, L about a week, for one platform agent. These are estimates, not measurements.

| Stage | Ends when (acceptance) | Foundations it establishes | Size |
|---|---|---|---|
| 0. Agree the words and the shape | The owner has ruled on the vocabulary questions; the glossary carries the agreed entries; the schema design has passed its critics | Vocabulary; schema design | You, plus S |
| 1. The goal exists as a record | The SRS goal and its seven key results are rows; every identity has one actor id; every open unit of platform work has a requester, a criterion naming its decider, and a link to a key result | Identity and bindings; goal, key result; unit of work, criterion, edge | M to L |
| 2. A unit is met only by someone else | Record-only first: take, hand-back in five headings, instrument evidence, acceptance or refusal. Then enforced: platform agents hold charters, licences and narrower keys, and the planted self-acceptance is refused (K1, K3) | Take, run, hand-back, acceptance; evidence, instrument, verdict; operation; authority, licence, acted-for record | L, then L after 14 days of records |
| 3. Nothing waits unseen | A scheduled sweep runs with nobody online; event kinds are a closed list; tripwires fire for an orphaned take, an unaccepted hand-back, a stalled run and a goal below its buffer (K6); the bus work item is split into notification and take | Event kind, watch, signal rule, tripwire, route, notification; standing loop | L |
| 4. Failures become knowledge that changes the work | SRS failures become findings with error types; lessons are compiled from them and go stale when a finding changes; each SRS change cites its lesson; the phase agent's context comes from a context rule and leaves a receipt (K5); discovered work enters as gaps through intake | Finding, compiled entry, provenance; context rule and receipt; gap, disposition; note on a unit; loadout | L |
| 5. The goal is achieved, or truthfully not | K4 judged by calibrated graders; K2 and K7 judged by the owner; the goal page shows banked, then the owner's achievement, or shows exactly which key result is not verified; two invariants are left running | Admission (calibration); achievement; invariant | M |

Stages 2 and 3 can overlap once stage 1's records exist. Stage 4's SRS work (running calibrations, sorting failures) does not wait for stages 2 and 3: it starts in stage 1 as ordinary units of work, and is what the rules are exercised on.

**Proposed date for the goal: 31 January 2027.** This is my estimate from the sizes above with two platform agents working; it is an assumption to be corrected by the owner and by the first two weeks' measured pace. A goal needs a date to be refutable.

## 5. The alternatives, compared

| Option | What it proves | Why not alone |
|---|---|---|
| A. Level 1 only (the foundation plan as it stands) | Governance on the platform's own work | Can be passed with easy work; builds no goal-to-work link; delivers nothing to the product |
| B. Level 2 only (SRS reliability) | The product's first hard step | Repeats the failure the plans were written to stop: work reported finished with nothing showing it |
| C. Both, nested (recommended) | Each level on the other | Larger; needs the stage order above to keep the first slice small |
| D. A second organisation | Plural authority | Nothing recovered models it; no customer is waiting |
| E. A self-maintaining knowledge base first | The knowledge chain | The owner already deferred the wiki; without work flowing through it there is nothing to compile |

## 6. Open points for the critics

1. Is the nested goal one goal or two projects wearing one name?
2. Is stage 2's enforcement (charters, licences, narrower keys) too large to sit second?
3. Does K4 depend on things outside this plan (grader calibration, Jev key, OpenRouter budget) that could block the goal for reasons unrelated to the foundations?
4. Is 31 January defensible?
5. Which foundations does the goal still not force, and is that acceptable?
