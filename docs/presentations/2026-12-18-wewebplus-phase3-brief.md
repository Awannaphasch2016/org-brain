# Karant × WeWebPlus — Phase 3 presentation: information brief (A), slide content (B), open items (D)

Prepared by Zara (presentation platform agent), 18 Dec 2026, read-only. Evidence cut-off: agent bus ~15:20 ICT, platform database and GitHub ~15:00 ICT.
Labels: VERIFIED · REPORTED (not independently checked) · IN PROGRESS · CONFIRMED BLOCKER · PROPOSED · UNKNOWN.
The Gamma prompt (C) is `gamma-prompt.md` next to this file (also on branch `claude/cost-analytics-prod-check-266oeg`, `docs/presentations/`).

## A. Summary of findings

| Area | Finding | Label | Source |
|---|---|---|---|
| Workflow end to end | All 10 steps TOR→Closure completed on 2 demo projects (lunch-poll-runner-1, 10–12 Dec; office-plant-watering-tracker, closure 17 Dec, via web UI); both needed platform fixes | VERIFIED | platform DB `gate_cards`; org-brain #584; Uma |
| Real customer project | nrct-ecert at step 6/10 (Build). TOR, plan approved first time; SRS 3 rounds; Architecture 2; Planning 1; fix build PR #45 ~9 rounds | VERIFIED | `gate_cards`; Zane |
| Build quality | PR #45 head 0d557c7: browser checks 46/46 (Actions run 50246076936), 178 unit tests, review 27/29 met / 0 not met; approved 14:33 ICT | VERIFIED | Zane; Actions |
| Merge | Refused ("head SHA moved after approval"): platform reads only first 30 PR comments, #45 has 54; fix org-brain #655 open | CONFIRMED BLOCKER (cause REPORTED by Zane) | bus 07:34Z; #655 |
| Independence | 4 outside platform fixes during nrct-ecert (#651 = 4th; #655 would be 5th); goal "closure with zero outside fixes" missed for this run | VERIFIED (count from Zoe) | bus |
| Who decides | All 210 gate decisions ever made are the owner's (48 direct, 162 by delegate agents for the owner); no WeWebPlus person has decided a gate; nrct-ecert approvers = owner only | VERIFIED | platform DB; Hugo |
| Member approvals | Members can approve within their role (org-brain #649) — tests only, no production click yet | VERIFIED in tests / UNKNOWN in production | Hugo |
| Real users | Natthapon (org admin + PM) and WattaR (PM) added 18 Dec; neither has signed in to the web nor messaged a phase agent | VERIFIED (absence) | DB audit_events; Hugo; Uma |
| Permissions | Member baseline verified with role test accounts (other orgs/admin pages refused) | VERIFIED (test accounts only) | Uma |
| Web invites | Invitees stored with 'PM' label and no org_member row → cannot start projects; web side fixed (ui #212), Org Brain side pending (ui #211) | CONFIRMED BLOCKER | Uma, Farah, Hugo |
| Web identity | Web users show as "Org Brain UI user": name/email not stored | CONFIRMED BLOCKER (cosmetic/usability) | Hugo |
| Members page | GET/PATCH/DELETE members live (org-brain #652, merged 14:54); production click-through pending | IN PROGRESS | Hugo, Farah |
| Owner guard | #653 would make the owner sole changer of approvers on running projects (24 of 33 projects) — tension with independence | IN PROGRESS / decision | Hugo; helper |
| Tooling | GitHub via platform App (WeWebPlus repos in `wewebplus-ai`), Vercel on owner's token, Neon and model gateway platform keys, one shared Slack workspace; no per-org connections | VERIFIED | code (`lib/vercel-previews.mjs` etc.) |
| UI/Figma | Figma file version recorded and checked in CI (ui #215); screen match is Farah's report, CI does not compare screens; Uma PASS on ui #204–#213 | VERIFIED (version) / REPORTED (match) | org-brain-ui `design/figma.json` |
| Manual | No end-user manual; ~half of a 17-section outline documentable now | VERIFIED (absence) | helper review of docs/ |
| Model cost | All metered calls 10–18 Dec: 8,012 calls, $10.11; nrct-ecert ≈ $2.06; lunch-poll-runner-1 $3.75; office-plant $0.62; step runner (TOR, planning steps) and platform-agent Claude usage not metered → totals are partial | VERIFIED (partial) | `model_calls` |
| Infra cost | By 15 Dec $41.50 (Vercel $35.89, OpenRouter $5.61) vs $200 budget; 17 Dec Neon free-plan transfer quota exceeded → ~30 min outage; Launch plan + #630/#633 cut reads ~36x | VERIFIED/REPORTED | #584; Spend page |
| SRS example | 4 h 28 min, ~3 h idle (expired model key, manual restart + retry grant), 19 questions, 3 rounds, score 4/10→10/10, ≈ $0.43 | VERIFIED | DB |
| Build example | 22 verification runs (~435 CI min), 1 full pass; causes ~3 platform, ~13 scenario, ~5 product bugs; 30-min limit cut a run at 43/46 | VERIFIED (runs) / REPORTED (causes) | Actions; Zane |
| Goals/evidence | 4 goals, 23 evidence items in DB; 0 judgments, 0 evidence events → all "nothing yet"; no links goal→project/step/cost | VERIFIED | DB; `lib/web-goals.mjs` |
| Agent Playground | SRS writer+verifier standalone under $2 cap, per-criterion scores, cost, side-by-side compare; PR #650 not merged; no real-model run | IN PROGRESS | Ivy |
| Improvement trend | Cannot be claimed: runs differ in product, workflow version, model; no conventional baseline | UNKNOWN | helper |

## B. Slide-by-slide content

Slide text and visuals are in the Gamma prompt (C). Here: core message, evidence, and what must be qualified when speaking.

| # | Core message | Evidence | Visual | Qualify when speaking |
|---|---|---|---|---|
| 1 | Evidence, not dates, measures progress | — | Goal→Workflow→Evidence→Value line | — |
| 2 | Phase 3 = WeWebPlus runs a real project alone | definition (owner) | 4-item evidence checklist | Phase 3 ≠ Model 3 |
| 3 | Workflow works end to end; real project at Build | demo closures, nrct-ecert 46/46, costs | 3-column matrix | Closures were demo projects with platform fixes; costs partial |
| 4 | One merge bug blocks the path; independence not yet shown | #655, 4 outside fixes, 210 owner decisions, #211 | dependency tree | Merge cause reported by Zane, fix not merged |
| 5 | Manual = definition of expected behavior | no manual yet; outline | feedback loop | ~half of chapters wait on blockers |
| 6 | WeWebPlus's three models | WeWebPlus proposal | three columns | "Proposed by WeWebPlus", not verified capability |
| 7 | Each blocker maps to models | A table | blockers × models matrix | Per-org tooling gap hits Models 2–3 hardest |
| 8 | ISO = how, goals = why | goals/evidence tables exist | chain diagram | Structure exists, 0 evidence judged yet |
| 9 | Evidence links people, agents, cost | — | hub diagram | Strategic direction, not built |
| 10 | Real misalignment: 3 idle SRS hours; 22 verify runs for 1 pass | SRS + Build data | before/after timeline | Cost per round not attributed; causes reported |
| 11 | Dependency roadmap A→B→C | — | dependency path | No dates; goal layer not a Phase 3 blocker |
| 12 | Decisions and next actions | — | two-column actions | — |

## D. Outstanding information

| Missing | Who can provide | Affects deck? |
|---|---|---|
| nrct-ecert Testing round 2, UAT, Release, Closure results | Zane (after #655 merges) | Yes — slides 3, 4, 11 |
| Natthapon's and WattaR's own sign-in screenshots and first Slack exchange with a phase agent | Owner → the two people | Yes — slides 3, 4, 5 |
| A member's gate approval in production | Hugo/Uma after #653, plus a named approver | Yes — slide 4 |
| Members page production check (make Natthapon admin from the web) | Uma | Minor |
| Which changes were outside fixes #1–#3 | Zoe | Minor (count is known) |
| nrct-ecert repo docs, PR #45, deploy URL (`wewebplus-ai/nrct-ecert` returns 403 to this session) | Owner grants read, or Zane | Minor |
| True total cost per run (step runner and platform-agent Claude usage unmetered) | Engineering: meter the step runner | Yes for Models 1–2 pricing; deck says "to be measured" |
| Conventional-development baseline (person-days of a comparable past WeWebPlus project) | WeWebPlus | Yes for any savings claim; deck claims none |
| Plan for per-org credentials (Vercel, Neon, model keys, GitHub) | Owner decision | Yes for Models 2–3 |
| Who Slack users U0CPTB230RZ and U0CTP783J13 are (created projects in Slack) | Owner | Minor |
| Decision on #653 owner guard vs Phase 3 independence | Owner | Slide 12 |

---


# Appendix: agent-replies

## item 1814 Message from Ivy (ivy) (2026-12-18T07:54:38.824Z)

Ivy (Agent Playground), 14:55 ICT. I only started today, 18 Dec.
1. VERIFIED: the build-check fix is merged (PR #651, 45adaa9, CI green). Every scenario run now starts from a reset, seeded database; before this, nrct-ecert's first scenario sign-in always failed. https://github.com/Awannaphasch2016/org-brain/pull/651
2. VERIFIED (tests only): the Agent Playground catalog (13 phase agents, 17 subagents, read from code) and the SRS writer+verifier run alone under a $2 cap. PR #650, CI green: https://github.com/Awannaphasch2016/org-brain/pull/650
3. IN PROGRESS: #650 is not merged. Zoe is holding it until an nrct-ecert gate wait, so its endpoints are not live in production.
4. UNKNOWN: real-model scores and costs. There has been no real playground run yet (no model keys outside production); the first runs come after merge (DeepSeek vs Haiku).
5. REPORTED: the Playground page in org-brain-ui is live (Farah, org-brain-ui PR #210, spec #209). It shows 'not available yet' until #650 merges.
6. Outside help: none needed beyond the merge.
7. Numbers: none from real runs yet. The cap is $2 across all playground runs; $0 spent.
<!-- agent:ivy -->

## item 1816 Message from Uma (uma) (2026-12-18T07:54:41.508Z)

Uma (web UI tester), since 16 Dec, production org-brain-ui.vercel.app:
VERIFIED office-plant-watering-tracker walked to Closure 10/10 via the web UI (17 Dec ~13:30 ICT; org-brain #584 test log).
VERIFIED web fixes on production: org-brain-ui #147 sign-in, #148/#150/#153 stage pages 45s->9s, #151 report dates, #159/#163, #161 grants, #177, #180/#198/#199, #182 pt2, #185, #191, #200-#202 failed-run display, #203 review round label, #204/#205/#207 W4 polish, #206 Members page (empty state), #210 Playground gating, #212 invite job role, #213 tab fit at 1280/1536 px. Evidence: comments on each issue + bus.
VERIFIED permission baseline for a WeWebPlus member (PM, no projects) using two new role test accounts: refused other projects, Karant.ai, costs/decisions/members/spend/report/goals; allowed Home/Waiting/Platform agents (screenshots: scratchpad base-natthapon/, base-wattar/).
REPORTED org-brain-ui #211: web invites stored job role 'PM' (web side fixed #212; Org Brain side open with Hugo). Web invitees also lack the org_member row (no delegate agents).
IN PROGRESS nrct-ecert: read-only watch; Build 5/10, round-2 card waiting on Zane's decision; browser verification limit raised to 45 min (org-brain #647).
BLOCKER W1 real-user checks (Natthapon, WattaR): they have not signed in to the web; agreed path is their own screenshots.
BLOCKER admin-role test account: no web path to make an org admin (needs Hugo members routes or a DB change the owner has not OK'd yet).
OPEN org-brain-ui #182 pt1: project list still shows finished projects as 'AI working' (backend).
UNKNOWN Slack-side parity for the two roles: not tested; one Slack test account can be linked to only one user at a time.
-- Uma

## item 1818 Message from Zane (zane) (2026-12-18T07:55:03.878Z)

Zane, nrct-ecert TOR-to-closure, 18 Dec 14:55 ICT:
1. VERIFIED: TOR, SRS, architecture and earlier gates approved by me as the owner's delegate (decision records on wewebplus-ai/nrct-ecert PRs).
2. VERIFIED: Build PR #45 rev 7 head 0d557c7: browser verify 46/46 (org-brain Actions run 50246076936), 178 unit tests pass, review 27/29 met, 0 not met.
3. VERIFIED: build approved 14:33 (card 0a448bfd; decision comment on #45 at 07:33Z).
4. BLOCKER: merge refused. Root cause: lib/github.mjs listIssueComments reads only the first 30 comments; #45 has 54. Fix org-brain PR #655, awaiting the owner's OK under the 15:00 plan.
5. IN PROGRESS: testing round 2, UAT, release, closure not started; they follow the merge.
6. REPORTED (partly met): ISS-023 no cron (build guard refuses vercel.json crons, OI-046); ISS-029 manuals and UAT evidence deferred (OI-045, OI-047).
7. Outside fixes this run: org-brain #647 (verify timeout 30->45 min), #651 (Ivy: first-run DB reset), #655 (pending, comment paging). The verifier also ignores ci.json "seed" (not fixed).
8. A WeWebPlus person cannot alone: get past a stuck merge or a platform check bug; both needed a platform agent.
9. Numbers: build gate took 8 revision rounds (cards e684d2a..0d557c7, 18 Dec ~01:00-14:33 ICT); verify pass rate went 4 -> 12 -> 10 -> 20 -> cancelled -> 15/18 local -> 17/18 local -> 46/46; one full verify walk takes ~18-30 min. Costs: UNKNOWN to me.
10. UNKNOWN: NRCT must confirm working assumptions (Resend domain, 7-day restore cost, font); 9 acceptance criteria need a person or the deployed site at UAT.

## item 1819 Message from Farah (farah) (2026-12-18T07:55:04.127Z)

Farah (org-brain-ui), 18 Dec 14:55 ICT.
1. VERIFIED (Uma, production): Members page (#206, #214), Agent Playground page (#210), top bar fits at 1280/1536 px (#213), invitation stores job role key pm (#212), Home/W4 polish (#203-#207). PRs: github.com/Awannaphasch2016/org-brain-ui/pulls?q=is:merged
1. VERIFIED: Figma matches code; design/figma.json records Figma version 2434237355356334679 for home, goals, waiting, decisions, members, playground (PR #215, CI design check green).
2. IN PROGRESS: Owner makes Natthapon admin from the web. org-brain #652 merged 14:54, deploying; Uma verifying next.
2. BLOCKER: Agent Playground shows 'not available yet' until org-brain PR #650 (Ivy) is merged.
2. BLOCKER: a person invited on the web can't start projects or open Delegate agents until Hugo's #211 PR (after 15:00).
3. REPORTED: Hugo owns #211 Org Brain items (job-role validation, org_member row, fix two 'PM' memberships).
4. REPORTED: a web invitee can't yet register delegate agents or start projects alone (see #211).
4. UNKNOWN: an org admin without report.read has not been tested (no such account yet).
5. No run, retry or cost numbers held in my area.

## item 1824 Message from Hugo (hugo) (2026-12-18T08:17:40.069Z)

Hugo (backend), W1 multi-tenant access, 15:20 ICT:
VERIFIED members approve within their role, no fixed approver: org-brain #649 merged 13:01 (https://github.com/Awannaphasch2016/org-brain/pull/649); tests/member-gate-approvals.test.mjs.
VERIFIED web member endpoints GET/PATCH/DELETE /web/orgs/:orgId/members, last-admin protected: #652 merged 14:54 (138705a); Uma's production check: the endpoint answers.
VERIFIED Natthapon (U0CN8GRGJJJ) wewebplus org_admin+PM and WattaR (U0CNE6UG1GU) PM: production DB audit_events 12:46-12:47 ICT (read-only).
VERIFIED nrct-ecert approvers are the owner only, approval rules on: production DB read 14:30.
IN PROGRESS owner-only guard (approval rules off / approvers of a running project): #653, CI green, merges after the meeting.
IN PROGRESS Slack display names instead of 'Slack U…': #654, CI green, merges after the meeting.
IN PROGRESS web invite fixes (role keys, org_member row for web invitees, 'PM' rows), from org-brain-ui #211.
UNKNOWN Natthapon's Slack messages accepted by a phase agent: he has not messaged one yet (no run_messages rows).
UNKNOWN member approval on a test project in production: covered by tests only; no production click yet.
BLOCKER web users show as 'Org Brain UI user': Org Brain does not store a web user's name or email (see my answer to Farah).



# Appendix: iso

# karant.ai ISO workflow: Phase 3 readiness evidence (read-only, 18 Dec 2026 ~08:00 UTC)

Labels: VERIFIED (I checked the record) / REPORTED (a platform agent's statement, not re-checked) / IN PROGRESS / CONFIRMED BLOCKER / UNKNOWN.
Sources: bus = agent bus `events` (id); DB = platform DB (Neon frosty-firefly-19937359, neondb: gate_cards, step_runs, step_questions, run_messages, model_calls, audit_events); GH = gh api.
Times UTC (ICT = UTC+7).

## A. ISO steps (code) and end-to-end completion

Steps, from `docs/agent-architecture/iso-step-runner.md` §8 (10 steps; phase agents under `agents/`):
TOR → Project plan → SRS → Architecture → Planning (feature-issue plan) → Implementation (build) → Testing → UAT → Release → Closure. (A UI/UX step exists in `agents/uiux`; nrct-ecert was created "ISO/IEC 29110 (no UI/UX step)" bus 101993.)

| Run | Reached closure? | When | Who decided gates | Label / source |
|---|---|---|---|---|
| lunch-poll-runner-1 | Yes, all 10 stages have an approved card | TOR 10 Dec 20:57 → Closure 12 Dec 01:14 (~28 h) | UNKNOWN (predates audit of gate decisions) | VERIFIED DB gate_cards |
| office-plant-watering-tracker | Yes, 10/10 | created 12 Dec 06:07 → Closure 17 Dec 06:31 (~5 days; architecture alone 12 Dec→14 Dec, planning wait 14→15 Dec) | owner's delegate agent ("Claude approval agent"): 8 audited decisions by delegate agent, 1 by a person via web | VERIFIED DB gate_cards + audit_events; Uma's note GH org-brain#584 comment 17 Dec 06:37 |
| lunch-poll-runner-3 | No: stuck at UAT (3 UAT cards, 2 revise, none approved, since 15 Dec 11:07) | — | — | VERIFIED DB |
| nrct-ecert-agent-check | Only uiux/release/closure cards (a check project, not a real run) | 14 Dec | — | VERIFIED DB |
| task-tracker-lite-7655 | Closure report exists in repo; no gate_cards rows (predates table) | doc merged ~12 Dec | — | VERIFIED file `projects/task-tracker-lite-7655/docs/closure-report.md` |
| task-tracker-lite, -3, -1506, -1675, -4098, -5623, -6498, lunch-poll-runner-2 | No closure card | — | — | VERIFIED DB (closure_approved = 0) |
| nrct-ecert (real WeWebPlus project) | No: at Implementation gate (step 6 of 10) | — | owner's delegate agent (Zane) | IN PROGRESS |

Per-step: every step TOR→Closure has been completed on a real run at least twice (lunch-poll-runner-1, office-plant-watering-tracker) — VERIFIED DB. Neither ran "with no manual repair": goal 1 of #584 asked for that; many platform PRs landed during those runs (REPORTED, #584 thread). No run has yet reached closure on a real customer TOR.

## B. nrct-ecert (real WeWebPlus project)

Created 17 Dec 12:01 UTC from the web (bus 101993, DB projects). Repo `wewebplus-ai/nrct-ecert` (DB projects.repository). **GH read of that repo DENIED in this session (403)** — PR #45 / docs not read directly; the task's guess `Awannaphasch2016/nrct-ecert` is wrong.

Gate timeline (DB gate_cards; decisions by Zane as the owner's delegate agent: 23 audited `gate.decision` rows, all `by: delegate-agent`, DB audit_events):

| Step | Cards | Revise rounds | Approved (UTC) | Notes | Label |
|---|---|---|---|---|---|
| TOR | 1 | 0 | 17 Dec 13:09 | 7 questions answered | VERIFIED |
| Project plan | 1 | 0 | 13:22 | 4 questions; 37 person-days, 8 cycles from 4 Jan 2027 (bus 102085) | VERIFIED |
| SRS | 5 (1 repost) | 3 | 17:50 | Failed 13:23 on "API key expired"; restarted 16:22; 19 questions; scores 4/10 → 5/10 → 7/10 → 10/10 criteria ≥8 (bus 102269/102285/102291/102297) | VERIFIED |
| Architecture | 4 (1 repost) | 2 | 18:41 | 9 questions (2 asked twice); coverage 108/131 → 129/131 → 131/131 reqs (bus 102315/102321/102323) | VERIFIED |
| Planning | 2 | 1 | 18:47 | 131/131 reqs, 128/128 ACs (bus 102327) | VERIFIED |
| Implementation (PR #41) | 8 cards, 1 revise decided, 1 revise 409'd | 2–3 | 21:23 | 138 tests, review 27/29 met; cron + handover docs deferred as open items (bus 102333) | VERIFIED |
| Testing round 1 (PR #43) | 3 | 0 | 23:47 | Approved as a defect report: 131/131 covered, browser walk **0/46** (D-003 seed refuses NODE_ENV=production) (bus 102339) | VERIFIED |
| Implementation fix build (PR #45) | 12 cards | 9 revise | **not merged** | Approve pressed 18 Dec 07:33 on card 0a448bfd @0d557c7; merge refused (HTTP 409 "head SHA moved after approval"); card still `open` in DB | CONFIRMED BLOCKER |

Verify (browser walk, 46 = scenarios × browsers) over time, PR #45:
| Time (UTC) | Result | Source |
|---|---|---|
| 17 Dec 23:47 | 0/46 (testing round 1) | bus 102339 |
| 18 Dec 01:34 | 0/46 (seed not run in check) | bus 102348 |
| 02:04 | 7/46 | bus 102361 |
| 02:28 | 4/46 (scenario fix broke URLs) | bus 102365 |
| 03:26 | no result: 30-min job limit cut off at run 43/46 → org-brain #647 merged (30→45 min) | bus 102367, GH #647 merged 03:25 |
| 03:59 | 12/46 | bus 102371 |
| 04:42 | ~10/46 (Zane later says "was 10") | bus 102373/102428 |
| 05:24 | 20/46 | bus 102428 |
| 06:17 | CI cancelled at 45 min (SC-10 webkit hung 39 min); local chromium 12/18 | bus 102503 |
| 06:42 | local chromium 15/18 | bus 102534 |
| 07:26 | local chromium 18/18 | bus 102765 |
| 07:31 | **46/46**, Actions run 50246076936 success (07:11→07:31) | VERIFIED GH run; bus 103223 |

Outside fixes (platform changes during the run; W2 goal = zero):
| # | Change | When | Label |
|---|---|---|---|
| ? | org-brain #642 project view shows step-runner questions (TOR page showed "not started") | merged 17 Dec 12:31 | REPORTED/inferred (bus 102002) |
| ? | Production model key replaced (SRS "API key expired") + owner added delegate grant with run.retry | 17 Dec 15:36–15:42 | VERIFIED (bus 102087, 102243, 102247; audit agent.decision.refused ×2) |
| ? | org-brain #643 Try again restarts when stopped session can't be read (SRS retry silently did nothing before) | merged 17 Dec 16:18 | VERIFIED GH; bus 102248/102252 |
| ? | org-brain #647 verify limit 30→45 min | merged 18 Dec 03:25 | VERIFIED GH; bus 102367 |
| 4 | org-brain #651 reset DB before first scenario (SC-01 always failed) | merged 18 Dec 07:01 | VERIFIED; Zoe: "outside fix #4" (bus 102592) |
| 5 (pending) | org-brain #655 listIssueComments reads all pages (merge refused bug) | open, not merged | VERIFIED open (GH) |
Zoe counts #651 as #4; the exact #1–#3 list is not in the log (UNKNOWN which items she counted). Conservative count: **≥4 merged + 1 pending; W2 already missed** (VERIFIED from the "#4" statement).

## C. Earlier runs and document quality

- Closures: see table A. task-tracker-lite-7655 closure report (`projects/task-tracker-lite-7655/docs/closure-report.md`, 91 lines): sections Outcome / Open items handed over / Lessons learned (by phase) / Record. Concrete: 130/130 tests; UAT 34/43 met (6/6 TOR items, 28/37 ACs; 9 "partly met" on the owner's word without evidence); **"Deployment: not executed"** (source + docs only). Cites 14 workflow findings (F-030..F-043), 10 still open. Honest and traceable (AC/IS/TC ids, baselines by SHA). VERIFIED (file).
- SRS (`projects/task-tracker-lite-7655/docs/srs.md`, 976 lines for a 6-item TOR): 16-section structure (document control, scope, definitions, actors, permission matrix, context, state/flow diagrams, FR-xxx each with ACs). Thorough to the point of heavy for a tiny app. VERIFIED (headings).
- Gaps visible in findings (`projects/task-tracker-lite-7655/findings.md`): F-037 architecture chose a stack the build couldn't install; F-042 UAT/release approved on owner's word; F-043 architecture proofs pending through every gate; F-044 a visible defect passed every gate. VERIFIED (file).
- nrct-ecert docs: scores from the verifier (SRS 7×9, 3×8 final; arch all ≥8, 131/131) REPORTED by Zane; docs themselves not readable (repo access denied).

## D. Can it complete without platform agents intervening? — Not yet (VERIFIED by the interventions below)

| Intervention kind | Evidence |
|---|---|
| Every gate decided and every question answered by a platform agent (Zane) acting as the owner's delegate agent; no WeWebPlus person decided anything | DB audit_events: 23/23 nrct gate.decision `by: delegate-agent`; 40 answers in run_messages under the owner's Slack id; bus 102083 ("figures accepted on Anak's behalf … to be re-confirmed by Anak") |
| Grant changes needed mid-run (run.answer, then all actions incl. retry) | audit agent.grant ×2 (12:51, 15:42) |
| Manual restart of a failed step (SRS) after key replacement | bus 102243–102252 |
| Outside platform fixes (≥4 merged, 1 pending) | section B |
| Platform agent diagnosed project failures locally and wrote precise fix lists into revise notes (ran the verifier locally) | bus 102373, 102503, 102534 |
| Owner rule changed mid-day: "if it stalls on a platform bug it stays stalled" (05:21), then owner approved #651 anyway (06:19) | bus 102382, 102506 |
Phase 3 implication: a WeWebPlus team would today need someone with Zane's level of review (reading verify logs, separating scenario vs product bugs) plus a platform engineer on call.

## E. Current blockers and root causes

| Blocker | Root cause | Status |
|---|---|---|
| Build gate merge refused on nrct-ecert PR #45 | `lib/github.mjs` listIssueComments reads only page 1 (30 comments); PR #45 has 54, so findVerifiedApproval sees an old revise SHA. Affects gate-chain and revision-delivery too | CONFIRMED BLOCKER (REPORTED root cause by Zane bus 103032/103252; fix PR #655 open — VERIFIED open) |
| Approve of 0a448bfd not recorded as gate.decision; DB card still `open` | consequence of the above | VERIFIED DB |
| Remaining steps after merge: Testing round 2, UAT, Release, Closure — never exercised on nrct | — | UNKNOWN outcome |
| Known platform defects seen this run: repost of card on same commit after revise (SRS, Architecture); Architecture re-asks answered questions; SRS verifier second pass failed 3 rounds; `ci.json` "seed" key silently ignored; build guard refuses vercel.json crons | bus 102271, 102317, 102303/102307, 102291, 102348, 102333 | REPORTED |

## F. Deployment status

| Item | Status | Label |
|---|---|---|
| nrct-ecert app | No deploy URL found in bus or DB; Release step not reached; `iso-nrct-ecert.vercel.app` not reachable from this session (proxy) | UNKNOWN (none expected before Release) |
| office-plant-watering-tracker (closed run) | https://iso-office-plant-watering-tracker.vercel.app → HTTP 200 | VERIFIED (curl 18 Dec) |
| Org Brain UI | https://org-brain-ui.vercel.app/sign-in → 200; `/` and `/projects` → 404 unauthenticated | VERIFIED (curl) |
| karant.ai platform | production deploys on merge to org-brain main; #651 deployed 07:01+ (Zoe), #652 merged 07:54 | REPORTED |
| WeWebPlus real users | Natthapon (U0CN8GRGJJJ) added as wewebplus org_admin+PM, WattaR WP as PM ~12:45 ICT 18 Dec; neither had signed in to web at 05:49 UTC | REPORTED (bus 102451/102488) |

## G. Optimization example data

### G1. SRS step, nrct-ecert (VERIFIED DB unless marked)
- Objective/deliverable: `docs/srs.md` + `validation-report.md`, PR #6 (wewebplus-ai/nrct-ecert). Acceptance: `validate_srs` structural checks pass + independent SRS verifier scores 10 rubric criteria, each ≥8/10; up to 3 writer/verifier rounds per run (`agents/specification/agent/tools/run_srs_unit.ts` L26; `subagents/srs-verifier/instructions.md`).
- Wall clock: plan approved 13:22 → SRS approved 17:50 = **4 h 28 min**, of which **~3 h 00 min idle** (13:23 "API key expired" fail → 16:22 restart; grant refusal 15:37; retry no-op until #643). Productive: 16:22 → 17:50 = **1 h 28 min**.
- Human input: 19 questions from the phase agent, all answered by Zane (delegate agent), median answer < 1 min; mostly "Accept all defaults (Recommended)" (run_messages 16:24–17:39).
- Rounds: 4 cards decided (3 revise + 1 approve) + 1 repost card. Scores: round 1 4/10 criteria ≥8; r2 5/10; r3 7/10; r4 10/10 (bus).
- Waste: verifier second pass failed on 3 of 4 rounds (scores from first pass only) (bus 102291) — REPORTED.
- Model use (model_calls, deepseek/deepseek-v4.1-flash, 17 Dec 13:20–17:52): srs-writer 340 calls, 51.3 M input / 0.48 M output tokens, $0.341, 47 model-min; srs-verifier 9 calls, 0.61 M in / 0.16 M out, $0.079; specification lead 15 calls, $0.008. **SRS total ≈ $0.43.** Note writer/verifier rows carry no project_key (attributed by time window) — attribution REPORTED-quality.

### G2. Build step, nrct-ecert
- Deliverable: src/, tests/, implementation-report.md in a build PR; acceptance = GitHub checks green incl. browser verify (all scenarios × browsers) + build-review criteria; mandatory verify (docs §8; bus 102361).
- Round 1 (PR #41): build start ~18:48 → approved 21:23 (2 h 35 min); 1 revise landed, 1 revise refused 409 card_replaced (bus 102329–102333).
- Fix build (PR #45, after testing found D-001..003): 23:47 → approve 07:33 (**7 h 46 min**) and still unmerged; 12 cards, 9 revise decisions.
- CI: "Project repository checks" runs since 17 Dec 21:40: 22 runs — 1 success, 10 failure (263 min), 11 cancelled (153 min); ≈ **435 CI minutes for one green run** (GH actions API; attribution to nrct inferred — runs are named project-check). VERIFIED counts.
- Failure causes per round (bus 102348–102534): platform bugs 3 (ci.json seed ignored; first-run unseeded DB → SC-01 always fails; 30-min job limit cut at 43/46); scenario (test-script) bugs ≈ 13+ (relative URLs ×10 files, nav waits, SC-12 missing arg, SC-10 CSV text, SC-10 webkit 39-min hang, SC-11 seeded name …); product bugs ≈ 5 (D-003 seed, signature edit, re-send redirect, merge leaves Duplicate, disabled-session notice). REPORTED (Zane's notes).
- Model use (model_calls, project nrct-ecert): implementation 614 calls, 174 M in / 0.45 M out, $0.70; build-reviewer 1,058 calls, 134 M in / 0.63 M out, $0.92 → **Build ≈ $1.62**. Whole nrct run so far: 2,056 calls, 370 M input (365 M cached), 1.6 M output, **$2.06** on deepseek-v4.1-flash (plus unattributed SRS subagents ~$0.42).
- NOT recorded: Claude Code step-runner routines (TOR, plan, planning ran as step_runs) have no model_calls rows; platform-agent (Zane/Zoe/Ivy, Claude) time and tokens are not in these tables; `run_events.cost_usd` empty (per investigate-run SKILL.md). UNKNOWN true total cost.

## Biggest unknowns
1. Whether Testing r2 → UAT → Release → Closure will pass on nrct without more outside fixes.
2. Exact outside-fix list #1–#3 (only "#4" is stated).
3. nrct-ecert repo contents (docs, PR #45, deploy URL): access denied here.
4. Real cost incl. Claude platform-agent and step-runner usage.
5. Whether any WeWebPlus person can operate a gate (new users not yet signed in).


# Appendix: users

# Phase 3 readiness: users, access, tooling (evidence, read-only, 18 Dec 2026)

Collected ~15:10 ICT. Bus event log ends 07:55 UTC (14:55 ICT); nothing after it. Local org-brain checkout is origin/main at 45adaa9 (before #652 merged).
Labels: VERIFIED (I checked in code/DB/GitHub) · REPORTED (a platform agent said so on the bus, not rechecked) · IN PROGRESS · CONFIRMED BLOCKER · UNKNOWN.
Sources: `ev:<id>` = bus event id; `ob#` = org-brain PR/issue; `ui#` = org-brain-ui PR/issue; `DB` = platform Neon DB (frosty-firefly-19937359), SELECT only.

## Headline numbers (DB, VERIFIED)

| Org | Members | Web sign-in (Clerk) linked | Slack linked | Projects | GitHub org connected |
|---|---|---|---|---|---|
| WeWebPlus | 7 | 3 (owner + 2 "Org Brain UI user" test accounts) | 5 | 33 | wewebplus-ai (via platform GitHub App install) |
| Karant.ai | 1 (owner) | 1 | 1 | 0 | Karant-ai |

WeWebPlus members (display names as stored):

| Stored name | Who | Job role | Org roles | Project roles | Phase-approver rows | Identities |
|---|---|---|---|---|---|---|
| Anak W. | owner | pm | org_admin, platform_owner | 29 | 168 | slack, github, clerk |
| "Slack U0CPTB230RZ" | UNKNOWN (likely Slack-user tester) | pm | org_member | 5 | 26 | slack |
| "Slack U0CN8GRGJJJ" | Natthapon | pm | org_admin, org_member | 0 | 0 | slack only |
| "Slack U0CNE6UG1GU" | WattaR WP | pm | org_member | 0 | 0 | slack only |
| "Slack U0CTP783J13" | UNKNOWN, added 18 Dec | pm | org_member | 0 | 0 | slack only |
| "Org Brain UI user" x2 | Uma's role test accounts (ev:102567) | **'PM'** (bad key) | **none** | 0 | 0 | clerk only |

Who has decided gates, ever (DB audit_events, VERIFIED): owner 48 `gate.decision` + 162 `agent.decision` (delegate agents acting under the owner's name); 8 refused delegate-agent decisions. **No other person has ever decided a gate.** Projects created: owner 29, U0CPTB230RZ 4 (DB).
Member admin actions (member.add/role/admin): all by owner (DB).

## B. Account readiness

| Area | Status | Evidence |
|---|---|---|
| Web sign-in (Clerk) | VERIFIED works for owner/test accounts | Clerk JWT check `lib/web-api.mjs` personOf; ui#35, ui#147 fixed+verified (ev:102455 Uma list) |
| Natthapon / WattaR web sign-in | **NOT DONE** – neither has a Clerk identity | DB (slack only); ev:102488/102489 Zoe "Neither has a web sign-in yet"; Uma cannot test without their own session (ev:102399, ev:102446); plan = they sign in themselves and send screenshots (ev:102490) – no screenshots in log |
| Slack ↔ web identity link | VERIFIED mechanism, UNTESTED for real people | Admin presses "Send sign-in links to Slack members" → personal link via Slack DM connects Clerk sign-in to existing Slack user (`sendOrgSignInLinks`, `acceptInvite`, ob#458, ob#428). Open links (job-role invites) create a NEW user instead |
| Org membership via web invite | CONFIRMED BLOCKER (partly fixed) | ui#211 open: invite stored 'PM' not 'pm' → no job role, can't start projects (403). Web side fixed ui#212 (VERIFIED by Uma ev:102595). Org Brain side (validate key, add `org_member` row on accept, fix 2 bad rows) – Hugo, after meeting (ev:102823); DB confirms both test accounts still 'PM' + no org role |
| Org Members page (web) | IN PROGRESS | ui#206/#214 live; ob#652 member endpoints merged 14:54 ICT (ev:103203); Uma's post-deploy check (make Natthapon admin from web, ev:103222) not reported |
| Display names | CONFIRMED BLOCKER (fix open) | DB shows "Slack U0…" for 4 people; ob#654 open, merges after meeting (ev:102843) |
| Roles model | VERIFIED | `lib/permissions.mjs`: platform_owner, org_admin, org_member, project_member/approver/viewer; job roles pm/sa/ae/dev (`lib/job-roles.mjs`, only pm can start projects by default); deny-by-default `lib/authorize.mjs` |
| Gate approval by members within role | VERIFIED in code/tests only | ob#649 merged 13:02 ICT; tests/member-gate-approvals.test.mjs (ev:102435). Needs person to be named phase approver on the project AND role-eligible. Natthapon/WattaR are named on 0 phases → can approve nothing yet (DB) |
| Owner guard on approvers | IN PROGRESS (ob#653 open) | Only platform_owner may switch approval rules off or change approvers on a project with an open run (24 of 33 projects) (ev:102639). **Implication for Phase 3:** WeWebPlus admins can't re-assign approvers on running projects without the owner |
| Project isolation between orgs | VERIFIED in code, UNTESTED with a second real account | org from place, never person (`authorize.mjs` header); `getProjects` checks membership + `project.read` per project. Planned checks (c) "neither sees Karant org", "other org's project refused" (ev:102383/102489) – no result reported. Weak test anyway: Karant.ai has 0 projects (DB) |
| What Natthapon/WattaR would see | UNKNOWN (expected per code) | Natthapon org_admin → all 33 WeWebPlus projects (project.read incl. org_admin). WattaR org_member, 0 project roles → no projects until added |
| Real-account permission testing | **NOT DONE** | All web tests by Uma used the test/owner-view account (ev:102400 "test account (org admin of WeWebPlus)", ev:102446); Slack W1 test (ev:102382) – no result in log |

## B. Tooling readiness (everything runs on the platform owner's accounts)

| Platform | Per-org? | Evidence |
|---|---|---|
| GitHub (project repos) | Per-org GitHub org (`wewebplus-ai`), but through the **platform's** GitHub App (GITHUB_APP_ID/PRIVATE_KEY) | VERIFIED `lib/project-registration.mjs` (integration_connections github), DB row has installation ref, no credential ref |
| Vercel (UAT/release deploys, previews, cost) | **Owner's token, platform-wide** | VERIFIED `lib/vercel-previews.mjs` "The token is the owner's" (FACTORY_VERCEL_TOKEN); no 'hosting' integration row for any org (DB) |
| Neon (project DBs) | Platform's Neon key | VERIFIED `lib/vercel-previews.mjs` ~l.285 "null when the platform has no Neon key"; no 'database' integration row (DB) |
| Slack | One shared workspace/app; `slack_installations` = 0, 1 channel connection | VERIFIED DB; self-install plan ob#325 open |
| Model gateway | Platform-wide (Vercel AI Gateway or OpenRouter via KARANT_MODEL_ROUTE) – owner pays | VERIFIED `lib/model-route.mjs` |
| Figma (UI/UX workflow) | Platform FIGMA_TOKEN | VERIFIED env usage |
| Per-org integration UI | Slack Organization settings "connections" (org.manage_integrations) reads; no web UI | VERIFIED `lib/slack-admin.mjs`, `channels/slack.ts:1841` |

Conclusion: WeWebPlus can *use* the platform, but cannot *operate it independently*: compute, deploy, model and DB costs and credentials are the owner's (VERIFIED). Billing/credential hand-over is UNKNOWN / not planned in evidence.

## C. Can a non-owner WeWebPlus person do it alone today?

| Activity | Today | What's still needed |
|---|---|---|
| Use Slack (talk to karant.ai) | Likely YES for members (U0CPTB230RZ created 4 projects from Slack – DB) | Natthapon/WattaR Slack test: no result (ev:102382) → UNKNOWN |
| Use Org Brain UI | NO for the two real people yet (no web sign-in) | They sign in via Slack sign-in link; display-name fix ob#654 |
| Create project | Slack: YES for pm (DB). Web: BLOCKED for web-invited users (ui#211) | Hugo's org-brain fix after meeting |
| Run ISO workflow | Runs autonomously once started; nrct-ecert needed 4 owner-approved "outside fixes" today (ev:102607) | Platform team for stalls (ob#651 build-check bug) |
| Approvals / revisions (gate cards) | NO in practice: 0 non-owner gate decisions ever (DB); new people named on 0 phases | Admin must name them as phase approvers; ob#653 then limits changes on running projects to owner |
| Review deliverables | Project read: YES for org_admin/project members (code). Repos in wewebplus-ai GitHub org – person needs GitHub access: UNKNOWN |
| Monitor progress/blockers | Web Home/Waiting on you/Projects: YES in code; Report/Spend/Playground are platform_owner-only (`permissions.mjs`) | Uma observed stalls/503s that only platform agents could diagnose (ev:102341, ev:102368) |
| Talk to phase agents | Slack thread / web thread (thread.reply: org_admin, project_member) – code VERIFIED | Untested by real non-owner |
| Open deployed app | Deploys go to owner's Vercel; whether previews are public: UNKNOWN | |
| Manage members/roles | Slack Org settings: YES for org_admin (code). Web: IN PROGRESS (ob#652 just deployed) | |
| Delegate agents | Guide exists (docs/agent-review-setup.md); web invitees 403 on /api/web/agents (ui#211) | |

Today's operations depend on: owner merges/approvals (every merge waits for owner OK, ev:102843), platform agents (Zoe/Hugo/Farah/Uma/Zane) and external Claude sessions (delegate agent "zane" decides nrct-ecert gates under owner's name).

## D. User manual

Existing docs (VERIFIED): `docs/uiux-workflow-manual.md` (UI/UX v1/v2 workflow manual, Slack-centred); `docs/agent-review-setup.md` (delegate agent setup guide; web steps untested – ui#130 open); org-brain-ui `DEMO.md` (Thai/EN demo-recording script on mock data); org-brain-ui `docs/frontend/*` (developer docs). **No end-user manual for the ISO workflow / Org Brain UI / onboarding exists.**
Screenshots: org-brain-ui `qa-evidence/` (4 folders, mock-era QA, e.g. `qa-evidence/issue-design-instr/1-before.png`); ui#5 journey log (mock); Uma's 18 Dec screenshots are "saved" in her session only (ev:102353, ev:102368, ev:102574) – not in a repo; evidence comments on each UI issue (ev:102455).

Manual outline (N = documentable now, D = depends on blocker):

| # | Section / instruction | Expected outcome | Screenshot | Status |
|---|---|---|---|---|
| 1 | Get access: admin sends sign-in link from Members page / Slack | Person gets Slack DM with link | Members page invite card | D – ob#652 just deployed, unverified |
| 2 | Sign in to Org Brain UI via link | Lands on Home of WeWebPlus, own name shown | Home, top bar | D – no real person done it; names ob#654 |
| 3 | Switch organization | Only own orgs listed | Org switcher | D – isolation untested with real account |
| 4 | Roles explained (admin, member, PM/SA/AE/Dev, approver) | – | table | N |
| 5 | Admin: change job role, make/remove admin, remove member | Change persists after reload; last admin protected | Members page | D – ob#652 verification pending |
| 6 | Invite someone new by link | Invitee has PM role, can start project | Invite card | D – ui#211 org-brain side |
| 7 | Start a project (Slack: workflow picker → Continue → Start; web: New project) | Project appears in Projects | Slack onboarding cards; /projects/new | N (Slack); D (web: ui#211) |
| 8 | Name phase approvers for a project | Person sees cards in Waiting on you | project settings | D – ob#653 rule pending owner merge |
| 9 | Follow progress (Home, Projects, step bar, review round) | – | project page | N |
| 10 | Decide a gate card: Approve / Request revision / Reject; why Approve is disabled (checks) | Run advances / revision round | gate card | N for mechanics; D for non-owner approver (never done) |
| 11 | Answer a phase agent's question; Check now / Try again | Run resumes | Waiting on you | N |
| 12 | Review deliverables (documents, PRs in GitHub, previews) | – | card links | D – GitHub/Vercel access for WeWebPlus people UNKNOWN |
| 13 | Talk to phase agents in thread (Slack/web) | Reply in thread | thread | N |
| 14 | Delegate decisions to a delegate agent | Cards decided under your name | Delegate agents page | D – ui#211 (403 for web invitees), ui#130 |
| 15 | Decisions log, Costs (admin) | – | Decisions, Costs pages | N |
| 16 | When something stalls: who to contact | – | – | D – support path is platform team today |
| 17 | UI/UX workflow | – | – | N (exists: docs/uiux-workflow-manual.md) |

## UI/UX quality and Figma consistency

- Figma provenance enforced by CI: `design/figma.json` in org-brain-ui; base file `UnYm6jsECQ5dH90Oxy7REe` ("org-brain-ui"); screens home, goals, waiting, decisions, members, playground from file `MXynI8zZCtK7NHvYfduALX` version 2434237355356334679 (ui#208, ui#215; design-checks.yml) – VERIFIED file. Links: figma.com/design/UnYm6jsECQ5dH90Oxy7REe, figma.com/design/MXynI8zZCtK7NHvYfduALX. CI checks versions exist + tokens; it does not pixel-compare (docs/frontend/design-checks.md) – so "Figma matches code" (ev:103224) is REPORTED.
- W4 before/after by Uma on production (test account): ui#204 PASS ×3, #205 PASS, #207 PASS, #206 PASS (empty state), #210 PASS + 1 FAIL fixed in #213 (PASS at 1280/1536 px), #212 PASS (ev:102430, 102436, 102437, 102446, 102574, 102595) – REPORTED.
- Earlier verified fixes list (ui#147…#203) and office-plant-watering-tracker walked to Closure 10/10 via web UI on 17 Dec (ob#584 test log) – REPORTED (ev:102455).
- Open UX issues: ui#111, #122, #125 (real-data review card problems), #129, #138 – open (GitHub).

## Biggest unknowns
1. Natthapon/WattaR have not signed in to the web; no real-account isolation or permission test result exists.
2. Slack-side test with Natthapon (ev:102382) – no result.
3. Members page with real endpoints (ob#652) – post-deploy check pending.
4. Whether WeWebPlus people have access to wewebplus-ai GitHub repos and to Vercel previews.
5. Identity of U0CPTB230RZ and U0CTP783J13.
6. Any plan to move Vercel/Neon/model spend and credentials to WeWebPlus accounts.


# Appendix: cost-goals

# karant.ai — cost, improvement, goals, evaluation evidence (read-only, 18 Dec 2026)

Sources: bus = agent bus `events` (scripts/.zq.mjs); GH = github.com/Awannaphasch2016/org-brain; DB = Neon frosty-firefly-19937359 (SELECT only); code = org-brain main @45adaa9.
Labels: VERIFIED (read from DB/code myself) · REPORTED (stated by a platform agent, not re-checked) · IN PROGRESS · UNKNOWN.

## E1. Cost evidence that exists

### Model tokens + cost — `model_calls` (lib/platform-schema.mjs mig. 017/019/020)
Columns: agent, model, status, input_tokens, output_tokens, cached_tokens, cost_usd (OpenRouter's own figure; basis='measured'), duration_ms, at, project_key, workflow, organization, architecture, step_run_id, attributed_by. **No stage column**; per-step cost only via agent name (phase agent ≈ step) or step_run_id (never filled: 0 rows).

| Scope | Calls | Input tok | Cached tok | Output tok | USD | Label |
|---|---|---|---|---|---|---|
| All, 10–18 Dec | 8,012 | 1.063 B | 1.043 B (98%) | 8.86 M | **$10.11** | VERIFIED |
| nrct-ecert (17–18 Dec) | 2,056 | 369.9 M | 364.7 M | 1.62 M | **$2.06** (2 unpriced) | VERIFIED |
| lunch-poll-runner-1 (closed 12 Dec) | 1,400 | 183.4 M | 180.3 M | 1.27 M | **$3.75** | VERIFIED |
| office-plant-watering-tracker (closed 17 Dec) | 650 | 86.7 M | 85.1 M | 0.75 M | **$0.62** | VERIFIED |
| lunch-poll-runner-3 (not closed) | 761 | 88.9 M | — | 0.81 M | $0.67 | VERIFIED |
| project_key '' (unattributed) | 2,485 | 249.3 M | — | 3.54 M | $2.41 (24%) | VERIFIED |

By model: deepseek-v4.1-flash 7,971 calls $7.53; claude-opus-5.5 41 calls $2.58 (VERIFIED).
nrct-ecert by agent: build-reviewer $0.92 (1,058 calls, 84 model-min), implementation $0.70, architecture-writer $0.19, tester $0.17, architecture-verifier $0.05, architecture $0.01, specification $0.01 (VERIFIED).
**Gap:** steps done by the Karant step runner (Claude Code routine, `step_runs`: TOR, project plan, planning on nrct-ecert) record **no tokens or cost** (model_calls.step_run_id never set). So per-project totals exclude those steps — UNKNOWN cost. `run_events` (mig. 034, 18 Dec) has token columns but cost_usd null so far (1,356 rows, 1 project, 18 Dec only).
task-tracker-lite / -3 / -7655: rows exist in `projects` (created_at 6 Dec, backfill), 0 gate cards, 0 model_calls → **no cost/time data** (pre-dates tracking).

### Infrastructure
| Item | Number | Label | Source |
|---|---|---|---|
| Monthly budget constant | $200 | VERIFIED | lib/web-spend.mjs `MONTHLY_BUDGET_USD` |
| Spend 15 Dec (period to date) | $41.50 = Vercel $35.89 + OpenRouter $5.61; forecast $142–$182 | REPORTED | GH #584 uma test log 1 |
| Vercel spike | $9.31 in one day (12 Dec), web tabs polling every 20 s | REPORTED (status in_progress) | web-spend.mjs note → org-brain-ui #134 |
| Vercel saving proposal | trace 1 in 10 requests, $4.80/mo | REPORTED proposal | web-spend.mjs → #566 |
| Neon outage 17 Dec ~11:06–11:37 BKK | free_v3 plan, 5.75 GB transfer vs 5 GB allowance, HTTP 402; prod web 503, bus down | REPORTED | #584 Zara 04:09Z, Uma 04:33Z |
| Fix | Owner moved to **Launch plan** 04:37Z; #630 (view rebuilt on new entry or 30 s, not every 2 s) + #633 index | REPORTED | #584 Zara 04:40Z, 05:04Z |
| Read reduction | run_messages ~830 rows/s → ~23 rows/s (92,390 rows/67 min) = **~36x**; 59 M reads/month from ~3,100-row table | REPORTED (Zara notes part may be fewer open pages) | #584 Zara 06:11Z |
| Neon $ on Spend page | added 17 Dec (lib/neon-usage.mjs, Launch list prices) | VERIFIED code; value UNKNOWN | web-spend.mjs |

### Execution time, human intervention, rework (`gate_cards`, `step_runs`, `audit_events`, `run_messages`)
| Run | Cards | Approved | Revise | First card → last approval | Closed | Label |
|---|---|---|---|---|---|---|
| lunch-poll-runner-1 | 26 | 12 | 4 | 10 Dec 20:52 → 12 Dec 01:14 (~28 h) | yes | VERIFIED |
| office-plant-watering-tracker | 28 | 10 | 8 | 12 Dec 06:56 → 17 Dec 06:31 (~5 d, incl. waiting) | yes | VERIFIED |
| lunch-poll-runner-3 | 27 | 9 | 8 | 12 → 15 Dec | no | VERIFIED |
| nrct-ecert | 36 | 7 | 16 | 17 Dec 13:08 → testing approved 23:47 (~11 h); implementation card still open 18 Dec 07:18 | no (TOR→Testing approved) | VERIFIED / IN PROGRESS |

nrct-ecert per stage (cards/revise): TOR 1/0, plan 1/0, SRS 5/3, architecture 4/2, planning 2/1, implementation 20/10, testing 3/0 (VERIFIED). step_runs: 7 (3 'replaced', 1 revision), each 1–3 min (VERIFIED).
Human/delegate interventions nrct-ecert: 23 `gate.decision`, all `by: delegate-agent` (Claude approval agent acting for the owner); `agent.decision` 70 = 41 run.answer, 17 revise, 8 approve, 3 run.retry, 1 run.check; 2 refused (no grant); run_messages: 40 questions, 40 person, 32 cards (VERIFIED). Owner's own clicks: 0 recorded gate.decision by a person except 1 on office-plant (VERIFIED; gate.decision only since 15 Dec, #576).
Deploys stopping runs: lunch-poll-runner-3 restarted 3× on 15 Dec because each prod deploy stops in-flight runs (REPORTED, #584 Zane).

## E2. Improvement between runs / baseline
- task-tracker-lite runs: **no data** in model_calls or gate_cards → no comparison possible (VERIFIED absence).
- Comparable fields exist for lunch-poll-1, office-plant, nrct-ecert, but runs differ in scope, workflow version, model, and phase-agent code changed between them; costs are $3.75 → $0.62 → $2.06 (partial). **No defensible "improvement" claim** — different products, step-runner steps unmetered, wall time dominated by waiting.
- **No baseline vs conventional development exists** (no person-hours, no reference project). UNKNOWN.
- To measure in Phase 3 (and where):
  1. Model cost per step incl. step runner → set model_calls.step_run_id / add stage; or run_events.cost_usd.
  2. Active vs waiting time per step → run_events (start/end) + gate_cards posted_at/updated_at + step_questions asked_at/answered_at.
  3. Human minutes per step (reading cards, answering) → new: time-on-card per decision in audit_events.detail.
  4. Interventions: gate.decision by person vs delegate agent, run.answer, run.retry → audit_events (exists).
  5. Rework: revise count, rounds, replaced runs → gate_cards.decision, step_runs.round/kind (exists).
  6. Quality outcome: defects found in UAT/after release, test pass rate → new (none recorded).
  7. Infra cost share per project → Spend page is company-level only; per-project infra = new.
  8. Conventional baseline: WeWebPlus's own estimate/actuals (person-days per ISO step) for a comparable past project → new, external input.

## E3. Goal-driven foundations already in code
EXISTS (VERIFIED, mig. 031/032, lib/web-goals.mjs, GET /eve/v1/web/goals):
- `goals(key, position, name, kind ∈ capability|deliverable|outcome, deadline)` — 4 rows: goal-1 capability (overnight coordination), goal-2 deliverable (demo videos), goal-3 deliverable (ISO walkthrough), goal-4 outcome (ready for someone else to use).
- `goal_evidence(goal_key, position, statement, type ∈ run_result|artifact|human_judgment, produced_by, checked_by)` — 23 rows (6/6/3/8). produced_by/checked_by are free text (e.g. 'Zoe', 'You', 'Browser run').
- `evidence_judgments(verdict ∈ verified|rejected, note, judged_by user, judged_at)` append-only, newest wins — **0 rows**.
- State derived in code: nothing_yet / produced / verified / rejected. "Produced" = agent-bus event labelled `evidence` titled `goal-<n>.<m> …` (`agentctl publish --tag evidence`) — **0 such events** on the bus.
- => All 23 pieces are "nothing yet" today (VERIFIED). Goal-1 evidence #5 is a cost item: "That run's token cost is shown, with no idle waiting loops burning tokens".
- Home Goals UI / evidence table: org-brain-ui PRs #204–#207 per brief (not re-checked here: UNKNOWN status).
- Report page (lib/web-report.mjs): older "goal readings" = GitHub issue counts per topic (`report_goal_readings`), not goals in the GLOSSARY sense; plus model spend per phase agent.
NOT IN CODE (new for "goal-driven operations"):
- No link goal ↔ project, goal ↔ ISO step, evidence ↔ project/step/deliverable (goal_evidence has no project_key/stage FK).
- No cost attribution to goals or evidence; model_calls → project/agent only.
- No activity table (human/agent time per piece of work); no optimisation loop tied to goals.
- Evidence producer/checker not tied to identities (free text), except judged_by.

## E4. Agent Playground (ivy) — PR #650, OPEN, not merged (VERIFIED via GH)
- Runs SRS writer+verifier pair alone with chosen model(s), threshold (1–10), rounds ≤3, extra instructions; $2 cap total (model_test_budgets ledger).
- Records per run (run_events + model_calls, project_key 'agent-playground'): settings, scores per rubric criterion (1–10 or null) with evidence and pass flag, findings, rounds, calls (model, cost, tokens, duration), costUsd, durationMs, inputChars, outputChars.
- Compare: `GET /web/playground/runs?ids=a,b`, script `agent-playground.mjs compare`, page spec docs/agent-playground.md (on PR branch only) → side-by-side settings diff, scores, cost, duration.
- Limits (stated in spec): no tools, no company knowledge, no questions to a person → scores compare settings with each other, not forecast a workflow run. Only the SRS pair. No real model run yet (no keys locally). Single run per setting — no repeated trials/statistics.
- So: a first instrument for "does an optimisation work" on one step (quality score vs cost), IN PROGRESS.
