# Agent bus

A small publish/subscribe work queue that lets Claude Code sessions act as persistent agents: they subscribe to GitHub issue labels, pick up new work automatically, and resume unfinished work when a session is replaced. Built on Postgres; no message broker.

- Database: Neon project `org-brain`, branch `production`, database **`agent_bus`** (separate from the app's `neondb`, like `developer_reports`). Schema: [`schema.sql`](schema.sql).
- CLI: [`scripts/agentctl.mjs`](../../scripts/agentctl.mjs) (Agent Control).
- Publisher: [`.github/workflows/agent-bus-ingest.yml`](../../.github/workflows/agent-bus-ingest.yml), in this repository and `org-brain-ui`.

## Terms

| Term | Here |
|---|---|
| Event | An immutable fact, one row in `events` (an issue opened, labelled, commented on). |
| Producer / publisher | GitHub, through the ingest workflow (pushed to us by GitHub Actions). |
| Topic | `source + repo + label`, e.g. `github / Awannaphasch2016/org-brain / Slack-user`. |
| Subscription | A durable binding of an agent to a topic (`subscriptions`). Each subscription gets its own copy of every matching event (fan-out). |
| Queue / work item | Each subscriber's copy, one row in `work_items`, processed by one session. |
| Consumer | The agent, through its live Claude Code session. Consumers **pull** (`agentctl watch` / `claim`). |
| Lease | A claimed work item belongs to the session for 15 minutes, extended by heartbeats and progress. An expired lease returns the item to the queue. |
| Fencing | Every session operation checks the session is still the agent's live session, so a replaced session cannot overwrite its successor. |

Delivery is **at-least-once**: an item can be seen again if a session dies after acting but before `done`. Record a `progress` checkpoint before and after every external action (a Slack press, a comment, a push), and check it before repeating an action.

## Agent and session lifecycle

- An agent (`agents`) has a persistent id, one name and one role, and optionally a `self_marker`: text that marks its own GitHub comments (for example `<!-- slack-user -->`) so its own posts never become work for itself.
- At most one live session per agent (`agent_sessions`, unique while `ended_at IS NULL`).
- `agentctl start --agent <name>` registers the current session. If another session is live with a heartbeat in the last 5 minutes it refuses (use `--force` to replace it on purpose); a stale session is ended and its claimed work, with its progress, moves to the new session.

## Using it in a session

```
export AGENT_BUS_DATABASE_URL=...           # the agent_bus connection string (never commit it)
node scripts/agentctl.mjs start --agent slack-user
node scripts/agentctl.mjs watch             # run as a background monitor; prints a line only when work arrives
node scripts/agentctl.mjs claim             # take the next item
node scripts/agentctl.mjs progress 12 "pressed Approve on the Build card"
node scripts/agentctl.mjs done 12 "Build approved; Testing started"
node scripts/agentctl.mjs mine              # what this session holds, with checkpoints
```

`watch` heartbeats every 30 seconds and ends after 29 minutes so a monitor can re-arm it.

## Administration

```
node scripts/agentctl.mjs agent-add slack-user --role tester --self-marker "<!-- slack-user -->"
node scripts/agentctl.mjs subscribe slack-user --label Slack-user --repo Awannaphasch2016/org-brain
node scripts/agentctl.mjs work-add slack-user --title "..." --url "..."   # work that did not arrive as an event
node scripts/agentctl.mjs agents
node scripts/agentctl.mjs queue slack-user
```

## Slack: karant.ai waiting for a person

When karant.ai posts its "Next step" line and someone is waited on (a card to decide, a question to answer, or an earlier card still pending), it publishes an event (`lib/agent-bus-notify.mjs`):

| Field | Value |
|---|---|
| source | `slack` |
| repo | the Slack channel id |
| kind.action | `karant_waiting.card`, `karant_waiting.question` or `karant_waiting.pending` |
| labels | `karant-waiting`, and `project:<id>` when the project is known |
| payload | `channelId`, `threadTs`, `messageTs`, `projectId`, `waitingFor` (Slack user ids) |

```
node scripts/agentctl.mjs subscribe slack-user --source slack --label karant-waiting
```

It only tells. A gate decision still comes from a person's click in Slack. Publishing never throws or blocks the post; it is off until `AGENT_BUS_DATABASE_URL` is set on the karant.ai deployment.

## Setup (owner)

1. Create a login role for the bus with read/write on `agent_bus` only, and copy its connection string.
2. Add it as the Actions secret `AGENT_BUS_DATABASE_URL` in `org-brain` and `org-brain-ui`. Without it the ingest workflow does nothing.
3. Put it in the environment of each machine or cloud environment that runs an agent session.
4. For Slack events, add it as the Vercel environment variable `AGENT_BUS_DATABASE_URL` on the karant.ai project (Production), then redeploy.

## Retention and limits

- Events are deleted after 30 days (`purge_old_events()`, run by every ingest). Agents, subscriptions and work items are kept; a work item keeps its own title, summary and link.
- Routing happens when an event arrives: a subscription added later does not receive older events, and a label added later does not re-route earlier comments. Use `work-add` for anything missed.
- Latency is the ingest run (about half a minute) plus the watch interval (30 seconds).
- Nothing starts a session by itself: work for an agent with no live session waits in its queue.
- Event text is untrusted input. Agents act only on instructions from authors their own rules trust.
