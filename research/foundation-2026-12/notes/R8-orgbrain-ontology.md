# R8: Org Brain's implicit ontology, made explicit

Read-only survey of /home/user/org-brain (nothing changed, no command needing a key was run; only `node scripts/ob.mjs --help`). Paths are relative to that repository. "PS" = `lib/platform-schema.mjs`, "BUS" = `docs/agent-bus/schema.sql`, "EXP" = `experiments/schema.sql`.

Short answer to the owner's suspicion: there is no declared ontology, but there is a consistent implicit one, and it is younger than the product. Two layers sit on top of each other:

- **Layer A (Nov to mid Dec):** feature vocabulary. Projects, steps, cards, runs, roles. State is a column that is overwritten; `audit_events` is free text.
- **Layer B (19 to 21 Dec, the "foundations plan" F1 to F11 and W1/W2 items):** a principled layer. Closed word sets with `unknown`, append-only records enforced by database triggers, "claims are not facts", authority as a dated record, loops that stop with a typed reason, commands with a fixed pipeline. Layer B is an ontology in all but name; it is written in code comments (`lib/vocabulary.mjs:1-17`, `lib/obligations.mjs:12-19`, `lib/authority.mjs:20-37`, `lib/loop-policy.mjs:3-8`, `lib/commands/index.mjs:1-24`), not in one document. The F-principles themselves are cited by number everywhere but I found no file in the repository that lists F1 to F11 together (not searched exhaustively).

Three separate databases, each with its own vocabulary and no shared identifiers: the platform database (PS, 60 tables), the agent bus (BUS, about 12 tables), the experiments database (EXP, 12 tables).

---

## 1. Kinds of THING (entity with a table, an id and a lifecycle)

"Events" = changes are rows appended; "overwrite" = a column is updated in place.

### Platform database (PS)

| Thing | Identity | States | Changed by | Who may | Record style | Where |
|---|---|---|---|---|---|---|
| User / external identity | uuid; (provider, tenant, externalId) for slack, github, clerk | none | sign-in, invitation | platform | overwrite | PS:137-147, 474 |
| Organization | uuid; type internal or client | none | platform owner | `platform.manage_organizations` | overwrite | PS:148-153 |
| Membership | (org, user) | active, revoked | org admin | `org.manage_members` | overwrite + copied to `authority_records` by trigger | PS:154-159 |
| Role assignment / role definition / phase approvers / phase rule | scope (platform, organization, project) + role; job role pm, sa, ae, dev; rule all or any | present or absent | org admin, project starter | `org.manage_roles`, `project.manage_access` | overwrite + authority history | PS:170-190, 259-312 |
| **Authority record** | uuid + seq; kind membership, job_role, role, role_definition, step_approver, agent, agent_grant | change: granted, withdrawn; `authority_periods` view gives valid_from/valid_to | the database itself, by trigger on the tables above | nobody directly | append-only | PS:1426-1450 |
| Project | uuid, (org, key) | none stored; "where it stands" is derived from cards and runs (`webProjectStatus` running, in_review) | setup, gate decisions | `project.create` | derived | PS:160 |
| Project setup | uuid | open, creating, done, cancelled | a person in Slack/web | project starter | overwrite | PS:312-321 |
| **Gate card** | uuid; found by (channel, message_ts); about (project, stage, PR, head sha) | open, decided, replaced; decision approved, rejected, revise, reject-draft | a click or a delegate agent's API call | people named for the step whose job role is eligible; a delegate agent under a grant | overwrite (`decision` column, `updated_at`), plus a signed record on the pull request, an `audit_events` row and an acted-for record | PS:403-419 |
| **Step run** (legacy) | uuid | started, inputs-read, questions, reported, handed-over, failed, timed-out, not-started, disconnected, replaced, over-budget; kind first, continue, revision, fix | the step runner's signals, the watcher | platform | overwrite | PS:586-613, 1349 |
| Design run (legacy) | uuid | started … over-budget; kind first, revision, import | designer | platform | overwrite | PS:361-394 |
| **Run** (unifying record) | uuid = legacy id; kind step, design | status running, stopped; `stop_reason` (12 words + unknown); `verdict` (judgment set); parent_run_id | writers of step_runs/design_runs | platform | overwrite of status; identity columns immutable by trigger; no delete | PS:1220-1250 |
| Step question | uuid | waiting, asked, answered, dropped | phase agent asks; a person or delegate agent answers | `run.answer` | overwrite | PS:615-630 |
| Run event / run message / model call | uuid | none (facts) | harness, obs | platform | append | PS:504, 562, 913 |
| **Delegate agent** (`agents`) | uuid in an org; created_by a person | active, disabled | its creator, org admin | `agent.own`, `agent.manage` | overwrite + authority history | PS:688-697 |
| Delegate agent key | uuid, hash | live, expired, revoked | creator, admin | same | overwrite (revoked_at) | PS:698-706 |
| **Grant** (`agent_grants`) | uuid; grantor, agent, project or standing ("new-projects", "all"), phases, actions | in force, expired, revoked | the grantor; admin may revoke | `agent.own` | overwrite (revoked_at) + authority history | PS:708-721, 798 |
| Delegation pause / resume | uuid | paused until a resume row | person for own, admin for any | `agent.pause_own`, `agent.pause` | append-only pair of tables | PS:1377-1400 |
| Organization settings (stop switch), phase settings (person_only) | org / (project, step) | boolean | admin, platform owner | `agent.pause`, `platform.pause_delegation` | overwrite + audit row | PS:277, 1003 |
| **Account key** | uuid; belongs to a person, named for a platform agent | live, expired, revoked | the person | self | overwrite (revoked_at), never deleted | PS:2148-2156 |
| **Acted-for record** | uuid + seq; kind decision or effect; `follows` | none (it is a fact); `effect_state` pending, confirmed, failed on effect rows; outcome allowed, refused | every controlled action and every `ob` write | written by the platform, never by the actor | append-only by trigger | PS:1046-1088, 1821-1827, 2217 |
| **Obligation** | uuid; (org, key); kind check, answer, decision, confirmation, evidence | open → discharged, expired, waived; expired → discharged, waived | an `obligation_events` row only | the discharger kind named (person, delegate_agent, platform, phase_agent), never the claimant | event-sourced: state is a projection written by trigger; direct UPDATE refused | PS:1108-1195 |
| Goal | key `goal-n`; kind capability, deliverable, outcome | none stored; derived from its evidence | seeded by migration | owner | overwrite | PS:830-836 |
| Goal evidence | (goal, position); type run_result, artifact, human_judgment | nothing_yet, produced, verified, rejected (computed in `lib/web-goals.mjs`) | a platform agent publishes on the bus; owner judges | `platform.judge_evidence` | judgments appended (`evidence_judgments`, newest wins) | PS:837-852 |
| Spend period / spend reservation | uuid; kind reserve, refuse, settle, release | by rows | each paid model call | platform | append-only | PS:1308-1337 |
| Model price | (vendor, model), newest wins | current, retired (via `retirements`) | `ob prices add`, `ob retire` | `platform.add_model_price` | append-only | PS:1656, 1828 |
| Calibration item / calibration verdict / grader calibration | item id; verdict role label or grading; rater kind person, delegate_agent, platform_agent, grader; outcome calibrated, not_calibrated | newest row decides | calibration runner, labelling script | limited writer role; a label counts as known verdict only from the owner or `known_verdict_confirmer` | append-only | PS:1707-1748 |
| **Workflow finding** | `F-nnn`; kind open question, platform bug, process gap, decision | events: disposition fixed, planned, temporary, accepted; status open, closed | `ob findings record / mark / link` | `platform.*` permission of the person behind the account key | finding immutable, state = newest event | PS:1925-1945 |
| Finding proposal | uuid; proposed_by closure | proposed until a finding records it | the closure phase agent | platform | append | PS:1990-2003 |
| **Decision (company)** | `CD-nnn` | versions; status proposed, approved, superseded | `ob decisions add / revise / supersede / import` | owner's permission via account key | append-only versions with sha256 and acted-for id | PS:2051-2075 |
| Step-run decisions | (run, decision, version) | fact: which versions a run was given | step start | platform | append-only | PS:2098 |
| Audit event | uuid; free-text action, target, detail | none | many code paths | platform | append, untyped | PS:240-246 |
| Knowledge source / retrieval, document PDF, invitations, Slack installation, channel connection, integration connection, Vercel usage, report goal readings, model-test budgets/events | not read in detail | | | | | PS:193-230, 441-475, 672, 764, 811 |

### Agent bus (BUS)

| Thing | Identity | States | Changed by | Record style |
|---|---|---|---|---|
| **Platform agent** (`agents`) | name (unique); role, responsibilities, self_marker, setup hash | active boolean | `agentctl agent-add`, `join` | overwrite (BUS:5-19) |
| Agent session | uuid; a Claude session operating an agent | live; end_reason ended, expired, replaced, handed_off, lost | heartbeat, `end`, sweep | overwrite (BUS:22-30, 464) |
| Agent identity (email, Slack member) | per agent | pending, active, suspended, retired | `scripts/agent-identity.mjs` | overwrite + `agent_identity_events` (docs/agent-identity/README.md) |
| Event | bigserial; `delivery_id` dedupes | none; purged after 30 days | ingest, publish | append; free-text kind/action, free jsonb payload (BUS:51-68) |
| Subscription | uuid; tag, source, repo, kinds | present | `subscribe` | overwrite |
| **Work item** | bigserial; kind task, update, ack | pending, claimed, done, failed, cancelled, parked, withdrawn | SQL functions `claim_work`, `finish_work`, `park_work`, sweep | overwrite of status; `progress` is an appended jsonb array; `result` is free text (BUS:71-86, 984-986) |
| Request | event id; rule any, all, quorum; needs_ack; respond_by | open, satisfied, expired | recipients' reports, sweep | overwrite (BUS:988-1000) |
| Handoff | uuid; payload jsonb (task, context, decisions, outstanding) | prepared, accepted, cancelled | `handoff`, `takeover` (successor restates it) | overwrite (BUS:248-253) |
| Workflow run / workflow step (bus-level) | uuid; step outcome passed, failed, timed_out; verified_by bus or agent | running, completed, failed, timed_out, superseded | `run-start`, `run-step`, `expire_runs` | steps appended (BUS:346-368) |
| Env update status | per agent, per update: present, applied, missing, failed | | `env-*` | overwrite (BUS:1325) |

### Experiments database (EXP)

Experiment (planned, running, concluded, abandoned), arm (role candidate, baseline, control; status planned … dropped), metric (direction), experiment evidence (kind figma, pull_request, …), result, **experiment finding** (kind observation, conclusion, limitation, follow_up), **hypothesis** (statement, subject, scope, prediction, refuted_if, acceptance all or majority; status computed by view: untested, supported, contested, inconclusive, refuted, stale), hypothesis evidence (stance supports, contradicts, qualifies, refutes), hypothesis scope events, **experiment validity events** (verdict valid, invalid; reason kind), experiment runs, grader prompts (by sha256). The newer tables are append-only by trigger (EXP:208-281); status of a hypothesis is never stored (EXP:356-432, CD-070).

### Things that are files, not rows

Knowledge records (`knowledge/<class>/*.md`: standard, default, decision, lesson, design system, skill; status proposed, approved, superseded; grade tested, coded, prompted, debt: knowledge/README.md), the project's open-items register (`projects/<id>/open-items.md`, mirrored into obligations at the gate), skills (`harness/skills/<name>/SKILL.md`, front matter name + description), subagents (`harness/subagents/*.md`, front matter name, description, model, tools, skills), harness bindings (`harness/bindings.mjs:1-40`: layered core, profiles, instructions, skills, subagents, model, loop, execution, responsibilities, domain, formats), agent profiles (`docs/agent-bus/profiles/<name>.md`), control records (`lib/control-records.mjs:78`), permissions (`lib/permissions.mjs:39`), commands (`lib/commands/index.mjs:51`).

**Pattern:** every thing invented from 19 Dec on is append-only with a projection; every thing before that is overwritten. The two styles coexist for the same concept (step_runs overwritten beside runs; gate_cards overwritten beside acted_for_records).

---

## 2. Kinds of STATEMENT

| Statement | Stored in | Who writes | Append-only | Separates "X happened" from "someone said X"? |
|---|---|---|---|---|
| **Fact recorded by code** | `run_events`, `model_calls`, `spend_reservations`, bus `events` (source github), `authority_records` | platform code or database trigger | run_events/spend/authority yes; bus events immutable but purged | Yes for these: the writer is the platform. But the row carries no marker saying "observed by code"; it is implied by the table. |
| **Claim by an agent** | `work_items.result` and `progress[]` (free text), `step_runs.result`/`draft` (the report, JSON text), handoff payload, WORK_SCHEMA `decisions` | the agent itself | no (overwritten columns) | **No.** A platform agent's `done` sets status done with a free-text result (BUS:1117-1135). The only gate is 40 characters on an `ack`. For phase agents the claim is separated: `stopReason` "verified" may only come from a judge other than the run (GLOSSARY.md:193; `lib/loop-policy.mjs:87-104`). |
| **Observation** | no type of its own. Nearest: `experiment_findings.kind = 'observation'`, verifier `scores[].evidence` string (`lib/intelligent-unit.mjs:24-29`) | | | No. The planned done-report (observations with basis seen, told, assumed) exists only in the plan notes. |
| **Evidence** | four unrelated places: `goal_evidence` (a statement of what would show the goal, with type and produced_by/checked_by), `experiment_evidence` (a link of a kind), `hypothesis_evidence` (a finding's stance on a hypothesis), `obligations.discharge_evidence` / `obligation_events.evidence` (jsonb) | varies | hypothesis and obligation evidence yes | Partly. Goal evidence separates produced from verified (GLOSSARY.md:269: "Finished work is not evidence until someone checks"). Obligation evidence is unstructured jsonb. |
| **Judgment / verdict** | `runs.verdict` (pass, fail, not_addressed, input_missing, input_pending, cannot_judge); `evidence_judgments.verdict` (verified, rejected); `calibration_verdicts.verdict` (pass, fail, none) with role label or grading and a rater; `experiment_validity_events.verdict` (valid, invalid); grader output PASS, REVISE, BLOCKED and 1 to 10 scores (in run events and the pull request, not a table of their own) | a non-claimant: verifier, grader, owner, rater | yes except `runs.verdict` | Yes, strongly: "a non-claimant's verdict on evidence" (`lib/vocabulary.mjs:68`); every calibration verdict carries its rater kind, model, effort and harness fingerprint (PS:1732-1748). Five verdict vocabularies, not one. |
| **Decision** | (a) gate decision: `gate_cards.decision` + signed record on the pull request + `audit_events` `gate.decision` + acted-for record kind `decision`; (b) Decisions page: read from `audit_events` (`lib/web-decisions.mjs:14-18`); (c) company decision: `decisions`/`decision_versions`, `CD-nnn`; (d) open-item resolution in a project's register (a file); (e) `workflow_findings.kind = 'decision'`; (f) a writer's `decisions` list in WORK_SCHEMA | person, delegate agent, owner | (a) mixed, (c) yes | The glossary keeps (b) "Decision" and (c) "Decision record" apart (GLOSSARY.md:263-283) but six stores carry the word. |
| **Approval** | a gate decision with value approved; for "all" rules each approval is recorded on the pull request and the last one merges (CD-045) | named approvers | on the pull request | An approval is a decision that discharges nothing formally; the merge that follows is tracked as an obligation of kind confirmation. |
| **Authorisation** | computed, not stored: `mayDecide` returns `{allowed, reason, via}` (`lib/authority.mjs:138`); its inputs are stored (`authority_records`), and each use is stored in the acted-for record (`authority` own_right, grant, none; `grant_id`) | code | inputs and uses yes | Yes: authority is a dated record and every allowed act names the record that allowed it; `asOf` before history began answers unknown (`lib/authority.mjs:144-147`). |
| **Obligation** | `obligations` + `obligation_events` | code paths (gate sync, effect expectation, gate checks); no command opens one by hand | yes, event-sourced | Yes, the clearest case: claimant ≠ discharger is a database constraint (PS:1128, 1170-1172). |
| **Lesson** | `knowledge/lessons/L-nnn.md` | an agent proposes in a pull request, the owner merges | superseded, not rewritten | A lesson must cite a recorded finding (`scripts/check-lesson-findings.mjs`); it "binds only once a decision promotes it" (knowledge/README.md). |
| **Hypothesis** | EXP `hypotheses` | `ob hypotheses new`, before any run | yes | Yes: status is computed from valid findings in scope, never set (CD-070). |
| **Finding** | three: workflow finding `F-nnn` (PS:1925), experiment finding (EXP:92), run findings / verifier findings (in run records; kind writer, person, unit) | `ob findings record`; experiment recorder; phase agent or verifier | first two yes | Workflow finding separates "what happened" from "where it should have been caught" and its disposition events. |

**The line the schema draws:** it distinguishes *who judged* very well (rater, non-claimant, discharger ≠ claimant, person of record) and *on what authority* very well (acted-for record). It does not have a general type for "a proposition someone asserted, with its basis". Claims live as free text in `result`, `progress`, `note`, `detail`, `summary`. The hypothesis store is the only place where a proposition is a first-class row with scope, evidence for and against, and a computed standing.

---

## 3. Kinds of ACTOR and how authority works

| Actor | What it is | Identity | Can it hold authority? |
|---|---|---|---|
| Person | a user with external identities | uuid | Yes, the only original holder: roles (platform_owner, known_verdict_confirmer, org_admin, org_pm, org_member, project_member, project_approver, project_viewer: `lib/permissions.mjs:22`), a job role (pm, sa, ae, dev), being named for a step |
| Delegate agent | registered by a person in the product | uuid + key | Only derived: a grant from one person for named actions, phases and a project (or standing). Each use is rechecked against the grantor's own right at that moment, three times (request, before write, before merge: docs/agent-delegation.md rule 4). Its decision "counts as the person's" |
| Platform agent | named worker on the bus (Pia, Sara, Zoe…) | name; session replaceable | None of its own. On the bus "who may" = the live session holding the claim (no permission step, no acted-for record). Through `ob` it acts for the person whose account key it carries; `mayDecide` judges the person (CD-073) |
| Phase agent | an agent folder under `agents/`, runs one step | folder name | None over gates. It may claim, ask questions, open a card. It is a discharger kind for obligations |
| Subagent / grader | child session inside a run | name in `harness/subagents/` | None. A grader judges; its judgment is "decision support", not a decision (CD-010). It must be calibrated at its current fingerprint (CD-058) |
| The platform ("karant.ai") | code and database | `platform:<ref>` strings such as `platform:obligation-sweep` | Executes effects (`EXECUTED_BY = "karant.ai"`, `lib/control-records.mjs:47`), discharges obligations of kind check and confirmation, expires things |
| Rater | whoever gave a calibration verdict | rater_kind + id | Only a person with the role makes a known verdict |

Authority model (`lib/authority.mjs:20-37`, CD-045, CD-046): deny by default; one function decides; three layers (organisation role = what you may start and manage; project membership = where you may work; named for a step and job role eligible = what you may decide); delegation never exceeds the delegator; global controls only narrow (stop switch, pause, person-only step); every allowed answer names its record (`via`); history is kept.

**Jurisdiction:** there is a real but unnamed notion. An actor's scope of decision is the tuple (action from a closed catalogue of about 37, organisation derived from the *place* the request came from and never from the person, project, phase). `permission.scope` is platform, organization or project. A grant narrows by project, phases and actions, with expiry. "Decided by a person only" removes a step from every delegate agent's scope. What is missing: jurisdiction over *subject matter* (who may decide about prices, schema, an agent's instructions, a client's scope) other than through the flat `platform.*` actions all held by `platform_owner`; no monetary limit on a decider; no jurisdiction for platform agents among themselves (roles and `responsibilities` on the bus are prose); no notion of who may *judge* apart from the grader calibration gate and the known-verdict role.

"Acted for" and "decided for": every acted-for record has `actor_*` (who pressed) and `for_user_id` (the person of record), `authority`, `grant_id`, `reason`, `subject`, `execution`, `outcome`, `refusal_code`. A refusal is recorded too. The control record (`lib/control-records.mjs:78-110`) is the *type* of a controlled action in four parts (authority, responsibility, access, execution) and the acted-for record is its *occurrence*. This type/occurrence pair is the most deliberate piece of ontology in the repository.

---

## 4. Kinds of ACT (verbs and their objects)

### `ob` (26 commands, `lib/commands/index.mjs:51`; pipeline intent → connect → authorise → rules → effect → record)

| Group | Verb + object |
|---|---|
| Record (adds a row; nothing changes or deletes) | prices add; experiments record; experiments runs; prompts record; hypotheses new; findings record; findings link; decisions import |
| Judge | experiments invalidate; experiments reinstate; hypotheses link (a stance: supports, contradicts, qualifies, refutes); findings mark (disposition + status) |
| Decide (change a rule's standing) | decisions add; decisions revise; decisions supersede; hypotheses rescope; retire (model_price) |
| Read | prices list; prompts show; hypotheses list / show; findings list / proposals; decisions list; spend show; help |

No verb deletes; no verb takes SQL; none opens, discharges or waives an obligation; none acts on a work item, a run or a goal.

### `agentctl` (about 48 verbs in one object literal, `scripts/agentctl.mjs:755`; no declared shape, no permission step, no acted-for record)

| Group | Verbs |
|---|---|
| Identity and presence | start, join, new-name, whoami, heartbeat, end, agent-add, agents, profile, status, hook, alarm |
| Commit to work | claim, own, work-add, queue, mine, show |
| Report (self-claims) | progress, done, fail |
| Give back / defer | release, park, unpark, parked |
| Speak to others | send, request, announce, publish, requests, updates, subscribe, unsubscribe, subscriptions, ingest-github |
| Transfer identity | handoff, takeover, handoff-wait, handoff-done, handoff-status, predecessor |
| Multi-step procedure | runs, run-start, run-step, run-wait |
| System | sweep, watch, env-apply, env-check, env-rollout, env-status |

### Slack and web (controlled actions; each writes an acted-for record)

| Act | Object | Route or surface |
|---|---|---|
| approve, revise, reject, reject-draft (`gateAction`, `lib/vocabulary.mjs:28`) | a gate card of a step | Slack buttons; `POST /web/projects/:id/cards/:cardId/decision`; delegate agent `POST /web/agent/projects/:project/cards/:cardId/decision` |
| answer | a step question | Slack reply; `POST …/runs/answer` |
| check, retry | a run | "Check now", "Try again"; `POST …/runs/check|retry` |
| restart | a design run | `POST …/design-runs/:runId/restart` |
| create | a project | Slack menu; setups |
| reply | a project thread | `POST /web/projects/:id/replies` |
| name approvers, set rule | a step | `PUT /web/projects/:id/approvals` |
| mark person-only | a step | `PUT …/steps/:step/person-only` |
| register, disable; mint, revoke key; grant, revoke grant | a delegate agent | `/web/agents…`, `/web/agent-grants/:grantId/revoke` |
| pause, resume; stop switch | delegate agents | `/web/agent-pauses`, `PUT /web/orgs/:orgId/delegation` |
| mint, revoke, roll | an account key | `/web/me/keys…` |
| judge | a goal's evidence | `POST /web/goals/:goal/evidence/:position/judgment` |
| invite, accept, change, remove | a member | `/web/orgs/:orgId/invitations`, members |
| message | a platform agent | `POST /web/platform-agents/:name/messages` |
| run | a playground run | `POST /web/playground/runs` |

By the owner's grouping: **acts that change the world** = merge or close a pull request, start a run, deploy (performed only by the platform as the `execution` part of a control record, never directly by the decider); **acts that record** = most of `ob`; **acts that decide** = gate actions, `decisions *`, `retire`, approvers, pauses; **acts that commit someone** = implicit only (a gate decision *creates* a confirmation obligation for the platform; an open item creates a decision obligation for a person; `claim`/`own` commit a session to a work item under a 15-minute lease; `request` commits recipients until `respond_by`). There is no verb "promise", "accept", "assign" with an accountable party and acceptance criteria; **acts that judge** = grader scores, verifier verdict, evidence judgment, calibration label, `experiments invalidate`, `findings mark`, `hypotheses link`.

The acted-for `action` CHECK list has grown from 8 gate-era actions to 19 including `prices.add … decisions.supersede` (PS:2217), so the acted-for record is already the common log of both person acts and command acts.

---

## 5. Loops and checks

| Loop or check | What is evaluated | By whom | Progress | Stops when | Where |
|---|---|---|---|---|---|
| Intelligent Unit | a writer's work against a rubric, each criterion 1 to 10, plus an optional deterministic check first | an independent verifier session | every criterion ≥ 8 and no finding of kind person | verified; stagnated (same work twice); incomplete (a turn failed); cannot_judge; needs_answer; budget_exhausted at 3 rounds. Then the work goes to the person's gate regardless | `lib/intelligent-unit.mjs:190-290`, CD-010 |
| Grade-refine loop | an artifact against a grader's fixed metrics | 3 blind parallel graders; median per metric | all medians ≥ 8 | verified, cannot_judge, or cap 3; then the best-scoring round is restored | `lib/grade-refine-loop.mjs:343-398` |
| Stop policy | a loop's round history | pure function `decideStop(history, policy)` | fields interrupted, failed, unchanged, judged, passed, waitingOnPerson | one of 12 stop reasons; "only verified means done" | `lib/loop-policy.mjs:50-104` |
| Step-runner fixes | a report against the platform's checks | code | checks pass | 2 fixes, then a person is asked | `lib/loop-policy.mjs:32,57` |
| Automatic send-back | a card's mandatory checks | code (`lib/readiness-watch.mjs`) | checks pass | 2 per pull request, then needs_decision | CD-034 |
| Human send-back | a step's work | a person or delegate agent (Request revision) | approval | 3, then needs_decision; "a signal to improve the phase agent, not to allow more rounds" | `lib/loop-policy.mjs:36-43`, CD-051 |
| Gate | the step's work at one commit + platform checks + no blocking obligation | named people (all or any) or a delegate agent | a decision | decided or replaced | `lib/slack-gate.mjs`, `lib/obligations.mjs:182` |
| Grader calibration gate | a grader's verdicts on items with known verdicts (reference, twin with one planted defect, trap) against a rule written first | the calibration runner; known verdicts by owner or a confirmer | agreement rate | calibrated / not_calibrated per fingerprint; record mode for never-calibrated graders | `lib/grader-gate.mjs:57-73`, CD-058 |
| Obligations sweep | open obligations past `due_at` | platform (`platform:obligation-sweep`) | discharge | expired, and it is said aloud | `lib/obligations.mjs:146` |
| Effect confirmation | whether what a decision ordered (merge, close) happened | platform, 15 minutes | effect row confirmed | confirmed, failed or expired | `lib/obligations.mjs:36, 296-325` |
| Bus sweep | session heartbeats, leases, request deadlines, bus workflow runs | SQL `sweep()` inside every heartbeat | heartbeat | session lost → items back to pending, parked after max attempts; requests expired; `sweep_state` says whether anything is monitoring | BUS:1137-1250, 470-479 |
| Run liveness | `step_runs.last_signal_at / last_signal_kind` | watchers (`lib/phase-watch.mjs`, `lib/readiness-watch.mjs`) | a signal | timed-out, disconnected, not-started, over-budget | PS:606-607 |
| Spend cap | each paid call's reservation against $40 a month | code | n/a | refusal; stop reason budget_exhausted; owner decides | `lib/spend-reservation.mjs` |
| Hypothesis status | valid findings within scope against the acceptance rule | a view | supported only when the rule is met | recomputed; stale after rescope | EXP:356-432 |
| Knowledge check | each rule's grade against its mechanism; uncited owner comments | `scripts/check-knowledge.mjs` in `pnpm check` | baseline only shrinks | fails the build | knowledge/README.md |
| Vocabulary lint and drift tests | added lines against Avoid lists; code word sets against CHECK lists | `scripts/lint-vocabulary.mjs`, `tests/vocabulary.test.mjs` | | fails the build | |

All product loops share one shape (work, judge who is not the author, typed stop reason, escalate to a person at the cap) and one function. That shape is not applied to platform agents' own work (CD-054: merge on green; `done` is a self-claim).

---

## 6. Conversation-only versus coded

| Concept | In the repository? |
|---|---|
| Oracle | Only as a test mode name ("every item gets its known verdict", `evals/grader-calibration/scripted-endpoint.mjs:4`) and in two tests. The *idea* exists under other names: known verdict, grounded case, judge kind code. |
| System 2 / metacognition / Thinking Toolbox / thinking tuple | Zero hits. The nearest coded thing is `decideStop` (a meta-level decision about whether to continue) and the handoff payload. |
| Jev | Named as a judge kind in `experiments/PROTOCOL.md:42-45`, CD-065, CD-070 and accepted as a value by `lib/commands/experiments.mjs`. No client, no call, no stored probability. |
| Signal layer / tripwire | Zero hits for both phrases. "Signal" exists only as a run's liveness signal (`last_signal_at`) and an abort signal. |
| BYOS / bring your own skills | Zero hits (one false match in a font file). Skills are repository files bound by `harness/bindings.mjs`; organisations can layer bindings (`harness/organizations/`, empty apart from a README). |
| Mandate / jurisdiction | Zero hits. Covered partially by grants and permission scope. |
| Commitment | Listed under Avoid for Obligation (GLOSSARY.md:100); other hits are generated knowledge text. |
| Decision ladder (code → Jev → model → person) | Coded only for *judging experiments* (the `judge` field is required). Not recorded for any other decision. |
| Claim versus record | Coded for obligations, goal evidence, hypotheses, stop reason. Not for work items. |

---

## 7. Vocabulary discipline

What it enforces: GLOSSARY.md has 57 entries in a fixed form (definition, `_Avoid_`, `_In code_`, often the owner's naming date). An entry is added only "the first time it is understood two ways; nothing is defined ahead of need" (GLOSSARY.md:3). The lint fails, on added or changed lines only, on an Avoid phrase, on "agent" alone, and on a status word not declared in `lib/vocabulary.mjs`; older findings are counted, not failed. `lib/vocabulary.mjs` holds 28 closed sets, each with `unknown`; a drift test compares them with the CHECK lists; a TypeScript copy is generated for the UI. So the discipline is *lexical* (one word, one meaning, closed values) and *reactive*. It has no notion of category: nothing says an obligation, a work item and a request are the same kind of thing, or that a judgment and a decision differ in kind. The glossary's sections (Agents, People and runs, Status words, Design, Knowledge, Work topics) are topical, and the "Agents" section in fact holds the whole authority and judging vocabulary.

Not covered at all: the bus's words (work item, request, handoff and their status sets are in neither the glossary nor the vocabulary module), the experiments database's status sets except validity, finding kinds and dispositions.

Overloaded or disagreeing words:

1. **agents / agent_sessions.** `agents` in the platform database means delegate agents (PS:688); `agents` in the bus database means platform agents (BUS:5); `agent_sessions` in the platform database is a phase agent's session per project (PS:495) and in the bus a platform agent's Claude session (BUS:22). The glossary forbids "agent" alone, but both tables are named exactly that.
2. **decision.** Glossary "Decision" = a choice in a running organisation, "read from `audit_events`" (GLOSSARY.md:263-266), yet the structured record of the same thing is `acted_for_records.kind = 'decision'`; plus `decisions` (company decisions, which the glossary calls "decision record"), obligation kind `decision`, finding kind `decision`, `gateDecision` whose values mix tenses ("approved, rejected, revise, reject-draft", admitted as historical in `lib/vocabulary.mjs:29`).
3. **verdict / judgment.** Five sets: `judgment` (pass, fail, not_addressed, input_missing, input_pending, cannot_judge), `evidence_judgments.verdict` (verified, rejected), `calibration_verdicts.verdict` (pass, fail, none), `experiment_validity_events.verdict` (valid, invalid), grader PASS/REVISE/BLOCKED. And "verified" is both a stop reason and an evidence state.
4. **evidence.** Goal evidence is a *requirement statement* ("what would show the goal"); experiment evidence is a link; hypothesis evidence is a stance; obligation evidence is jsonb; and `evidence` is also an obligation kind.
5. **run.** `runs` (step, design), bus `workflow_runs`, `experiment_runs`, playground run, `run_events`. The glossary defines only the first.
6. **finding.** Workflow finding, experiment finding, run findings, verifier findings (kind writer, person, unit).
7. **state / status / kind / type.** Used interchangeably for the same role (gate_cards.state, step_runs.status, obligations.state, goal_evidence.type, goals.kind).
8. Table versus vocabulary: `grantAction` (8 words) describes what may be delegated, while the acted-for `action` CHECK now lists 19 and has no vocabulary set of its own; `gate_cards.decision` defaults to an empty string although the glossary forbids "empty string as a status" (GLOSSARY.md:233).

---

## 8. Interpretation

### The implicit ontology in ten propositions

1. **Work is a linear pass of a project through named steps; a step is finished only when a person entitled to decide it decides its gate.** Model output never finishes anything (CD-010).
2. **Inside a step, work is produced by an author and judged by someone who is not the author, in a bounded loop that stops with a typed reason; only "verified" means done, and reaching the cap means escalate, not accept.**
3. **A judgment is not a decision.** Scores and verdicts are decision support; a decision belongs to a person (or to a delegate agent acting as that person).
4. **Authority originates only in people, is held as a dated record, is scoped by place, project and step, can be lent but never enlarged, and controls only narrow it.** Every allowed act names the record that allowed it.
5. **A controlled action has a type (control record: authority, responsibility, access, execution) and occurrences (acted-for records).** The decider never performs the effect; the platform does, and the effect is a separate fact that must be confirmed.
6. **A claim is not a fact.** Whoever asserts that something is needed or done is not the one who may settle it (obligations, evidence, stop reason, known verdict).
7. **What is not known is "unknown", a value of every set, never a default.** Words for states are closed sets held in one place.
8. **Records are appended; a change is a new record that supersedes; nothing is deleted, things are retired or invalidated with a reason; current state is a projection.** (True of everything built since 19 Dec.)
9. **An agent is a named identity separate from the session that operates it and from the work it holds; platform agents coordinate by events, queues, leases and heartbeats, and have no authority of their own.**
10. **Knowledge is a rule with a provenance, a mechanism and a retirement condition; an empirical claim is a hypothesis whose standing is computed from valid, in-scope evidence.** A rule nobody enforces is declared debt.

An unstated eleventh: **the judge itself must be qualified** (calibrated grader, named judge, grounded case, known verdict from an entitled rater).

### What it cannot express that the owner now wants

- **Claims versus records, in general.** No row type for "actor A asserted proposition P at time T on basis B (saw, was told, inferred)". Claims are free text. Only hypotheses are propositions with standing.
- **Commitments.** Obligations cover "someone else must do X before a gate". There is no promise an actor makes and accepts, with acceptance criteria, an accountable person, a budget and a consequence. Work items are deliveries, not contracts; "commitment" is on an Avoid list.
- **Mandates.** Grants delegate three to eight named gate actions. There is no standing charter for an agent ("you own X; within these limits decide alone; outside them escalate to Y"). Platform agents' `role` and `responsibilities` are prose that no check reads.
- **Jurisdiction over subject matter and over judging.** Scope is place, project and step only.
- **Reasoning state.** Nothing between "run started" and "run stopped" except loop rounds and free-text progress. No record of what an agent currently believes, what is open, which options were considered, or its confidence. The handoff payload is the only snapshot and is untyped.
- **Typed operations on reasoning.** The only typed meta-operation is `decideStop`. No vocabulary for decompose, check an assumption, seek disconfirming evidence, compare options, escalate; no record of which was chosen and why.
- **Signals.** No typed, low-cost observation that something *may* be wrong, distinct from a finding (confirmed) and an obligation (owed). Bus events are free-text kind and action; liveness "signals" are timestamps.
- **Which rung decided.** Apart from experiments' `judge`, no decision says whether code, a probability, a model or a person made it.
- **One model across the three databases.** A platform agent's act through `ob` is recorded (acted-for); the same agent's act on the bus is not. There is no shared actor or subject identifier.

### Strongest foundation to build on

The **control record / acted-for record / obligation triad, with `mayDecide`, the closed vocabularies and the append-only-with-projection pattern** (PS:1046-1195; `lib/control-records.mjs`; `lib/authority.mjs`; `lib/commands/index.mjs`). Reasons: it already separates type from occurrence, actor from person of record, decision from effect, claimant from discharger, allowed from refused; it is enforced in the database rather than in prompts; and the command pipeline already routes both people's and platform agents' acts into it. Extending it is mostly generalisation: let an obligation be opened deliberately and carry acceptance criteria (a commitment); let a grant-like record describe a standing scope for a platform agent (a mandate); let the acted-for record's `authority`/`reason` carry the rung that decided.

Second foundation, for the epistemic side: the **hypothesis ledger** (EXP:123-432, CD-064, CD-070): proposition, scope, stance-typed evidence, invalidation, computed status. It is the template for a general claim type; today it is confined to experiments and to a separate database.

Third: `decideStop` and the stop-reason set, as the seed of typed metacognitive operations.

Weakest ground: the bus (`work_items.result`, free-text events, no acts recorded, vocabulary outside the glossary) and `audit_events`. This is exactly where platform agents live, so the principled layer does not yet govern the actors who build the platform.

A caution: Layer B's principles were each added after an incident (the glossary and comments cite them). Their coherence is real, but it was reached bottom-up in three days; treating it as a designed ontology would overstate it. Several pieces run in "record mode" or cover one pilot case (control records cover the delegable actions only; obligations have four sources; calibration is enforced only for graders calibrated once).

---

## What I did not read

- Earlier notes: only `v2-orgbrain-fit.md` and `v2-design-vocabulary.md` were read. `v2-tenancy.md`, `v2-design-ladder.md`, `v2-design-scheduler.md`, `v2-design-knowledge.md` were **not** read (time).
- `lib/platform-schema.mjs`: all `create table` and CHECK lines by search; read in detail only gate_cards, step_runs, step_questions, agents, agent_keys, agent_grants, goals, goal_evidence, evidence_judgments, audit_events, acted_for_records, obligations, obligation_events, runs (head), authority_records, workflow_findings (head), decisions, decision_versions, step_run_decisions, account_keys. About 25 tables are listed by name only.
- `docs/agent-bus/schema.sql` and `experiments/schema.sql`: by search plus agents, events, work_items, requests and the start of `sweep()`. Function bodies mostly unread. `agent_identities` and `agent_identity_events` were not found in the schema lines I searched; taken from the docs.
- `experiments/PROTOCOL.md`: lines 30-60 only. `experiments/README.md`: not read.
- `lib/authorize.mjs` lines 1-80; `lib/authority.mjs` lines 1-48 and 130-180; `lib/obligations.mjs` header and export list; `lib/grade-refine-loop.mjs` and `lib/intelligent-unit.mjs` headers and main loops; `lib/grader-gate.mjs` whole; `lib/loop-policy.mjs` whole; `lib/commands/index.mjs` lines 1-60 (the `write` function and the individual command files were taken from the earlier notes, not re-read); `lib/control-records.mjs` lines 78-110; `lib/permissions.mjs` by pattern only.
- `docs/state-transitions/`: the ISO JSON's keys, counts and first item of each list (129 states, 203 transitions, 11 gates, 9 gaps); the UI/UX file and both Markdown files not opened.
- `harness/`: headers of `bindings.mjs` and `profiles.mjs`, folder listings, the front matter of one skill and one subagent. `responsibilities.mjs`, `domains.mjs`, `routines.mjs`, `work-products.mjs`, `baseline.mjs`, `standards/` not read.
- `docs/reporting-standard/README.md` lines 1-40; `docs/agent-delegation.md` lines 1-30; `docs/agent-identity/README.md` lines 1-25; `docs/agent-ownership.md` whole (it is older: it names roles "Spec Writer Agent, Coding Agent, Grokbot" that the glossary does not have).
- Decision records: front matter and roughly the first 20 lines of body of CD-010, 045, 058, 060, 064, 070, 071, 073, 078.
- Slack actions were taken from `gateAction`, the control records and the state-transition model, not enumerated from `lib/slack-gate.mjs`. Web routes come from a pattern search and may be incomplete or include duplicates.
- `agentctl` verbs are listed by name from the object literal; their bodies were not read.
- The vocabulary lint's internals (`lib/vocabulary-lint.mjs`) were not read; its behaviour is taken from the script header and CLAUDE.md.
- The concept search covered the whole repository except `node_modules`, `.claude` and `.git`; `.claude/skills` (where the earlier notes say a Jev skill file lives) was therefore excluded.
