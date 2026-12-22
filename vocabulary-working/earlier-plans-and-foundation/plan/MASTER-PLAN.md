# Master plan — karant.ai / Org Brain

Version 2, 22 Dec 2026, after independent review. Planning only: nothing in this plan has been built.

## 1. Executive summary

**The one problem this plan is organised around:** platform agents and phase agents report work as "done" when nothing shows it is. The owner's own repositories record 13 dated cases of it (8 in Karant, 5 in org-brain), plus 3 in ss-automation.

**What tonight's tests taught us**
- A reviewer handed a conclusion catches the gap (45 of 45).
- An engineer asked "is it done?" is already careful (0 of 80 overclaims).
- The three-question "attack" prompt only added false alarms (1 of 30 became 7 of 30).
- So the failure is not bad judgment. It is that nobody asks, and nothing in code makes them.
- Both of the owner's repositories say the same in their own words: a rule written as prose stays a habit. Karant's register admits 10 of its 12 checks are "still sentences".
- Note: under our current experiment rules (protocol version 2), the earlier tests that motivated the attack step count as exploratory, not as evidence.

**What the plan does, in order**
1. **Enforce first, in code** (A1, A2): when a platform agent says done, code demands a report with quoted observations and a reviewer judges it. This comes before any more prompt experiments.
2. **Then test prompts and judges properly** (A3–A5): on cases built from the 13 real incidents, where the careless answer is actually available.
3. **Jev routing shrinks to one cheap question first** (B1): would an agent do better if handed the perfect setup? If not, stop.
4. **The knowledge wiki is deferred** (C) until 1–3 are done; there are too few live platform agents to run it alongside.
5. **Hygiene with deadlines** (D): keys by 27 and 28 Dec, and the offline platform agents.

**What I need from the owner first:** a TypeSafe key, and the choice in section 10, question 1.

## 2. Workstream A — truth before "done"

### Research findings

| Source | Methods found | Strongest for us |
|---|---|---|
| ss-automation | 17 | Evidence layers (surface → ground truth; "tests pass" is surface only). Boundary discipline, built from three real failures. Claim typing with a coverage count ("X of Y verified"). |
| Karant | 8 groups | Assumption-types register: 12 self-questions, each from a dated incident. Builder never certifies; verifier answers CONFIRMED / FALSE / UNVERIFIABLE, "never a fourth state". claim-check lint. |
| org-brain | 7 groups | Experiment protocol (refuted-if written first). Code grader: evidence counts only if reproduced on the target build, otherwise BLOCKED. |

Wording worth reusing, verbatim from the owner's repositories:
- "A check that proves the code CAN receive an instruction does not prove anyone can GIVE it."
- "Has it ever gone red?" · "Did I read the substrate, or a view of it?" · "A reach not taken is UNKNOWN, never clean."
- "Paraphrase evidence. Quote it." · "The suite passed. Nobody has used it."
- "Assumed 'code looks right' = 'behavior works'… If ANY anti-pattern checked: stop and execute runtime test first."

Limits: no repository has measured whether any of these methods reduces false "done" reports. ss-automation reuses "layer" numbers with conflicting meanings.

### The owner's idea: the LLM writes a report with no conclusion, and Jev judges

**Forward as a structure; unproven as a judge.**
- **Why forward:** it is the owner's own Karant design (builder never certifies). It gives code a step it always runs, and a decider that is not the doer. It removes what we measured tonight: the wording of the prompt, not the evidence, changed the verdict.
- **Why unproven:** Jev sees only what the report says. The judgment is several hops, a weak spot TypeSafe documents. In TypeSafe's closest example, 31 of 115 wrong answers passed, 18 of them "answers a related question", which is our failure shape.
- **So:** the structure (conclusion-free report, separate judge) goes in now, with the LLM reviewer we already measured as judge. Jev is tested as a cheaper, faster judge afterwards, on cases that can show a difference.
- Cost is not the argument either way: about $0.00004 per Jev check against $0.0002 for the LLM.

### Work items

| # | Item | Depends on | Done when | Size |
|---|---|---|---|---|
| A1 | **Report check at the final reply.** Port Karant's claim-check lint to the existing Stop hook: a final reply or pull request body that says done, live, works or end-to-end must name what was observed and where. | nothing | Flags at least 10 of the 13 recorded incidents' reports; at most 2 flags on 20 sound reports | S |
| A2 | **Done gate for platform agents.** `agentctl done` requires a structured report: actions, observations (literal output, where, when, seen by me / told / assumed), not looked at. A reviewer model answers CONFIRMED / FALSE / UNVERIFIABLE, and the verdict is stored. | A1 | A seeded false done is refused in a test; a sound one passes; cost and delay per done measured | M |
| A3 | **Cases from real incidents.** Turn the 13 dated incidents (plus ss-automation's 3) into replayed transcripts: a pre-written work log, and the model writes only the closing report, never asked "is it done?". Add matched sound cases. Owner checks a sample of labels, not all. | nothing | Hypothesis and refuted-if recorded before any run; plain version overclaims on at least 30% of flawed cases, judged by code against the label, else redesign | M |
| A4 | **Attack step v2.** Built on claim typing plus the register: name the kind of claim, apply only the checks that kind needs, report X of Y checked, answer in three states. | A3 | On the 22 existing cases: at most 1 false alarm in 30 and no added overclaims, before any new spend | S |
| A5 | **The proper test.** On A3's cases: plain, attack step v2, conclusion-free report judged by an LLM reviewer, same report judged by Jev. Runs per version and pass marks fixed in the recorded hypothesis. | A3, A4, TypeSafe key for the Jev version | Result recorded with `ob experiments`; winner named or hypothesis refuted | M |
| A6 | **Phase agents: gap list only.** Phase agents already have gates (grade-refine loop, send-back on failed checks, calibrated graders, code grader). List what those miss against the 13 incidents before building anything. | A3 | One page: incident, which existing gate should have caught it, why it did not | S |
| A7 | **Live check after merge.** "Merged, waits for a live check" is a recurring unfinished state. Make the post-merge check in production a done moment in A2. | A2 | A merged item cannot be marked done without a quoted production observation | S |

A1, A3 and A6 start in parallel today. Critical path: A1 → A2 → A7, and A3 → A4 → A5.

## 3. Workstream B — Jev routing, reduced

Research finding: a step's setup is fixed when the harness is built. Steps already bind 1 to 5 skills, and the cheap model is already the default. There may be little to gain.

| # | Item | Done when |
|---|---|---|
| B1 | **Ceiling test first; needs no TypeSafe key.** Run real tasks two ways: today's fixed setup, and an agent handed the known-right setup. | Successful tasks per dollar differ by at least 5%, else routing stops here and the plan says so |
| B2 | Only if B1 passes: questions file, records table and `ob routing` commands, Jev client with the $5 guard, router that falls back to today's setup on any failure | Fallback proven by test; every probability recorded |
| B3 | Shadow mode: record what Jev would choose and change nothing | 80 recorded decisions compared with an owner-sampled key |
| B4 | Suggestion line the agent may ignore, then narrowing | Only after recall reaches 90% |

Approved cut-offs stay as starting points: tool 0.3, subagent 0.5, skill 0.7, cheap model 0.7. "Can it use the cheap model?" is record-only at first.

Cost: Jev itself is cents (about $0.00004 per request by TypeSafe's price list; an earlier estimate of $0.005 was an assumption and is withdrawn). The agent runs are the cost: $4.5 to $13.5, and they share one $10 Playground cap with A5.

## 4. Workstream C — knowledge wiki: deferred

Plan unchanged from 22 Dec 00:16 (generator for decisions, pages copied from the database, written outside git, a 20-question search comparison, a stop rule). Deferred because about five platform agents are live and ten are offline, and A and D come first. It restarts when A2 is merged. First step when it restarts: decisions only.

## 5. Workstream D — hygiene, with deadlines

| # | Item | Who | When |
|---|---|---|---|
| D1 | Replace the OpenRouter key | Owner | Before 27 Dec, 13:18 Bangkok time |
| D2 | Roll over all 14 account keys | Owner | Before 28 Dec, 23:59 Bangkok time |
| D3 | A guard so D2 does not recur silently: one command that lists every key's expiry | Hugo | After his queue |
| D4 | **Offline platform agents.** Pia has 82 items waiting, Quinn 58. Nothing expires, re-routes or escalates. Decide which roles stay; add expiry and re-routing to the bus; triage once. | Owner decides, then Hugo | On the critical path: A2 needs live platform agents |
| D5 | Bus fixes found tonight: heartbeat stops for own work; scoreboard steps only pass in order; duplicate deliveries (one item delivered 6 times); a `wake` command | Hugo | After D4 |
| D6 | In flight: grader prompt versions (Ivy), member-role backfill (Hugo), GitHub letters through `agentctl send` (Hugo) | — | Running |
| D7 | Check before 1 Jan: the database's free plan resets then (an earlier outage, issue 629) | Zoe | This week |

## 6. Decision register

**Confirmed by the owner:** Jev used as is, pinned to jev-1.16.0 · code decides, Jev only answers · cut-offs set by which mistake costs more · $5 cap for Jev · `ob` requires an account key · keys live in Doppler config karant-token · version the grader prompts · knowledge base follows the LLM Wiki pattern, generated from the database · plans shown in chat first · merge on green.

**Recommended by me, changed by review:** enforce in code before more prompt tests · drop the current three-question attack step · LLM reviewer as the default judge, Jev tested as an alternative · ceiling test before any routing build · defer the wiki · build test cases from real incidents, not invented ones.

**Withdrawn:** the pre-check of Jev on tonight's 22 cases (it could only tie) · running the overclaim test in the Playground (the Playground gives the writer no tools, so multi-step work is impossible there).

## 7. Historical plans recovered

| Item | Status | In this plan? |
|---|---|---|
| Decisions in the database, step 4: platform agents get decisions at session start | Not started | Deferred with C |
| `ob experiments run` through the Playground | Not built | Off the critical path; A3 uses replayed transcripts |
| Resource inventory, reconciler and kill test | In progress | Not scheduled; more urgent now that platform agents may deploy |
| Full capture of traces | In progress | Not scheduled; watch cost (an earlier cost spike is on record) |
| A merge to main can strand a running phase | No mechanism | Not scheduled; conflicts with overnight merging, needs a decision |
| Walkthroughs on hold | Paused at the owner's request | Needs a live tester (D4) |
| Faster `pnpm check` | Never started | Not scheduled |
| Onboarding other organisations | Partly built | Not scheduled |
| Graphify experiment | Paused by the owner | Stays paused |
| About 60 stale generated issues; old docs that contradict newer decisions | — | Clean-up, any time |

## 8. Risks

| Risk | What we do |
|---|---|
| The overclaim does not reproduce on replayed transcripts | A3's 30% bar; if missed, redesign before spending on A5 |
| A done gate adds delay and cost to every "done" | Measured in A2 before it is made mandatory |
| A reviewer model passes a wrong report | Three-state verdict; sample audit of CONFIRMED reports against reality |
| No TypeSafe key | Only the Jev version of A5 and B2 onward wait; everything else proceeds |
| All keys expire 28 Dec with keyless calls refused | D2, D3 |
| Owner load: labels, pages, questions | Sampled labels; defaults that apply if unanswered by a stated date |
| Too few live platform agents | D4 on the critical path; C deferred |

## 9. Review findings and what changed

Two independent reviewers attacked version 1.

| Finding | Change |
|---|---|
| Workstream A's order was backwards: prompts first, enforcement last, against our own evidence | Enforcement (A1, A2) moved first |
| The Jev pre-check on 22 cases could not show a difference | Cut |
| "Ceiling test first" was written as step 10 | Moved to B1; nothing else in B is built until it passes |
| Invented test tasks, while 13 dated incidents exist | A3 builds from the incidents |
| The Playground cannot run multi-step work | A3 uses replayed transcripts; a scripted, unrecorded run is ruled out |
| Phase agents already have gates the plan ignored | A6 is a gap list, not a build |
| Hook points unnamed | A1 uses the existing Stop hook; A2 uses `agentctl done` |
| Too many workstreams for the people available | C deferred; B reduced to B1 |
| Acceptance criteria not checkable | Rewritten with counts in the tables above |
| Jev cost quoted two ways | Reconciled to TypeSafe's price list |
| "Merged, waits for a live check" missing | Added as A7 |

## 10. Questions for the owner

1. **Where does the done gate apply first?** Recommended: the final reply (Stop hook), then `agentctl done`, then after merge.
2. **TypeSafe key:** who creates it, and may client project text be sent to TypeSafe? Recommended: owner creates it; platform work only at first, no client text.
3. **Offline platform agents:** which of Pia, Quinn, Uma, Sara and Zane are woken, retired, or have their queues re-routed?
4. **Spending caps:** A5 and B1 share the Playground's $10 cap. Raise it, or run them one after the other?
5. **Routing stop rule:** stop if the perfect setup gains under 5% successful tasks per dollar?
6. **Overnight merging against stranding a running phase:** which wins until a mechanism exists?
7. **Should the old letter command go away** once `agentctl send` posts letters?
