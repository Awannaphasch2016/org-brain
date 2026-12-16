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
| Create | `create <agent> [--client-id <id>]` makes the inbox and records the identity as `pending` | The owner invites the address in Slack (Slack has no member API below Business+, and its terms forbid scripted sign-up) |
| Join | A person opens the invite link from the inbox and ticks Slack's "I'm not a robot" check | Once per member. The emailed code is read from the inbox. |
| Authorize | `authorize-url <agent>` prints the app's Allow link; a person signed in as the member clicks Allow and passes the address it lands on to `authorize <agent> '<address>'`: `active` | Once per member. `onboard <agent>` does both in a headless browser, but Slack shows a CAPTCHA there, so today a person does it. |
| Use | `slack <agent> <method> [json]` calls the Slack API as the member, refreshing the 12-hour token when needed | Automatic |
| Suspend | `suspend <agent>` locks the tokens in the database; no token is handed out: `suspended` | Automatic. `--revoke` also cancels them at Slack, for a leaked token; reactivating after that needs Authorize again. |
| Reactivate | `reactivate <agent>` unlocks the tokens and checks them with `auth.test`: same member, `active` | Automatic. If Slack rejects the tokens, it prints the Allow link. |
| Retire | `retire <agent> [--delete-inbox]` revokes the tokens and marks it `retired` | The owner deactivates the member in Slack admin to free the seat at once |

Slack never deletes members; deactivated ones can be reactivated. On Business+, SCIM (`POST /Users`, `active` false/true) would make create and retire automatic too.

Slack shows Google reCAPTCHA on its join and sign-in pages, so the environment allows `www.google.com`, `www.gstatic.com` and `www.recaptcha.net` as well as the Slack hosts. The platform never ticks or bypasses a CAPTCHA.

## Proof of concept, 16 Dec 2026

Run with the test member `agent-test` (`karant-agent-test@agentmail.to`, issue #603):

1. Created the identity and its inbox by script.
2. The inbox received the Slack invite and the join code; the owner ticked the CAPTCHA and joined.
3. The owner clicked Allow as the member; `authorize` stored rotating user tokens (12 hours).
4. As the member, by script: created `#agent-identity-test`, posted, reacted and sent a direct message.
5. Every call ran in a fresh process from the database; the identity outlived two container restarts.
6. `suspend` made every call fail with "no token is handed out"; `reactivate` restored the same member (`auth.test`), and it posted again.
7. A forced refresh renewed the access token without a person.

## Security notes (proof of concept)

- Tokens are stored in the agent bus database. Any session that holds `AGENT_BUS_DATABASE_URL` could read them: the same trust boundary as the bus itself. A per-agent key is a later step.
- Tokens never go to stdout: `slack` uses the token without printing it.
- The AgentMail key is a network secret on `api.agentmail.to`; machines only hold the placeholder `proxy-injected`.
