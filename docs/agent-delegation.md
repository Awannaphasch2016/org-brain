# Delegating gate decisions to an AI agent

Owner, 2026-12-13. A person can register an AI agent and give it some of their own gate decisions: approve, reject or request a revision. The agent then decides for that person, and only within what they gave it.

## The rules

The backend enforces these rules (`lib/agent-delegation.mjs`, `lib/authorize.mjs`, `lib/slack-gate.mjs`). They do not depend on the agent's own instructions.

1. **Who can delegate.** Any member of the organisation signed in with Clerk (`agent.own`) can register their own agents, issue their keys, give them grants and take grants back. Until 2026-12-14 only organisation admins could; the owner chose to open it to every member ("option B"), with a permissions layer to be added if it is abused.
   - A person can grant only to an agent they registered, admins included. Nobody's decisions reach a key someone else holds.
   - An organisation admin (`agent.manage`) sees every agent of the organisation, and can issue keys for any of them, disable any of them and take back any grant.
   - An agent can do none of this, even with its own key.
2. **What a grant covers.** A grant belongs to the person who gives it. It names that person, one project of the organisation, some phases (or every phase, `["*"]`, the web's "Every step"; owner, 15 December 2026) and some of the three decisions. With every phase, which phases the person decides is checked at each use, not when the grant is given. It may also give `design.restart`: pressing "Start the design again" on a stopped UI/UX design (phase `uiux`). The owner asked for this on 2026-12-14. Since 2026-12-15 a grant may also give `run.check` and `run.retry`: pressing "Check now" and "Try again" on a project's run, on the phases the grant names. It may also give `run.answer`: answering a phase agent's question by choosing one of its choices, exactly as written (never a typed answer). A person can grant only decisions they may take themselves at that moment. A grant for every new project may also give `project.create`: finishing a project's setup in its thread, as the person who gave the grant (`POST /web/agent/setups/complete`). **Everything (owner, 15 December 2026; no longer the default since 19 December 2026):** a grant may instead cover everything: every project of the organisation, now and later, every step and every action the agent can take (`covers: "all"`, phases `["*"]`, actions `["*"]`). The agent may then do whatever its person may do, and nothing more: each use is checked against that person's own right at that moment, so the agent stops the moment they lose it. **The default (owner, 19 December 2026):** Org Brain UI's grant form starts narrow, answering questions and running checks only (`run.answer`, `run.check`). Gate decisions (approve, revise, reject) are delegated only when the person ticks them, or chooses everything; the owner wants an agent they signed off to be able to decide gates for them. Grants already given are unchanged. **Narrowing a run:** a run of the agent may be limited when it starts with the header `X-Agent-Scope: {"projects":[...],"phases":[...],"actions":[...]}` (each list optional; with `scripts/agent-review.mjs`, set `KARANT_AGENT_SCOPE`). The run may then do only what is inside every list given and its grants allow; it can never widen them.

   A **standing grant** names no project. It covers every project of the organisation created at or after the grant, and never one from before it. Its phases may be `["*"]`, every phase. Nobody can be named on a project that does not exist yet, so it is checked only for `agent.own` when it is given. Every use is checked as in rule 4, against the project it is used on. The owner asked for this on 2026-12-14 ("all new test projects").
3. **What the agent can do.** The agent can take only a gate decision covered by a grant that is in force. It cannot read projects, reply in threads, start projects or manage anything else.
4. **Checks on every request.** Every request is checked again:
   - the agent is active;
   - its key is neither revoked nor expired;
   - a grant in force covers the request;
   - the person who gave the grant is still allowed the same decision by the same check their own click would get.

   The checks run when the request arrives. They run again right before the decision is written, and again before the merge. A grant taken back, a key revoked, an agent disabled, or a person who lost the right stops the agent on its next request. It also stops a merge that has not happened yet.
5. **How the decision is recorded.** The decision counts as the person's. The signed record on the pull request (`factory-gate-decision`) has `decidedBy: web:<org>:<person>` and `web.verification: "agent-key"`, and `web.agent` names the agent and the grant. The agent and the grant are part of the signature.
6. **The key.** The key is shown once. Only its SHA-256 is stored. Issuing a new key replaces the old ones.
7. **The audit trail.** Every change and every decision goes into the audit trail (`audit_events`):
   - `agent.create`
   - `agent.key`
   - `agent.grant`
   - `agent.revoke`
   - `agent.disable`
   - `agent.decision`
   - `agent.decision.refused`

## The API

The base address is `https://<org-brain>/eve/specification/v1`.

A person manages their own agents with their Clerk session; an admin manages every agent of the organisation. Each request needs `?org=<organisation id>`.

| Request | Body | Answer |
| --- | --- | --- |
| `GET /web/agents` | | The person's own agents (an admin: every agent of the organisation), each with `owner` ({ id, name }: who registered it), its grants and its last 20 decisions and refusals (`decisions`) |
| `POST /web/agents` | `{ name, keyExpiresAt? }` | `{ agent, key }`. The key is shown only here. |
| `POST /web/agents/:agentId/keys` | `{ expiresAt?, replace? }` | A new key. It replaces the old ones unless `replace` is `false`. |
| `POST /web/agents/:agentId/grants` | `{ project, phases: [...], actions: ["approve", "reject", "revise"], expiresAt? }`, or for a standing grant `{ newProjects: true, phases: ["*"], actions, expiresAt? }` | `{ grant }` |
| `POST /web/agents/:agentId/grants` (everything) | `{ everything: true, expiresAt? }` | Everything, chosen deliberately (owner, 15 December 2026; not the default since 19 December 2026): the agent may do whatever the person may do, on every project and step, gate decisions included. Each use is checked against the person's own right then. |
| `POST /web/agent-grants/:grantId/revoke` | | `{ grant }` |
| `POST /web/agents/:agentId/disable` | | Revokes the agent's keys and takes back its grants |

The agent calls with `X-Agent-Key: kag_...` or `Authorization: Bearer kag_...`. Use `X-Agent-Key` when the key is saved as a network credential, so it never replaces a person's sign-in.

| Request | Body | Answer |
| --- | --- | --- |
| `GET /web/agent/me` | | The agent, the grants it holds now, and the open cards those grants cover. Each card lists the decisions the agent may take on it, its `pullRequest` address and its Slack card (`slack.url`), so a reviewer can read the work. |
| `POST /web/agent/projects/:project/runs/check` and `/runs/retry` | `{ phase }` | Check now and Try again on the project's run, for the person who gave the grant. `phase` is the step the run is on, as the thread's status line shows it. Check now answers `{ checked, message }`; Try again answers 202 `{ started: true }`. 403 without a grant that gives `run.check` or `run.retry` on that phase; 409 `card_waiting` when a card is waiting for a decision instead. |
| `POST /web/agent/projects/:project/runs/answer` | `{ phase, choice }` or `{ phase, typed }` | Answers the phase agent's open question with one of its choices, copied exactly, as that choice's button does. When the question offers no choices, send `typed` instead (at most 2000 characters; owner, 17 Dec 2026): it goes on as the person's typed answer does. Send one of the two, except on a step the step runner does (owner, 17 Dec 2026): there a choice that asks for typing (for example "Paste the live address") takes both, `{ phase, choice, typed }`, and the typed text is the answer, as the person's reply in the thread would be. The thread is told "<agent> (AI agent for <person>) answered the question: <answer>". 202 `{ started: true }`; 403 without a grant that gives `run.answer` on that phase; 409 `not_started` when no open question has that choice, or a `typed` answer is sent to a question that offers choices. |
| `POST /web/agent/setups/complete` | `{ thread, workflow }` | Finishes a project's setup in its Slack thread, for the person who gave the grant (owner, 15 December 2026). `thread` is the Slack link of the project's message; `workflow` is the workflow's key, for example `uiux`. The agent makes the presses that person would make, in order: the workflow, "Use this text" for the starting input already in the thread, the team as the setup proposes it, and Create. Each is checked as that person's own press. It needs `project.create`, which is given only on a grant for every new project, because a project being set up does not exist yet. `202` when Create was pressed; `409` with the reason when the setup stopped, for example a step with no approver. The thread says once that an AI agent finished the setup. |
| `POST /web/agent/projects/:project/design-runs/:runId/restart` | | Starts a stopped UI/UX design again for the person who gave the grant. `me` lists the stopped runs under `designRuns`. 403 without a grant that gives `design.restart` on `uiux`; 409 when the run cannot start again (a newer run, or it is running). |
| `POST /web/agent/projects/:project/cards/:cardId/decision` | `{ action, reason?, idempotencyKey, expect?: { headSha } }` | The same answers as a person's decision. 403 if no grant covers the decision. 409 `head_moved` if the card is on another commit than `expect.headSha`. |

`reason` is required for `reject` and `revise`. Send the same `idempotencyKey` on a retry.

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
