# Credentials by operation

Status, 16 Dec 2026: analysis for the owner. Nothing here is implemented. It tests the proposal in [credential-architecture.md](credential-architecture.md) from the other direction: not "which credentials exist" but "what do we do, and what does each thing we do need".

Sources: the workflow files and code of both repositories, the Vercel variable names, the settings of the `org-brain` cloud environment, and the list of scheduled tasks, all read on 16 Dec. Names only; no value was read.

## Result in short

- **Day-to-day work is already simple.** Changing code, testing it and deploying it need no stored credential at all.
- **The complexity is in three operations**: rotating a shared credential (up to 4 places), setting up a new place for platform agents to run (about 12 hand-made settings), and adding a credential (no rule for where it goes).
- **Five groups of consumers** explain every credential we have. Sharing inside a group is safe. Sharing across groups is where the copies and the unclear permissions come from.
- **Target**: 2 places a person ever edits (Doppler, and the one cloud environment platform agents run in), down from 6, and about 22 secrets, each with one home.

## Where configuration lives today

Six kinds of place are edited by hand.

| # | Place | Holds |
|---|---|---|
| 1 | Vercel, the product's project | 38 variables |
| 2 | Vercel, `org-brain-ui` | 3 variables |
| 3 | GitHub Actions secrets, `org-brain` | 3 |
| 4 | GitHub Actions secrets, `org-brain-ui` | 3 |
| 5 | The `org-brain` cloud environment | 3 variables, 7 network secrets (keys the network layer adds to calls to one host), about 40 allowed hosts, a setup script. Five other cloud environments have their own, smaller sets. |
| 6 | Each scheduled task on claude.ai | its own start token; 3 are issued |

Doppler is a seventh since 15 Dec. It is meant to replace hand edits in places 1 to 4.

## Operations

"Places" counts where a person or platform agent must configure something for the operation to work.

### Operations that need nothing

| Operation | Credentials | Places | Why |
|---|---|---|---|
| Change code and open a pull request | none stored | 0 | The session's GitHub access comes from the Claude GitHub App. |
| Run tests and the build (`pnpm check`, the `ci` workflow) | none | 0 | By design: tests and builds use no secrets. |
| Deploy the product | none stored | 0 | A merge to `main` deploys through Vercel's own link to GitHub. |
| A step run by the step runner or code runner | none stored | 0 | The product hands each run a key that works for that run only. This is the best pattern we have. |

### Operations that need credentials

| Operation | Who does it | Credentials | Places today |
|---|---|---|---|
| **Run the product** | Vercel | Slack bot token and signing secret; GitHub App id, key, two installation ids; product database; agent bus database; encryption key; OpenRouter key; Figma token; Google key; two task start tokens | 1 (place 1) |
| **Create a customer's project** (part of running) | Vercel | Neon API key, Vercel token, GitHub App | 1 (place 1) |
| **Check a project repository** (`project-repo-ci` workflow) | GitHub Actions | GitHub App id and key | 1 (place 3), a copy of place 1 under other names |
| **Design checks** in `org-brain-ui` | GitHub Actions | Figma token | 1 (place 4), a copy of place 1 |
| **Record GitHub events on the agent bus** | GitHub Actions, both repositories | agent bus database | 2 (places 3 and 4), copies |
| **Wake a tester from GitHub** | GitHub Actions | one task start token | 1 (place 4) |
| **Verify production** (read deployments and logs, read the database, read Slack, read Figma) | platform agents | Vercel, Figma and AI Gateway network secrets; connectors for Neon and Slack | 1 (place 5), plus the owner's connectors |
| **Use the agent bus** | platform agents | agent bus database | 1 (place 5) |
| **Review gate cards** | the delegate agent | its agent key | 1 (place 5) |
| **Serve the `org-brain-ui` site** | Vercel | Clerk keys | 1 (place 2) |

### Operations on the credentials themselves

This is where the cost is.

| Operation | Places today | With the proposal |
|---|---|---|
| Rotate the agent bus database password | 4: Vercel, GitHub twice, the cloud environment | 1: Doppler |
| Rotate the GitHub App key | 2: Vercel, GitHub | 1: Doppler |
| Rotate the Figma token | 3: Vercel, GitHub, the cloud environment | 1 for the product and workflows (Doppler); platform agents get their own token, rotated separately |
| Rotate a Slack, Neon, OpenRouter or Google credential | 1: Vercel | 1: Doppler |
| Rotate a task start token | 2: the task, and Vercel or GitHub | 2: the task, and Doppler |
| Add a credential for a new integration | not defined; decided each time | 1: Doppler, in the group that uses it, with its record in the same pull request |
| Add a new Vercel project or repository | copy variables by hand | 1: a Doppler environment and one sync |
| Add a platform agent in the `org-brain` cloud environment | 0: it inherits everything | 0 |
| Set up another cloud environment for platform agents | about 12: each network secret, the variables, the allowed hosts, the setup script | avoid it: run platform agents in one environment. Where a second is needed: 3, the Doppler token, the allowed hosts, the setup script |
| Remove a platform agent's access | not possible for one agent: they share the environment's credentials | the same. Access is by environment, not by agent. See "Limits". |
| Find out what a credential may do | not recorded | 1: the record |

## The five groups

Every credential belongs to one group of consumers. A group is a permission boundary: its members can already see each other's credentials, so sharing inside it costs nothing.

| Group | Who | Power | Home |
|---|---|---|---|
| **Product** | the running product on Vercel | highest: acts in Slack, writes to GitHub, creates databases and projects, calls models | Doppler `prd` |
| **Workflows** | GitHub Actions in both repositories | medium: reaches project repositories as the GitHub App, reads Figma, wakes one task, writes to the agent bus | Doppler `github` |
| **Platform agents** | sessions in the `org-brain` cloud environment | read-mostly: reads Vercel, Figma, Slack and the database; writes to the agent bus | network secrets on that environment, and Doppler `agents` |
| **Site** | `org-brain-ui` on Vercel | low: sign-in only | Doppler `ui` |
| **Runners** | the step runner and code runner tasks | none stored: a key for each run | nowhere |

### What can safely be shared

- **Inside a group, everything.** The product's 12 secrets stay one set. Splitting them further would add places without adding a boundary, because one deployment reads them all.
- **The agent bus database across three groups.** All three write the same kind of record to the same table. One value in `agents`, referenced by `prd` and `github`. Already done.
- **The GitHub App between the product and workflows.** The `project-repo-ci` workflow does the product's own work on project repositories. One value in `prd`, referenced by `github`, under one name.
- **The Figma token between the product and workflows.** Both only read design files. One value, referenced.

### What must stay separate

- **Platform agents and the product.** A platform agent reads untrusted text all day: issues, web pages, tool output. It must never hold the product's Slack token, GitHub App key or database password. Platform agents keep their own credentials for Vercel and Figma, read-only where the platform allows, and never read `prd`.
- **Workflows and the rest of the product's secrets.** A workflow runs code from pull requests. It gets the four things it uses and nothing else.
- **The site and the product.** Different Vercel projects, different purposes.
- **Each task start token.** One for each task, so one can be revoked alone.
- **People and machines.** The personal GitHub token goes; the GitHub App replaces it.

### One share to look at again

The GitHub App key lets a workflow do anything the product can do on GitHub. That is acceptable now, since the workflow is the product's own checker. If workflows grow, the clean answer is a second GitHub App with fewer permissions for them. This is a note for later, not a change now.

## The minimal set

What remains after the deletions and merges in the proposal: 22 secrets, down from about 37 stored values.

| Group | Secrets | Count |
|---|---|---|
| Product | Slack bot token, Slack signing secret, GitHub App key, product database, encryption key, OpenRouter key, Figma token, Neon API key, Vercel token, Google key, two task start tokens | 12 |
| Shared | agent bus database | 1 |
| Workflows | one task start token (the rest are references) | 1 |
| Site | Clerk secret key | 1 |
| Platform agents | network secrets for Vercel, the AI Gateway, Figma, ElevenLabs, AgentMail and the product's agent key; the Doppler token | 7 |

Settings that are not secret (ids, owner names, addresses, model names) are kept apart from these and marked as settings. There are about 20.

## Open points the analysis found

1. **Slack install variables do not match the code.** Vercel holds `SLACK_CLIENT_ID` and `SLACK_CLIENT_SECRET`. The code reads `SLACK_APP_CLIENT_ID`, `SLACK_APP_CLIENT_SECRET` and `SLACK_APP_SIGNING_SECRET`, which are not set. Either that feature is not in use, or it is misconfigured. The owner decides which name is right before anything is deleted.
2. **The agent bus database is still a plain variable on the cloud environment.** To reach one place, `agentctl` would read it from Doppler when the variable is absent. This is a small code change.
3. **Network secrets cannot be filled from Doppler.** A cloud environment's network secrets are typed in by the owner; no sync exists. This is why platform agents get their own credentials, kept only there, and not copies of the product's. The environment is the second and last place edited by hand.
4. **Two kinds of delivery for platform agents.** A key for a web service goes in a network secret, where the machine never sees it. Anything else, such as a database address, comes from Doppler `agents`. The `secrets` skill already says this.

## Limits

- Access is by group, not by single platform agent. Every platform agent in the environment can use every credential of that environment. Giving one agent less would need a separate environment for it, which costs the setup counted above. At our size, one environment with read-mostly credentials is the better trade.
- Scopes are not known from here. Whether the Vercel and Neon credentials are narrower than the whole account can only be seen by the owner.
- The count of places for "set up another cloud environment" is an estimate from this environment's settings.

## Decisions for the owner

1. **Adopt the five groups** as the permission boundaries, with the sharing and separation above.
2. **One cloud environment for platform agents**, and no copies of it.
3. **Platform agents get their own read-only credentials** for Vercel and Figma, not copies of the product's.
4. **Settle the Slack install variable names** (open point 1).
5. **Let `agentctl` read the agent bus database from Doppler** (open point 2).
