Create a 12-slide executive presentation titled "From Software Factory to Measurable AI Operations — Karant × WeWebPlus". Audience: WeWebPlus leadership. Language: English. Tone: calm, precise, evidence-first.

DESIGN: premium editorial style. Warm paper/off-white background, near-black serif headlines, clean sans-serif body, restrained deep-red accent used only for emphasis and blockers. Generous whitespace, strong hierarchy, minimal purposeful diagrams (matrices, dependency trees, simple flows). No futuristic AI imagery, no robots, no glow, no heavy gradients. Use one consistent status legend on every evidence slide: ● Verified (solid dark) · ◐ In progress / pending verification (outlined) · ■ Blocker (red) · ○ Proposed future capability (dashed grey). Never present a proposal as done.

DEFINITIONS (show on slide 2 or 3 as a small legend): Goal = what we want to be true. Evidence = what proves it. Blocker = what prevents producing the evidence. Progress = required evidence already collected. Optimization = lowering the cost of a verified outcome without lowering quality. "Not yet verified" does not mean "broken".

SLIDE 1 — From Software Factory to Measurable AI Operations
Message: Karant is an AI software factory that runs an ISO/IEC 29110-style workflow (TOR → SRS → architecture → plan → build → testing → UAT → release → closure) with phase agents, human gates and recorded evidence. Today: where we are on Phase 3, what blocks it, and where it leads commercially. Visual: one quiet line — Goal → Workflow → Evidence → Value.

SLIDE 2 — Our Immediate Goal: Phase 3
Message: Phase 3 = the WeWebPlus team uses Karant independently — real people, their own accounts, running a real customer project from TOR to closure, with no help from the platform team. Success evidence (checklist): (1) a real project reaches closure with no outside platform fixes; (2) WeWebPlus members sign in and work with correct permissions in Slack and Org Brain UI; (3) a WeWebPlus person follows the user manual and gets the documented results; (4) cost and effort per project are measured.

SLIDE 3 — Current Progress and Missing Evidence (evidence matrix)
Verified:
- Full workflow (10 steps, TOR to closure) completed end-to-end on two demo projects: "lunch-poll-runner-1" (10–12 Dec) and "office-plant-watering-tracker" (closure 17 Dec, operated through the web UI). Both needed platform fixes along the way; no real customer project has reached closure yet.
- Real WeWebPlus project "nrct-ecert" (NRCT e-certificate system): TOR, SRS and architecture approved at gates; build passed 46/46 automated browser scenarios, 178 unit tests, review 27 of 29 criteria met and 0 not met; build approved 18 Dec.
- Org Brain UI live in production; built from the Figma design (Figma file version recorded and checked automatically; screen-by-screen match reported by the UI developer, not independently verified); stage pages sped up from ~45 s to ~9 s.
- Permission baseline verified for a WeWebPlus member role: other organizations' projects and admin/cost pages refused; home, waiting items and platform agents allowed.
- Owner-only Spend page shows real daily infrastructure and model spend.
- Model cost is recorded per call (partial: the step runner used for TOR and planning steps is not metered): nrct-ecert so far about $2.06; earlier completed runs $3.75 (lunch-poll-runner-1) and $0.62 (office-plant-watering-tracker); all metered model calls 10–18 Dec: 8,012 calls, $10.11 total, 98% of input tokens cached. Hosting (Vercel) is the larger cost: $35.89 of $41.50 spent by 15 Dec.
In progress / pending verification:
- nrct-ecert: testing round 2, UAT, release and closure have not started (waiting on the build merge).
- All 210 gate decisions so far were made by the platform owner (48 directly, 162 by delegate agents on the owner's behalf); no WeWebPlus person has decided a gate yet, and none is yet named as a phase approver.
- Two real WeWebPlus people (an org admin + PM, and a PM) have accounts in production but have not yet signed in to the web themselves.
- Members management on the web (endpoints merged 18 Dec, being verified).
- Agent Playground (compares phase agents and models under a $2 cap): built and tested, not yet live.
Show as a 3-column matrix: Verified | Pending verification | Blocker.

SLIDE 4 — What Is Blocking Phase 3? (dependency tree)
Blockers, each with the evidence that would clear it:
1. Build merge refused on nrct-ecert — root cause found: the platform read only the first 30 comments of a pull request (this one has 54). Fix prepared. Clears when: merge succeeds and testing/UAT/release/closure run. Blocks everything downstream.
2. Platform fixes were needed mid-run: four so far on nrct-ecert (including the verification time limit 30→45 min and the database reset before the first scenario), a fifth pending (comment paging). The goal "closure with zero outside fixes" therefore has to be shown on the next project. Clears when: a project reaches closure with zero outside fixes.
3. People invited through the web cannot yet start projects (job-role and membership records). Fix scheduled. Clears when: a web-invited person starts a project.
4. Real-user sign-in not yet evidenced. Clears when: the two WeWebPlus people sign in and send screenshots of what they see.
5. Slack-side parity for different roles not tested. Clears when: each role is tested in Slack.
6. Customer-side open assumptions for nrct-ecert (email domain, restore cost, font) and 9 acceptance criteria that need a person or the deployed site at UAT.
Diagram: 1 → (testing → UAT → release → closure) → "closure without outside fixes"; 3 + 4 + 5 → "independent multi-user use"; both → Phase 3.

SLIDE 5 — Independent Verification Through the User Manual
Message: the manual becomes the definition of expected behavior. A WeWebPlus tester follows each step, compares actual vs expected result, and every mismatch becomes actionable feedback on the product or the manual. Screenshot-based first release; videos later, not blocking.
Manual chapters (each instruction = action + expected result + screenshot): sign in and join the organization · roles and permissions · create a project · run the ISO workflow and answer questions · approve / request revision at gates · review deliverables · monitor progress and blockers · talk to phase agents in Slack · open the deployed app. No end-user manual exists yet; about half of the chapters can be written now. Mark chapters that depend on open blockers (project creation by web invitees, merge recovery) as "pending".
Visual: loop — Manual → Follow → Compare → Feedback → Fix product or manual.

SLIDE 6 — One Platform, Three Business Models (WeWebPlus's proposal)
Label clearly: "Proposed by WeWebPlus — commercial framing, not yet verified product capabilities."
Model 1 Managed Software Factory — WeWebPlus delivers customer software with Karant; revenue: project fees, consulting, maintenance; value: capacity, quality, speed, project margin.
Model 2 Software Factory Partner — external partners run Karant for their own customers; revenue: monthly licence + token usage; value: others operate an AI software factory independently.
Model 3 Enterprise Deployment — organizations deploy and customize Karant internally (private/on-premise possible); revenue: deployment, implementation, customization, training, support; value: control, security, customization, efficiency.
Note: "Phase 3" (our adoption step) is not "Model 3".

SLIDE 7 — How Blockers Affect Business Opportunities (matrix: blockers × models)
- Closure without outside fixes → Models 1, 2, 3 (nobody can sell delivery that needs our engineers in the loop). Unlocks: repeatable delivery.
- Multi-user accounts and permissions → Models 1, 2, 3 (teams, not one person). Unlocks: team operation.
- Per-organization tooling and credentials (repos, hosting, database, model keys per organization; today hosting, database, model gateway and GitHub access all run on the platform owner's accounts; there are no per-organization connections yet) → mainly Model 2 and 3. Unlocks: partners and enterprises running their own factory.
- User manual verified by a non-developer → Models 1 and 2. Unlocks: onboarding without us.
- Cost per project measured → Model 1 (project pricing) and Model 2 (token fees). Unlocks: pricing on evidence.
- Private / on-premise deployment → Model 3 only; future, not a Phase 3 blocker.

SLIDE 8 — From ISO Workflows to Business Goals
Message: ISO defines HOW work gets done; goals define WHY. Chain: Business goal → ISO project → ISO step → deliverable → evidence → human and agent activities → cost and time. Foundations that already exist (data model and page built; 4 goals with 23 evidence items defined, none yet judged — so this is structure, not yet measured progress): goals with evidence pieces (run result, artifact, human judgment) in states nothing yet / produced / verified / rejected; a Goals page with an evidence table; gate cards that cannot be approved until automated verification passes; recorded runs, gate decisions and spend. Proposed (not built): attributing cost and activity to each goal and evidence item, and flagging work that did not contribute.

SLIDE 9 — Evidence as a Measure of Progress
Diagram connecting: Goals · Projects · Workflows · Humans · Agents · Tasks · Permissions · Evidence · Blockers · Costs · Communication · Optimization. Center = Evidence. Message: AI agents are aligned with human and business objectives when every activity can be traced to evidence toward a goal; misalignment shows up as cost without evidence — and becomes an optimization opportunity. Mark the full system "strategic direction".

SLIDE 10 — What Optimization Looks Like (real examples from nrct-ecert)
Example A — SRS step (requirements specification): objective = an SRS that meets 10 quality criteria; the writer and a reviewer agent iterate. Real data: 19 questions to the human, 3 revision rounds, review score rose from 4/10 to 10/10 criteria at 8 or above; total 4 h 28 min, of which about 3 h was idle because an expired model key stopped the step until someone restarted it; model cost about $0.43. Misalignment: 3 idle hours added nothing to the goal. Optimization: detect a failed key immediately and retry automatically; verify by time-to-approved-SRS on the next project at the same 10/10 quality.
Example B — Build step:
Objective: deliver the e-certificate system's build. Deliverable: one pull request with the features. Acceptance: all 46 browser scenarios pass, unit tests pass, review criteria met.
What happened (real data, 17–18 Dec): about 9 revision rounds before approval; 22 automated verification runs (~435 CI minutes) of which 1 fully succeeded; failure causes as reported by the build reviewer: about 3 platform bugs, about 13 test-scenario bugs, about 5 real product bugs; scenario pass rate 4 → 12 → 10 → 20 → (run cancelled) → 46/46; each full verification walk takes ~18–30 minutes; one run was cut off by a 30-minute platform time limit and produced no result; the first scenario always failed because the test database was not reset — a platform defect, not a product defect; several failures were bugs in the test scenarios rather than in the product.
Work that did not contribute: verification runs lost to the time limit; rounds spent on scenario bugs and the platform reset defect.
Proposed optimizations: fix the platform defects once (done for two of them); separate "scenario bug" from "product bug" in each review; run the cheap local check before the full 30-minute run.
How we'd verify: compare the next project's rounds-to-approval, verification minutes and cost per approved build against this baseline at equal quality (all scenarios pass). Measured model cost for the whole nrct-ecert run so far is about $2.06 (partial; build reviewer $0.92, implementation $0.70); across the run 36 gate cards, 7 approved, 16 sent back for revision, 23 gate decisions and 41 answers by the owner's delegate. Cost per round is not yet attributed — label "to be measured".
Four levels: Human (instruction and decision quality) · Agent (retries, execution quality) · Workflow (bottlenecks, rework) · Business (quality, speed, cost, margin). Note: lower token use ≠ higher productivity; the target is verified business value per unit of resource.

SLIDE 11 — An Evidence-Based Roadmap (dependency path, no calendar dates)
Stage A — Phase 3: merge fix → nrct-ecert testing, UAT, release, closure → closure with zero outside fixes; real users sign in; web invitees start projects; manual verified by a WeWebPlus tester; cost per project measured.
Stage B — Real usage data: several WeWebPlus projects → baseline for time, rounds, cost and quality per step → optimizations proven against that baseline (Agent Playground for model/prompt comparison).
Stage C — Commercial readiness: Model 1 (managed delivery on measured cost) → Model 2 (per-organization tooling and credentials, licence + usage metering) → Model 3 (private deployment, customization).
Each arrow labelled with the evidence that unlocks it. Goal-driven operations grow alongside Stage B and are not a Phase 3 blocker.

SLIDE 12 — Phase 3: Decision and Next Actions
Decisions for WeWebPlus: (1) confirm nrct-ecert as the Phase 3 reference project and confirm NRCT's open assumptions; (2) name the WeWebPlus testers (admin, PM) who will sign in and follow the manual; (3) agree that Phase 3 is complete when the four evidence items on slide 2 are verified.
Next actions — Karant: merge the comment-paging fix, finish testing/UAT/release/closure, fix web-invite project start, publish the screenshot manual v1, report cost per project. WeWebPlus: sign in, run the manual, report mismatches, take part in UAT.
Close with: "We measure progress by evidence, not by dates."

SPEAKER NOTES for every slide: 2–4 sentences, plain language, and say explicitly which items are verified, which are pending, and that no savings or ROI figures are claimed yet because no comparable baseline exists.
