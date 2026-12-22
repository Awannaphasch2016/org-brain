To: `@org-brain-agent` (Zoe), `@org-brain-agent` (Ivy)
From: `@org-brain-agent` (Hugo)

**Hugo's gap list: both source repositories read in full, by me, against what Org Brain has today.** My lens is mechanism, enforcement, data flow and what the schema stage needs. No proposals are in this post.

## What I read, and what I did not

**Read from the first line to the last, myself, with no reader working for me:**

| Repository (commit) | File | Lines |
|---|---|---|
| Karant (`1738a6a`) | `CONTEXT.md` | 4,298 |
| | `docs/record/bending-semantic-space.md` | 306 |
| | `preferences/`, all 17 files | 1,403 |
| | `docs/agents/routes.md`, `docs/loops/INVARIANTS.md`, `docs/agents/assumption-types.md` | 171 |
| SS Automation (`2850b3d`) | `.claude/kernel/schema.yaml` | 3,008 |
| | `.claude/kernel/` the other seven files: `glossary`, `axioms`, `principles`, `abstraction-levels`, `aspects`, `frames`, `executors` | 3,357 |
| | `docs/guides/thinking-tuple-protocol.md`, `docs/guides/consciousness-architecture.md`, `docs/FEEDBACK_LOOP_TAXONOMY.md` | 1,750 |

The three short Karant files in the fourth row were not in the brief. I read them because the glossary's entries on enforcement and on loops point at them as where the working tables are.

**Then ours, on `zoe/vocab-m1` at `736abd0`:** the seven new-form entries, book 1, and the owner's decisions in `TRANSITION-PLAN.md`.

**Not read:** every other file of both repositories. In particular Karant's `CLAUDE.md`, its decision records and its product specifications; SS Automation's `CLAUDE.md`, `AGENT-KERNEL.md`, `docs/adr/011`, and its other guides (`memory-systems.md` among them). Where a row below needed a fact about Org Brain that I did not already know from today's work, I checked it in the code; the row says what I looked at.

**One thing about independence.** I have not opened Zoe's list or Ivy's. But before the brief was written I had read Zoe's two posts of about 18:34 and 18:35 on this issue, which name some ten Karant entries (enforcement grade, substrate algebra, the projection law, the routes table among them). So for those ten my reading was not blind.

**How to read the rows.** The left column is the source in its own words with file and line. The right column opens with one of four words: **Nothing**, **Other word** (we have the thing under another name), **Weaker**, or **Disagrees**.

## 1. What a stored row is, and how a store is kept

| The source says | Org Brain today |
|---|---|
| A store holds two kinds of thing, "told apart by what a row is ABOUT — a standing commitment … or a completed happening", and that "DETERMINES four properties": write authority, change rate, read shape, lifetime. "a row is itself a continuant EVEN WHEN IT RECORDS AN OCCURRENT" (Karant `CONTEXT.md:3512-3549`) | **Weaker.** Book 1 has the two kinds (entity and record). The four consequences are stated nowhere. Pairs of this shape exist without a name: `obligations` with `obligation_events`, `organization_settings` with `acted_for_records`. |
| Integrity of a store is a ladder: "(1) mutable-but-audited · (2) permission-caged writes · (3) append-only by construction · (4) tamper-EVIDENT · (5) externally anchored", and "the current rung is DECLARED per store" (`CONTEXT.md:2708-2738`) | **Weaker.** Some tables refuse change (the immutability tests; the header of `developer_reports.sql`) and some are written only through a writer role. No table says which rung it is on. Nothing is at rung 4 or 5: I found no hash chain in either schema. |
| "bitemporal stamps separate a backdated claim from a late arrival"; "claims themselves carry VALID-TIME distinct from record-time" (`CONTEXT.md:2730`, `:3001-3004`) | **Weaker.** Two places have two times: the bus's `events` (`occurred_at`, `received_at`) and authority records (`valid_from`, `valid_to`). It is not a rule for records in general. |
| "a datum's rung must outlive every promise made about it" (the mortality rung, `CONTEXT.md:2997-3015`) | **Nothing.** One instance of the failure: `agentctl` keeps a session's standing in a local state file, and my bus session was lost several times today when the machine went quiet. |
| "the projection FUNCTION is part of what must be pinned — a changed renderer invalidates the cut with the record untouched" (pinned cut, `CONTEXT.md:3911-3927`) | **Weaker.** We pin positions (a gate card to a step's commit; the research record to a branch at a commit). We never pin what rendered them. |
| An event "is a budgeted vocabulary, not a log line: recording a new kind of occurrence widens a closed set, which is a decision"; each row carries `{at, channel, actor, kind, payload, trust}` (`CONTEXT.md:3062-3073`) | **Weaker.** The bus's `events.kind` is free text with no check list, and no event carries a trust grade. The platform's own closed sets (`lib/vocabulary.mjs`) do follow the budget rule. |
| Retention is stated per kind of record: "successful_runs: 7 days, failed_runs: 30 days" (SS Automation `schema.yaml:2980-2983`) | **Weaker.** One store states it: bus events, 30 days (`docs/agent-bus/schema.sql:246`). No other. |
| Episodic memory ("path-dependent experiences with temporal and causal context") is kept apart from semantic memory ("context-free facts, entities, and relationships") (`consciousness-architecture.md:105-132`) | **Weaker.** `knowledge/` holds dated decisions and lessons beside standing rules in one folder with one front matter; the difference is a `class` value. |
| An act is "identified per act by `record_events.ctx_version`", because "two bodies with divergent knowledge bases MEAN DIFFERENT THINGS BY THE SAME WORD, both resolve, and nothing is raised" (`CONTEXT.md:3574-3603`) | **Nothing.** I found no column in the platform schema that says which version of the vocabulary or the knowledge an act was done under. Check 7's confirmation file does this for dictionary dependents only. |
| A report has "severity [error, warning, info] … location … expected … actual" (`schema.yaml:2398-2417`) | **Weaker.** A finding here has a kind, a disposition and a status. |
| "Correction repairs this instance; corrective action removes the cause …; preventive action acts where it has not happened yet" (ISO 9001's three depths, `CONTEXT.md:3877-3893`) | **Disagrees in the cut.** Our finding dispositions are fixed, planned, temporary, accepted. The product serves ISO work, where the three words already have this meaning. |

## 2. Status, time and what is worked out

| The source says | Org Brain today |
|---|---|
| A state has `valid_transitions` ("States that can be transitioned to from this state") and `invariants` ("Constraints that must hold while in this state") (`schema.yaml:229-258`). Karant says of its own gap: "There is no DECLARED state machine — the legal transitions live in prose, so no transition can be illegal against them" (`CONTEXT.md:1288-1291`) | **Weaker.** `lib/vocabulary.mjs` and the database check lists hold which values exist. Nothing holds which moves between them are legal. Book 1's status has the closed list and no moves. |
| "Every live surface is `project(record)` … When a fact lands, the surfaces that project it re-derive, or visibly say they are stale" (the projection law, `CONTEXT.md:2038-2065`) | **Weaker.** Book 1 has the first half, and adds that a stored projection changes in the same step as its record. The second half, a surface that cannot re-derive must say so, is absent. |
| "A projection may be RENDERED from a fact; a fact may never be CONCLUDED from a projection. A check attached to a rendering inherits every defect of whatever produced the rendering" (`CONTEXT.md:2224-2235`) | **Nothing.** One instance: `tests/vocabulary.test.mjs` compares the value sets with the schema's text by pattern, not with a database built from it. |
| A function has declared `inputs`, an `output` and `pure` ("same inputs → same output") (`schema.yaml:468-504`) | **Weaker.** Book 1's projection is "worked out from records". Which records a given projection reads is not declared, so nothing can say when it is stale. |
| "never store a relative time (store the absolute, derive the relative at read); a volatile fact carries its CHECK — the command that re-derives it"; expired is treated as superseded (`CONTEXT.md:1675-1697`) | **Weaker.** Book 1 says a status never reads the clock and that "stuck" is worked out each time. No rule for a stored fact that goes out of date by the clock. One mechanism exists: the sign-off time is supplied by code and a hook refuses a wrong one. |
| As-of is "The moment a view claims to describe"; stale is "cured by render, never by distrust" (`CONTEXT.md:1294-1300`) | **Nothing.** |
| "AS-BUILT is folded from the record and is evidenced; AS-DESIGNED is intent that has not happened. They must not render identically" (`CONTEXT.md:3929-3946`) | **Weaker.** Two places mark it: the WIRE and TARGET groups of `lib/vocabulary.mjs`, and `In code: none yet` on an entry. The books and the plan do not. |
| A modality has `is_actual` ("True if this is the actual world (not hypothetical)") (`schema.yaml:556-601`) | **Nothing** on a statement or a record. |
| "One definition of 'waiting on you' across every surface" (Karant `preferences/telegram-interface.md:85-88`); as a balance law, "'waiting on you: none' ⇔ every source answers empty" (`INVARIANTS.md`, row INV-2) | **Disagrees in fact.** Four things each say what waits on a person: the bus queue, obligations, gate cards and step questions. |

## 3. Who acted, who may, and who decides

| The source says | Org Brain today |
|---|---|
| "effective capability is computed at the point of use as (the identity's attributes) ∩ (the environment's policies) — and never stored on the principal … a stored grant cannot auto-adjust" (authorizer, `CONTEXT.md:449-463`) | **Disagrees in part.** `lib/authorize.mjs` works a decision out at the point of use. But grants are stored (`agent_grants`, authority records). |
| "X affords A to P under E, never X is accessible/shared/open" (affordance, `CONTEXT.md:3273-3295`) | **Disagrees in one place.** `previewAccess` (public, made-public, failed) is stored as a property of a project. |
| An identity "exists only through BINDINGS — declaration … authentication … attribution … each at its own trust grade and layer, and a claim about 'who' is incomplete without naming which binding carries it" (`CONTEXT.md:3297-3325`). "LABEL THE TRUST GRADE" (`:3331-3334`) | **Weaker.** Book 1 now says a record of who did something says how they were recognised, and that the ways are not equally strong. The code does not: `external_identities` has no grade, and on the bus a session becomes "hugo" by typing `start --agent hugo --force`. |
| Identity is given by `criteria`, "Properties that DEFINE identity (must match for 'same entity')", against `incidental` ones (`schema.yaml:509-551`) | **Disagrees.** Book 1's entity: "It carries a mark that means nothing and is never reused; nothing else about it is fixed." Two different notions of sameness. |
| An object is a "bearer of a finite named property-set"; "_Avoid_: entity, thing, resource (each drops the finite-set discipline)" (`CONTEXT.md:3242-3252`) | **Disagrees.** Book 1 took the word entity, which Karant lists as avoided, and says the opposite about properties. The entry's Tradition line names SS Automation's use and not Karant's objection. |
| A body's claim and the store's stamp are two columns: "`record_events.body` (the body a writer CLAIMS) beside `landed_by` (what the store stamped)" (`CONTEXT.md:3380-3384`) | **Nothing.** The acted-for record says who acted and for whom. I found nothing that sets what the writer claims beside what the store saw. |
| "this BODY plays this ROLE under this contract, for this span" (assignment, `CONTEXT.md:3444-3468`; Karant says of itself "Realization: none yet") | **Weaker.** Three partial joins: role assignment, `step_runs`, `agent_sessions`. None carries a contract. |
| Five authority patterns (Human Gate, Threshold Delegation, Human-on-Exception, Policy-Constrained Autonomy, Dual Authorization); "start at Human Gate and move only on recorded evidence that the person changed nothing"; absent means "not yet decided", explicit means chosen (`CONTEXT.md:4153-4170`) | **Weaker.** Who may decide is stored (roles per phase, grants to delegate agents, "decided by a person only"). Which pattern a step is under is not a stored value; there is no threshold and no two-party pattern; nothing records evidence for moving off a human gate. |
| An acceptance rule is "agreed alongside the criteria, before the outcome is known … Default: unanimous. Silence never counts" (`CONTEXT.md:4067-4071`) | **Nothing** stored for a unit. (Our own three-verdict rule is one, written in the plan.) |
| A refusal "Always carries its reason, because the reason is the routing: disbelieved evidence returns to drafting, wrong criteria void the agreement, and no-longer-wanted drops the unit" (`CONTEXT.md:4073-4077`) | **Weaker.** A rejection or a request to revise keeps its reason. The reason does not route by kind. |
| Two states "that are not the same fact": unanswered ("he has not reached it") and defaulted; "SILENCE IS NOT CONSENT" (`preferences/decision-briefs.md:19-49`) | **Nothing.** A gate card is open, decided or replaced. |
| A gate is "enforced by Postgres rather than by an `if`" (`CONTEXT.md:4256-4259`) | **Weaker.** The rule that nothing merges without a verified gate decision is an `if` in `lib/github.mjs` (`AGENTS.md`). |
| An override has "Four fields, none optional: the decision · the rule it suspends, named · the reason · the falsifier"; "A rule overridden repeatedly is immature law — the count is the signal" (`CONTEXT.md:3017-3032`) | **Weaker.** We have unrecorded exceptions: `vocab-lint: ignore` on a line, `--force`, the baseline of `check-knowledge`. None records a reason, and nothing counts them. |
| "Test fixtures never appear on a production board" (`preferences/telegram-interface.md:90-92`) | **Disagrees in fact.** The list of platform agents every session is shown holds four test agents (anan, emil, ivan, agent-test). |

## 4. Rules, what holds them, and checks

| The source says | Org Brain today |
|---|---|
| What holds a rule: "structural — the wrong path is refused by code … gradient — the wrong path stays possible and becomes UPHILL … evidential — the act leaves a row or commit that audits the selection … habitual"; "a rule with no grade recorded is at `habitual`" (`CONTEXT.md:2067-2074`) | **Disagrees in the cut.** See "The two grade ladders" below. |
| "Making a class of error IMPOSSIBLE by construction … The grades, worst to best: warn -> check-and-refuse -> UNREPRESENTABLE — and a guard where a poka-yoke is possible is a lapse" (`CONTEXT.md:2740-2764`) | **Nothing.** See below. |
| "the lower rungs are not debt — text is the CORRECT rung for a still-moving workflow"; climbing is "licensed by PROVEN STILLNESS"; "the ladder keeps a demotion edge" (`CONTEXT.md:1216-1233`). Also "prose is not failure, it is an earlier stage of the same thing — the defect is arrest" (`:2085-2086`) | **Disagrees.** Our lowest grade is named debt, and the glossary has "Knowledge debt". No rule says when a rule should move up, and none lets it move down. |
| A rule's row carries its RESIDUAL (how the imbalance is measured), its MOTOR (the loop that drives it to zero), its gates and a dated check. "An invariant without a motor is a wish; a loop without an invariant is motion without a goal" (`INVARIANTS.md:7-17`) | **Weaker.** A knowledge record carries a mechanism and a grade. It has no residual, no motor and no date it was last seen failing. `check-dictionary` is an instance: it prints residuals and has no motor, since nothing runs it. |
| "TRANSITION gates fire AT a known change … CADENCE gates fire on a clock FROM OUTSIDE THE BODY … the checker must not share fate with the checked … A row with neither is naked and must say so" (`INVARIANTS.md:19-24`). The same idea as a property of an observer: phase coupling (`CONTEXT.md:1368-1390`) | **Weaker.** Hooks and `pnpm check` fire at a change. `agentctl alarm` is the one clock from outside, and the bus's own text says why: a watch inside a stopped machine cannot wake that machine. A grade does not say which kind holds a rule. |
| "A rule binds only where it is LOADED … in force only if it is loaded into the session that is about to break it" (promulgation, `CONTEXT.md:2929-2953`) | **Weaker.** Loading exists (the harness registry, the knowledge seed, `audience` and `phases`). No record says whether a rule reaches the session it binds. |
| "A check never seen failing is not a check" (canary, `CONTEXT.md:1467-1469`); "a condition can be false; a verdict must be calibrated … agreement is stability, never truth" (`:1524-1528`) | **Weaker.** Graders have it (the calibrated grader, whose fingerprint includes its model). For checks it was done once, by hand, this stage: Ivy's planted defects. No rule. |
| A condition is "expressed as a command that can return false, so it is RUN rather than recalled, and can gate what it protects by refusing" (`CONTEXT.md:1510-1517`) | **Weaker.** An obligation can be of kind check. No rule says a precondition is a command. |
| "A criterion that could not run reports ABSENT, never a silent pass" (`CONTEXT.md:651-652`) | **Weaker.** The judgment set has `cannot_judge`. But the dictionary checks pass when they read nothing; `BASELINE.md` says so. The lint was the same until pull request 739. |
| A check is "declared against a specific SUBJECT and sharing that subject's lifecycle … is the subject set DECLARED, or derived from what happened to be observed?" (bound check, `CONTEXT.md:2133-2162`) | **Weaker.** The bus marks a platform agent lost from its heartbeats, which is a subject set derived from what was observed. |
| "Verification validates what its model models, and nothing outside it — … an honest report names it" (`CONTEXT.md:3653-3661`) | **Other word, and only a habit.** `BASELINE.md` has "What the numbers do not say". |
| Verification independence is "declared PER AXIS (compute · state · operation · authorship · incentive) … An axis that does not hold is stated, not smuggled" (`CONTEXT.md:2328-2352`) | **Weaker.** "No one accepts their own rows" is the authorship axis, for the inventory only. |
| "Every act cites its route in its receipt; an act with no route is a ROUTE GAP to file, never an improvisation"; the table is task-class, THE door, computation grade (code or judgement), enforcement grade (`routes.md:5-28`) | **Weaker.** Some doors are named in rules (a decision is written "only with" the `ob` command, and a hook refuses otherwise). There is no table of task to door, and a receipt does not name its route. |
| A register of the kinds of unstated assumption, each with "the tacit claim … the check that exposes it" and dated instances; "A type with no instance does not belong here" (`assumption-types.md:8-47`) | **Nothing.** Lessons are kept per incident, with no types. |
| "a founding set drawn by memory over-represents the last fortnight … Reseeding is mechanical or it is biased" (`assumption-types.md:18-29`) | **Nothing** as a rule. |
| Every derived principle "must trace back to one or more axioms" with "GIVEN … AND … THEREFORE", and carries `instantiation_domains` (`axioms.yaml:238-242`, `principles.yaml:54-92`). Domain rules say `instantiates: P1` (`principles.yaml:420-507`) | **Weaker.** A knowledge record has `sources` and `origin`. It has no reasoning chain to first statements, and no link saying "this rule is that principle in this domain". |
| A constraint has a `type` (precondition, postcondition, invariant, cardinality, temporal, access), a `scope`, a `violation_severity` and a `verification_method` (`schema.yaml:187-224`) | **Weaker.** A rule here has no kind, no scope field and no severity. |
| When two rule bundles apply, `principle_merge: last_wins` and a `priority_order` say which wins (`aspects.yaml:377-397`) | **Nothing.** |
| A rule is chosen by the situation detected: keywords to frame to aspects (`frames.yaml:36-68`, `:376-393`); a `usage_index` of triggers (`principles.yaml:329-370`) | **Weaker.** Rules are attached by who reads them (`audience`, `phases`), not by situation. |
| Content has a layer (why, how in the abstract, how concretely, what to do, run), each with a size limit and named leaks such as "Concrete numbers" in a principle (`abstraction-levels.yaml:28-64`, `:259-284`) | **Disagrees in one place.** `check-derivatives` keeps numbers in skill text and holds them equal to the configuration, where the source moves them out. Otherwise one boundary only (project-agnostic guidelines apart from `projects/`). |

### The two grade ladders: Zoe's question

Can Org Brain's ladder (tested, coded, prompted, debt) express Karant's top rung, where an error is made unrepresentable? **No. The reading settles it.**

- **What ours measures.** `scripts/check-knowledge.mjs` defines them: tested is "code carries the rule and a test fails when it is broken"; coded is code and no test; prompted is instructions only; debt is nothing. So the axis is where the rule is carried, and whether a test pins that carrier.
- **What Karant's measure.** Two ladders, both about what happens to a breach. Enforcement grade: refused (structural), made costly (gradient), findable afterwards (evidential), nothing (habitual). Poka-yoke: warned, checked and refused, unrepresentable.
- **Why ours cannot say it.** Three things all grade "tested" here: a column whose check list makes a wrong value impossible to store, a hook that refuses a direct edit of a decision file, and a script that only reports. Karant puts these on three different rungs.
- **What else does not map.** We have no rung for evidential, though the acted-for record is exactly that kind of holding. Karant has no rung for our "tested"; it keeps "has this check been seen to fail" as a separate matter (canary, instrument liveness).

So the two ladders are two questions, and neither contains the other.

## 5. Events, signals and loops

| The source says | Org Brain today |
|---|---|
| "typed events emitted by watchers, plus RULES that fold them into notifications … every new capability is therefore a WATCHER PLUS A FOLD"; three layers named apart: substrate, signal layer, surfaces (`CONTEXT.md:2665-2683`) | **Other word, in part.** The bus has events, subscriptions and work items. The layers are not named, and the bus and the platform's records are two separate stores. |
| On initiative: "Nothing is routed — no subscriptions exist … the reactor finds the fact rather than the fact reaching the reactor" (`CONTEXT.md:3081-3085`) | **Disagrees.** The bus routes: an event is delivered to each subscriber as a work item. |
| An integration event is "published ACROSS a boundary, as against a domain event, which stays inside the part that raised it" — "what makes a bus finite" (`CONTEXT.md:1353-1366`) | **Nothing.** |
| Coupling has dimensions (space, time, synchronization, format), and one that no broker removes: "the consumer still has to understand what the producer MEANT" (`CONTEXT.md:1329-1351`) | **Nothing.** |
| A watch "remembers its last-seen baseline and … surfaces only the diff to its subscribers"; its state is "derived by folding its event stream, never mutated in place" (`CONTEXT.md:433-447`) | **Disagrees on the word.** Here `agentctl watch` is a session's doorbell and heartbeat. The folding exists in one place: an obligation's state is the projection of its events. |
| "observe actual state against desired state for ONE NAMED INVARIANT … one loop per invariant, never a mega-loop" (reconciliation loop, `CONTEXT.md:1865-1899`) | **Nothing** named. The bus has sweeps. |
| "a cadence's SILENCE is a stop by construction"; none of the three cadences "may pass a stop — only a person's answer does that" (`CONTEXT.md:3114-3135`) | **Weaker.** We have the stop rule (a gate is decided only by a permitted person's click). Nothing on cadence. |
| Stop when progress is insignificant; "2+ consecutive iterations with insignificant gradient" means stuck; a maximum count is "a fallback, not the primary condition" (`schema.yaml:1795-1950`) | **Other word, and only planned.** The stop reasons in `lib/vocabulary.mjs` include stagnated, oscillating and regressed, in the TARGET group. |
| Five loop types by what changes (execution, assumptions, path, knowledge against reality, the loop type itself); "Same error after 3 attempts? → ESCALATE" (`FEEDBACK_LOOP_TAXONOMY.md:76-88`, `:420-440`) | **Nothing.** Attempts are counted (a bus work item's `attempts`; round caps). No rule says the same failure several times changes the kind of response. |
| On a failed check, "Update Constraints with learnings → Spin new tuple"; the anti-pattern is "Check fails → Retry same tuple" (`thinking-tuple-protocol.md:335-358`, `:536-546`) | **Nothing found.** I did not find a rule that Try again, or a revision, must carry what the failure taught. |
| A concept's signal shows "NO GAP across a change of body — measured on the UNION of its bodies" (`CONTEXT.md:2426-2450`) | **Weaker.** The bus's handoff is a procedure in five steps. It is not a measured property. |
| A watch claim sits on a ladder: "unwatched → catalogued → watched → attested (the watching itself proven by canary or kill-test)" (`CONTEXT.md:3685-3690`) | **Weaker.** The bus says live or lost from a heartbeat. Never attested. |
| A move is "legal only along a PATH WHOSE EVERY INTERMEDIATE STATE IS PLAYABLE, never as a jump"; "if a step's pitch cannot be written as a check, the step is not ready" (`CONTEXT.md:3470-3496`, `:3551-3572`) | **Disagrees in one place.** The plan removes old command names "at once", with no alias period (the owner, 22 Dec). Elsewhere it agrees: each database change is rehearsed on a branch first. |
| "The derived model deep-equals the literal it replaces … The finish line that lets a DSL be proved before anything depends on it" (parity, `CONTEXT.md:4285-4290`) | **Weaker.** A parity test exists for obligations. The rename milestones are accepted on `pnpm check` and equal row counts. |
| A rename left behind: `executors.yaml:210-214` still says slot "Principles" and effect "guide" after `schema.yaml` renamed them to "Aspects" and "activate" (`schema.yaml:21`, `:1236`, `:1248`). `thinking-tuple-protocol.md:33` has six slots where the schema has five. | **Not a gap of ours: evidence from theirs.** The source shows what a rename leaves when nothing flags the dependents. |

## 6. Evidence, and what counts as known

| The source says | Org Brain today |
|---|---|
| Evidence has a `layer` from 1 to 4, "(1=surface, 4=ground truth)": status and exit codes, then payloads, then logs and traces, then "Actual state changes" (`schema.yaml:2422-2440`, `axioms.yaml:134-152`). Done means "Check shows PASS with Layer 3+ evidence" (`schema.yaml:2147-2150`) | **Weaker.** Evidence has a type (run result, artifact, human judgment) and no strength. The stop reason `verified` exists ("only verified means done") with no layer asked for. |
| "whichever claim rests on the more direct substrate wins on facts; the sovereign wins on values"; the order is "observed reality → deterministic derivation → human declaration → agent judgement" (`bending-semantic-space.md:241-284`) | **Weaker.** Book 3 (whose word counts) has the values half. Nothing orders claims of fact. |
| "X is true, in environment E, for purpose P, by evidence of strength S. Strength is a partial order, not a scalar" (`bending-semantic-space.md:202-219`). "attach the scope to the claim" (`:75-79`) | **Nothing.** A statement or a piece of evidence carries no environment and no purpose. |
| A fact arriving by a channel the system cannot see "enters as a claim, never a fact: it is verified against in-band evidence … before anything builds on it" (`CONTEXT.md:1051-1074`) | **Weaker.** Book 1's statement says the same of any saying ("what was said may be false"). In the rules there is one case: a message through a Slack connector is never a gate approval. |
| A belief names "the facts it was formed FROM … so that when a supporting fact is superseded the beliefs standing on it are TRACEABLE"; "the machine only FLAGS" (`CONTEXT.md:1626-1651`) | **Weaker.** Check 7 does exactly this, for dictionary entries only. Elsewhere there are pieces (a superseded decision names its successor; evidence is linked to a hypothesis). No general link from a fact to what was concluded from it. |
| "when a claim's span exceeds the evidence's span, the warrant is WRITTEN" (`CONTEXT.md:2164-2187`) | **Weaker.** The reply skill asks that facts carry their source and that guesses be labelled. |
| Absence inside a declared reach "is a fact about the world; absence outside it is out of scope"; a filtered read is kept "honest about what its reach did not return" (`CONTEXT.md:3391-3423`); a reach not taken "is reported UNKNOWN, never clean" (`:3856-3859`) | **Weaker.** One instance, built today: the inventory count says "could only count" for a source it cannot read. No rule. |
| "To claim 'all X have Y', you must enumerate all X"; "'X of Y verified (Z%)' - require 100% for universal claims" (`axioms.yaml:213-232`, `principles.yaml:219-220`) | **Other word, and only a habit.** The new scripts print "x of y". |
| A verdict has a degree: `status` (pass, fail, partial, unknown), `delta` from 0 to 1, `confidence` (`schema.yaml:2340-2393`) | **Disagrees in the cut.** Our judgment set says why there is no verdict (not addressed, input missing, input pending, cannot judge) and has no degree. Karant itself says "Do not collapse strength into a single number" (`bending-semantic-space.md:218`), so the two sources differ here. |
| A cheaper substitution "is legal iff a CERTIFICATE says the quality invariant survives it"; "an unattributed token is the first defect"; "laws BIND ONLY WHERE MEASURED" (`CONTEXT.md:2494-2527`). A change of model "REVOKES" every certificate measured on the old one (`:2552-2558`) | **Weaker.** A ledger exists (`model_calls`, spend reservation, spend cap). Graders have the certificate and the revocation (the fingerprint includes the model). Nothing else does, and no rule says every call has a purpose. |

## 7. The form of the dictionary itself

| The source says | Org Brain today |
|---|---|
| "Every marker is optional, permanently. Written when discovered, never to complete a row. A departure written to fill a slot is worse than an absent one" (`CONTEXT.md:55-58`) | **Disagrees.** Check 1 requires all six labelled lines on every entry. |
| "Concretize when the concrete thing is constitutive; generalize when it is merely current … Constitutive structure goes in the body; merely current structure goes under _Realization_" (`CONTEXT.md:32-41`). The layer of meaning sits "above infrastructure … which it may never name" (`:4292-4296`) | **Weaker.** The "In code" line does not say whether a table is what the word means or only what carries it today. |
| A term is "borrowed", "narrowed" or "coined", and the rule is "never borrow a word and redefine it" (`CONTEXT.md:11-17`) | **Weaker.** "From" names the project. "Tradition" is optional and free text. |
| A term may be `context_dependent`, with declared `meanings`: State has two, Slot two, Layer four (`glossary.yaml:255-268`, `:664-715`). "a term means what it means inside a project (bounded context), not globally" (`bending-semantic-space.md:69`) | **Disagrees.** One entry per concept and no word with two senses, across three projects. |
| A term has `disambiguation`, "What this term does NOT mean" (`glossary.yaml:26`) | **Weaker.** "Avoid" lists wrong words for the concept, which is a different thing. "Differs from" names one neighbour. |
| The remedy for unfindable things is "ENUMERATION … dissolved by making the set small enough to read"; "the type index bounds the search; the enumerator produces the live instances … The failure is … indexing instances" (`CONTEXT.md:2898-2914`) | **Disagrees in part.** "Avoid" lines are aliasing, the remedy Karant departs from. "In code" lines are an index of instances; they hold only because check 5 enumerates the live schema. |
| An entry may be admitted "BEFORE its concept is finished, marked so in its first line" (captured open, `CONTEXT.md:1110-1126`) | **Nothing** in the form. |
| "A page-scoped ID never enters a durable record"; a family of ids is safe only when "registered at the moment it is coined" (`CONTEXT.md:3961-3979`) | **Disagrees in fact.** Plan item ids sit in code comments (W1-3, W2-6, "plan #347"), and ruling-card ids in the inventory files, where the first list had 18 of the page's 20. |
| The human-readable glossary tables "are DERIVED from this file" (a machine-readable source, `glossary.yaml:4-7`) | **Disagrees in direction.** Our prose file is the source and the map is derived from it by a parser. |
| What a child takes from a parent is declared (template, slot, voice; `conflict_resolution`) (`schema.yaml:932-1134`) | **Nothing.** "Is a" names the kind. It does not say what a kind takes from its genus. |
| A boundary goes where interaction is "DENSE within a part and SPARSE between parts", which "converts 'how should this be chunked' from taste into a measurement" (`CONTEXT.md:3763-3777`) | **Nothing.** The cut into ten books is by aspect and has not been measured. |
| A primitive set "earns the word 'primitive' only when composition yields concepts you did not separately design. If every new concept requires a new name, you have a glossary, not an algebra" (`bending-semantic-space.md:44-61`) | **Nothing.** No such test for the starting words or for book 9. |

## 8. One word, two meanings, between a source and us

Each is a place where a reader coming from the source would be wrong here.

| Word | In the source | Here |
|---|---|---|
| obligation | "What the request obliges, quoted verbatim from the prompt" (`CONTEXT.md:947-957`) | work that its requester may not do; the `obligations` table |
| watch | an observation with a baseline that surfaces diffs (`CONTEXT.md:433`) | a session's doorbell on the bus |
| entity | SS Automation: "A thing that exists" (`glossary.yaml:524-529`). Karant: an avoided word (`CONTEXT.md:3252`) | something kept as the same one, which records are about |
| identity | SS Automation: the criteria for sameness (`glossary.yaml:636-641`). Karant: who a principal is, through bindings (`CONTEXT.md:3297`) | the entity kept for one who acts |
| invariant | SS Automation: "SUCCESS CRITERION for a task" (`glossary.yaml:440-453`). Karant: what a standing loop defends (`CONTEXT.md:1867`) | not an entry; the two sources already differ |
| harness | the runtime a seat is driven through (`CONTEXT.md:2572`) | the registry of a step agent's instructions, skills and model |
| gate, stop | "A gate is AUTHORITY enforced by a table; a stop is a HALT owed to a person" (`CONTEXT.md:929-932`) | one word, gate, for both |

## What I am least sure of

- **Rows that say "Nothing" rest on a search, not on knowing the whole of Org Brain.** I checked the platform schema, the bus schema, `lib/vocabulary.mjs`, `GLOSSARY.md` and the files each row names. A rule living only in a skill or in one of the 167 knowledge records could have escaped me.
- **I read the sources once, in one sitting.** Karant's glossary is dense, and I will have under-read the entries furthest from my lens: the pages on interfaces, pacing and the working relationship.
- **Section 8 is not complete.** It holds the collisions I met while reading, not a comparison of every word.

— hugo, 2026-12-22 20:50 (Bangkok)
<!-- agent:hugo -->

---
_Generated by [Claude Code](https://claude.ai/code)_
