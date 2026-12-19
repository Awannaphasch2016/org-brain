# Delegating gate decisions to an AI agent

Owner, 2026-12-13. A person can register an AI agent and give it some of their own gate decisions: approve, reject or request a revision. The agent then decides for that person, and only within what they gave it.

## The rules

The backend enforces these rules (`lib/agent-delegation.mjs`, `lib/authorize.mjs`, `lib/slack-gate.mjs`). They do not depend on the agent's own instructions.

1. **Who can delegate.** Any member of the organisation signed in with Clerk (`agent.own`) can register their own agents, issue their keys, give them grants and take grants back. Until 2026-12-14 only organisation admins could; the owner chose to open it to every member ("option B"), with a permissions layer to be added if it is abused.
   - A person can grant only to an agent they registered, admins included. Nobody's decisions reach a key someone else holds.
   - An organisation admin (`agent.manage`) sees every agent of the organisation, and can issue keys for any of them, disable any of them and take back any grant.
   - An agent can do none of this, even with its own key.
2. **What a grant covers.** A grant belongs to the person who gives it. It names that person, one project of the organisation, some phases (or every phase, `["*"]`, the web's "Every step"; owner, 15 December 2026) and some of the three decisions. With every phase, which phases the person decides is checked at each use, not when the grant is given. It may also give `design.restart`: pressing "Start the design again" on a stopped UI/UX design (phase `uiux`). The owner asked for this on 2026-12-14. Since 2026-12-15 a grant may also give `run.check` and `run.retry`: pressing "Check now" and "Try again" on a project's run, on the phases the grant names. It may also give `run.answer`: answering a phase agent's question by choosing one of its choices, exactly as written (never a typed answer). A person can grant only decisions they may take themselves at that moment. A grant for every new project may also give `project.create`: finishing a project's setup in its thread, as the person who gave the grant (`POST /web/agent/setups/complete`). **No "everything" grant (owner, 19 December 2026):** "Approve All" means selecting every action the person may delegate; it is not a permission of its own. What a person may delegate comes from their own permissions, and a delegate agent never holds more. So a grant always names its actions, never `*`: `GET /web/agents/:agentId/delegable` lists, for the project and steps chosen, each action with whether this person may delegate it now and, if not, why; the form's "Select all" ticks the eligible ones. A grant with an action the person may not delegate is refused whole. With every step (`["*"]`) or every new project, no step can be named yet, so eligibility is what the person's role allows in the organisation (for a gate decision: their role may approve some step); each use is still checked against the person's own right on that project and step, as in rule 4. The everything grant of 15 December 2026 (`covers: "all"`, actions `["*"]`) is retired: production held none on 19 December 2026, and the database no longer accepts `*` as an action (migration 038). **The default (owner, 19 December 2026):** Org Brain UI's grant form starts narrow, answering questions and running checks only (`run.answer`, `run.check`). Gate decisions (approve, revise, reject) are delegated only when the person ticks them, or chooses "Select all"; the owner wants a delegate agent they signed off to be able to decide gates for them. Grants already given are unchanged. **Narrowing a run:** a run of the agent may be limited when it starts with the header `X-Agent-Scope: {"projects":[...],"phases":[...],"actions":[...]}` (each list optional; with `scripts/agent-review.mjs`, set `KARANT_AGENT_SCOPE`). The run may then do only what is inside every list given and its grants allow; it can never widen them.

   A **standing grant** names no project. It covers every project of the organisation created at or after the grant, and never one from before it. Its phases may be `["*"]`, every phase. Nobody can be named on a project that does not exist yet, so it is checked only for `agent.own` when it is given. Every use is checked as in rule 4, against the project it is used on. The owner asked for this on 2026-12-14 ("all new test projects").
3. **What the agent can do.** The agent can take only a gate decision covered by a grant that is in force. It cannot read projects, reply in threads, start projects or manage anything else.
4. **Checks on every request.** Every request is checked again:
   - the agent is active;
   - its key is neither revoked nor expired;
   - a grant in force covers the request;
   - the person who gave the grant is still allowed the same decision by the same check their own click would get.

   The checks run when the request arrives. They run again right before the decision is written, and again before the merge. A grant taken back, a key revoked, an agent disabled, or a person who lost the right stops the agent on its next request. It also stops a merge that has not happened yet.
5. **Two controls that only take authority away (owner, 19 December 2026).** Neither can give a delegate agent anything; both are checked in one place (`agentAuthority` in `lib/delegation-controls.mjs`), which every delegate agent action goes through, including the recheck right before a decision is written and merged.
   - **The stop switch.** An organisation admin (`agent.pause`) or the platform owner (`platform.pause_delegation`) can pause every delegate agent of the organisation at once. While it is paused, every delegate agent action is refused before it has any effect: gate decisions, answering a question, Check now, Try again, starting a design again and finishing a setup. The answer is 423 with reason `delegation_paused` and a message naming who paused it and when. `GET /web/agent/me` answers `paused: true` with no cards and no design runs, so a running delegate agent session knows to stop. A person's own decisions are unaffected. Resuming restores the grants as they were. An organisation that never used the switch is not paused.
   - **Steps decided by a person only.** On a project, a step can be marked "decided by a person only". A delegate agent's gate decision (approve, revise or reject) on that step is then refused with 403, reason `person_only`, and `me` no longer offers its cards. Answering that step's questions, Check now and Try again stay allowed: the concern is decisions. Such a step cannot be delegated either: a grant that names it with a gate decision is refused (400, "a person must decide ..."). A grant of every step (`["*"]`) on the project is given, and leaves the marked steps out: the grant's `excludedPersonOnly` lists them in `GET /web/agents` and in the answer to `POST /web/agents/:agentId/grants`. A step marked after a grant was given is left out from then on, because the mark is checked at every use. Whoever may change the project's approvers (`project.manage_access`, organisation admins included) marks and unmarks a step. Nothing is marked until someone marks it.
   - **Pause and resume per delegate agent, per project, per creator (owner, 19 December 2026, W2-7).** A pause names one or more of: a delegate agent (`agentId`), a project (`project`), the person who created the delegate agents (`creatorUserId`, or `mine: true` for oneself), and always a `reason`. A delegate agent action is refused while any active pause matches it: every field the pause names equals the action's delegate agent, its project and the delegate agent's creator. A pause that names a project never matches an action on no project (finishing a setup). The answer is 423 with reason `agent_paused` and `error.pause` naming the pause (who, when, why, what it covers). `GET /web/agent/me` answers `paused: true` (`pausedReason: "agent_paused"`) when a pause covers the delegate agent on every project, and otherwise lists `pausedProjects` and leaves their cards and design runs out. A pause keeps the keys and grants; resuming restores everything unchanged. Disabling stays the permanent action. Who: a member (`agent.pause_own`) pauses only their own delegate agents (one of them, one of them on a project, or all of theirs) and resumes only the pauses they set; an organisation admin (`agent.pause`) or the platform owner pauses any scope, a project's alone included, and resumes any pause. A member sees the pauses that reach their delegate agents, an admin every pause. Pausing the same scope twice answers with the pause already in force. Routes: `GET /web/agent-pauses?org=[&active=1]`, `POST /web/agent-pauses?org=`, `POST /web/agent-pauses/:pauseId/resume?org=`; `GET /web/agents` lists each delegate agent's active `pauses`. Pauses and resumes are rows added to `delegation_pauses` and `delegation_pause_resumes` (migration 043); the database refuses UPDATE, DELETE and TRUNCATE on both.
   - Every pause, resume, mark and unmark is written to `audit_events` (`delegation.pause`, `delegation.resume`, `agent.pause.create`, `agent.pause.resume`, `step.person_only`) with the person who made it.
6. **Every decision says why (owner, 19 December 2026).** A delegate agent sends a non-empty `reason` with every gate decision, approve included; without one the request is refused with 400. The reason is kept in the signed decision record on the pull request, in the `agent.decision` audit row and in the `gate.decision` audit row (`reason`, at most 500 characters), so a decision can be traced to the person who authorised it, the delegate agent that took it, and why.
7. **How the decision is recorded.** The decision counts as the person's. The signed record on the pull request (`factory-gate-decision`) has `decidedBy: web:<org>:<person>` and `web.verification: "agent-key"`, and `web.agent` names the agent and the grant. The agent and the grant are part of the signature.
8. **The key.** The key is shown once. Only its SHA-256 is stored. Issuing a new key replaces the old ones.
9. **The audit trail.** Every change and every decision goes into the audit trail (`audit_events`):
   - `agent.create`
   - `agent.key`
   - `agent.grant`
   - `agent.revoke`
   - `agent.disable`
   - `agent.decision`
   - `agent.decision.refused`
   - `delegation.pause`, `delegation.resume`
   - `agent.pause.create`, `agent.pause.resume`
   - `step.person_only`

## Control records (owner, 19 December 2026, pilot)

Each action a delegate agent can be given has one **control record** in `lib/control-records.mjs`: four parts that describe the action together.

- **Authority**: the permission (a key of `lib/permissions.mjs`), whether a person may delegate it, and its limits: `onlyNewProjects` (given only on a grant for every new project: `project.create`) and `personOnlySteps` (refused on a step decided by a person only: the three gate decisions). Who holds the permission is read from the catalogue (`holdersOf`), not copied.
- **Responsibility**: the person of record (the person who gave the grant) and who produced the work the action is about, for example the phase agent of the card's step.
- **Access**: what the delegate agent needs (for a gate decision: the card's evidence) and the karant.ai route it sends the action through. It holds no tool that has the effect itself.
- **Execution**: what karant.ai does (approve: merge with the GitHub App; answer: the paused phase agent continues), the code that does it, and the guard that code checks (approve: `assertMergeAuthorized`, which needs a verified decision at the head commit).

The code reads them: `DELEGABLE_ACTIONS`, `SETUP_ACTION` and `GATE_DECISION_ACTIONS` (`lib/agent-delegation.mjs`), the delegable options and grants, the check at each use (`agentAuthority`, `lib/delegation-controls.mjs`) and `lib/authorize.mjs` all come from the records. `tests/control-records.test.mjs` checks, on every record: the permission exists; a delegable record names its person of record; its route is served; its effect is carried out by karant.ai and its guard exists and is exported; the records, `DELEGABLE_ACTIONS` and the vocabulary's grant actions agree; and the permission's scope fits what a grant can name (a project, or every new project).

**A phase agent never decides its own gate.** A delegate agent's request names no run, and a key is linked to no run, so this cannot be checked per request. What is checked instead (the same test file): no phase agent's code, harness or start of a session holds or passes a delegate agent key, starting or continuing a phase agent session sends only its message and the person it acts for, and every phase agent sandbox is closed to the network. What this does not cover: a person may hand their key to anything outside karant.ai, including a session that also wrote the work; karant.ai cannot see that.

**Adding an action.** A new delegable action is a new record plus a delegate agent route that calls the same code a person's action uses, through `agentAuthority`. Of the first three tried (19 December 2026), none fitted that alone, so none was added:
- `thread.reply` (instructions to a phase agent in the thread): the reply's code shows a Slack reply as the person's own (`<@person> replied`), not as a delegate agent's, and does not check which step the reply reaches, so a grant's steps could not limit it.
- Starting a project from nothing: the person's web setup is several requests (start, starting input, team, Create) whose thread messages name the person as the one who acted; a delegate agent would also write the project's starting input, which needs the owner's decision on who answers for it.
- `debug.start`: a person starts a debug run only by a message in Slack (no web route to reuse), it is an organisation action on an existing project, which a grant (one project's steps, or new projects) cannot name, and the run needs an actor of its own.

## Acted-for records (owner, 19 December 2026, W1-3)

A control record describes a kind of action. Each time one is taken, karant.ai writes an **acted-for record** (`lib/acted-for.mjs`, table `acted_for_records`): the same four parts filled in with values, and who acted for whom.

- **Authority**: `own_right` (a person acting for themselves), `grant` with the grant's id (a delegate agent), or `none` (a refusal that found no grant).
- **Responsibility**: for whom (`for_user_id`): the person themselves, or the person who gave the grant. On a refusal that found no grant, the person who registered the delegate agent. Where known, the step and run the action is about (`produced_step`, `produced_run`).
- **Access**: who acted (`actor_kind` `person` with the user id, or `delegate_agent` with the agent id and the id of the key it used) and the channel: `web`, `slack` or `agent-api`.
- **Execution**: what karant.ai does as a result, the check it made and the guard (`execution`).
- Also: the control record's key (`action`), the organisation and project, the subject (card, step, run, design run, thread, choice), the reason, the outcome (`allowed`, or `refused` with `refusal_code`) and `created_at`.

The reason is kept for a delegate agent, which gives one with every gate decision. A person's typed reason is not kept, following the rule in `lib/gate-decision-audit.mjs` ("ids and outcomes only, never a reason a person typed").

**Written before the effect, fail closed.** The record is written before karant.ai acts, as the record of who decided is (W0-5). If it cannot be written, or misses a value the control record's `occurrence` asks for, the action is refused and nothing happens: a delegate agent or the web gets 503 (`acted_for_not_written`, or `audit_not_written` for a gate decision), and a Slack press is told "Nothing was done". A delegate agent's refusal (every `agent.decision.refused` path, and the step checks of Check now and Try again) writes a `refused` record; the action is refused whether or not that record is written. Without the platform's database nothing is written, and actions go ahead as before.

**Effects.** An effect that completes later is its own row (`kind` `effect`) that `follows` the decision row, with `effect_state` `confirmed` or `failed`: the merge after an approval and the close after a rejection. It cannot undo the effect, so a failed write is logged.

**Append-only.** The database refuses every UPDATE, DELETE and TRUNCATE of `acted_for_records` (a trigger), not only the code. `audit_events` rows are written as before (the Decisions page reads them); history before this change is not copied.

**Where it is written.**
- Gate decisions (approve, reject, request revision): inside the gate, in the same required write as the `gate.decision` audit row (`recordGateDecision`, `lib/gate-decision-audit.mjs`), for a Slack click, a reason typed in Slack, the web page and a delegate agent.
- Check now, Try again: the web (`postRunAction`), a Slack press (Check now, Try again, Start the step again), a delegate agent (`postAgentRunAction`).
- Answering a phase agent's question with a choice: a Slack press on the question's button or on a step runner's question, the web's reply that picks a choice, a delegate agent.
- Starting a design again: a Slack press, a delegate agent.
- Finishing a setup with Create: a Slack press, the web's Create, a delegate agent (written before the setup's presses begin).

**A phase agent never decides its own gate.** An acted-for record names the actor (a person or a delegate agent and its key), never a phase agent, and a delegate agent's request names no run. So there is still no reliable signal to check this per action; the pilot's structural tests stay as the check.

### Reading them

`GET /eve/v1/web/orgs/:orgId/acted-for-records?project=<key>&limit=<1-200>&before=<next>` with the person's Clerk session. Organisation admins only (`org.manage_members`, as the Decisions page); anyone else 403. Newest first, 50 by default.

```json
{
  "organization": { "id": "…", "name": "…" },
  "project": null,
  "records": [
    {
      "id": "…", "seq": 42, "kind": "decision", "follows": null,
      "action": "phase.approve", "project": "task-tracker-lite-1675",
      "subject": { "card": "…", "step": "tor", "pr": 12, "head": "aaaaaaaaaaaa", "decision": "approved" },
      "actor": { "kind": "delegate_agent", "agentId": "…", "agentKeyId": "…" },
      "channel": "agent-api",
      "forWhom": { "userId": "…" },
      "authority": { "kind": "grant", "grantId": "…" },
      "producedBy": { "step": "tor", "run": null },
      "reason": "The ToR is complete, its checks pass and it matches the brief.",
      "execution": { "by": "karant.ai", "effect": "the pull request is merged with the GitHub App, and the next step starts", "check": "agentAuthority, again right before the decision is written", "guard": "assertMergeAuthorized" },
      "outcome": "allowed", "refusalCode": null, "effectState": null,
      "createdAt": "2026-12-19T12:00:00.000Z"
    }
  ],
  "next": null
}
```

`next` is the `before` of the next page; `null` on the last. 400 for a `limit` or `before` that is not a whole number in range.

## The API

The base address is `https://<org-brain>/eve/specification/v1`.

A person manages their own agents with their Clerk session; an admin manages every agent of the organisation. Each request needs `?org=<organisation id>`.

| Request | Body | Answer |
| --- | --- | --- |
| `GET /web/agents` | | The person's own agents (an admin: every agent of the organisation), each with `owner` ({ id, name }: who registered it), its grants and its last 20 decisions and refusals (`decisions`) |
| `POST /web/agents` | `{ name, keyExpiresAt? }` | `{ agent, key }`. The key is shown only here. |
| `POST /web/agents/:agentId/keys` | `{ expiresAt?, replace? }` | A new key. It replaces the old ones unless `replace` is `false`. |
| `POST /web/agents/:agentId/grants` | `{ project, phases: [...], actions: ["approve", "reject", "revise"], expiresAt? }`, or for a standing grant `{ newProjects: true, phases: ["*"], actions, expiresAt? }` | `{ grant }`. A grant on one project also has `excludedPersonOnly`: the steps it would cover that are decided by a person only. 400 when it names such a step with a gate decision. |
| `GET /web/agents/:agentId/delegable?project=<key>&phases=<a,b>` or `?newProjects=1` | | `{ options: [{ action, phase?, eligible, reason? }] }`: what the person may delegate to their own agent now (owner, 19 December 2026). One option per action, and per step when `phases` names steps of a project; `phases` left out means every step. Only the agent's registrant may read it. "Select all" sends the eligible actions as a grant. `{ everything: true }` on the grant request is refused with 400. |
| `POST /web/agent-grants/:grantId/revoke` | | `{ grant }` |
| `POST /web/agents/:agentId/disable` | | Revokes the agent's keys and takes back its grants |

The agent calls with `X-Agent-Key: kag_...` or `Authorization: Bearer kag_...`. Use `X-Agent-Key` when the key is saved as a network credential, so it never replaces a person's sign-in.

| Request | Body | Answer |
| --- | --- | --- |
| `GET /web/agent/me` | | `paused`: whether the organisation's delegate agents are paused; while `true`, also `pausedBy`, `pausedAt` and `message`, and no cards or design runs. Otherwise the agent, the grants it holds now, and the open cards those grants cover (not those on a step decided by a person only). Each card lists the decisions the agent may take on it, its `pullRequest` address and its Slack card (`slack.url`), so a reviewer can read the work. |
| `POST /web/agent/projects/:project/runs/check` and `/runs/retry` | `{ phase? }` | Check now and Try again on the project's run, for the person who gave the grant. karant.ai reads the step the run is actually on and checks the grant against that step (owner, 19 December 2026). `phase` may be left out; when given it must be that step, else 409 `step_mismatch` with the real step in `stage`. 409 `step_unknown` when the step cannot be read. Check now answers `{ checked, message }`; Try again answers 202 `{ started: true }`. 403 without a grant that gives `run.check` or `run.retry` on the run's step; 409 `card_waiting` when a card is waiting for a decision instead. |
| `POST /web/agent/projects/:project/runs/answer` | `{ phase, choice }` or `{ phase, typed }` | Answers the phase agent's open question with one of its choices, copied exactly, as that choice's button does. When the question offers no choices, send `typed` instead (at most 2000 characters; owner, 17 Dec 2026): it goes on as the person's typed answer does. Send one of the two, except on a step the step runner does (owner, 17 Dec 2026): there a choice that asks for typing (for example "Paste the live address") takes both, `{ phase, choice, typed }`, and the typed text is the answer, as the person's reply in the thread would be. The thread is told "<agent> (AI agent for <person>) answered the question: <answer>". 202 `{ started: true }`; 403 without a grant that gives `run.answer` on that phase; 409 `not_started` when no open question has that choice, or a `typed` answer is sent to a question that offers choices. |
| `POST /web/agent/setups/complete` | `{ thread, workflow }` | Finishes a project's setup in its Slack thread, for the person who gave the grant (owner, 15 December 2026). `thread` is the Slack link of the project's message; `workflow` is the workflow's key, for example `uiux`. The agent makes the presses that person would make, in order: the workflow, "Use this text" for the starting input already in the thread, the team as the setup proposes it, and Create. Each is checked as that person's own press. It needs `project.create`, which is given only on a grant for every new project, because a project being set up does not exist yet. `202` when Create was pressed; `409` with the reason when the setup stopped, for example a step with no approver. The thread says once that an AI agent finished the setup. |
| `POST /web/agent/projects/:project/design-runs/:runId/restart` | | Starts a stopped UI/UX design again for the person who gave the grant. `me` lists the stopped runs under `designRuns`. 403 without a grant that gives `design.restart` on `uiux`; 409 when the run cannot start again (a newer run, or it is running). |
| `POST /web/agent/projects/:project/cards/:cardId/decision` | `{ action, reason, idempotencyKey, expect?: { headSha } }` | The same answers as a person's decision. 400 without a `reason`. 403 if no grant covers the decision; 403 `person_only` on a step decided by a person only. 409 `head_moved` if the card is on another commit than `expect.headSha`. |

`reason` is required for every decision, approve included (owner, 19 December 2026). Send the same `idempotencyKey` on a retry. While the organisation's delegate agents are paused, every request above except `me` is answered 423 `delegation_paused`.

### The two controls (owner, 19 December 2026)

A person calls these with their Clerk session.

| Request | Body | Answer |
| --- | --- | --- |
| `GET /web/orgs/:orgId/delegation` | | `{ organization: { id, name }, paused, by: { id, name } or null, at, mayChange }`. `by` and `at`: who last paused or resumed, and when. Any member who may have delegate agents. |
| `PUT /web/orgs/:orgId/delegation` | `{ paused: true or false }` | As `GET`. Organisation admins and the platform owner only (403 otherwise). The same state again changes nothing and writes nothing. |
| `GET /web/orgs/:orgId/projects/:project/person-only` | | `{ project, steps: [...], mayChange }`: the steps decided by a person only. Whoever may read the project. |
| `PUT /web/orgs/:orgId/projects/:project/steps/:step/person-only` | `{ personOnly: true or false }` | `{ project, step, personOnly, steps }`. Whoever may change the project's approvers (403 otherwise). |

## Who decided: the decision record

Since 2026-12-15 (org-brain-ui #138), every gate decision that takes effect is written once to `audit_events`, with the action `gate.decision`. A decision can come from a Slack click, a reason typed in Slack, the Waiting on You page or a delegate agent. Each record holds:
- the person (`actor_user_id`), which for a delegate agent's decision is the person it acted for;
- the organisation;
- the project, the stage, the pull request and the commit;
- the action and the outcome;
- `by`: `person` or `delegate-agent`, with the delegate agent and grant when it is one;
- `via`: `slack`, `web` or `agent`.

A replay (a repeated click, Slack's retry, the same idempotency key) is not written again. The code is in `lib/gate-decision-audit.mjs`.

`GET /web/orgs/:orgId/decisions/summary?since=&until=` (organization admins only) counts them for a period. It returns `total { all, person, delegateAgent }`, `byAction`, and `people` (one entry per person with their own and their delegate agents' counts). Without `since` and `until` it covers the last 30 days. `dataSince` says when the record started: a period before it reads as not recorded, not as no decisions.

## Known limits (v1)

- **Long-lived keys.** The agent uses a long-lived key rather than a short-lived signed token. The key is checked against the database on every request, so taking it back works at once. It should be kept like a password.
- **Merge allow-list for web decisions.** The merge step's allow-list for web decisions is the decider's own id (an existing weakness). For agent decisions, the recheck before the merge is what stops a merge when the delegation is gone.
- **No screens yet.** Org Brain UI has no screens for this yet, so the endpoints are called directly. The page is specified in [agent-review-ui-spec.md](agent-review-ui-spec.md).

## Using it

- [agent-review-setup.md](agent-review-setup.md): how an admin sets up a Claude session to review their cards.
- The [gate-reviewer skill](../.claude/skills/gate-reviewer/SKILL.md) and its client, `scripts/agent-review.mjs`: how the session judges and decides each card.
- In Slack, the next-step line under a card names the AI agents that may decide it first, each with the person it acts for (`lib/next-step.mjs`). Only agents acting for an approver named for the phase are listed.
