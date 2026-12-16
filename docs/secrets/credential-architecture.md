# Credential architecture: proposal

Status, 16 Dec 2026: a proposal for the owner. Nothing here is implemented. It builds on the audit and the Doppler setup in [README.md](README.md).

## Recommendation

Keep Doppler as the one place where secret values live, and add the part that is missing today: **a record for every credential, kept in the repository, that says which platform issued it, what it is for, who owns it, what it may do, who reads it, and how to rotate and revoke it.** Organize both the record and the names by platform. Then remove credentials in three ways, in this order:

1. **Delete** the ones nothing reads.
2. **Replace a stored secret with an identity** wherever the platform offers one (GitHub Actions to Doppler, Vercel to the AI Gateway, GitHub App instead of a personal token).
3. **Hold one copy** of everything that remains, and let every other place receive it from Doppler.

No new tool is needed. Doppler's Team plan, which the workplace already has, covers all of it.

## What other companies do

No single standard covers this. Five sources agree on the same handful of rules, and each adds one useful idea.

| Source | What it says | What we take |
|---|---|---|
| [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) | Centralize and standardize. Fine-grained access for each consumer. Automate rotation, or at least make the manual steps well supported. Every secret has a lifecycle: creation, rotation, revocation, expiration. | The lifecycle fields in the record, and a written rotation step for every credential. |
| [OWASP Non-Human Identities Top 10 (2025)](https://owasp.org/www-project-non-human-identities-top-10/) | The main risks of machine credentials: secret leakage, over-privileged identities, long-lived secrets, one identity reused by many consumers, identities nobody removed after use, people using machine credentials. | The review checklist below is these risks turned into questions. |
| [CIS Controls v8, safeguard 5.5](https://controls-assessment-specification.readthedocs.io/en/stable/control-5/control-5.5.html) | Keep an inventory of service accounts with, at least, owner, purpose and review date. Review it on a schedule. | The record's minimum fields, and a quarterly review. |
| [NIST SP 800-57](https://csrc.nist.gov/Projects/Key-Management/Key-Management-Guidelines) (key management) | Every key has a defined lifetime and a single purpose. Keep an inventory. | One credential, one purpose. A maximum age for each type. |
| Workload identity: [GitHub Actions OIDC](https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect), [Vercel OIDC](https://vercel.com/docs/oidc), [SPIFFE](https://spiffe.io/) | The best secret is one that does not exist. The platform vouches for the workload with a short-lived signed token, and the other side trusts the platform. This removes the "secret zero": the first stored credential that unlocks the rest. | Use it wherever both sides support it. Not SPIFFE itself, which is for fleets of servers. |

The pattern most small software companies end up with is the same three layers:

1. **One secrets manager** as the only place values are typed in.
2. **Machine identities with narrow scope** for each consumer, instead of a person's token.
3. **An inventory with owners**, reviewed on a schedule.

Larger companies add dynamic secrets (a new database password for each run, as HashiCorp Vault does) and policy engines. Those solve problems of scale we do not have, and Doppler offers dynamic secrets only on its Enterprise plan ([docs](https://docs.doppler.com/docs/dynamic-secrets)).

## Where we are

From the audit of 15 Dec and a check of the code on 16 Dec. Names only; no value was read. "Not read by code" means a search of both repositories found no use, which is strong evidence but not proof: the owner confirms before anything is deleted.

### Findings

| # | Finding | Evidence |
|---|---|---|
| 1 | **No record of owner, scope or age.** For no credential can we say today what it is allowed to do, when it was made, or how to revoke it. | The registry holds names and places only. |
| 2 | **Copies.** The agent bus database address is held four times, the Figma token three times, the GitHub App's id and key twice under two names. | Audit, [README.md](README.md). |
| 3 | **Two ways to be GitHub.** The product holds a GitHub App and also a personal token, `GITHUB_TOKEN`. The code uses the personal token only when the App's variables are absent, so in production it is never used. A personal token acts as the owner and does not expire by itself. | `lib/github-identity.mjs`. |
| 4 | **Credentials nothing reads.** `AUTH_SECRET` (Preview only), `SLACK_CLIENT_SECRET` and `SLACK_CLIENT_ID` (the code reads `SLACK_APP_CLIENT_SECRET`, a different name), `CLERK_SECRET_KEY` in the product's project (the product checks sign-ins with `CLERK_ISSUER` and has no Clerk library). | Search of both repositories. |
| 5 | **Plain settings mixed with secrets.** About 15 of the 38 Vercel variables are not secret: ids, owner names, addresses, an emoji. They sit in the same list, marked sensitive, so the real secrets are hard to see. | Vercel variable list. |
| 6 | **Broad tokens.** `FACTORY_VERCEL_TOKEN` and `FACTORY_NEON_API_KEY` create projects and databases for customers; their scope is unknown and is probably the whole account. The routine tokens and the Figma token belong to the owner's personal accounts. | Not verifiable from here; the owner can see the scopes. |
| 7 | **The setup token is still in place.** Platform agents can currently write to Doppler, not only read. | By design during setup; due to be swapped. |

### By platform, today

| Platform | Credentials | Count |
|---|---|---|
| Slack | bot token, signing secret, client id, client secret | 4 |
| GitHub | App id, App key, two installation ids, personal token; the App id and key again under `ORG_BRAIN_APP_*` | 7 |
| Neon | product database address, agent bus database address, API key, organization id | 4 |
| Clerk | secret key, publishable key, issuer, authorized parties; secret and publishable key again in `org-brain-ui` | 6 |
| Vercel | API token | 1 |
| Model platforms | OpenRouter key. The AI Gateway uses Vercel's own identity and has no key. | 1 |
| Figma | one token, held three times | 1 |
| Google | service account key | 1 |
| Claude | three routine tokens; network secrets on the cloud environment for six hosts | 9 |
| Doppler | one setup token | 1 |
| Our own | encryption key, `AUTH_SECRET` | 2 |

## Proposed architecture

### 1. Five rules

1. **Doppler holds the value; everything else receives it.** A value is typed in once. Vercel and GitHub get it by sync, platform agents at run time. Nobody types a secret into Vercel, GitHub or a cloud environment directly, with one exception: the token that lets a cloud environment reach Doppler.
2. **One credential, one purpose, one consumer group.** If two consumers need the same platform, they get two credentials, so that one can be revoked without breaking the other and the platform's log shows who did what. The exception is a database address, where one copy is referenced.
3. **A machine identity before a person's token.** A GitHub App, a service account or a bot user, not a token from the owner's personal account. Where a platform only offers personal tokens (Figma, Claude routines), the record says so.
4. **The narrowest scope the platform offers, and an expiry where it offers one.**
5. **No credential without a record.** A check in the repository fails when Doppler holds a name the record does not, or the reverse. This already exists as `node scripts/secrets.mjs missing`; it becomes part of `pnpm check` for names, with no values involved.

### 2. The record

One entry for each credential in `secrets/registry.json`, which already exists. New fields in bold.

| Field | Example |
|---|---|
| name | `SLACK_BOT_TOKEN` |
| **platform** | Slack |
| **kind** | secret, or setting (not sensitive) |
| purpose | Posts and reads as the karant.ai Slack app |
| **owner** | the owner; later a named platform agent |
| **identity** | Slack app "karant.ai", bot user |
| **scope** | the bot scopes, listed |
| consumers | the product on Vercel |
| where in Doppler | `karant/prd` |
| **issued, expires** | dates, or "does not expire" |
| **rotate** | where to click and what restarts, in two or three lines |
| **revoke** | where to click to kill it |
| **last reviewed** | date |

The owner fills in scope and dates once, because only the owner can see them on each platform. After that the record changes only when a credential does.

### 3. Names

`<PLATFORM>_<WHAT>`, one name everywhere. The platform comes first so that a sorted list groups by platform: `SLACK_…`, `GITHUB_…`, `NEON_…`, `CLERK_…`, `VERCEL_…`, `FIGMA_…`, `OPENROUTER_…`, `GOOGLE_…`, `CLAUDE_…`.

Most names already fit. Renames are few and each needs a code change, so they are done only where two names mean one thing: `ORG_BRAIN_APP_ID` and `ORG_BRAIN_APP_PRIVATE_KEY` become `GITHUB_APP_ID` and `GITHUB_APP_PRIVATE_KEY` in the workflows. The `FACTORY_…` and `KARANT_…` names stay until that code is next touched.

### 4. Doppler layout

One project, `karant`, with environments split by who reads them. This is the layout the owner approved on 15 Dec, plus one.

| Environment | Read by | Holds |
|---|---|---|
| `prd` | the product on Vercel, by sync | what the product needs |
| `ui` (new) | `org-brain-ui` on Vercel, by sync | its two Clerk keys and one setting |
| `github` | GitHub Actions in both repositories | what workflows need |
| `agents` | platform agents in cloud environments, at run time | what platform agents need |

A value that two environments need is stored once and referenced from the other, as the agent bus database address already is.

Settings that are not secret move out of Doppler's secret list only if that proves simple. Doppler can mark a value as unmasked and sync it to Vercel as a plain variable, which is enough to tell the two kinds apart.

### 5. Who can do what

| Who | Access |
|---|---|
| The owner | everything, in the Doppler dashboard |
| The secrets platform agent, during a change the owner approved | writes to `karant`, with a token the owner issues for that change and deletes after |
| Platform agents, every day | read `agents` only, through the cloud environment's network secret |
| GitHub Actions | receive `github` by sync; no access to Doppler itself |
| Vercel | receives `prd` and `ui` by sync; no access to Doppler itself |
| Phase agents and delegate agents | no access to Doppler. They use what the product passes them. |

### 6. Consolidation

Expected result: from about 37 stored credentials and settings to about 22 secrets, each held once.

| Action | Credentials | Effect |
|---|---|---|
| **Delete**, after the owner confirms nothing uses them | `GITHUB_TOKEN`, `AUTH_SECRET`, `SLACK_CLIENT_SECRET`, `SLACK_CLIENT_ID`, `CLERK_SECRET_KEY` in the product's project | 5 fewer, and the personal GitHub token is gone |
| **Merge two names into one** | `ORG_BRAIN_APP_ID`, `ORG_BRAIN_APP_PRIVATE_KEY` | 2 fewer |
| **Hold once, reference elsewhere** | agent bus database address, Figma token, the Clerk keys | no more copies to keep in step |
| **Mark as settings** | about 15 ids, names and addresses | the secret list shows only secrets |
| **Narrow** | `FACTORY_VERCEL_TOKEN`, `FACTORY_NEON_API_KEY`, Figma token, Google key | same count, smaller damage if one leaks |
| **Later: replace with identity** | the sync of `github` could become GitHub Actions signing in to Doppler with its own identity ([Doppler docs](https://docs.doppler.com/docs/service-account-identities)), so no secret is stored in GitHub at all | optional; the sync is simpler and good enough now |

### 7. Lifecycle

| Step | How |
|---|---|
| **Provision** | A platform agent that needs a credential runs `secrets where`. If none exists it asks the owner once, by name and scope. The owner creates it on the platform and types it into Doppler. The agent adds the record in the same pull request. |
| **Rotate** | Change the value in Doppler. The syncs carry it to Vercel and GitHub; platform agents get it on their next command. Vercel needs a redeploy to pick it up. Maximum ages: personal tokens 90 days, platform API keys one year, signing secrets and database passwords on suspicion or when a person or agent with access leaves. |
| **Revoke** | Kill it on the platform, using the record's "revoke" line, then delete it in Doppler. The record entry is removed in a pull request. |
| **Audit** | Every quarter the secrets platform agent runs the name check and the review checklist, and reports to the owner what is unread, overdue or unowned. Doppler's access log shows who last read each secret ([docs](https://docs.doppler.com/docs/access-logs)). |

Automatic rotation is available on the Team plan but works through an AWS function and for a short list of services ([docs](https://docs.doppler.com/docs/secrets-rotation)). It is not worth the setup for us now. Manual rotation from one place, with written steps, meets the same goal at our size.

### Review checklist

For each credential, every quarter. Each question is one of the OWASP risks.

1. Does anything still read it? If not, revoke it.
2. Does it have an owner and a purpose in the record?
3. Is it a machine identity, or a person's token?
4. Is its scope the narrowest the platform offers?
5. Is it older than its maximum age?
6. Is it held in exactly one place?
7. Does more than one consumer share it?

## Alternatives considered

| Alternative | Why not |
|---|---|
| **Stay with each platform's own secret store** (Vercel, GitHub, cloud environments) | No single view, copies drift, rotation means visiting each place. This is today's state. |
| **A different manager**: HashiCorp Vault, Infisical, 1Password, a cloud provider's secret manager | Each would work. None does anything we need that Doppler does not, and Doppler is already paid for, already connected to Vercel, and already working for platform agents. Vault adds a service to run. |
| **Identity everywhere, no stored secrets** | The goal in principle, but Slack, Figma, OpenRouter, Clerk and Neon only issue long-lived keys. We use identity where it exists and store the rest. |
| **One Doppler project for each platform** | Matches "organize by platform" literally, but a consumer would then need access to many projects, and the owner asked for one. The record and the names give the by-platform view without it. |
| **One environment for everything** | Simplest, but every consumer would see every secret. Rejected on 15 Dec. |

## Limits

- Scope, creation date and expiry can only be seen by the owner on each platform. The first fill of the record needs about an hour of the owner's time.
- "Nothing reads it" rests on a code search. A credential could be used by something outside the two repositories.
- Doppler becomes the single point of failure for changing secrets, not for running: Vercel and GitHub keep their synced copies if Doppler is down. Platform agents cannot read `agents` while it is down.
- The token that lets a cloud environment reach Doppler is itself a long-lived secret. It is held by the environment's network layer and never on the machine, which is the best available there.

## Order of work, after approval

1. Extend the registry with the new fields and fill what can be filled from here. Add the name check to `pnpm check`.
2. The owner fills scope and dates, and confirms the five deletions.
3. Finish the Doppler layout: add `ui`, move the four workflow secrets to `github`, enter the missing product secrets.
4. Delete, merge and narrow, one platform at a time, each with a test that the product and the workflows still work.
5. Swap the setup token for a read-only one. First quarterly review three months later.

## Decisions for the owner

1. **Approve the approach**: Doppler plus a by-platform record in the repository, with no new tool.
2. **Add the `ui` environment** for `org-brain-ui`.
3. **Delete the five unread credentials** after checking them, the personal GitHub token first.
4. **Narrow the broad tokens** (Vercel, Neon, Figma, Google) when each is next rotated, or now.
5. **Naming**: adopt `<PLATFORM>_<WHAT>` for new credentials, and rename only the two `ORG_BRAIN_APP_*` names.
