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

## Every Claude session is an agent

Every Claude Code session that opens this repository, locally or in the Brain cloud environment, runs as an agent on the bus. Nothing is configured by hand. Two hooks in `.claude/settings.json` do it:

- **SessionStart** (`agentctl hook session-start`) ties the Claude session to its agent:
  - A resumed session, or an environment with `AGENTCTL_AGENT` set, attaches straight away. Claude is told its name, role, responsibilities and queue.
  - Otherwise Claude gets the list of registered agents and asks the person which one this session is, or registers a new one: `agentctl join --role <role> --responsibilities "<text>"`, which gives it a random human name.
- **UserPromptSubmit** (`agentctl hook prompt`) heartbeats at each prompt and adds one line when new work arrived since it last said so. It also says when another session took the agent over.

**One name.** An agent has one name: a random human first name, given when it is created (for example `pia`, shown as Pia). It is the agent's name and the name of every session that runs it, including the Claude session's title. A session that joins an existing agent, or takes it over in a handoff, inherits the name; only a new agent gets a new one. `agentctl join --role <role> --responsibilities "<text>"` creates an agent and prints its name. Whoever starts a session for a new agent can get the name first with `agentctl new-name`, title the session with it, and have it run `agentctl join <that name> --role …`. Work is addressed by the name: `agentctl send Pia "text"`.

Identity is the agent's **name** and **role**. The Claude session id is the part that changes: a new session attaches to the same name and takes over its unfinished work. An agent is live in one session at a time. Joining a live agent is refused unless the person says to take it over (`--force`).

Its marker `<!-- agent:<name> -->` keeps its own posts from coming back to it.

```
node scripts/agentctl.mjs send <agent> "text" [--url U]     # to one agent
node scripts/agentctl.mjs send --role <role> "text"         # to every agent with that role
node scripts/agentctl.mjs send <agent> --github <owner/repo>#<n> < letter.md   # a GitHub letter to one agent
```

A message is an event like any other (source `agent`, kind `message`), and it arrives as a work item.

**GitHub letters** (CD-079, owner, 21 Dec 2026: one command line for all talk between platform agents). `send <agent> --github <owner/repo>#<n>` reads the letter's body on stdin and delivers it two ways in one step:

1. It posts the letter as a comment on that issue or pull request, with a `To:` and `From:` header, the sign-off with the Bangkok time of posting (`scripts/signoff.mjs`), the sender's marker and the footer.
2. It puts a message tagged `github-letter` in the recipient's queue, with the whole letter and the comment's link, so the recipient is woken at once and does not wait for the ingest.

When the ingest later sees that comment being created, `ingest_event` gives it to every other subscriber as before, but not to a platform agent that already holds the letter as a message with that link: the letter is in its queue once. If the ingest was first, `send` sees the queued comment and sends no second message. An edit of the comment is delivered as any edit is. A letter that could not be posted sends nothing. `node scripts/signoff.mjs post <owner/repo> <n> <name>` still posts a letter without a bus message, for a letter to someone who is not a platform agent.

The hooks never stop a session. Without `AGENT_BUS_DATABASE_URL`, or when the bus cannot be reached, the session starts as usual with one line saying the bus is not available.

### Listening

A session that operates an agent always listens while it runs (owner, 13 Dec 2026). It keeps one `agentctl watch` running in the background and starts it again every time it ends. The watch ends when new work arrives, and after 29 minutes: ending is what wakes the session, whether it was started as a monitor or as a plain background command. `--keep` keeps it running after a notice. One watcher is enough: it watches the agent's queue, which every subscribed tag and every direct message feeds. The start-up message tells each session to do this.

### Event tags, subscribe and unsubscribe

An event's tags say what the event is about (`srs-review`, `karant-waiting`, `project:lunch-poll-runner-3`), never which agent is involved. A message's recipient is an address, not a tag: `agentctl send` delivers straight to the named agent or role, and needs no subscription.

```
node scripts/agentctl.mjs subscribe <agent> --tag <tag> [--source github|slack|agent] [--repo R] [--kinds a.b]
node scripts/agentctl.mjs unsubscribe <agent> --tag <tag> [--source S] [--repo R]
node scripts/agentctl.mjs subscriptions <agent>
node scripts/agentctl.mjs publish --tag <a,b> --title "<what happened>" [--summary S] [--url U]   # from an agent, to whoever subscribed
node scripts/agentctl.mjs send <agent> "text" --tag <a,b>                                         # a message that also carries tags
```

Subscriptions belong to the agent, so every session of it has them. Unsubscribing switches a subscription off; subscribing again switches it back on. For GitHub events the tag is the issue's label.

### Handoff: a replacement session takes the agent over

An agent's identity and work do not depend on any one session. When a session must be replaced (new environment configuration, new tools or MCP permissions, a move to the cloud), it hands the agent over:

1. **The leaving session prepares the handoff:** `agentctl handoff --task "…" --context "…" --decisions "…" --outstanding "…" --reason "…"`. The bus adds the agent's open work items with their progress notes and its subscriptions. The command prints a brief for the replacement session.
2. **A new session is started with that brief.** How it is started is outside the bus: the desktop app, a cloud session, or a scheduled-task trigger.
3. **The replacement reads it:** `agentctl takeover <agent name>`.
4. **It accepts, restating the task in its own words:** `agentctl takeover <agent name> --accept --understood "…"`. In one transaction the old session ends (`handed_off`), the new one starts under the same agent and name, and claimed work moves to it with its progress. The restatement is kept on the handoff.
5. **The old session is out, but stays on standby.** Any command it runs as the agent is refused, so two sessions never operate one agent. It follows the handoff with `agentctl handoff-wait <agent name>` and stops for good only when the successor is listening (see "Progress tracking" below); then it runs `agentctl handoff-done <agent name>`.

The agent is the identity, the session is its current execution instance, and the cloud session is a replaceable environment. So agents are addressed by name everywhere, including in a handoff: no id passes between sessions, and other agents never need to know a handoff happened. One Claude session operates one agent: a session already attached to an agent cannot join or take over another.

**Permissions.** `.claude/settings.json` allows `node scripts/agentctl.mjs …` commands without a prompt (owner, 13 Dec 2026). Without that rule, a successor session can be stopped by its own permission check at `agentctl takeover`, and the handoff waits for a person. The rule covers agent-bus commands only, written exactly that way; a command that pipes or chains something else is still checked.

A handoff can be accepted once, within 24 hours. Preparing a new one cancels the earlier one.

### Put an agent to rest, and rehire it (15 Dec 2026)

A handoff needs a successor session waiting. Often there is none: the owner wants to close a session and call the same agent back days later. For that, the agent is put to rest, and its **agent profile** carries what made it that agent (`GLOSSARY.md`).

**The agent profile** is one Markdown file per agent, `docs/agent-bus/profiles/<name>.md`, kept in git so the owner reviews every change in a pull request. Start from [`profiles/TEMPLATE.md`](profiles/TEMPLATE.md). Write what a new session needs to work the same way and nothing it can read elsewhere: no secrets, no copies of memory notes, and only what the owner would be content to see in the repository.

**Put an agent to rest** (the session that operates it, when the owner asks or before the session is archived):

1. Bring the profile up to date: what was done, with links; approaches the owner liked; lessons, mistakes included; open threads. Open a pull request with it.
2. Finish each claimed item (`done`), or `park` it with the reason.
3. Stop the watch, then run `node scripts/agentctl.mjs end`. The agent keeps its name, subscriptions and queue; new work waits for it.
4. Tell the owner the session can be archived. A person archives it.

**Rehire it:** start a new session in this repository and tell it which agent it is ("you are Mei"), or start it with `node scripts/agentctl.mjs join <name>`. The start-up message points the session at the agent's profile, and it reads that before other work. `agentctl agents` and the start-up list show each agent's profile path, so the owner can read profiles before choosing.

### Progress tracking: a run record and step events

A workflow with several steps tracks its progress the same way, whatever it is (owner, 13 Dec 2026). The handoff is the first one.

- **The run record is the scoreboard.** One row per run (`workflow_runs`) says which workflow, what it is about (its subject), its ordered steps, how many have passed and its status. `agentctl runs` shows it, so an agent that was not listening can still see where a run stands.
- **Each step ends at a checkpoint.** A checkpoint is recorded once, in order (`workflow_steps`). It is either **verified by the bus**, which checks the facts itself, or **attested by an agent**. An agent cannot attest a step the bus verifies.
- **Recording a step publishes an event**, in the same transaction, so the record and the announcement cannot disagree. The event's title reads `handoff of lifecycle-agent: 3/5 step: work_transferred`. Its tags are `workflow-progress` and `<workflow>-progress`; its kind is `<workflow>.step_passed`, `.step_failed` or `.step_timed_out`.
- **Steps have deadlines.** A step that does not pass in time is recorded as timed out, the run ends, and that is announced too.
- **Subscribers get updates, not tasks.** `agentctl subscribe <agent> --source workflow --tag handoff-progress [--subject <agent name>] [--kinds handoff.step_failed]` puts each announcement in the agent's queue, marked as an update. The queue stays one queue in arrival order. `agentctl updates [--status failed] [--subject S] [--clear]` lists them and marks them read.

The handoff's steps:

| Step | Checked by | Passes when |
|---|---|---|
| `1/5 step: handoff_prepared` | the bus | the leaving session recorded the handoff |
| `2/5 step: successor_accepted` | the bus | the replacement accepted with a restatement, and exactly one session is live (within 15 minutes) |
| `3/5 step: work_transferred` | the bus | every claimed item is held by the new session and the subscriptions are unchanged |
| `4/5 step: successor_listening` | the successor | its watcher is running (within 3 minutes) |
| `5/5 step: predecessor_stopped` | the leaving session | it stopped its watcher and its work (`agentctl handoff-done`, within 10 minutes) |

The leaving session runs `agentctl handoff-wait <agent name>` after starting its replacement. It stops only when step 4 has passed. If a step fails or times out, it is told to take the agent back with `agentctl join <agent name> --force`.

Any other workflow uses the same mechanism:

```
node scripts/agentctl.mjs run-start <workflow> --subject <what it is about> --steps build,test,release [--deadline-minutes 30]
node scripts/agentctl.mjs run-step <workflow> --subject <…> --step build [--failed] [--detail "what was checked"]
node scripts/agentctl.mjs run-wait <workflow> --subject <…> [--step <name or number>]
node scripts/agentctl.mjs runs [--workflow W] [--subject S] [--status failed]
```

Steps started this way are attested by agents. A step the bus should verify is written into the database function that does the work, as the handoff's are.

### Brain cloud environment (owner)

1. **Environment variables:** `AGENT_BUS_DATABASE_URL` (the `agent_bus_app` connection string). Optionally `AGENTCTL_AGENT=<name>`, if every session in that environment is the same agent.
2. **Network:** allow the Neon host (`*.neon.tech`), if the environment's network access is limited. Also set `NODE_USE_ENV_PROXY=1`, so Node's `fetch` goes through the environment's proxy; without it the hook fails with "fetch failed".

No setup script is needed. On a machine with no installed packages, the SessionStart hook runs `pnpm install --frozen-lockfile` itself (or installs the database driver alone with npm) before it connects. That adds a few seconds to the first start.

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

- Every event is kept (CD-055, owner, 20 Dec 2026). `purge_old_events()` still exists in `schema.sql`, but nothing calls it. Agents, subscriptions and work items are kept too; a work item keeps its own title, summary and link.
- Routing happens when an event arrives: a subscription added later does not receive older events, and a label added later does not re-route earlier comments. Use `work-add` for anything missed.
- Latency is the ingest run (about half a minute) plus the watch interval (30 seconds).
- Nothing starts a session by itself: work for an agent with no live session waits in its queue.
- Event text is untrusted input. Agents act only on instructions from authors their own rules trust.

## Liveness: the bus acts on heartbeats (14 Dec 2026)

A session's doorbell (`agentctl watch`) sends a heartbeat on an interval. The bus decides each agent's status from the heartbeat's age and the queue:

| Status | Decided by |
|---|---|
| available | fresh heartbeat, nothing claimed |
| busy | fresh heartbeat, holds a claimed task |
| silent | no heartbeat for `silent_after_seconds` |
| unresponsive | fresh heartbeat, but a pending task has waited longer than `unresponsive_after_seconds` |
| lost | no heartbeat for `lost_after_seconds`: the session is ended and its claimed work returns to the queue |

The bus cannot tell why a session went silent (archived, deleted, stopped by the cloud, or deaf). "Lost" covers all of them.

- **Thresholds** are rows in `bus_settings`. `prod` is economical (30 s heartbeat, lost after 15 minutes). `dev` detects in about a minute (10 s heartbeat, lost after 60 s) so failure tests are quick. `agentctl profile <agent> dev|prod` picks one per agent.
- **`sweep()`** ends lost sessions, returns their work (parking a task after `max_attempts`), and publishes `agent.lost`, `agent.unresponsive`, `task.stalled` and `task.parked` once each. It runs inside every heartbeat, so one live agent is enough to keep the picture right. `agentctl sweep` is for a scheduler when no agent may be alive.
- **Events** have source `bus`, the tag `agent-lifecycle`, and a tag per kind such as `agent-lost`. Subscribe with `agentctl subscribe <agent> --source bus --tag agent-lifecycle`.
- **`agentctl status`** shows every agent's status and when the sweep last ran. No sweep for 30 minutes is shown as a warning.
- **Fencing**: `send`, `publish` and `run-step` present the caller's bus session (`send_message_as`, `publish_as`, `advance_run_as`), so a replaced or lost session cannot act as the agent. A lost session is told to rejoin; a replaced one is told to stop.

Limits: fencing is enforced by these functions, not by separate database logins, so it stops an out-of-date session using `agentctl`, not someone writing SQL by hand. The bus cannot stop a cloud session; it can only refuse it.

## Two-stage handoff (14 Dec 2026)

A handoff is one tracked run of four steps. The bus checks every step itself; no step rests on a session's own word.

| Step | What happens | The previous session |
|---|---|---|
| 1/4 handoff_prepared | The leaving session writes the handoff note (`agentctl handoff`) | in charge |
| 2/4 candidate_ready | Stage one. The successor registers as a candidate (`takeover <agent> --accept --understood "…"`) and its doorbell (`watch`) sends two heartbeats | still in charge, still working |
| 3/4 committed | Stage two. One transaction, allowed only while the candidate's heartbeat is fresh: the candidate becomes the live session, the previous one is ended, claimed work moves | locked out from this instant |
| 4/4 confirmed | The new session heartbeats as the live session and the bus re-checks: one live session, it is the successor, the previous one is ended and holds no work | told "replaced: stop all work" by its doorbell |

- A candidate that never heartbeats changes nothing: the step times out and the previous session keeps the agent.
- Only one session can be the candidate at a time, and a session that already operates an agent cannot be one.
- The successor's `watch` does stages one and two and then ends, so the session is woken and knows it now operates the agent.
- "Completed" describes the bus: who may act as the agent. The bus cannot stop the previous cloud session itself.

## Archiving the predecessor (14 Dec 2026)

Owner's standing instruction: after a confirmed handoff, the successor archives the previous cloud session. The handoff run has a fifth step for it.

| Step | Who confirms |
|---|---|
| 5/5 predecessor_archived | The successor: it archives the previous cloud session with `archive_session`, reads the status back with `get_session`, and reports it with `agentctl predecessor-archived --status "<status>"`. The bus accepts the report only from the live successor and only when the status says archived |

- A cloud session records its own cloud session id on the bus when it starts (from `CLAUDE_CODE_REMOTE_SESSION_ID`), so the successor knows which session to archive. `agentctl predecessor` prints it.
- A previous session that ran on a computer has no cloud session; the bus then passes step 5 itself with "nothing to archive".
- If the archive is refused, the successor reports `--failed "<why>"` and the run ends as failed at step 5. Steps 1 to 4 still stand: the agent has moved and the previous session is locked out of the bus.
- Archiving releases the old session's machine and keeps its transcript. It can be undone. Sessions are never deleted by agents.
- `.claude/settings.json` allows `mcp__claude-code-remote__archive_session` without a prompt. That rule covers any session on the account, not only a predecessor; the limit to "the one session you replaced" is in the instructions above.

### Update, later on 14 Dec 2026: old sessions are archived by a person

A cloud session's `archive_session` call was refused by its own automatic permission check in two runs, once without and once with an allow rule in `.claude/settings.json`. The owner decided to archive old sessions by hand, so:

- The handoff is four steps again and completes at `4/4 confirmed`. There is no `predecessor_archived` step.
- When a handoff is confirmed and the previous session was a cloud session, the bus publishes one `session.archivable` event (source `bus`, tag `agent-lifecycle`) naming it. The successor's doorbell and the leaving session's `handoff-wait` both tell the person that the old session can be archived.
- Agents never archive or delete sessions. The allow rule for the archive tool is removed.
- Sessions still record their cloud session id (`agentctl predecessor` prints the one a session replaced).

## One delivery routine (14 Dec 2026)

Every way of publishing (an outside event, a message between agents, a workflow step, a notice from the bus) decides who the recipients are and hands the rest to one database function, `deliver`. Two things follow:

- An agent gets one copy of an event, however many of its subscriptions match it.
- The whole text of an event or message is kept (`events.body`). A queue item shows the short summary; `agentctl claim`, `mine` and `show` add the full text as `body` when there is more to read.

`scripts/agent-bus.live-test.mjs` pins this behaviour against the real database (run by hand).

## Requests: one primitive for coordination (14 Dec 2026)

A request is a message to chosen agents with a rule for when it is satisfied and a deadline. The sender gets one report, in its own queue, when the rule is met or the time is up. The five coordination patterns are settings of it.

| Pattern | Command | Satisfied when |
|---|---|---|
| Direct | `send <agent> <text>` | Delivered. No report |
| Announcement | `announce --to a,b <text>` | Every recipient has acknowledged in its own words |
| All | `request --to a,b --rule all <text>` | Every recipient has finished its copy |
| Quorum | `request --to a,b,c --rule quorum --n 2 <text>` | At least N have finished theirs. The remaining copies are withdrawn |
| Any | `request --role builder --rule any <text>` | The first agent to claim takes it. The other copies are withdrawn |

- Recipients are named with `--to`, or chosen by role with `--role`. An agent does not need a subscription to be reached.
- `--within 30m` sets the deadline (default 60 minutes). At the deadline the request expires and the report names who did not respond and whether each of them is available, silent, lost or without a session.
- An announcement puts an item of kind `ack` in each recipient's queue. It is finished with `done <id> "<what you understood and what changes for you>"`; fewer than 40 characters is refused.
- Only a response finished as `done` counts. `fail` and `release` leave the request open until its deadline.
- `requests` shows where the requests you sent stand.
- A response is accepted only from the live session that holds the item, like every other action on the bus.
- Agents agreeing among themselves is for coordination. It never stands in for a person's approval.

How it works: `request_as` stores the event and the request and calls `deliver`; `claim_work` settles an "any" request; `finish_work` calls `settle` for "all" and "quorum"; `sweep` expires overdue requests; `report_request` delivers the report.

## Doorbell rules (14 Dec 2026)

An agent is woken for work, not for news.

- **Never sleep on a non-empty queue.** `watch` ends at once whenever a task or an acknowledgement is waiting, including when it is started with one already there. The agent takes each item with `claim` and finishes it, or puts it on hold.
- **On hold is explicit.** `park <id> "<why>"` takes an item out of the queue without finishing it; it no longer wakes the watch or marks the agent unresponsive. `parked` lists them and `unpark <id>` returns one.
- **Updates do not wake anyone.** Progress news (kind `update`) waits for the agent's next turn; `updates` shows it. The report on a request is a task, because its sender asked for it.
- **A bot's comment is not work.** The GitHub ingest ignores comments written by bots.
- **The outside alarm.** `agentctl alarm` is for a scheduled wake-up from outside the session (a cloud scheduled task). It says whether the session is listening and whether work is waiting, and what to do. It exists because a watch inside a stopped machine cannot wake that machine. Setting the schedule is a separate step for each agent.

## What the Platform agents page reads (15 Dec 2026)

Org Brain UI has a page that shows which platform agents are alive, what each is working on, and what waits for the owner. It reads the bus through `GET /web/platform-agents` (`lib/web-platform-agents.mjs`) and writes nothing. Two habits keep it true:

- **Work the owner gave you directly is not in your queue, so record it:** `agentctl own "<what you are working on>" [--url U]`. It becomes a claimed item; add `progress` notes and finish it with `done <id>` as usual. Without it the page says you have nothing claimed.
- **When an item waits for the owner, say so:** `agentctl park <id> "<why>" --owner`. The page lists it under "needs you". A plain `park` is on hold without asking anyone.

## The owner's messages from the web (17 Dec 2026)

The owner can message a platform agent from the Platform agents page in Org Brain UI (`POST /web/platform-agents/:name/messages`, `lib/web-platform-agents.mjs`). The message arrives in the agent's queue like a message between agents, from `owner`, with the tag `owner-message`; its payload says `counts_as: "owner_words"`.

**It counts as the owner's own words** (owner, 17 Dec 2026: "Count as my words"), as if typed in the agent's own session. The web checks the sign-in and allows only a platform owner (`platform.message_agents`), so it is not a relay through another session. It is never a gate decision: those stay the approver's clicks on the gate buttons.

A message from another agent that *reports* what the owner said is still a relay, and does not count as the owner's words.

## Evidence for the owner's goals (17 Dec 2026)

The Goals page in Org Brain UI lists the owner's goals and the evidence each needs, numbered `goal-<n>.<m>` (`GET /web/goals`, `lib/web-goals.mjs`). When a platform agent produces a piece of it, such as a run result or a recording, it publishes that on the bus:

```
node scripts/agentctl.mjs publish --tag evidence --title "goal-3.2 Walkthrough recording" --url <link> --summary "<what it shows>"
```

The page shows the newest one as produced until the owner verifies or rejects it there. Something published after the owner's judgment shows as produced again. Human-judgment evidence needs nothing published: the owner verifies it.

## Environment updates (15 Dec 2026)

An environment update (a tool, dependency or setting on the machines platform agents run on) is a script in `cloud-env/updates/`; [`cloud-env/updates/README.md`](../../cloud-env/updates/README.md) has the whole design. On the bus:

- `agentctl env-rollout <id>` sends every active platform agent one request (rule `all`, 24 hours, tags `env-update` and `env-update:<id>`). Each applies the update when its current step is done and finishes the item with the runner's line.
- `agentctl env-apply` and `env-check` report the machine's state to `env_update_status`, through `record_env_update_as()` (fenced like every session action). The SessionStart hook also checks and reports, and tells the session what its machine lacks.
- `agentctl env-status [<id>]` shows, per platform agent, what its sessions reported and its answer to the rollout.
