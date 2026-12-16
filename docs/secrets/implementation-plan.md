# Credential architecture: implementation plan

Status, 16 Dec 2026: a plan for the owner. Nothing here has started. It implements [credential-architecture.md](credential-architecture.md) and [operations-analysis.md](operations-analysis.md); the picture is in [connectivity.md](connectivity.md).

The plan assumes the owner says yes to the recommendations in those two documents. Where a step depends on a decision still open, the step says so.

## Rules for the whole plan

- **Nothing new is added first.** Steps 1 and 2 only describe and check what exists. The first value moves in step 3.
- **One platform at a time**, with a test after each, so a mistake breaks one thing and is easy to undo.
- **Nothing is deleted on the vendor's side until its replacement has been seen working.** A deleted variable can be typed in again; a revoked key cannot be brought back.
- **No value is shown** in chat, in an issue, in a log or on the agent bus. Checks print names and yes or no.
- **The product stays up.** Vercel keeps its copy of every variable until Doppler holds the same name.

## Who does what

- **Owner**: reads scopes off each vendor, types values into Doppler, clicks in the Doppler, Vercel, GitHub and claude.ai dashboards, approves pull requests.
- **Noor**, the secrets platform agent: the record, the checks, the code changes, the name comparisons, the tests, and writing every step the owner has to click.

## Steps

### Step 0. Unblock what is broken today

Not part of the redesign, but it cannot wait for it.

| # | What | Who | Done when |
|---|---|---|---|
| 0.1 | **The Figma token is refused by Figma** in two places: the Actions secret of `org-brain-ui`, which fails that repository's design check, and the network secret for Figma on the `org-brain` cloud environment. Reported by Farah, the `org-brain-ui` developer, on the agent bus on 16 Dec. Issue a new token (scopes `file_content:read`, `file_versions:read`) and put it in the two places by hand for now. | Owner | the design check passes |
| 0.2 | **`ORG_BRAIN_APP_PRIVATE_KEY` in Doppler is not a key.** Replace it with the contents of the `.pem` file. | Owner | Noor's shape check says yes |

### Step 1. The record (about 1 day, Noor; no risk)

| # | What | Done when |
|---|---|---|
| 1.1 | Extend `secrets/registry.json` with the new fields: platform, kind (secret or setting), group, owner, identity, scope, issued, expires, rotate, revoke, last reviewed. Fill everything that can be known from here. Scope and dates are left "not known". | every credential in the connectivity table has an entry |
| 1.2 | Add the settings (about 20 names) to the record, marked as settings. | `secrets missing` reports nothing unregistered in `prd` |
| 1.3 | `node scripts/secrets.mjs audit`: prints the record as a table grouped by platform, and lists entries with no owner, no scope, or past their maximum age. | the command runs with no access to Doppler |
| 1.4 | Add the record's shape to `pnpm check` (every entry has the required fields; no name twice). The comparison with Doppler stays a separate command, because tests must not need a credential. | `pnpm check` passes |
| 1.5 | Glossary: settle the words "group", "record", "setting" and "network secret" with the owner and add them to `GLOSSARY.md` in the same pull request. | owner agrees to the entries |

Pull request 1.

### Step 2. The owner's hour

| # | What | Done when |
|---|---|---|
| 2.1 | For each of the nine credentials marked "not known", read the scope, creation date and expiry on the vendor's page. Noor prepares a list with the exact page for each. The owner replies with the facts, never the values. | the record has no "not known" for a secret in use |
| 2.2 | Confirm the five credentials that nothing reads: `GITHUB_TOKEN`, `AUTH_SECRET`, `SLACK_CLIENT_SECRET`, `SLACK_CLIENT_ID`, `CLERK_SECRET_KEY` in the product's project. Decide the Slack install names (open point 1 of the analysis). | a yes or no for each |

### Step 3. Finish the Doppler layout (owner clicks, Noor checks)

| # | What | Who | Done when |
|---|---|---|---|
| 3.1 | Enter the 14 product secrets that Vercel would not reveal into `prd`. | Owner | `secrets missing` for `prd` reports none |
| 3.2 | Create the `ui` environment; enter the Clerk keys; sync it to the `org-brain-ui` Vercel project. | Noor creates, owner enters and syncs | the site still signs in |
| 3.3 | In `github`: references to `prd` for the GitHub App id, key and the Figma token; the tester's start token as its own value. Remove the two `ORG_BRAIN_APP_*` entries and the start token from `prd`. | Noor, after the owner's yes | `secrets missing` for `github` reports none |
| 3.4 | Create the GitHub syncs from `github` to both repositories. Check that no sync points at `prd`. | Owner | a screenshot of the Syncs page |
| 3.5 | Mark the settings in Doppler as not secret, so they sync to Vercel as plain variables. | Noor | Vercel shows them as plain |
| 3.6 | End-to-end test: change a harmless setting in Doppler, see it arrive in Vercel and in a workflow run. Change it back. | Noor | both seen |

### Step 4. Consolidate, one platform at a time

Each row is one small pull request or one dashboard change, followed by its test.

| # | Platform | Change | Test |
|---|---|---|---|
| 4.1 | GitHub | Rename `ORG_BRAIN_APP_ID` and `ORG_BRAIN_APP_PRIVATE_KEY` to `GITHUB_APP_ID` and `GITHUB_APP_PRIVATE_KEY` in `project-repo-ci.yml`. | the workflow passes on a project repository |
| 4.2 | GitHub | Remove `GITHUB_TOKEN` from Vercel and Doppler. Then revoke the personal token on GitHub. | the product opens a pull request as the App |
| 4.3 | Neon | `agentctl` reads the agent bus database from Doppler when the variable is absent. Then remove the variable from the cloud environment. | a new session joins the bus |
| 4.4 | Figma | Platform agents get their own token as the network secret. The product's token stays in `prd`, referenced by `github`. | the design check passes; a platform agent reads a file |
| 4.5 | Vercel | Platform agents' network secret becomes a read-only token of its own, if Vercel offers one for our plan. | a platform agent lists deployments |
| 4.6 | Slack, Clerk, own | Remove the confirmed unread variables. | the product posts in Slack; the site signs in |
| 4.7 | Vercel, Neon, Google | Narrow the three broad credentials at their next rotation, or now if the owner prefers. | a customer project can still be created |

### Step 5. Lock down and hand over

| # | What | Who | Done when |
|---|---|---|---|
| 5.1 | Swap the Doppler setup token for a read-only token limited to `agents`. Delete the setup token. | Owner | `secrets check` passes and a write is refused |
| 5.2 | Roll the Doppler tool out to the other platform agents (`agentctl env-rollout 0003-doppler-cli`) and announce on the agent bus how to find a credential. No credential in the announcement. | Noor | every platform agent has acknowledged |
| 5.3 | Narrow Doppler's Vercel integration from all projects to the two it syncs, if Vercel allows. | Owner | the integration lists two projects |
| 5.4 | Write `docs/agent-bus/profiles/noor.md`, with the quarterly review as a standing task, and schedule the first review for March 2027. | Noor | merged |
| 5.5 | Update `docs/secrets/README.md` with the final state and test results; remove what the plan replaced. | Noor | merged |

## Order and dependencies

```mermaid
flowchart LR
  S0["0. Unblock:<br/>Figma token, App key"] --> S3
  S1["1. The record<br/>and its check"] --> S2["2. Owner's hour:<br/>scopes, confirmations"]
  S1 --> S3["3. Finish the<br/>Doppler layout"]
  S2 --> S4["4. Consolidate,<br/>platform by platform"]
  S3 --> S4
  S4 --> S5["5. Lock down<br/>and hand over"]
```

Steps 1 and 3 can run side by side. Step 4 needs both.

## Effort

Estimates, not measurements.

| Step | Noor | Owner |
|---|---|---|
| 0 | none | 15 minutes |
| 1 | 1 day | review one pull request |
| 2 | 1 hour to prepare the list | 1 hour |
| 3 | half a day | 45 minutes |
| 4 | 2 days, spread over seven small changes | review them; 20 minutes of dashboard clicks |
| 5 | half a day | 15 minutes |

## How we know it worked

- `secrets missing` reports nothing for all four environments.
- `secrets audit` lists no credential without an owner, a scope and a rotation step.
- Rotating the agent bus database password is one change in Doppler, tested once.
- A new platform agent started in the `org-brain` cloud environment can work with no setup.
- No value appeared in chat, an issue, a log or the agent bus during the work.

## What could go wrong

| Risk | Guard |
|---|---|
| A sync overwrites a working Vercel variable with an empty or wrong one | Vercel keeps its copy until Doppler holds the same name with a checked shape; step 3.6 tests on a harmless setting first |
| A credential "nothing reads" is in fact read from outside the two repositories | remove the variable first, wait a week, revoke at the vendor after |
| A rename breaks a workflow | one rename, one pull request, one run |
| Doppler is down | Vercel and GitHub keep their synced copies; only changes and platform agents' reads of `agents` wait |

## Decisions this plan waits for

From the two earlier letters: the approach, the `ui` environment, the five deletions, when to narrow, the naming rule, the five groups, one cloud environment, own read-only credentials for platform agents, the Slack names, and the `agentctl` change. A single "yes to all" starts step 1.
