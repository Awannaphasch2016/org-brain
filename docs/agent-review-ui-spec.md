# Spec: "AI agents" page in Org Brain UI

Owner, 2026-12-14. Any member of an organisation can already delegate their own gate decisions to AI agents through the API ([agent-delegation.md](agent-delegation.md)). They cannot yet do it from a screen. This spec is for the org-brain-ui repository. It replaces the browser-console steps 1, 2 and 5 of [agent-review-setup.md](agent-review-setup.md). The backend needs no change: every endpoint below exists, including each agent's recent decisions.

## Who sees it

- Every member of the organisation (`agent.own`). A member sees and manages only their own agents.
- An organisation admin (`agent.manage`) also sees every other member's agents, and can disable them or take back their grants.
- Navigation: Settings → **AI agents**.

## The page

**One list, newest first.** Each agent is a row showing:
- its name;
- its status (active or disabled);
- who registered it;
- its last decision: time, card and choice;
- how many grants are in force.

**A row opens the agent's panel.**

1. **Grants.** One line per grant, in plain words:
   - "Decides SRS and Architecture on *my-project*: approve, reject, request revision. Until 31 Jan 2027."
   - A standing grant reads "Every project created from 14 Dec 2026".
   
   Each line has **Take back**.
2. **Recent decisions.** The agent's last 20 decisions and refusals (`decisions` in `GET /web/agents`). Each shows the card, the choice, the reason and a link to the Slack card. A refused one shows its reason.
3. **Key.** When it was issued and when it expires. Buttons: **Issue new key** and **Disable agent**.

## Flows

1. **Register.** The flow is **Add agent** → name → **Create**.
   - The key appears once, in a panel with **Copy**.
   - The panel says: "Save it as the X-Agent-Key secret of the Claude environment that will review. It is not shown again." It links to step 3 of the setup guide.
   - Closing the panel asks for confirmation, because the key is lost.
2. **Grant.** The form has four parts:
   - Project: one project, or "every new project".
   - Phases: tick boxes in workflow order, or "all phases", which is only possible for every new project.
   - Decisions: Approve, Request revision, Reject, Start a stopped design again.
   - An expiry date, required, defaulting to 30 days.
   
   Show only the projects and phases the person may decide themselves. If the API refuses, show its reason as returned.
3. **Take back, issue new key, disable.** Each opens a one-line confirmation that says what stops working at once.

## API used

All requests use the person's Clerk session and `?org=<organisation id>`.

| Screen action | Request |
| --- | --- |
| List | `GET /web/agents` |
| Register | `POST /web/agents` `{ name }` |
| Issue new key | `POST /web/agents/:agentId/keys` |
| Grant | `POST /web/agents/:agentId/grants` `{ project, phases, actions, expiresAt }`, or `{ newProjects: true, … }` |
| Take back | `POST /web/agent-grants/:grantId/revoke` |
| Disable | `POST /web/agents/:agentId/disable` |
| Recent decisions | `decisions` on each agent in `GET /web/agents` |

## Design principles

These are the owner's preferences for karant.ai screens:
- **Decisions stay visible.** The agent's choice and reason are shown in the list, not behind a pop-up.
- **Compact.** One row per agent, details on demand.
- **Plain words for grants.** No raw action names such as `phase.request_revision`.
- **Show the state.** A green dot means the agent is active and decided something in the last day. Grey means idle. Red means its last request was refused.

## Done when

- Any member can do every step on the page: register an agent, copy its key, give a standing grant, see a decision appear, take the grant back and disable the agent. No console is needed.
- A member sees only their own agents; an admin sees everyone's.
- The key is shown exactly once.
