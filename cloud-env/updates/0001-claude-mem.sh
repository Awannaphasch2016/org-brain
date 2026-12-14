#!/usr/bin/env bash
# title: Claude-Mem 17.6.0, persistent memory between Claude Code sessions
# Owner, 15 Dec 2026: every platform agent's machine has Claude-Mem by default.
# https://github.com/thedotmack/claude-mem
#
# An environment update (cloud-env/updates/README.md): `check` exits 0 when the
# machine already has it, `apply` puts it in place and may run more than once.
set -euo pipefail

VERSION=17.6.0
export PATH="/opt/node24/bin:$HOME/.bun/bin:$HOME/.local/bin:$PATH"

check() {
  [ -d "$HOME/.claude/plugins/cache/thedotmack/claude-mem/$VERSION" ] || return 1
  [ -x "$HOME/.local/bin/claude-mem" ] || return 1
  python3 - <<'PY'
import json, os, sys
p = os.path.expanduser("~/.claude/settings.json")
d = json.load(open(p)) if os.path.exists(p) else {}
sys.exit(0 if d.get("enabledPlugins", {}).get("claude-mem@thedotmack") else 1)
PY
}

apply() {
  # Non-interactive: Claude Code only, the observer runs on the logged-in Claude
  # account (no claude-mem account), local worker, no cloud sync.
  npx -y "claude-mem@$VERSION" install --ide claude-code --provider claude --runtime worker --no-auto-start </dev/null
  # Anonymous usage analytics are on by default; these machines send none.
  npx -y "claude-mem@$VERSION" telemetry disable
  # Claude Code's hooks call the launcher by name; keep it on the default PATH too.
  ln -sf "$HOME/.local/bin/claude-mem" /usr/local/bin/claude-mem 2>/dev/null || true
  # A running session starts the worker now. On a new machine (the setup
  # script) no daemon is started: Claude-Mem's own hooks start it on demand.
  if [ "${ENV_UPDATE_CONTEXT:-}" != "setup" ]; then
    npx -y "claude-mem@$VERSION" start || echo "claude-mem worker did not start; its hooks start it at the next session"
  fi
}

"${1:?usage: $0 check|apply}"
