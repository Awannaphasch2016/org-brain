# Agent identities: a platform agent's own email and Slack account

Owner, 15 Dec 2026. A platform agent can have its own persistent online identity: an email address and a genuine member account in the company Slack workspace. Its sessions use that identity, and the identity outlives every session. Research and the reasons for this design: the report "Agent identities in Slack" (private artifact, 15 Dec 2026).

## The pieces

| Piece | Where | Why |
|---|---|---|
| Identity | The agent's row in the agent bus (`agents`) plus `agent_identities` | Already persistent and named. A session joins an agent by name. |
| Email | One AgentMail inbox per agent (the `agentmail` skill and CLI) | Slack signs members in with an emailed code. |
| Slack member | A real member of the company workspace (`SLACK_WORKSPACE_URL`), named "<Agent> (agent)" | Acts and is seen as a user, not as an app. |
| Slack user token | The internal app "Karant Agent Identity" ([manifest](slack-app-manifest.yaml)), with user scopes only and PKCE | PKCE means no client secret exists. Tokens rotate every 12 hours. |
| Audit | `agent_identity_events` | Every create, sign-in, refresh, suspend, reactivate and retire. |

The code is `scripts/agent-identity.mjs`.

## Lifecycle

| Step | Command | On Slack Free |
|---|---|---|
| Create | `create <agent>` makes the inbox and records the identity as `pending` | The owner invites the address in Slack (Slack has no member API below Business+, and its terms forbid scripted sign-up) |
| Onboard | `onboard <agent>` signs in by emailed code, authorizes the app and stores the token: `active` | Automatic |
| Use | `slack <agent> <method> [json]` calls the Slack API as the member, refreshing the token when needed | Automatic |
| Suspend | `suspend <agent>` revokes the token (`auth.revoke`); no token is handed out: `suspended` | Automatic. The member still exists but can do nothing through us. |
| Reactivate | `reactivate <agent>` signs in again: new token, same Slack member | Automatic |
| Retire | `retire <agent> [--delete-inbox]` revokes the token and marks it `retired` | The owner deactivates the member in Slack admin to free the seat at once |

Slack never deletes members; deactivated ones can be reactivated. On Business+, SCIM (`POST /Users`, `active` false/true) would make create and retire automatic too.

## Security notes (proof of concept)

- Tokens are stored in the agent bus database. Any session that holds `AGENT_BUS_DATABASE_URL` could read them: the same trust boundary as the bus itself. A per-agent key is a later step.
- Tokens never go to stdout: `slack` uses the token without printing it.
- The AgentMail key is a network secret on `api.agentmail.to`; machines only hold the placeholder `proxy-injected`.
