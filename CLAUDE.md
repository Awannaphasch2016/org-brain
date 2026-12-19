# Working rules for coding agents

Read `AGENTS.md` first. Its operator notes apply here too.

The platform engineering rules are in `knowledge/engineering/` (ENG-001 to ENG-010), with the platform lessons in `knowledge/lessons/` (L-101 and up). Read them before you change anything; they are not copied here. Company knowledge for the phase agents is described in `knowledge/README.md`.

## Development loop, secrets, Slack and scope

- Branches, pull requests, deploys and `pnpm check`: ENG-001 to ENG-003. Secrets and Vercel environment variables: ENG-004. Slack and gate approvals: ENG-005. Scope of the product: ENG-006.
- Merging: platform agents merge their own pull requests only where the owner has allowed it, and only once the checks are green (CD-054). Otherwise the owner reviews and merges on GitHub.
- Gate approvals, with the platform's database: a gate is decided by the people named for that phase of the project whose role is eligible for it (`lib/authorize.mjs`, CD-045, plan #347); a phase nobody is named for is decided by nobody. Without the database, only `U0CFRUV378D` decides (`lib/gate-actions.mjs`). Never name anyone but the owner on nrct-ecert.

## Agent bus

- Every session here is an agent on the agent bus (`docs/agent-bus/README.md`). The SessionStart hook says which agent you are, or asks you to find out. Do that first: ask the person, then run `node scripts/agentctl.mjs join`.
- Take work from your queue with `agentctl claim`. Record progress before and after each external action, and finish with `done` or `fail`. End your GitHub comments with your marker, `<!-- agent:<name> -->`.

## Shared vocabulary

- `GLOSSARY.md` at the repository root is the single source of truth for what our words mean. Read it before you name anything: a route, a table, a page, a label, a file, or a term in a message.
- Use its terms as written, and never a word it lists under "Avoid". In particular, never write "agent" alone: say platform agent, phase agent or delegate agent.
- When a term you need is missing, or is being used in two ways, stop and settle it with the owner before you build on it. Then add the entry with the `domain-modeling` skill, in the same pull request as the work.

## Writing to the owner

Before your final reply to the owner, invoke the `self-contained-message` skill and revise the reply with it. A short acknowledgement that asks nothing and reports nothing new is exempt.

A letter's sign-off carries the Bangkok time it was sent, and code supplies that time: post a letter to a GitHub issue or pull request with `node scripts/signoff.mjs post <owner/repo> <number> <your name>` (body on stdin), and take the time for a reply from the hook's "Current time in Bangkok" or `node scripts/signoff.mjs now`. Hooks refuse a sign-off time more than 5 minutes off.
