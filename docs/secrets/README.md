# Secrets: managed once, in Doppler

Status, 15 Dec 2026: the audit, the design, the Doppler CLI on platform agent machines, the `secrets` command, the registry and the skill are done. **Doppler itself is not connected yet**: no session has a Doppler token, so nothing was created in Doppler, nothing was migrated and no end-to-end test has run. What the owner has to do, once, is in [Owner's steps](#owners-steps).

## Audit: where secrets are today

Names only. No value was read or printed.

| Place | What it holds | How it was checked |
|---|---|---|
| **Vercel**, the product's project (built from `org-brain`) | 33 variables, 16 of them of Vercel's "sensitive" type: Slack, GitHub App, Clerk, Neon, OpenRouter, Figma, Google service account, the two routine tokens, the agent bus database, the encryption key | Vercel API, keys only |
| **Vercel**, project `org-brain-ui` | 3 variables: Clerk secret and publishable key, one public setting | same |
| **Vercel**, five `iso-*` projects | `DATABASE_URL` and `DATABASE_URL_UNPOOLED` each, made by the product for customer projects | same |
| **Vercel**, team level | The **Doppler integration is already installed**, with access to all projects and the right to write project variables. Which projects it syncs can only be seen in Doppler. | Vercel integrations API |
| **GitHub Actions**, `org-brain` | `AGENT_BUS_DATABASE_URL`, `ORG_BRAIN_APP_ID`, `ORG_BRAIN_APP_PRIVATE_KEY` | Read from the workflow files. The session's GitHub access does not allow listing Actions secrets, so secrets that no workflow uses are not seen. |
| **GitHub Actions**, `org-brain-ui` | `AGENT_BUS_DATABASE_URL`, `FIGMA_TOKEN`, `CLAUDE_ROUTINE_TOKEN_ORG_BRAIN_UI_TESTER` | same |
| **Claude cloud environment** `org-brain` (platform agents) | Network secrets for 6 hosts: Vercel API, AI Gateway, Figma, ElevenLabs, AgentMail, the karant.ai agent API. One secret as an environment variable: `AGENT_BUS_DATABASE_URL`. | Environment settings, names only |
| Claude cloud environment `uiux-workflow-experiments` | Network secret for the Vercel API | same |
| Claude cloud environment `scheduler-daily-report` | No saved secret, but its network rules already allow `api.doppler.com` and `cli.doppler.com`, and it has a setup script. Doppler is probably in use there; the script cannot be read from another environment. | same |
| Claude cloud environments `Default`, `Org-brain-ui`, `karant-routines`, `ss-automation` | No secrets | same |
| **Claude routines** | Three have a start token (Karant step runner, org-brain-ui tester wake, slack-user-bot wake). Each token is made at claude.ai and copied by hand to where it is sent from (Vercel or GitHub). | Routine list |
| **Eve phase agents** | No store of their own: they run on Vercel and read the product's variables. | Code |
| **Connectors** (Slack, Figma, Neon, Notion, Linear, Google, Unsplash) | Signed in by the owner at claude.ai. No key exists to manage. | Session |
| **Repositories** | No secret committed. `.env.example` lists names only. | `grep`, tests |

### Held more than once

| Secret | Copies |
|---|---|
| `AGENT_BUS_DATABASE_URL` | 4: Vercel, GitHub Actions in two repositories, the `org-brain` environment variable |
| Figma token | 3: Vercel, GitHub Actions in `org-brain-ui`, the `org-brain` network secret |
| GitHub App id and private key | 2, under two names: `GITHUB_APP_*` on Vercel, `ORG_BRAIN_APP_*` in GitHub Actions |
| Clerk secret key | 2: both Vercel projects |
| Vercel API token | 2: network secrets of two cloud environments (and `FACTORY_VERCEL_TOKEN` on Vercel, which may be a third) |
| OpenRouter key | 1 on Vercel; platform agents have none, which is why they ask |

### What limits the migration

- **Vercel "sensitive" variables cannot be read back**, by anyone, through the API or the dashboard. GitHub Actions secrets and Claude network secrets cannot be read back either. So a secret that exists only in those places cannot be copied into Doppler by code. Either Doppler already holds it, or its value has to come from where it was first issued.
- The 17 non-sensitive Vercel variables can be imported by Doppler's Vercel integration when a sync is set up.

## Design

```
                    Doppler (the owner edits here, and only here)
   ┌───────────────┬────────────────┬──────────────────┬──────────────┐
   │ karant-platform│ org-brain-ui   │ platform-agents  │ github-ci    │
   │ prd · stg      │ prd · stg      │ prd              │ ci           │
   └──────┬────────┴───────┬────────┴────────┬─────────┴──────┬───────┘
     Vercel sync       Vercel sync     read at run time    GitHub sync
          │                │           (Doppler CLI)            │
   the product's       org-brain-ui   Claude cloud        Actions secrets of
   Vercel project                      environments of     org-brain and
   (Eve phase agents)                  platform agents     org-brain-ui
```

Four Doppler projects, split by who may read them:

| Project / config | Holds | Reaches | Who can read the values |
|---|---|---|---|
| `karant-platform` / `prd`, `stg` | The product's runtime secrets | The product's Vercel project, production and preview, by Doppler's Vercel sync | Vercel only. No platform agent. |
| `org-brain-ui` / `prd`, `stg` | The web app's secrets | Vercel project `org-brain-ui`, by sync | Vercel only |
| `github-ci` / `ci` | What workflows need | Actions secrets of both repositories, by Doppler's GitHub sync | GitHub Actions only |
| `platform-agents` / `prd` | What platform agents use from their machines | Read at run time with a read-only service token | Sessions in the `org-brain` cloud environment |

A value held in several places lives in one config and the others point at it with a Doppler reference (`${platform-agents.prd.AGENT_BUS_DATABASE_URL}`), so it is edited once.

Choices, and why:

- **Sync for Vercel and GitHub, not a fetch at run time.** Code keeps reading `process.env.X` and workflows keep reading `secrets.X`, so no code or workflow changes, and a Doppler outage does not stop production. The Vercel integration is already installed.
- **Sync, not OIDC, for GitHub Actions.** Doppler's OIDC needs service account identities (Team plan) and a fetch step in each of 8 workflows. Sync needs neither and leaves no Doppler token in GitHub. OIDC becomes worth it only if a workflow must read a secret that should never rest in GitHub.
- **The Doppler token of a cloud environment is a network secret.** The proxy adds it to requests to `api.doppler.com`; the machine holds only the placeholder `DOPPLER_TOKEN=proxy-injected`. The token cannot be printed, committed or leaked from a session, and the owner revokes it in one place.
- **API keys for HTTP services stay network secrets** where they already are (Vercel, Figma, ElevenLabs, AgentMail). That is safer than Doppler: the value never reaches the machine at all. Doppler is their record of truth; `secrets/registry.json` says they exist so that no platform agent asks for them.
- **No cache.** `secrets run` uses `--no-fallback`: nothing is written to disk, every command reads Doppler afresh, and a revoked secret is gone from the next command.

### Limits to know

1. **Least privilege is per cloud environment, not per platform agent.** Every session in one environment shares its network secrets, so shares one Doppler token. `platform-agents/prd` must hold only what every platform agent in `org-brain` may use. A credential for one role only needs its own environment and its own config.
2. **Doppler cannot write into a Claude cloud environment.** A new environment needs one step by the owner: save its Doppler token as a network secret. After that it needs nothing more.
3. **Synced copies outlive a revoked Doppler token.** Revoking access to Doppler does not remove what was already synced to Vercel or GitHub. To kill a credential, rotate it at the service that issued it and update Doppler; sync carries the new value everywhere.
4. **Vercel picks up a synced change at the next deployment**, not in running functions.
5. **Audit logs** of who read or changed a secret depend on the Doppler plan. The plan could not be checked without access.
6. **Routine start tokens** are issued at claude.ai. Doppler stores and distributes them but cannot issue or rotate them.

## For platform agents

Before any step that needs a credential, follow the `secrets` skill (`cloud-env/claude/skills/secrets/SKILL.md`, on every machine):

1. Name the credential. 2. `node scripts/secrets.mjs where <NAME or host>`. 3. Use the delivery it names. 4. Never expose the value. 5. Report a blocker only when it does not exist, is invalid, or this environment lacks permission.

## Commands

| Command | What it does |
|---|---|
| `node scripts/secrets.mjs check` | CLI installed, token configured, Doppler reachable, config readable, registry secrets present. Exit 1 on any failure, with who can fix it. |
| `node scripts/secrets.mjs registry [name]` | The registry: integrations and secret names, purposes, delivery |
| `node scripts/secrets.mjs where <NAME or host>` | How one credential reaches a platform agent |
| `node scripts/secrets.mjs names` | Secret names this machine may read. Never values. |
| `node scripts/secrets.mjs missing` | Registry names the config lacks, and names in Doppler the registry lacks |
| `node scripts/secrets.mjs run [--only A,B] -- <command>` | Runs a command with the secrets in its environment only |
| `node scripts/agentctl.mjs env-apply` | Installs or repairs the Doppler CLI on a running machine |
| `node scripts/agentctl.mjs env-rollout 0003-doppler-cli` | Asks every running platform agent to apply it |
| `node scripts/agentctl.mjs env-status 0003-doppler-cli` | Which platform agents have it |
| `bash cloud-env/apply-updates.sh --check` | What a machine has, installing nothing |

New machines get the CLI from the environment's setup script, through the environment update `cloud-env/updates/0003-doppler-cli.sh`. There is no command that prints a value, on purpose.

## Owner's steps

All in one sitting. Doppler dashboard: https://dashboard.doppler.com

1. **Let one session set Doppler up.** Create a short-lived Doppler token that can manage projects, configs and integrations, and save it as a network secret for `api.doppler.com` on the `org-brain` cloud environment (header `Authorization`, prefix `Bearer`). With it a platform agent creates the four projects, fills in every non-sensitive value, sets the references, and lists exactly which sensitive values are missing, by name.
2. **Connect the two syncs in Doppler** (Integrations): Vercel, which is already authorized, for `karant-platform` and `org-brain-ui`; GitHub, for `github-ci` to the Actions secrets of `org-brain` and `org-brain-ui`. Authorizing Doppler on the GitHub account is the owner's click.
3. **Enter the sensitive values that cannot be read back**, from the list step 1 produces, in the Doppler dashboard. None needs to be regenerated if the owner still has it; one that is lost has to be reissued at its service.
4. **Swap the setup token** for a read-only service token of `platform-agents/prd`, in the same network secret. From then on platform agents read and cannot change.

## Test results

| Test | Result, 15 Dec 2026 |
|---|---|
| CLI install on a machine, signature verified | Passed: `0003-doppler-cli applied`, then `present` |
| `tests/secrets.test.mjs` (8 tests, a stand-in for the CLI) | Passed |
| `secrets check` on this machine | CLI and token placeholder pass. Doppler connectivity fails as expected: `api.doppler.com` is not allowed and no token is saved. |
| Read a secret from Doppler; add one and see it arrive in GitHub and Vercel; revoke and see it gone | **Not run.** Needs step 1. |
