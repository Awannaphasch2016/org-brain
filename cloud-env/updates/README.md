# Environment updates

An **environment update** is a change to the machines platform agents run on: a tool, a dependency or a setting. Each one is a script in this folder. One mechanism rolls every update out, so nobody coordinates it by hand (owner, 15 Dec 2026). Claude-Mem (`0001-claude-mem.sh`) is the first.

| Who | Gets the update how | When |
|---|---|---|
| A new machine (new cloud session) | The environment's setup script runs `cloud-env/apply-updates.sh` | Before Claude starts |
| A running session | `node scripts/agentctl.mjs env-apply`, asked for by a rollout on the agent bus | When the agent finishes its current step |
| Any session that starts or resumes, in any folder | The machine's own SessionStart hook (`cloud-env/session-start.sh`) checks, and installs what is missing in the background | At start |
| A session that starts in the org-brain checkout | The repository's SessionStart hook also checks, reports the machine's state to the bus and tells the session what is missing | At start |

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

`cloud-env/setup-script.sh` is the setup script of the cloud environment named org-brain, kept here so that it can be read, compared and tested (`tests/cloud-env.test.mjs`). The environment's settings hold a copy. When this file changes, the same text is put into the environment's settings; a platform agent does that with `update_environment`, and the owner approves it on a card.

Two parts of it concern environment updates, and neither changes again when an update is added: new updates are new files here.

```bash
if [ -f org-brain/cloud-env/apply-updates.sh ]; then
  ENV_UPDATE_CONTEXT=setup bash org-brain/cloud-env/apply-updates.sh || echo "environment updates: some failed; continuing"
fi
if [ -f org-brain/cloud-env/install-session-hook.sh ]; then
  bash org-brain/cloud-env/install-session-hook.sh "$PWD/org-brain" || echo "session hook: not installed; continuing"
fi
```

The first applies every update when a machine is built. The second registers `cloud-env/session-start.sh` as a SessionStart hook in the machine's own `~/.claude/settings.json` (owner, 23 Dec 2026: every session that is launched has the updates).

Why the second is needed:

- A setup script runs only when a machine is built, not when a session resumes. A machine built before an update was merged never gets it from the setup script.
- The repository's own SessionStart hook runs only for a session that starts in the org-brain checkout. A session that works on several repositories starts in the folder above them, so it never ran the check and never reported what it lacked.

The machine's own hook runs for every session on that machine. It only checks, which is fast. When something is missing it starts `apply-updates.sh` in the background and says so in one line; it never holds a session up. A failing setup step never stops a session from starting: it prints what failed and goes on, and the hook tries again at the next start.

Every cloud environment that runs platform agents needs these two parts in its setup script.

## Files

- `cloud-env/setup-script.sh`: the cloud environment's setup script.
- `cloud-env/apply-updates.sh [--only <id>] [--check]`: applies the updates in order and prints `<id> present|applied|missing|failed <detail>` per update. It keeps each update's result and log in `~/.claude/env-updates/`. Only one run installs at a time; a second waits for the first.
- `cloud-env/install-session-hook.sh <org-brain checkout>`: registers the machine's SessionStart hook. Safe to run again.
- `cloud-env/session-start.sh`: that hook.
- `tests/cloud-env.test.mjs`: tests of all four, run on a throwaway home folder with fake updates.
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
