#!/usr/bin/env bash
# title: AgentMail CLI 1.10.3 and the agentmail skill: email inboxes for platform agents
# Owner, 15 Dec 2026: AgentMail is a standard capability every platform agent can
# use without further instructions. Official CLI: https://github.com/agentmail-to/agentmail-cli
#
# An environment update (cloud-env/updates/README.md): `check` exits 0 when the
# machine already has it, `apply` puts it in place and may run more than once.
# The API key is never on the machine: the environment's network secret for
# api.agentmail.to adds it to each request. The CLI only needs the variable to
# be set, so a placeholder goes in ~/.bashrc and the Claude Code settings.
set -euo pipefail

VERSION=1.10.3
export PATH="/opt/node24/bin:$HOME/.local/bin:$PATH"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
skill_src="$here/claude/skills/agentmail"

check() {
  command -v agentmail >/dev/null || return 1
  agentmail --version 2>/dev/null | grep -qwF "$VERSION" || return 1
  [ -f "$HOME/.claude/skills/agentmail/SKILL.md" ] || return 1
  python3 - <<'PY'
import json, os, sys
p = os.path.expanduser("~/.claude/settings.json")
d = json.load(open(p)) if os.path.exists(p) else {}
sys.exit(0 if d.get("env", {}).get("AGENTMAIL_API_KEY") == "proxy-injected" else 1)
PY
}

apply() {
  if [ -x /opt/node24/bin/npm ]; then /opt/node24/bin/npm install -g --silent "agentmail-cli@$VERSION"; else npm install -g --silent "agentmail-cli@$VERSION"; fi
  ln -sf "$(command -v agentmail)" /usr/local/bin/agentmail 2>/dev/null || true
  mkdir -p "$HOME/.claude/skills"
  cp -r "$skill_src" "$HOME/.claude/skills/"
  # Placeholder, not a key: the proxy replaces the Authorization header.
  python3 - <<'PY'
import json, os
p = os.path.expanduser("~/.claude/settings.json")
os.makedirs(os.path.dirname(p), exist_ok=True)
d = json.load(open(p)) if os.path.exists(p) else {}
d.setdefault("env", {})["AGENTMAIL_API_KEY"] = "proxy-injected"
json.dump(d, open(p, "w"), indent=2)
PY
  grep -q 'AGENTMAIL_API_KEY=' "$HOME/.bashrc" 2>/dev/null || echo 'export AGENTMAIL_API_KEY=proxy-injected  # the network proxy adds the real key' >> "$HOME/.bashrc"
}

"${1:?usage: $0 check|apply}"
