# Two pages that say "agent"

## Situation

Two pages of Org Brain's documentation both speak of an "agent". One gives the rules. The other is a guide for setting one up. The guide is about to be revised. Before that, somebody must say whether the two pages mean the same kind of thing by the word, or whether the guide needs a note that it means another.

## Material

Text 1. `docs/agent-delegation.md` at commit `02522a0` (the number before each line is its line in the file):

````text
1 | # Delegating gate decisions to an AI agent
2 | 
3 | Owner, 2026-12-13. A person can register an AI agent and give it some of their own gate decisions: approve, reject or request a revision. The agent then decides for that person, and only within what they gave it.
[...]
9 | 1. **Who can delegate.** Any member of the organisation signed in with Clerk (`agent.own`) can register their own agents, issue their keys, give them grants and take grants back. Until 2026-12-14 only organisation admins could; the owner chose to open it to every member ("option B"), with a permissions layer to be added if it is abused.
10 |    - A person can grant only to an agent they registered, admins included. Nobody's decisions reach a key someone else holds.
[...]
12 |    - An agent can do none of this, even with its own key.
[...]
16 | 3. **What the agent can do.** The agent can take only a gate decision covered by a grant that is in force. It cannot read projects, reply in threads, start projects or manage anything else.
[...]
48 | | `POST /web/agents/:agentId/disable` | | Revokes the agent's keys and takes back its grants |
````

Text 2. `docs/agent-review-setup.md` at commit `02522a0` (the number before each line is its line in the file):

````text
1 | # Setting up an AI agent to review your karant.ai cards
2 | 
3 | Owner, 2026-12-14. This guide lets any member of an organisation hand some of their own gate decisions to a Claude session. The session reads each card and decides it: approve, reject or request a revision. The rules the backend enforces are in [agent-delegation.md](agent-delegation.md). The steps the session follows are in the [gate-reviewer skill](../.claude/skills/gate-reviewer/SKILL.md).
[...]
5 | What you get:
6 | - Cards you delegated are decided without waiting for you, by a reviewer that must justify every decision.
7 | - Every decision is recorded under your name, with the agent named beside it, and can be traced in the audit trail.
8 | - You can stop it at any moment: take back the grant or disable the agent.
[...]
31 | Give only the decisions you want it to take. You can delegate only decisions you may take yourself, for example the steps you are named to approve, and only to an agent you registered.
[...]
52 | In a Claude Code session on this repository, ask:
53 | 
54 | > Review my karant.ai cards with the gate-reviewer skill.
[...]
67 | - **In Slack:** each decision shows on the card as "<agent> (AI agent for <you>)". The next-step line under a card says when an AI agent may decide it first.
[...]
69 | - **To stop:**
70 |   - take back a grant: `POST /web/agent-grants/<grantId>/revoke`;
71 |   - disable the agent: `POST /web/agents/<agentId>/disable`. This also revokes its keys.
````

## Question

1. Do the two texts mean the same kind of thing by "agent"? (yes or no)
2. What is the "agent" in text 1?
3. What is the "agent" in text 2?

Choices for 2 and 3:

- A. An AI worker for one step of a customer's project
- B. An AI worker that decides in place of a person at a gate
- C. An AI worker that builds and repairs Org Brain
- D. A program without AI

## Form of the reply

Three lines, nothing else:

```text
SAME: <yes or no>
TEXT1: <letter>
TEXT2: <letter>
```
