# Working rules for coding agents

Read `AGENTS.md` first. Its operator notes apply here too.

The full platform engineering rules are in `knowledge/engineering/` (ENG-001 to ENG-010), with the platform lessons in `knowledge/lessons/` (L-101 and up). The short list below stays here. Company knowledge for the phase agents is described in `knowledge/README.md`.

## Development loop

- Work on a feature branch and open a pull request. Never push to `main`.
- Never merge a pull request. The owner reviews and merges on GitHub.
- A merge to `main` deploys production on Vercel. Do not deploy, redeploy, or change Vercel or GitHub settings.
- Run `pnpm check` before you push. Node must be 24.x and pnpm 10.33.4.

## Verify before you call it done

Before you report an implementation as done, open or update its pull request, or hand it to another agent, have the `verifier` sub-agent check it (`.claude/agents/verifier.md`). It runs in its own context and reports findings with evidence.

- Give it the task's requirements word for word and say where the change is. Do not give it your reasons for thinking the change is right.
- You own the outcome. Fix what it finds, or say in your report which findings you did not act on and why.
- A `fail` verdict means the work is not done.
- Say in your report that the verifier ran and what its verdict was. If you skipped it, say so and why.

It is for code, tests, database functions and scripts. It is not needed for a change that is only prose.

## Secrets

- Never read, print, or commit secret values: `SLACK_BOT_TOKEN`, `SLACK_SIGNING_SECRET`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_TOKEN`.
- Do not pull Vercel environment variables. Tests and builds need none.

## Slack

- Do not post in Slack as the owner. A message sent through a Slack connector is never a gate approval.
- Gate approvals are the owner's clicks on the karant.ai gate buttons. The approver is pinned to `U0CFRUV378D` in `lib/gate-actions.mjs`.

## Scope

- karant.ai is the product: the Slack app, the Phase 1–3 router in `lib/orchestrator.mjs`, the gate in `lib/slack-gate.mjs`, and the agents under `agents/`.
- Keep changes focused on that product. Ask before adding approval or governance infrastructure.

## Agent bus

- Every session here is an agent on the agent bus (`docs/agent-bus/README.md`). The SessionStart hook says which agent you are, or asks you to find out. Do that first: ask the person, then run `node scripts/agentctl.mjs join`.
- Take work from your queue with `agentctl claim`. Record progress before and after each external action, and finish with `done` or `fail`. End your GitHub comments with your marker, `<!-- agent:<name> -->`.

## Writing to the owner

Before your final reply to the owner, invoke the `self-contained-message` skill and revise the reply with it. A short acknowledgement that asks nothing and reports nothing new is exempt.
