# W3 — Paperclip: how it represents an organisation of agents

Reader notes, 21 Dec 2026. Read-only source research. No code was run.

**Source.** `/tmp/claude-0/s/394193438995/scratchpad/src2/dl-paperclip/repo`, a shallow clone whose `origin` is a personal GitHub fork of `paperclipai/paperclip`. HEAD is `4fb1ab5`, dated 9 Oct 2026. All paths below are relative to that folder. The repository is large: about 150 schema files in `packages/db/src/schema/`, 319 migration files, and two service files over 13,000 lines each (`server/src/services/heartbeat.ts` 14,201 lines, `server/src/services/issues.ts` 13,745 lines).

**Reading the documents.** `doc/SPEC.md` is the long-horizon target ("Living document", most sections marked `[DRAFT]`). `doc/SPEC-implementation.md` is "the concrete V1 build contract" (`AGENTS.md:19-20`). `doc/execution-semantics.md` is the "Current implementation guide". Where spec and code differ, I say so. There is no `CLAUDE.md` at the repository root; `AGENTS.md` (230 lines) is ordinary contributor guidance and contained nothing that tried to direct a reader agent.

---

## 1. Entities and tables

Stack: PostgreSQL through Drizzle (`packages/db/src/schema/*.ts`). Every business table carries `company_id`.

| Table (file) | Key columns | Status values | References |
|---|---|---|---|
| `companies` (`companies.ts`) | `name`, `issuePrefix` L13, `budgetMonthlyCents` L15, `spentMonthlyCents` L17, `requireBoardApprovalForNewAgents` default **false** L19-21, `pauseReason` | `active, paused, archived` (`packages/shared/src/constants.ts:1`) | — |
| `agents` (`agents.ts`) | `name` L22, `role` default `"general"` L23, `title` L24, `reportsTo` → `agents.id` L28, `capabilities` (free text) L29, `adapterType` L30, `adapterConfig` L31, `runtimeConfig` L32, `budgetMonthlyCents` L34, `permissions` jsonb L40, `lastHeartbeatAt` L41 | `active, paused, idle, running, error, pending_approval, terminated` (`constants.ts:16`) | company, self (manager), environment |
| `goals` (`goals.ts`) | `title`, `level` default `"task"` L19, `status` default `"planned"` L20, `parentId` → `goals.id` L21, `ownerAgentId` L22 | level `company, team, agent, task` (`constants.ts:562`); status `planned, active, achieved, cancelled` (`constants.ts:565`) | company, self, agent |
| `projects` (`projects.ts`) | `goalId` L13, `leadAgentId` L20, `targetDate`, `pauseReason` L25 | `backlog, planned, in_progress, completed, cancelled` (`constants.ts:568`) | company, goal, agent |
| `project_goals` (`project_goals.ts`) | composite key (`projectId`, `goalId`) L16 | — | many-to-many project ↔ goal |
| `issues` (`issues.ts`) — the task | `projectId` L37, `goalId` L39, `parentId` L40, `status` L47, `statusVersion` L48, `reviewPolicy` L53, `assigneeAgentId` L54, `assigneeUserId` L55, `checkoutRunId` L56, `executionRunId` L57, `createdByAgentId` L60, `responsibleUserId` L62, `originKind` L65, `requestDepth` L71, `billingCode` L72, `executionPolicy` L74, `executionState` L75, `unblockDescriptor` L87 | `backlog, todo, in_progress, in_review, done, blocked, cancelled` (`constants.ts:189`) | company, project, goal, self, agents, runs |
| `issue_relations` (`issue_relations.ts`) | `issueId`, `relatedIssueId`, `type` typed as `"blocks"` only L13; unique edge L23-28 | — | two issues |
| `issue_comments` | not read in detail | author types `user, agent, system` (`constants.ts:232`) | issue |
| `heartbeat_runs` (`heartbeat_runs.ts`) | `agentId` L27, `scopeKind` `company`/`issue` L28-31, `issueId` L32, `invocationSource` L33, `status` L35, `responsibleUserId` L36, `wakeupRequestId` L46, `usageJson` L55, `resultJson` L56, `completionContractId` L67, `controllerLeaseExpiresAt` L85, `retryOfRunId` L94, `livenessState` L104, `contextSnapshot` L109 | `queued, scheduled_retry, running, succeeded, interrupted, failed, cancelled, timed_out` (`constants.ts:919`) | company, agent, issue, wakeup, self |
| `heartbeat_run_events` | `runId`, `seq`, `eventType`, `payload`, `sourcePayloadSha256` (L18-35) | — | run, agent |
| `agent_wakeup_requests` (`agent_wakeup_requests.ts`) | `source` L25, `reason` L27, `payload` L28, `coalescedCount` L30, `requestedByActorType/Id` L31-32, `idempotencyKey` L33, `claimedAt` L38 | `queued, deferred_issue_execution, claimed, coalesced, skipped, completed, failed, cancelled` (`constants.ts:907`) | company, agent |
| `approvals` (`approvals.ts`) | `type` L10, `requestedByAgentId` L11, `payload` L14, `decisionNote` L15, `decidedByUserId` L16 (a user only; there is no "decided by agent" column) | type `hire_agent, approve_ceo_strategy, budget_override_required, request_board_approval` (`constants.ts:689`); status `pending, revision_requested, approved, rejected, cancelled` (`constants.ts:697`) | company, agent |
| `issue_approvals` | (`issueId`, `approvalId`) key L18 | — | issue ↔ approval |
| `issue_execution_decisions` | `stageId`, `stageType`, `actorAgentId`, `actorUserId`, `outcome`, `body`, `createdByRunId` (L10-21) | outcome `approved, changes_requested` (`constants.ts:559`) | issue, agent, run |
| `cost_events` (`cost_events.ts`) | `agentId` L15, `issueId` L18, `projectId` L19, `goalId` L20, `heartbeatRunId` L21, `billingCode` L22, `idempotencyKey` L23, `provider`, `model`, token counts L33-35, `costCents` numeric(24,7) L36 | `reported, estimated, unpriced` (`constants.ts:836`) | company, agent, issue, project, goal, run |
| `budget_policies` (`budget_policies.ts`) | `scopeType` L10, `scopeId` L11, `metric` L12, `windowKind` L13, `amount` L14, `warnPercent` default 80 L16, `hardStopEnabled` default true L17, `unpricedUsagePolicy` default `"block"` L18 | scope `company, agent, project` (`constants.ts:875`); metric `billed_cents` only (L878); window `calendar_month_utc, lifetime` (L881) | company |
| `budget_incidents` (`budget_incidents.ts`) | `policyId` L12, `thresholdType` L19, `amountLimit` L20, `amountObserved` L21, `approvalId` L23 | threshold `soft, hard`; status `open, resolved, dismissed` | policy, approval |
| `activity_log` (`activity_log.ts`) | `actorType` L11, `actorId` L12, `action` L13, `entityType` L14, `entityId` L15, `runId` L17, `responsibleUserId` L18, `details` jsonb L19; no `updatedAt` | — | company, agent, run |
| `completion_contracts` | `issueId`, `revision`, `risk`, `completionAuthority` L25, `canonicalSha256` L28, `supersedesContractId` L32 | — | issue |
| `work_assessments` | `issueId`, `runId`, `contractId`, `priorStatusVersion`, `assessmentJson`, `inputDigest`, `supersedesAssessmentId` (L23-40) | — | issue, run |
| `decisions` (`decisions.ts`) | agent-posed question to a person: `originAgentId` L43, `originRunId` L45, `options` L49, `chosenOptionId` L53, `decidedByUserId` L55, `expiresAt` L57, `signedSpec` L59 | default `open` | agent, issue, run |

Other tables seen by name only: `company_secrets`, `company_secret_versions`, `secret_access_events`, `agent_api_keys`, `agent_identity_keys`, `agent_config_revisions`, `agent_instruction_revisions`, `company_memberships`, `principal_permission_grants`, `issue_tree_holds`, `issue_recovery_actions`, `issue_watchdogs`, `routines`, `documents`/`document_revisions`, `environments`, `execution_workspaces`, `plugins`, `finance_events`.

**Append-only.** I found no table whose append-only nature is enforced by the database. A search of all migrations for append-only or immutability triggers found one relevant trigger: "run task binding is immutable" (`packages/db/src/migrations/0313_private_task_access.sql:114`). Insert-only by convention (no `updatedAt`, no update call found in server code): `activity_log`, `heartbeat_run_events`, `completion_contracts` and `work_assessments` (versioned through `supersedes…` pointers). `cost_events` has no `updatedAt` but is corrected in place (`server/src/services/billing-reconciliation.ts:146`). Audit rows are physically deleted when an agent or company is deleted (`server/src/services/agents.ts:1132-1140`, `server/src/services/companies.ts:568-584`).

## 2. Goals

- **Levels.** The table allows `company | team | agent | task` (`doc/SPEC-implementation.md:209`), self-nested through `parent_id`. "Invariant: at least one root `company` level goal per company." (`doc/SPEC-implementation.md:214`). `doc/SPEC.md:349` describes a different target: "**Initiative** (company goal) → Projects → Milestones → Issues → Sub-issues." Milestones do not exist as a table. I found no team entity that a `team` goal would attach to.
- **How a task ties to a goal.** Three routes, tried in order by `resolveIssueGoalId` (`server/src/services/issue-goal-fallback.ts:9-11`): the issue's own `goalId`; else its project's goal; else the company default goal. The default is the oldest active root goal of level `company` (`server/src/services/goals.ts:7-21`).
- **"Goal ancestry".** `README.md:218` claims "Linked tasks and projects carry goal ancestry so agents see the 'why'". In code, the agent's wake context (`GET /issues/:id/heartbeat-context`, `server/src/routes/issues.ts:8791`) returns one resolved goal plus the issue's parent chain (`svc.getAncestors`). I did not find a walk up `goals.parent_id`. The ancestry an agent sees is the task-parent chain and a single goal.
- **Progress and achievement.** Not computed. The goal service is plain create, read, update, delete (`server/src/services/goals.ts:45-79`). A search of `server/src` for `"achieved"` found no logic. A goal becomes `achieved` when someone sends a PATCH. The goal routes check only `assertCompanyAccess` (`server/src/routes/goals.ts:28-31`), so an agent key in the company can create or change goals; I saw no approval gate.
- **Consequence.** A goal can be marked achieved while its tasks are open, and all tasks can be done while the goal stays `active`. Nothing ties the two.
- **A second, unrelated "goal".** "Durable agent session goals" (`doc/SPEC-implementation.md:1466-1493`) are per-session objectives of a runner. "Goal completion enters the normal run-result/completion arbitration path and does not directly close the issue."

## 3. Roles and reporting

- **Role** is a label from a fixed list: `ceo, cto, cmo, cfo, security, engineer, designer, pm, qa, devops, researcher, general` (`constants.ts:46`). **Title** and **capabilities** are free text. The spec intends capabilities as discovery: "Each agent publishes a short description of their responsibilities and capabilities — almost like skills ('when I'm relevant')." (`doc/SPEC.md:190`).
- **Manager** is `agents.reports_to`. "Strict tree (`reports_to` nullable root); no multi-manager reporting" (`doc/SPEC-implementation.md:39`).
- **What the org chart does at run time.** Less than the vocabulary suggests.
  - It is shown to the agent: `getChainOfCommand` walks upward (`server/src/services/agents.ts:1426-1439`) and is returned by `GET /api/agents/me` (`skills/paperclip/SKILL.md:96`).
  - It scopes assignment: each new standard agent gets a `tasks:assign_scope` grant limited to its own subtree (`server/src/services/agent-permissions.ts:25`, `{ subtreeRootAgentId: agentId }`; rules in `doc/SPEC-implementation.md:810-820`). It also receives the broad `tasks:assign` grant (L16), which per the spec lets it "assign any visible company task", so the subtree limit looks redundant by default.
  - It is not access control: "The org structure defines **reporting and delegation lines**, not access control." (`doc/SPEC.md:186`).
  - Delegation and escalation are mostly prompt conventions: "Paperclip the app enforces the tooling and some light governance, but the cross-team rules below are mainly implemented by agent decisions." (`doc/SPEC.md:194`). The current agent skill has moved away from automatic upward escalation: "Do not reassign blocked work or create a task for a manager or another agent merely because you are stuck. A title or reporting line does not grant access or authority." (`skills/paperclip/SKILL.md:603`). Recovery also refuses to wake "manager/creator/executive substitute" (`doc/execution-semantics.md:805`).
- **Role versus permission versus adapter.** Three separate things. Role and title are descriptive. Permissions are `agents.permissions` jsonb (`canCreateAgents`, `canCreateSkills`, trust preset; `agent-permissions.ts:69-76`) plus rows in `principal_permission_grants` with keys such as `agents:create`, `tasks:assign` (`constants.ts`, `PERMISSION_KEYS`). Adapter and runtime configuration say how the agent is executed: "Adapter config defines the agent." (`doc/PRODUCT.md:91`). Identity files such as SOUL.md "are **not part of the Paperclip protocol**" (`doc/SPEC.md:114`).

## 4. Heartbeats

- **Triggers.** Invocation sources are `timer, assignment, on_demand, automation` (`constants.ts:896`). Wake reasons found in server code include `heartbeat_timer`, `interval_elapsed`, `issue_assigned`, `issue_commented`, `issue_status_changed`, `issue_children_completed`, `issue_blockers_resolved` (named in `doc/execution-semantics.md:277`), `approval_approved`, `execution_changes_requested`, `issue_recovery_action_restored`, and monitor wakes. A mention does not wake: "Agent @-mentions provide context without waking agents or changing task ownership." (`doc/SPEC.md:474`). Timer schedule lives in adapter config: `enabled`, `intervalSec` (minimum 30), `maxConcurrentRuns` default 20, clamped 1..50 (`doc/SPEC-implementation.md:1449-1453`).
- **Wake queue.** `agent_wakeup_requests` has idempotency keys with partial unique indexes per wake family (L59-86) and a `coalescedCount`, so repeated wakes fold together.
- **What the agent is given.** Either "thin" (identifiers, the agent calls back) or "fat" ("current assignments, goal summary, budget snapshot, and recent comments"; `doc/SPEC-implementation.md:1438-1439`). The agent-side procedure (`skills/paperclip/SKILL.md:89-131`): identity, approval follow-up, inbox, pick work (`in_progress` → `in_review` → `todo`), checkout, read `heartbeat-context`, work, update status, delegate. "**Never look for unassigned work.** No assignments = exit." (L590). The unit pulled is always work already assigned to that agent; there is no open pool.
- **Atomic checkout.** One conditional `UPDATE` on `issues` that sets assignee, `checkoutRunId`, `executionRunId` and `status = in_progress`, guarded by expected status, assignee null-or-self, and execution lock null-or-same-run (`server/src/services/issues.ts:11787-11807`). Before it: the agent must be assignable (L11715), no active subtree pause hold (L11720-11743), and no unresolved blockers (L11748-11767). A losing caller gets `409`; "**Never retry a 409.**" (`SKILL.md:128`). Two locks are kept distinct: "`checkoutRunId` answers who currently owns execution rights for the issue; `executionRunId` answers which run is actually live right now" (`doc/execution-semantics.md:188-189`). Locks are keyed to a run, and finalization must "compare-and-clear lock columns that still point at that run" (L196). The lease idea appears separately as a controller lease on the run row (`heartbeat_runs.ts:83-85`; `doc/SPEC-implementation.md:1461-1464`).
- **Duration.** The target spec says Paperclip does not control "How long the agent runs" (`doc/SPEC.md:280-284`). I did not find one authoritative maximum run time. A `timed_out` run status exists, and silence on a live run is "an informational board UI signal at five minutes (`suspicious`) and fifteen minutes (`critical`)" that changes nothing by itself (`doc/SPEC-implementation.md:624`).
- **What a run must record.** Status, exit code, usage, result, log reference with SHA-256, session ids before and after, liveness state, next action (`heartbeat_runs.ts:45-108`). Native runs return a structured result which the server arbitrates (section 7).
- **Failure and orphans.** Conservative and owner-preserving. Stranded `todo`: one automatic recovery wake, then `blocked` plus "a board-owned recovery action without changing the source assignee or waking a substitute agent" (`doc/execution-semantics.md:761-762`). Stranded `in_progress`: one continuation wake, then the same (L782-783). A deliberate wait with no target gets five repair attempts "immediate, then after 60, 120, 240, and 480 seconds", bounded by "an idempotent durable source-state fingerprint" so that comments cannot reset the count (L800-802). Paperclip does not "automatically reassign work to a different agent" (L1254).

## 5. Task relationships and state

- **Legal transitions** (`doc/SPEC-implementation.md:591-596`): `backlog → todo | cancelled`; `todo → in_progress | blocked | cancelled`; `in_progress → in_review | blocked | done | cancelled`; `in_review → in_progress | done | cancelled`; `blocked → todo | in_progress | cancelled`. Terminal: `done`, `cancelled`.
- **Four separate concepts** (`doc/execution-semantics.md:13-20`): "structure: parent/sub-issue relationships", "dependency: blocker relationships", "ownership", "execution". Parent and child are structural only: "Do not treat `parentId` as execution dependency by itself." (L265). The only relation type is `blocks`.
- **Single assignee**, agent or user, never both (L24-30).
- **Blocked must be routable.** "An issue may transition into `blocked` only with at least one of": first-class blockers, a pending interaction or approval naming the responder, or "a structured unblock descriptor naming `{owner, action}`" (L84-90). "Prose-only blocked … routes to nobody. It is rejected at the API or auto-classified as `needs_attention`" (L92). A cancelled blocker "does not satisfy the dependency" (L279). When all blockers finish, the dependent's assignee is woken (L275-277).
- **Discovered work.** Any run may create an issue in its company ("company-scoped issue-CREATE is permitted from any run", L299) and sets `parentId` and `goalId` itself (`SKILL.md:267`). Provenance is kept in `createdByAgentId`, `originKind`, `originRunId`, `requestDepth`, `billingCode`. Write scope is narrower than create scope: "a run may mutate its checked-out issue and that issue's descendants" (L285), with a one-hop comment up to the direct parent that is switched off for low-trust agents (L288). Lateral coordination is by "courier" issue (L299).
- **Cross-team refusal.** A receiving agent "**cannot cancel it themselves**" (`doc/SPEC.md:202`).

## 6. Budgets

- **Unit.** Money only: metric `billed_cents` (`constants.ts:878`), stored with seven decimal places. Tokens are recorded per cost event but are not a budget metric.
- **Levels and windows.** Company, agent, project; calendar month (UTC) or lifetime (`constants.ts:875-881`). No per-task or per-goal budget.
- **Soft limit.** At `warnPercent` (default 80) a `soft` incident is opened. The agent skill adds: "Above 80%, focus on critical tasks only." (`SKILL.md:602`).
- **Hard limit.** The scope is paused with `pauseReason: "budget"` (`server/src/services/budgets.ts:283-318`), work is cancelled (`pauseAndCancelScopeForBudget`, L321), and a `hard` incident is opened together with an approval of type `budget_override_required` (L465-478). `getInvocationBlock` checks company, agent and project scopes before any run (L859-876).
- **Raising a limit.** A person resolves the incident with `raise_budget_and_resume` or `keep_paused`. The server refuses if unpriced usage exists, if accounting is pending, or unless "New budget must exceed current observed spend" (L893-902). The actor is recorded as a user (L952-956). The spec matrix also says an agent may "Set subordinate budget … yes (manager subtree only)" (`doc/SPEC-implementation.md:687`); I did not verify that path in code.
- **Attribution.** Each cost event carries agent, issue, project, goal, run and billing code (`cost_events.ts:15-22`) and is deduplicated by idempotency key (L42). Rollups are read-time sums ("rollups are aggregation, never manually edited", `doc/SPEC-implementation.md:376`). `billingCode` exists so that "the cost of B's work is tracked against A's request" (`doc/SPEC.md:223`).

## 7. Governance

- **The board** is the human layer. "**V1: Single human Board.** One human operator." (`doc/SPEC.md:30`). It has "**unrestricted access** to the entire system at all times" (L57): pause, reassign, override, change budgets. "The Board is not just an approval gate — it's a live control surface." (L66).
- **What needs approval.** By specification: new hires and the CEO's first strategy (`doc/SPEC.md:34-35`). In code: `requireBoardApprovalForNewAgents` defaults to false (`companies.ts:19-21`) and new standard agents get `canCreateAgents` by default (`agent-permissions.ts:73`; matrix row at `doc/SPEC-implementation.md:680`). So by default an agent can hire an agent without a person. I did not verify that `approve_ceo_strategy` blocks execution anywhere in code.
- **The approval record** holds who asked, a payload, a decision note, and `decidedByUserId`. Only a board actor may approve (`assertBoard`, `server/src/routes/approvals.ts:297`). Rejecting a hire terminates the pending agent (`server/src/services/approvals.ts:240-244`).
- **Pause and terminate.** "Pause, clear-error, terminate, approval, and key-management routes remain board-only." (`doc/SPEC-implementation.md:696-697`). `* -> terminated` is "board only, irreversible" (L585). Subtrees of tasks can be held: `pause, resume, cancel, restore` (`constants.ts:429`).
- **Review of work.** Three mechanisms, all optional:
  1. `reviewPolicy` on an issue: `anyone | not_creator | human_only` (`constants.ts:212`). The default is `anyone` (`server/src/services/issue-review-policy.ts:108-109`).
  2. An execution policy with `review` and `approval` stages (`constants.ts:521`). Reviewer selection excludes the executor (`exclude: existingState?.returnAssignee`, `server/src/services/issue-execution-policy.ts:713`). Agent-to-agent rejection rounds are capped and then handed to the responsible human (L869-889).
  3. Completion contracts for native runs: "Native runner results do not directly mutate an issue's status." (`doc/architecture/native-status-arbitration.md:3`). The server classifies evidence as `accepted | missing | rejected | unverifiable` (L69-74); "the model's own `run.result.proposed` event is a claim, not independent proof." (L77-78).
- **Audit.** "every mutation writes `activity_log`" (`doc/SPEC-implementation.md:1659`), with actor type, actor id, run id and responsible user.

## 8. Multi-company isolation

"Single-tenant deployment, multi-company data model" (`doc/SPEC-implementation.md:36`). Isolation is enforced in application code: `assertCompanyAccess` rejects an agent key used for another company (`server/src/routes/authz.ts:75-79`); contributor rule: "Every domain entity should be scoped to a company and company boundaries must be enforced in routes/services." (`AGENTS.md:75`). Newer tables add composite foreign keys on (`company_id`, `issue_id`) (`work_assessments.ts:50-54`). I found no row-level security in any migration. An agent belongs to exactly one company.

## 9. Assumptions visible in the design

- **The task is the unit of coordination; the agent is the unit of accountability and cost.** "All agent communication flows through the **task system**." (`doc/SPEC.md:309`). Every lock, wake, review and recovery hangs off an issue.
- **A hierarchy of command in vocabulary, a set of assigned queues in mechanism.** The metaphor is a company with a CEO. The mechanism is: work is pushed by assignment, never pulled from a pool, and the reporting line carries little enforced authority.
- **Alignment by ancestry.** "If you can't explain why a task matters to the company goal, it shouldn't exist." (`doc/PRODUCT.md:95`). This is asserted, not enforced: `goalId` and `parentId` are nullable.
- **Trust.** Default-open inside a company ("**Full visibility across the org.**", `doc/SPEC.md:186`). Agents are trusted to follow a skill document; containment is an opt-in preset for "hostile automated work" (`doc/SPEC-implementation.md:52-53`). People are trusted absolutely. The later documents show trust being withdrawn from model prose step by step (routable blocked, evidence classification, "comments are evidence rather than liveness").
- **Agent identity is the runtime's business.** "The minimum contract is just 'be callable.'" (`doc/PRODUCT.md:91`).

## 10. Comparison with the designer's platform

| His platform | Paperclip | Verdict |
|---|---|---|
| Persistent identities separate from sessions | `agents` row separate from `heartbeat_runs`; Ed25519 keys per agent (`doc/SPEC.md:105`) | Duplicates |
| Queue with leases and heartbeats | Wake requests, run-keyed checkout lock, controller lease | Duplicates; his lease model is the more standard one |
| Database rule: claimant cannot discharge | No equivalent in the database; optional application checks | **Conflicts** (below) |
| Append-only decision records | `activity_log`, `issue_execution_decisions`; convention only, rows deleted with the agent | Weaker than his |
| Authority originates in people, computed at use | Board override; `responsibleUserId` on issues, runs and cost events; but stored standing grants given to agents at creation | Partly conflicts |
| No goal hierarchy | `goals` tree, project links, fallback resolution, `goalId` on cost events | **Fills a gap**, but only as structure and attribution |
| No reporting lines | `reports_to` strict tree | Fills a gap in form; little run-time substance |
| No per-agent budget | Policies, incidents, hard stop, override approval | **Fills a real gap** |

**Other real gap-fillers:** typed blocker edges with the routable-blocked rule; recovery actions that keep the owner; subtree pause holds; cost attribution fields.

**Conflicts with "the judge is not the doer":**
1. Default completion is self-certified. "Default native completion contracts therefore use low-risk `agent_claim_policy` authority." (`native-status-arbitration.md:112-113`); "Ordinary task completion uses the agent's structured `done` claim" (L307-308).
2. Single assignee: the same principal checks out the task and moves it to `done`. An agent may also create a task, assign it to itself and complete it ("Low-trust agents can create self-assigned tasks", `doc/SPEC.md:317`).
3. Review policy defaults to `anyone`. `not_creator` is opt-in and is worked out by reading the latest matching `activity_log` row (`issue-review-policy.ts:27-55`), not by a constraint.
4. Self-review collapses silently: if every configured reviewer is the executor, the review stage is skipped on `done` (`canAutoSkipPendingStage`, `issue-execution-policy.ts:651-660`).
5. Goals: any company actor may set `achieved`, including the goal's owner.

**Aligned with it:** reviewer selection excludes the executor; "Finishing the review run cannot turn rejected work into Done." (`native-status-arbitration.md:370-371`); the review role "does not give access to ordinary task mutation tools" (L346); `human_only` policy; approvals decided only by users.

## 11. Borrow, avoid, and whether to use it as it is

**Seven ideas worth borrowing**
1. **Routable blocked.** A blocked state is accepted only with a typed blocker, a pending decision naming the responder, or `{owner, action}`; the owner is notified at once.
2. **Four separated concepts** (structure, dependency, ownership, execution), with parent never implying dependency and a single `blocks` edge type.
3. **Two locks keyed to a run** (who holds the right, which run is live), compare-and-clear at finalization, and a 409 that the agent must not retry.
4. **Budget as policy plus incident plus approval.** Scope, window, warn percent, hard stop; the hard stop opens an approval; resuming requires an amount above observed spend; unpriced usage blocks by default.
5. **Cheap attribution.** Every cost event carries task, project, goal, run and billing code; a three-step fallback gives every task a goal.
6. **Owner-preserving recovery.** Bounded retries by the original owner, counted against a fingerprint of durable state, then a person-owned recovery action; never a silent substitute.
7. **Claims versus evidence.** A completion contract with criteria, evidence classified into four outcomes, a status version to reject stale runs, and a cap on agent-to-agent review rounds that escalates to the responsible person.

**Three to avoid**
1. **The corporate role list and CEO tree as a stand-in for authority.** It reads as authority but the code grants almost none through it, and the project's own agent instructions now say a reporting line "does not grant access or authority". It would sit badly beside authority computed from people at the time of use.
2. **Self-certified completion and `anyone` review as defaults.** Both make the doer the judge unless every task is configured otherwise.
3. **Goals as rows with a declared status.** No acceptance, no evidence, no link to task outcomes, editable by any company actor. Borrow the attribution, not the achievement model. Related: audit tables that are append-only by habit and are deleted with the agent.

**Could it be used as it is?**
- **Licence:** MIT, "Copyright (c) 2025 Paperclip AI" (`LICENSE:1-3`). Use, modification and commercial use are permitted if the notice is kept.
- **Hosting:** self-hosted Node process with PostgreSQL (embedded locally; `README.md:420`, `README.md:441`); one deployment, many companies.
- **Fit:** it would work as a control plane for a company of agents. It does not fit the designer's core rule. To use it in place of building, these would have to be acceptable: separation of doer and judge enforced by per-task configuration in application code, not by the database; standing permission grants stored on agents; audit records that can be deleted; a very large and fast-moving codebase (319 migrations; two 14,000-line services) to carry or track upstream.
- **Judgement:** borrow the mechanisms in the list above; do not adopt the product as the foundation.

## What I did not find or did not read

- `doc/SPEC.md` lines 521-756; most of `doc/SPEC-implementation.md` outside sections 2-3, 7.4, 7.9-7.11, 8, 9.2-9.3, 9.8, 10.4.1, 11.4-11.7, 12, 13, 15.3, 16.
- `server/src/services/heartbeat.ts` and most of `issues.ts` were searched, not read. The scheduler, wake coalescing and timeout paths were not traced end to end. No authoritative maximum run duration was found.
- Not read: `doc/DATABASE.md`, `doc/TASKS.md`, `doc/TASK-WATCHDOG.md`, `doc/LOW-TRUST-PRESETS.md`, `doc/AGENT-IDENTITY.md`, the `docs/` site folder, the UI, the adapters, the plugin system, the secrets tables, the `.claude/`, `.agents/`, `.codex/` folders, and the SQL migrations (searched only).
- Not verified in code: enforcement of `approve_ceo_strategy`; a manager setting a subordinate's budget; whether any path walks `goals.parent_id`; whether a `team` goal attaches to anything.
- The append-only assessment rests on text searches for update and delete calls, not on a full read.
