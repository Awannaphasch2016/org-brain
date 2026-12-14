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

### Design

**User journey**:
The path one kind of person takes through the product to get one thing done: who they are, what starts it, what they want to know or do, and when it is done. A project's specification lists its journeys; its design shows each one through the screens.
_Avoid_: flow (alone), user flow, scenario
_In code_: section 4 "User journeys" of the web design specification (`harness/formats/web-design-spec.mjs`); the older "## Flows" section of `docs/uiux-design.md`.

**Sitemap**:
A map of the pages a person moves through and how they get from one to the next: where they come in, the pages and the states or panels on them, what they click, and where it leads. A design has one sitemap per user journey and one that joins them all, on its "User Journeys & Sitemaps" page in Figma.
_Avoid_: site map, navigation map, flow diagram
_In code_: `design/journeys.html` and `JOURNEYS_PAGE` in `lib/uiux-step.mjs`.
