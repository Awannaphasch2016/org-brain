#!/usr/bin/env bash
# title: Linear CLI 4.3.0 and its skill: platform agents keep their own work in Linear
# CD-082: Linear is where a platform agent keeps its own work (plans, their
# steps, what waits on what), so a new session can pick it up without being told.
# CLI: https://github.com/schpet/linear-cli (ISC). Linear's own package,
# @linear/cli, only creates an issue and checks out a branch.
#
# An environment update (cloud-env/updates/README.md): `check` exits 0 when the
# machine already has it, `apply` puts it in place and may run more than once.
# No key is handled here. Signing in is one line in the linear-work skill, and
# the session's own Linear tools need no key at all.
set -euo pipefail

VERSION=4.3.0
export PATH="/opt/node24/bin:$HOME/.local/bin:$PATH"

check() {
  command -v linear >/dev/null || return 1
  linear --version 2>/dev/null | grep -q "$VERSION" || return 1
  [ -f "$HOME/.claude/skills/linear-cli/SKILL.md" ] || return 1
}

apply() {
  if [ -x /opt/node24/bin/npm ]; then /opt/node24/bin/npm install -g --silent "@schpet/linear-cli@$VERSION"; else npm install -g --silent "@schpet/linear-cli@$VERSION"; fi
  ln -sf "$(command -v linear)" /usr/local/bin/linear 2>/dev/null || true
  # Writes ~/.claude/skills/linear-cli (a pointer to `linear skill show`) and one
  # SessionStart reminder in ~/.claude/settings.json. It keeps other settings.
  linear skill setup --agent claude >/dev/null
}

"${1:?usage: $0 check|apply}"
