# Environment updates

An **environment update** is a change to the machines platform agents run on: a tool, a dependency or a setting. Each one is a script in this folder. One mechanism rolls every update out, so nobody coordinates it by hand (owner, 15 Dec 2026). Claude-Mem (`0001-claude-mem.sh`) is the first.

| Who | Gets the update how | When |
|---|---|---|
| A new machine (new cloud session) | The environment's setup script runs `cloud-env/apply-updates.sh` | Before Claude starts |
| A running session | `node scripts/agentctl.mjs env-apply`, asked for by a rollout on the agent bus | When the agent finishes its current step |
| Any session that starts or resumes | The SessionStart hook checks (installs nothing) and tells the session what is missing | At start |

Every session reports what its machine has to the bus (`env_update_status`). `agentctl env-status` shows which platform agents have each update.

## Adding an update

1. Add `cloud-env/updates/NNNN-<name>.sh`, numbered after the last one. Copy `0001-claude-mem.sh`:
   - a `# title: <what it is>` line;
   - `check`: exit 0 when the machine already has it. Keep it fast: the SessionStart hook runs it;
   - `apply`: install or change it. It must be safe to run again, run without prompts, and send no secrets.
   - Under `ENV_UPDATE_CONTEXT=setup` (a new machine, before Claude starts) start no daemons.
2. Test it: `bash cloud-env/apply-updates.sh --only NNNN-<name>`, then `--check`.
3. Merge it to `main`. From then on every new machine gets it.
4. Roll it out to the running sessions: `node scripts/agentctl.mjs env-rollout NNNN-<name>`. Each platform agent gets one request in its queue, applies the update when its current step is done, and finishes the item. The sender gets one report when every agent has answered or after 24 hours (`--within`).
5. Follow it with `node scripts/agentctl.mjs env-status NNNN-<name>`.

Updates are never edited after they are merged, because machines that already have them do not run them again. A change is a new update.

## Setup script

The setup script of every cloud environment that runs platform agents needs this once. It never changes again: new updates are new files here.

```bash
# Owner, 15 Dec 2026: environment updates for platform agents (org-brain/cloud-env/updates/README.md).
if [ -f org-brain/cloud-env/apply-updates.sh ]; then
  ENV_UPDATE_CONTEXT=setup bash org-brain/cloud-env/apply-updates.sh || echo "environment updates: some failed; continuing"
fi
```

A setup script runs only when a machine is built, not when a session resumes. A resumed session gets updates through the rollout or the SessionStart notice instead.

## Files

- `cloud-env/apply-updates.sh [--only <id>] [--check]`: applies the updates in order and prints `<id> present|applied|missing|failed <detail>` per update. It keeps each outcome and log in `~/.claude/env-updates/`.
- `scripts/agentctl.mjs`: `env-apply`, `env-check`, `env-rollout`, `env-status`.
- `docs/agent-bus/schema.sql`: the `env_update_status` table and `record_env_update_as()`.

## Linear CLI (0003)

Installs the `linear` command (schpet/linear-cli 4.3.0) and its skill, which points to the guide the command prints with `linear skill show`. Platform agents keep their own work in Linear (CD-082); the conventions are in the `linear-work` skill of this repository. The update handles no key: a session's own Linear tools need none, and the skill has the one line that signs the CLI in from Doppler.

What it writes on the machine, through the tool's own `linear skill setup --agent claude`: the folder `~/.claude/skills/linear-cli` (one file that tells a session to run `linear skill show`), and one SessionStart entry in `~/.claude/settings.json` that runs `linear skill session-start`, a reminder of the same. It keeps every other setting. The version is pinned, so what a third party writes into our settings changes only when this update is replaced by a new one.

## AgentMail CLI (0002)

- The official `agentmail` CLI 1.10.3 (npm `agentmail-cli`), and the `agentmail` skill from `cloud-env/claude/skills/agentmail/`, which tells each session when and how to use it.
- The API key stays a network secret on `api.agentmail.to`. The machine only gets the placeholder `AGENTMAIL_API_KEY=proxy-injected`, in `~/.claude/settings.json` (`env`) and `~/.bashrc`.
- A running session gets the skill at its next start; the CLI works at once.
- What it is for: `docs/agent-identity/README.md`.

## Claude-Mem (0001)

- Version 17.6.0, for Claude Code only, local worker, no cloud sync, anonymous telemetry off.
- The observer that writes memories runs on the logged-in Claude account (`--provider claude`), so it uses the same plan as the session.
- Its hooks load when a session starts or resumes; a session that installed it mid-run gets memory from its next start.
- Memories are kept per machine in `~/.claude-mem`. A replaced cloud machine starts with none.
- Its MCP server is `mcp-search`. It does not clash with Claude Code's own `memory` server.
