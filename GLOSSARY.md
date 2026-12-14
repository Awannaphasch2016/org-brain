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

**Phase agent**:
An AI agent that carries out one phase of a customer's project inside the product, such as the specification or architecture phase, and ends its work with an approval card.
_Avoid_: agent (alone), step agent, Eve agent, workflow agent
_In code_: the folders under `agents/`.

**Delegate agent**:
An AI agent that a person registered in the product and gave some of their own gate decisions to, through a key and grants. Its decisions count as that person's.
_Avoid_: agent (alone), AI agent, approval agent, agent principal
_In code_: the `agents`, `agent_keys` and `agent_grants` tables of the platform database; the `/web/agents` routes; `docs/agent-delegation.md`.

### Work topics

**Live**:
The work topic for Org Brain UI running on a customer's real Org Brain data instead of demo data. It names where the data comes from, not whether a change is deployed.
_Avoid_: real-data, real data, prod, production (for this topic)
_In code_: the `Live` label in `org-brain-ui`, renamed from `real-data` on 15 Dec 2026; the `web-real-data` phase in `.claude/skills/cto-report/config.json`.
