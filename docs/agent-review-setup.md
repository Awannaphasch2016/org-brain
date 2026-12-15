# Setting up a delegate agent to review your karant.ai cards

Owner, 2026-12-14. This guide lets any member of an organisation hand some of their own gate decisions to a Claude session. The session reads each card and decides it: approve, reject or request a revision. The rules the backend enforces are in [agent-delegation.md](agent-delegation.md). The steps the session follows are in the [gate-reviewer skill](../.claude/skills/gate-reviewer/SKILL.md).

What you get:
- Cards you delegated are decided without waiting for you, by a reviewer that must justify every decision.
- Every decision is recorded under your name, with the agent named beside it, and can be traced in the audit trail.
- You can stop it at any moment: take back the grant or disable the agent.

A **delegate agent** is an AI agent you register and give some of your own gate decisions to (see GLOSSARY.md).

## 1. Register the agent and get its key

**On the page (recommended):** open https://org-brain-ui.vercel.app/delegate-agents, signed in. Then:
1. Under **Register a delegate agent**, name it and choose **Register**.
2. Copy the key from the panel that opens. It is shown only once, so take it straight to step 3, not into a chat.
3. Under **Grants**, give it the decisions you want (step 2 below explains the choices).
4. To stop it later, take a grant back or choose **Disable** (step 5).

**In the browser console (fallback, if the page is unavailable):**

1. Open Org Brain UI (https://org-brain-ui.vercel.app) and sign in.
2. Open the browser console on that page and paste the lines below.
   - They call karant.ai through the UI's own `/api` address, the same way the UI does, so no cross-site request is made.
   - A fresh session token is fetched for each call, because Clerk tokens last about a minute.
   - The first call finds your organisation; if you belong to more than one, pick it from `me.organizations`.

```js
const me = await fetch("/api/web/me", { headers: { authorization: `Bearer ${await window.Clerk.session.getToken()}` } }).then((r) => r.json());
const org = me.organizations[0].id; // check me.organizations if you belong to several
const call = async (path, body) => fetch(`/api${path}?org=${org}`, { method: body ? "POST" : "GET", headers: { authorization: `Bearer ${await window.Clerk.session.getToken()}`, "content-type": "application/json" }, body: body && JSON.stringify(body) }).then((r) => r.json());
const made = await call("/web/agents", { name: "My card reviewer" });
made.agent ?? made; // an error says why
// made.key is shown only once. Copy it straight into step 3. Do not paste it into a chat.
```

## 2. Give it a grant

Give only the decisions you want it to take. You can delegate only decisions you may take yourself, for example the steps you are named to approve, and only to an agent you registered.

```js
// One project, some phases:
await call(`/web/agents/${made.agent.id}/grants`, { project: "my-project", phases: ["srs", "architecture"], actions: ["approve", "reject", "revise"], expiresAt: "2027-01-31T00:00:00Z" });
// Or every project created from now on (a standing grant), every phase, plus starting a stopped UI/UX design again:
await call(`/web/agents/${made.agent.id}/grants`, { newProjects: true, phases: ["*"], actions: ["approve", "reject", "revise", "design.restart"], expiresAt: "2027-01-31T00:00:00Z" });
```

Set `expiresAt`. A grant without one lasts until you take it back.

## 3. Give the key to the Claude session, as a secret

Recommended: save the key as a **network credential** on the cloud environment. Then the key never enters the session, its files or the chat.
1. In the environment's settings, add a secret for the karant.ai host (see README.md) with header `X-Agent-Key` and the key as its value.
2. In the session, set `KARANT_URL` to the karant.ai address and `KARANT_AGENT_KEY=proxy`. The client sends a placeholder, and the proxy puts the real key in its place.

On your own machine you can instead put the key in a file outside the repository and set `KARANT_AGENT_KEY_FILE` to that file's path.

## 4. Run the review

In a Claude Code session on this repository, ask:

> Review my karant.ai cards with the gate-reviewer skill.

To run it on a schedule, make it a scheduled task. Hourly is a good start. Each run decides what is waiting and ends quietly when nothing is.

For the review to be worth anything, the session needs to read the work:
- the Slack connector, for the card's thread;
- GitHub access to the project's repository, for the pull request;
- Figma, for UI/UX design cards.

When it cannot read something, it leaves the card for you and says why.

## 5. Watch and stop

- **In Slack:** each decision shows on the card as "<agent> (AI agent for <you>)". The next-step line under a card says when an AI agent may decide it first.
- **In the audit trail:** look for the actions `agent.decision` and `agent.decision.refused`.
- **To stop:**
  - take back a grant: `POST /web/agent-grants/<grantId>/revoke`;
  - disable the agent: `POST /web/agents/<agentId>/disable`. This also revokes its keys.
