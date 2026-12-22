#!/usr/bin/env bash
# CD-080, point 2: any session that starts or resumes checks the environment
# updates, and what is missing is installed in the background.
# The SessionStart hook that install-session-hook.sh registers for every Claude
# Code session on this machine. It checks the environment updates (fast) and, if
# the machine lacks any, starts apply-updates.sh in the background and says so
# in one line. It never blocks the session and prints nothing when all is there.
set -uo pipefail

# Claude Code passes the hook's JSON on stdin; it is not needed here.
[ -t 0 ] || cat >/dev/null 2>&1 || true

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
state="$HOME/.claude/env-updates"
mkdir -p "$state"

missing="$(bash "$here/apply-updates.sh" --check 2>/dev/null | awk '$2 == "missing" { printf "%s%s", sep, $1; sep = ", " }')"
[ -n "$missing" ] || exit 0

log="$state/session-start.log"
if command -v setsid >/dev/null 2>&1; then
  setsid nohup bash "$here/apply-updates.sh" >"$log" 2>&1 </dev/null &
else
  nohup bash "$here/apply-updates.sh" >"$log" 2>&1 </dev/null &
fi
echo "Environment updates: this machine lacked $missing. They are being installed in the background (log: $log). A plugin such as Claude-Mem loads from the next session start or resume. In the org-brain checkout, \`node scripts/agentctl.mjs env-check\` reports the result to the agent bus."
