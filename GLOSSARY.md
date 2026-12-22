# Org Brain

The words Org Brain's people, AI agents and code use for the same things. This file is the single source of truth for Org Brain (this repository), Org Brain UI (`org-brain-ui`) and conversations with the owner. A term gets an entry the first time it is understood two ways; nothing is defined ahead of need.

When code uses an older name, the entry says so under "In code". New code and new text use the term; renaming old code is decided case by case.

## Language

### Agents

"Agent" alone is ambiguous here: three different things carry the name. Always say which.

**Platform agent**:
A named AI worker that builds and runs Org Brain itself and takes its work from the agent bus, such as Pia, Sara or Zane. The name is the identity; the Claude session behind it can be replaced.
_Avoid_: agent (alone), bus agent, coding agent, session, bot
_In code_: the `agents` table of the `agent_bus` database; `scripts/agentctl.mjs`.

**Environment update**:
A change to the machines **platform agents** run on, such as a new tool, dependency or setting. New machines get it when they are built; running ones apply it when their current step is done.
_Avoid_: environment change, env update, Vercel environment (a different thing), setup change
_In code_: `cloud-env/updates/`; `agentctl env-*`; the `env_update_status` table of the `agent_bus` database.

**Agent profile**:
A **platform agent**'s own lasting record of how it works with the owner, the approaches that worked, its lessons and its track record. It lets a new session carry on as the same agent, and lets the owner compare agents before calling one back.
_Avoid_: resume, CV, agent memory, persona
_In code_: `docs/agent-bus/profiles/<name>.md`.

**Put to rest**:
To close a **platform agent**'s session on purpose so that it can be called back later in a new session: first its **agent profile** is brought up to date and its work finished or set aside. Calling it back is rehiring it.
_Avoid_: retire, sleep, idle, archive (a person archives the Claude session; the agent is put to rest)
_In code_: `agentctl end`; the "Put an agent to rest" section of `docs/agent-bus/README.md`.

**Agent identity**:
A **platform agent**'s own accounts outside Org Brain: its email inbox and its genuine member account in the company Slack workspace, through which it signs in and acts as itself. It belongs to the platform agent, not to a session, so a new session uses the same identity. It is a member of the workspace, not an app or a bot.
_Avoid_: bot account, service account, agent user, Slack bot
_In code_: the `agent_identities` table of the `agent_bus` database; `scripts/agent-identity.mjs`; `docs/agent-identity/README.md`.

**Suspend / reactivate / retire (an agent identity)**:
To suspend an **agent identity** is to stop it acting anywhere at once, keeping its accounts. To reactivate it is to let it act again as the same member. To retire it is to end it for good. Retiring ends the identity's accounts; putting a platform agent to rest only closes its session, and the agent can be called back.
_Avoid_: put to rest (for an identity), delete (Slack keeps members), disable, deactivate (Slack's own word for what the owner does in Slack admin)
_In code_: `scripts/agent-identity.mjs suspend|reactivate|retire`.

**Phase agent**:
An AI agent that carries out one phase of a customer's project inside the product, such as the specification or architecture phase, and ends its work with an approval card.
_Avoid_: agent (alone), step agent, Eve agent, workflow agent
_In code_: the folders under `agents/`.

**Delegate agent**:
An AI agent that a person registered in the product and gave some of their own gate decisions to, through a key and grants. Its decisions count as that person's.
_Avoid_: agent (alone), AI agent, approval agent, agent principal
_In code_: the `agents`, `agent_keys` and `agent_grants` tables of the platform database; the `/web/agents` routes; `docs/agent-delegation.md`.

**Account key**:
A secret a person mints on their own account page for a tool that acts for them, such as a **platform agent** running the ob command line, and keeps themselves (in Doppler). It is named for the platform agent that uses it, acts with its person's own permissions and no more, is shown once when it is made, and is taken back by revoking it. karant.ai keeps only its hash, to match it. Named by the owner ("account level key"), 21 Dec 2026 (CD-073).
_Avoid_: token (alone), API token, access token (a Slack or GitHub word), password
_In code_: the `account_keys` table; `/web/me/keys`; `lib/account-keys.mjs`; `OB_KEY` for the ob command line.

**Stop switch (for delegate agents)**:
An organisation's switch that pauses every **delegate agent** of the organisation at once: while it is on, none of them may act, and people decide as before. It only takes authority away. Named by the owner, 19 Dec 2026.
_Avoid_: rules-off switch, kill switch, delegation mode, approval rules (a different switch)
_In code_: `delegation_paused` on `organization_settings`; `/web/orgs/:orgId/delegation`; `lib/delegation-controls.mjs`.

**Pause / resume (a delegate agent)**:
To pause is to stop **delegate agents** from acting until someone resumes them, keeping their keys and grants; to resume is to let them act again exactly as before. A pause names one delegate agent, one project, the person who created the delegate agents, or a combination, and stops every delegate agent action that matches everything it names. A person pauses their own delegate agents; an organisation admin may pause any, or every delegate agent on a project. Unlike disabling, a pause is undone by resuming; unlike the **stop switch**, it reaches only what it names. Named by the owner, 19 Dec 2026.
_Avoid_: suspend (an **agent identity**'s word), disable (permanent: keys and grants are taken back), freeze, hold, stop (for one delegate agent)
_In code_: the `delegation_pauses` and `delegation_pause_resumes` tables (migration 044); `/web/agent-pauses`; `agent_paused`; `lib/delegation-controls.mjs`.

**Decided by a person only (a step)**:
A mark on one step of a project: a **delegate agent** may not approve, revise or reject that step's card, though it may still answer the step's questions and press Check now or Try again. Named by the owner, 19 Dec 2026.
_Avoid_: human-only, manual step, locked step
_In code_: `person_only` on `phase_settings`; `/web/orgs/:orgId/projects/:project/steps/:step/person-only`; `lib/delegation-controls.mjs`.

**Control record**:
The four-part description of one controlled action that the code reads: authority (which permission, whether a person may give it to a **delegate agent**, and the limits), responsibility (the person who answers for it, and who produced the work it is about), access (what the actor needs and the karant.ai route it sends the action through) and execution (what karant.ai does, which code does it, and the guard that code checks). The four parts are read together, not as layers. A control record describes a kind of action; each time the action is taken, karant.ai writes an **acted-for record** with the same four parts filled in, and the control record says what every acted-for record of it must carry. Named by the owner, 19 Dec 2026 (pilot: the actions a delegate agent can be given).
_Avoid_: policy, permission tuple, control layer(s)
_In code_: `CONTROL_RECORDS` in `lib/control-records.mjs` (`occurrence`: what each acted-for record carries); `tests/control-records.test.mjs`.

**Acted-for record**:
The record of one time a controlled action was taken: under which **control record** or **command**, who acted (a person, a **delegate agent** and its key, or a **platform agent** by name through a command), for whom (the person of record), on what authority (their own right or a grant), why, what it was about, and what karant.ai did. A class of record: every controlled action writes one, by a person or a delegate agent, refused or allowed. Written once, never changed. Named by the owner, 19 Dec 2026.
_Avoid_: ledger entry, action ledger entry, control act, audit row, event
_In code_: the `acted_for_records` table (migration 039; `platform_agent` and the `cli` channel, migration 051); `lib/acted-for.mjs`; `GET /eve/v1/web/orgs/:orgId/acted-for-records`.

**Command**:
One named change to Org Brain's data that a **platform agent** (and later Slack and the web) may ask for, such as adding a **model price**. It goes intent, authorise (`mayDecide`, for the person the platform agent acts for), rules, effect, record (an **acted-for record**), and answers with one envelope. There is no command that takes SQL or that deletes. Named in plan W2-5 (20 Dec 2026).
_Avoid_: tool (an AI tool is a different thing), action (alone; the permission catalogue's word), operation, script
_In code_: `COMMANDS` and `runCommand` in `lib/commands/index.mjs`; the `ob` command line, `scripts/ob.mjs` (`ob` is short for Org Brain).

**Guarded write**:
A write to Org Brain's data that can only happen through a **command**, over the limited database login (a member of the role `calibration_price_writer`, named by `CALIBRATION_WRITER_DATABASE_URL`), which may insert into a few tables and change or remove nothing. Missing the login, the command fails at once; it never uses the owner's login. Named in plan W2-5 (20 Dec 2026).
_Avoid_: safe write, restricted write, protected write
_In code_: `lib/commands/db.mjs` (`WRITER_DATABASE_URL_ENV`, `writerDatabase`); migration 051; `tests/ob-scenarios.mjs`, `scripts/ob-refusal-check.mjs`.

**Authority record**:
A record that gives someone authority: a person's membership of an organisation, their role or job role, what a job role is eligible for, being named to approve a step of a project, or a **delegate agent** and the grant it acts under. Every allowed action names the authority record that allowed it, and each one is kept with when it started and ended, so who could decide can be read as of any time after the history began; before that it is **unknown**. Named in the owner-approved foundations plan (W2-2, 19 Dec 2026).
_Avoid_: permission (the catalogue's word for an action), policy, rule (a step's all-or-any rule), ACL
_In code_: the `authority_records` table and the `authority_periods` view (migration 045); `mayDecide` and `via` in `lib/authority.mjs`.

**Obligation**:
Something that must be done by someone other than the one who claimed it is needed: a check the platform runs, an answer to a phase agent's question, a person's **decision**, a confirmation that a decision took effect, or a piece of **evidence**. Each names its subject, its claimant, who may discharge it (a person, a **delegate agent**, the platform or a **phase agent**), its due point (a time, a step's gate, or both), whether it blocks that gate, and its state: open, discharged, expired, waived or **unknown**. The claimant never discharges its own obligation, and a gate does not open while an obligation that blocks it is open. An open item of a project's register is an obligation of kind decision; the merge after an approval is confirmed by one of kind confirmation, which expires and is said if it is not confirmed in time. Named in the owner-approved foundations plan (W1-4, 19 Dec 2026).
_Avoid_: task, to-do, requirement, open item (for every obligation: an open item is one kind), commitment
_In code_: the `obligations` and `obligation_events` tables (migration 040); `lib/obligations.mjs`; `obligationKind`, `dischargerKind` and `obligationState` in `lib/vocabulary.mjs`.

**Subagent**:
A child session that a **phase agent** starts to do part of its work, such as a writer or a verifier. It exists only inside that phase agent's run.
_Avoid_: helper, grader, worker, child agent
_In code_: the `task.started` and `child.opened` facts in a session stream.

**Grader**:
A **subagent**, or the scoring step it runs, whose job is to judge a **phase agent**'s work against a scoring sheet and say whether it passes, as in the grade-refine loop of a step. Not every subagent is a grader: a writer or a coder produces work, a grader judges it.
_Avoid_: subagent (for every grader), reviewer (alone), judge, verifier (except as part of a grader's name, such as srs-verifier)
_In code_: `harness/subagents/*-grader.md`, the `*-verifier` subagents under `agents/`; `lib/grader-calibration.mjs` lists them.

**Calibrate**:
To check a **grader** against work whose right verdict is already known (good work, the same work with one planted defect, and trick cases), measure how often it gets the verdict right against a rule written before the check, and correct it until it agrees. Used for graders only, because only a grader judges work. The owner's definition, 20 Dec 2026.
_Avoid_: calibrate an agent, calibrate a model, tune (for this), benchmark
_In code_: `evals/grader-calibration/` (`run.mjs`); `evaluateGrader` in `lib/grader-calibration.mjs`; results in the `grader_calibrations` table (CD-058).

**Calibrated grader**:
A **grader** whose newest calibration, for its current version, passed. Its version is its fingerprint: a hash of its instructions, the skills and company knowledge it loads, its model and its reasoning effort, so changing any of these makes it uncalibrated again. A step may only use a calibrated grader. For now this runs in record mode: a grader never calibrated is logged and its step starts; a grader calibrated before whose current version is not calibrated is refused (CD-058).
_Avoid_: approved grader, trusted grader, verified grader
_In code_: `lib/grader-fingerprint.mjs` (the version), `requireCalibratedGraders` in `lib/grader-gate.mjs` (the block), the `grader_calibrations` table.

**Grader prompt**:
The exact text a **grader** is given to judge with, kept once and named by its own hash, so that a score traces back to the words that produced it. A different text, even by one character, is a different grader prompt. It is only the text: a grader's version (its fingerprint) also covers the model and reasoning effort it grades with. The owner's request, 21 Dec 2026: "store each review (grader) prompt version".
_Avoid_: review prompt, judge prompt, rubric (for the whole text)
_In code_: the `grader_prompts` table in the experiments database, `experiment_runs.grader_prompt`, `lib/commands/prompts.mjs` (`ob prompts record`, `ob prompts show`).

**Grounded case**:
A case in an experiment whose label rests on a record anyone can open that shows what really happened: an incident's pull request, a lesson, a decision record, a deployment record or a database row. The case names its record. A case written for the test, or known only from one session's log, is not grounded and is not counted (CD-070, owner 21 Dec 2026). Grounding says the label is backed by what happened; a **known verdict** says a person allowed to confirm it did.
_Avoid_: real case, verified case
_In code_: not yet; `experiments/PROTOCOL.md` ("Curate the cases").

**Known verdict**:
The pass or fail an example in a calibration set should get, as confirmed by a **rater** allowed to confirm it: the owner, or a person the owner gave the `known_verdict_confirmer` role. A **grader** is calibrated only against known verdicts. A verdict written by anyone else is kept and compared, but it is not a known verdict.
_Avoid_: expected verdict, ground truth, gold label, right answer
_In code_: `knownVerdicts` in `lib/known-verdicts.mjs`; `calibration_verdicts` rows with role `label`; the action `platform.confirm_known_verdict`.

**Rater**:
Whoever gave a verdict on an example in a calibration set: a person, a **delegate agent**, a **platform agent** or a **grader**. Every verdict is recorded with its rater, and a rater that is a model also with its model, reasoning effort and harness fingerprint, so each one's taste can be compared.
_Avoid_: decider (that word belongs to gate decisions), labeler, annotator, judge
_In code_: `rater_kind`, `rater_id`, `rater_tenant` in `calibration_verdicts`; `evals/grader-calibration/taste.mjs` compares raters.

**Evaluate**:
To measure how well a setting (a model, a prompt, a tool, a harness or a limit) does on tasks with known answers, judged by a calibrated **grader** or by a check a script runs, so that the better setting can be chosen. A **phase agent** or **platform agent** is evaluated, never calibrated. The owner's definition, 20 Dec 2026.
_Avoid_: calibrate (for a phase agent or a setting), test (alone, for this), benchmark (alone)
_In code_: `evals/knowledge/`, `evals/stop-policy/`, the UI/UX model test (`lib/model-test.mjs`); recorded in the experiments database (`experiments/README.md`).

**Invalid experiment**:
An experiment, or one of its arms, that was run incorrectly (its setup, method, measurement, data or analysis was wrong), so its results count for nothing, whatever they showed. It is kept whole for its lesson and left out of analysis. Not the same as a negative or inconclusive result, which comes from an experiment run correctly and counts. The owner's distinction, 21 Dec 2026 (CD-064).
_Avoid_: failed experiment (for this), negative result (for this), deleted experiment
_In code_: `experiment_validity_events`, `experiment_validity` and `usable_experiment_comparison` in `experiments/schema.sql`; `ob experiments invalidate` and `ob experiments reinstate`.

**Hypothesis**:
A claim about karant.ai that an experiment can refute: its subject, the scope it is claimed under (model, prompt or harness version), a prediction on one named metric, the result that would refute it, who judges each case, and its acceptance rule (how many experiments test it and when they count as a pass), all written before any run. Its status (untested, supported, contested, inconclusive, refuted, stale) is computed from valid findings within its scope; it is supported only when its acceptance rule is met. The owner's definition, 21 Dec 2026 (`experiments/PROTOCOL.md`).
_Avoid_: thesis (for one testable claim), conjecture, assumption
_In code_: the `hypotheses`, `hypothesis_evidence` and `hypothesis_scope_events` tables and the `hypothesis_status` view in `experiments/schema.sql`; `ob hypotheses`.

**Agent Playground**:
Where a platform owner looks at each **phase agent** and **subagent** on its own (its model, instructions, skills, tools, and what it takes and returns) and tries it outside a workflow run, to judge and improve it. Named in the brief the owner approved for Ivy, 18 Dec 2026.
_Avoid_: sandbox (a different thing), agent lab, test bench, evals
_In code_: `lib/agent-catalog.mjs`, `lib/agent-playground.mjs`, the `/web/playground` routes.

**Playground run**:
One try in the **Agent Playground**: a subagent pair, such as the SRS writer and verifier, run once on an input and settings someone chose, with its output, scores, findings and cost kept. It belongs to no customer project and leaves nothing in any project.
_Avoid_: workflow run, step run, test run, experiment
_In code_: `run_events` rows with project key `agent-playground`, and `model_calls` rows whose agent starts with `playground:`.

### People and runs

"Team" and "notes" each meant two things in the Slack message work (found by Sara, named by the owner, 15 Dec 2026).

**Project team**:
The people assigned to a project during setup, each with a job role and the steps they approve.
_Avoid_: team (alone), members list, approvers
_In code_: `lib/project-team.mjs`; step 4 of project setup.

**Run**:
One attempt at a piece of work by the platform, from its start until it stops, kept as one record with why it stopped. It has a kind: a step run (the Karant step runner doing one step of a project) or a design run (the designer drawing a project's UI/UX design). A revision, a continue, a fix or a restart is a new run that names the run it follows (its parent run); it carries the **request trace id** of what started it, such as the gate decision's acted-for record, or the parent run's.
_Avoid_: job, execution, attempt (for the record), session (a Claude session is not a run)
_In code_: the `runs` table and `lib/run-outcome.mjs`; the older `step_runs` and `design_runs` tables still hold each run's working details (W1-5, 19 Dec 2026).

**Request trace id**:
The id that follows one request from start to finish (a Slack message or press, an Org Brain UI action, or a **delegate agent**'s API call) through every gate decision, acted-for record, **run**, run event and model call it causes. Work a decision starts with nothing before it carries the decision's acted-for record id. Named by the owner, 20 Dec 2026 (CD-056).
_Avoid_: correlation id, trace id (alone), request id
_In code_: `request_trace_id` on `runs`, `run_events`, `model_calls`, `acted_for_records` and `gate_cards` (migration 048); `lib/request-trace.mjs`; `requestTraceId`. The older `correlationId` response field and `--correlation` flag remain as deprecated aliases.

**Eve trace id**:
The trace id Eve passes when a phase agent's session starts, which karant.ai stores with that session's run events. It traces one Eve session, not a request: a **request trace id** can lead to many Eve trace ids. Named by the owner, 20 Dec 2026 (CD-056).
_Avoid_: trace id (alone), correlation id, session id (a different thing)
_In code_: `run_events.eve_trace_id` and `run_events.eve_span_id` (migration 048, renamed from `trace_id` and `span_id`); `eveTraceId` in `lib/obs.mjs` and `lib/eve-observability.ts`.

**Stop reason**:
Why a **run** or a loop stopped, one word of a closed set, such as needs decision, needs answer, interrupted or budget exhausted. Stopping is not finishing: only "verified", given by a judge other than the run itself, means the work is done. A run that is still going has none; a word nobody mapped is **unknown**.
_Avoid_: result, end status, outcome (alone), success, done
_In code_: `runs.stop_reason`; `stopReason` in `lib/vocabulary.mjs`; the six older end vocabularies are mapped in `RUN_END_VOCABULARIES` (`lib/run-outcome.mjs`).

**Spend cap**:
The most karant.ai's paid model calls may cost together in one calendar month (UTC): $40, the owner's decision (W2-3, 19 Dec 2026). Reaching it stops the work with the **stop reason** budget exhausted and asks the owner to decide; nothing retries on its own.
_Avoid_: budget (alone), spend limit, kill switch, quota
_In code_: `SPEND_CAP_USD` and `SPEND_CAP_SCOPE` in `lib/spend-reservation.mjs`; the `spend_periods` table (migration 042). The UI/UX model test's own cap (`CAP_USD`, `lib/model-test-arms.mjs`) is older and separate; the Spend page's monthly budget (`MONTHLY_BUDGET_USD`) is a figure to compare with, not a cap.

**Spend reservation**:
What one paid model call holds against the **spend cap** before it is sent: the most it could cost. It is refused when it would pass the cap, and the call is then not sent. Afterwards it is settled with what the call cost, or released when the call failed before the provider answered. A cost the provider did not report is **unknown** (null), never 0, and is charged against the cap at an estimate. Every reservation, refusal, settlement and release is a row of its own, written once. Named in the owner-approved foundations plan (W2-3, 19 Dec 2026).
_Avoid_: budget hold, credit, ledger entry (alone), pre-authorisation
_In code_: the `spend_reservations` table (migration 042); `lib/spend-reservation.mjs` (`reserve`, `settle`, `release`); generalised from the UI/UX model test's reserve-then-settle (`lib/model-test.mjs`).

**Model price**:
What one model costs per million tokens (input, output and cached input) through one vendor, the platform a call goes through (AI Gateway or OpenRouter), as that vendor publishes it. The platform's database holds the only copy: a model with no price there is not called, and there is no default price. A changed price is a new record; the current price is the newest. Prices are refreshed by hand. The owner's decision, 20 Dec 2026 (CD-057).
_Avoid_: price table, rate card, list price (alone), cost (a **spend reservation**'s actual or charged amount)
_In code_: the `model_prices` table (migration 049); `lib/model-prices.mjs` (`currentPrice`); `scripts/prices.mjs refresh`; `ob prices add`. A price recorded before its model's latest row in `retirements` (migration 051, `ob retire model_price`) is not current.

**Run crew**:
The **phase agent** leading a run together with the **subagents** it has started, as the working card shows them.
_Avoid_: team (alone), run team, agent team
_In code_: `lib/run-team.mjs` (`TEAM_STATES`, `state.team`), named before this entry.

**Run findings**:
What a **phase agent** reported at the end of a run, kept with the run's record.
_Avoid_: notes (alone), run notes
_In code_: `recordNotes` in `lib/orchestrator.mjs`.

**Subagent log**:
What each **subagent** of a run was asked and what it found, kept so the working card and later sessions can show it.
_Avoid_: notes (alone), team notes
_In code_: the team notes marker in the Slack message work.

### Status words

A value nobody recognised was shown as success: an unknown decision as approved, an unscored metric as 0 (foundations review, 19 Dec 2026).

**Unknown**:
The value a status, decision or outcome takes when Org Brain was not told it or does not recognise it. Every closed set of status words has it, and it is shown as "Unknown", never replaced by a guess such as approved, running, ok or 0.
_Avoid_: default, n/a (for something not known), empty string as a status, 1970 as a date
_In code_: `UNKNOWN` and the closed sets in `lib/vocabulary.mjs`; `generated/vocabulary.ts` for Org Brain UI.

### Design

**User journey**:
The path one kind of person takes through the product to get one thing done: who they are, what starts it, what they want to know or do, and when it is done. A project's specification lists its journeys; its design shows each one through the screens.
_Avoid_: flow (alone), user flow, scenario
_In code_: section 4 "User journeys" of the web design specification (`harness/formats/web-design-spec.mjs`); the older "## Flows" section of `docs/uiux-design.md`.

**Sitemap**:
A map of the pages a person moves through and how they get from one to the next: where they come in, the pages and the states or panels on them, what they click, and where it leads. A design has one sitemap per user journey and one that joins them all, on its "User Journeys & Sitemaps" page in Figma.
_Avoid_: site map, navigation map, flow diagram
_In code_: `design/journeys.html` and `JOURNEYS_PAGE` in `lib/uiux-step.mjs`.

**Brand**:
An organization's visual identity in Org Brain UI: the values for colour, typefaces, corner radius and rules that every page reads. Each organization has exactly one. A brand changes how pages look, never what they do or what a colour means.
_Avoid_: theme, skin, design system (for one organization's values)
_In code_: `Brand` and `Organization.brand` in Org Brain UI (`src/domain/types.ts`, `src/brand/`); Karant.ai is the first brand, and the default brand serves pages outside any organization.

**Waiting on you**:
Everything that waits on one person, in every organization they belong to, each item labelled with its organization: cards on steps they approve, phase agents' questions a run waits on, and, for a platform owner, platform agents' work parked for the owner and the **spend cap** once it is reached. It is about the person, not an organization; the page looks like the organization chosen in the switcher.
_Avoid_: inbox, notifications, to-do
_In code_: `GET /eve/v1/web/waiting` (`lib/web-waiting.mjs`); item kinds `approval`, `question`, `platform_agent_request`, and `spend_cap` (the **spend cap** reached, for a platform owner; W2-3). The older `waitingOnYou` of `GET /web/projects` lists one organization's cards only.

**Goal**:
Something the owner wants to be true, of one kind (capability, deliverable or outcome), defined by the evidence that would show it is done. A goal may span several projects, or none.
_Avoid_: objective, OKR, milestone, project (for a goal)
_In code_: the `goals` table and `GET /eve/v1/web/goals` (`lib/web-goals.mjs`). The Report page's goal readings (`report_goal_readings`) are an older count of GitHub issues per topic, not goals in this sense.

**Decision**:
A recorded choice that changes what happens next in an organization: who may decide (authority), whether a step's work is accepted (acceptance), getting a stopped run going again (recovery), who is on a project or approves its steps (people), or an answer to a phase agent's question (product). Each says who made it (you, another person, a delegate agent or Claude Code), what it covers, and whether it still holds. The Decisions page lists them so the owner sees which were made without them.
_Avoid_: action (for a decision), event, log entry, approval (for every kind of decision)
_In code_: `GET /eve/v1/web/orgs/:orgId/decisions` (`lib/web-decisions.mjs`), read from `audit_events`. Decisions that phase agents write in their documents are not listed yet.

**Evidence**:
One fact that shows progress toward a goal. Each piece has a type (run result, artifact or human judgment), who produces it, who checks it, and a state: nothing yet, produced (not yet checked), verified or rejected. Finished work is not evidence until someone checks that it shows what the goal needs.
_Avoid_: proof (alone), deliverable (for a piece of evidence), task, done
_In code_: `goal_evidence` and `evidence_judgments`; a platform agent produces evidence with `agentctl publish --tag evidence --title "goal-<n>.<m> …"`.

### Knowledge

**Knowledge record**:
One entry of the organizational brain (`knowledge/`): a standard, default, **decision record**, lesson, design system or skill, with front matter that says what it is and where it came from. Records are appended, never rewritten: a changed rule is a new record that supersedes the old one.
_Avoid_: doc, note, memory (a Claude session's memory is a different thing)
_In code_: `knowledge/<class>/*.md`; `scripts/knowledge-entries.mjs`; `knowledge/README.md`.

**Decision record**:
A **knowledge record** of a dated owner decision that creates or changes a rule, with an id `CD-nnn`. It is not a **decision** on the Decisions page, which is a choice taken in a running organization.
_Avoid_: decision (alone, for a record), ADR
_In code_: `knowledge/decisions/CD-nnn.md`.

**Mechanism**:
The code, tests or instructions that make a **knowledge record**'s rule hold, named by file and, where useful, by symbol. A rule and its mechanism point at each other: the record lists the files, and each file cites the record's id.
_Avoid_: enforcement (alone), implementation
_In code_: the `mechanism` front matter field; `enforcedBy` is the older field that standards still use; `scripts/check-knowledge.mjs`.

**Grade**:
How strongly the repository holds a **knowledge record**'s rule, one word of a closed set: tested (a test fails when it is broken), coded (code carries it, no test pins it), prompted (only instructions carry it), or debt (**knowledge debt**).
_Avoid_: strength, level
_In code_: `GRADES` in `scripts/check-knowledge.mjs`; the `grade` front matter field.

**Knowledge debt**:
A rule the owner decided that no **mechanism** carries yet, or an owner decision that exists only in a code comment with no **decision record**. It is declared, never hidden: the record says `mechanism: debt`, and an uncited owner comment stays on a list that only shrinks.
_Avoid_: tech debt (for this), TODO, backlog (alone)
_In code_: `grade: debt`; `scripts/check-knowledge.baseline.json`.

**Retirement trigger**:
The condition, written on a **knowledge record**, that would make its rule unnecessary, so the rule is retired by a new **decision record** instead of lingering unenforced.
_Avoid_: expiry, sunset, end date
_In code_: the `retireWhen` front matter field.

### Work topics

**Live**:
The work topic for Org Brain UI running on a customer's real Org Brain data instead of demo data. It names where the data comes from, not whether a change is deployed.
_Avoid_: real-data, real data, prod, production (for this topic)
_In code_: the `Live` label in `org-brain-ui`, renamed from `real-data` on 15 Dec 2026; the `web-real-data` phase in `.claude/skills/cto-report/config.json`.

## Entries in the new form

The entries below follow `docs/vocabulary-stage/ENTRY-FORM.md`. Milestone 1 of the vocabulary stage adds the entries of book 1 as the sample; milestone 3 moves every entry above into this form. In each entry, **Book** is the book that introduces the word, **Is a** is the kind of thing it is, **Differs from** is its nearest neighbour and the rule that separates the two, **In code** is where the code uses it, and **From** is the project whose glossary the word was taken from (`new` when none had it).

### Entity

Something set up once and kept as the same one, which [records][record] are about. It carries a mark that means nothing and is never reused; nothing else about it is fixed.

- **Book:** 1. Identity and record
- **Is a:** nothing
- **Differs from:** [record], by what: a record says something; an entity says nothing and is what records are said about.
- **Avoid:** object, item
- **In code:** none yet
- **From:** new
- **Tradition:** SS Automation, a sister project, uses Entity for anything that exists, people included. In this dictionary an entity is only what is kept as one; a person is there whether or not anything is kept.

### Identity

The [entity] kept for one who acts, a [person] or a program; everything done is written against it. A [record] is added each time a way of recognising it is given or withdrawn, and a record of who did something says which way was used.

- **Book:** 1. Identity and record
- **Is a:** [entity]
- **Differs from:** [person], by what: an identity is kept in Org Brain and a program has one too; a person is a human being, for whom one identity is kept.
- **Avoid:** account (one way in, not the identity), principal
- **In code:** none yet
- **From:** Karant

### Person

A human being: the only one who can, in the end, be asked to answer for what was done.

- **Book:** 1. Identity and record
- **Is a:** nothing
- **Differs from:** [identity], by what: a person is there whether or not anything is kept; an identity is what is kept for them.
- **Avoid:** user (one sign-in, not the human being)
- **In code:** `users` (table)
- **From:** new

### Projection

What the [records][record] about an [entity] add up to on one question, such as its name now or where it stands; some projections also read the clock. Where one is stored, it changes only in the same step that adds a record.

- **Book:** 1. Identity and record
- **Is a:** nothing
- **Differs from:** [record], by what: a projection is worked out and changes whenever a record is added; a record is written once and cannot change.
- **Avoid:** snapshot, cache
- **In code:** none yet
- **From:** new

### Record

A dated line, written as something happens, that nothing later can make untrue. It is never changed; whatever needs putting right is put right by adding another.

- **Book:** 1. Identity and record
- **Is a:** nothing
- **Differs from:** [projection], by what: a record is written once and kept; a projection is worked out from records and can change.
- **Avoid:** history, log
- **In code:** none yet
- **From:** Karant

### Statement

A [record] that an [identity] said something is so. What is recorded is the saying, which ties the word to its author; what was said may be false.

- **Book:** 1. Identity and record
- **Is a:** [record]
- **Differs from:** [record], by what: a statement is someone's word about how things are, which may be otherwise; a record that is not a statement, such as the record of an approval, is the thing done and not a word about it.
- **Avoid:** fact, assertion, note
- **In code:** none yet
- **From:** new

### Status

The [projection] that says where one [entity] stands: one value of a closed list that includes unknown. It is read from [records][record] alone, never from the clock.

- **Book:** 1. Identity and record
- **Is a:** [projection]
- **Differs from:** [projection], by what: a status is one value of a closed list and changes only when a record is added; another projection may be any value and may change with the clock.
- **Avoid:** state
- **In code:** `lib/vocabulary.mjs` (file)
- **From:** new

<!-- entry links: start -->
[entity]: #entity
[identity]: #identity
[person]: #person
[projection]: #projection
[record]: #record
[statement]: #statement
[status]: #status
<!-- entry links: end -->
