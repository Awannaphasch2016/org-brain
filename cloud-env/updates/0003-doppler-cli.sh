#!/usr/bin/env bash
# title: Doppler CLI 3.77.1 and the secrets skill: one place platform agents get credentials from
# Owner, 15 Dec 2026: secrets are managed once, in Doppler (docs/secrets/README.md).
#
# An environment update (cloud-env/updates/README.md): `check` exits 0 when the
# machine already has it, `apply` puts it in place and may run more than once.
# The Doppler token is never on the machine: the environment's network secret for
# api.doppler.com adds it to each request. The CLI only needs a token to be set,
# so a placeholder goes in ~/.bashrc and the Claude Code settings.
# The download is Doppler's own signed package from cli.doppler.com, checked with gpgv.
set -euo pipefail

VERSION=3.77.1
here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
skill_src="$here/claude/skills/secrets"

check() {
  command -v doppler >/dev/null || return 1
  doppler --version 2>/dev/null | grep -q "$VERSION" || return 1
  [ -f "$HOME/.claude/skills/secrets/SKILL.md" ] || return 1
  cmp -s "$skill_src/SKILL.md" "$HOME/.claude/skills/secrets/SKILL.md" || return 1
  python3 - <<'PY'
import json, os, sys
p = os.path.expanduser("~/.claude/settings.json")
d = json.load(open(p)) if os.path.exists(p) else {}
sys.exit(0 if d.get("env", {}).get("DOPPLER_TOKEN") == "proxy-injected" else 1)
PY
}

apply() {
  if ! doppler --version 2>/dev/null | grep -q "$VERSION"; then
    tmp="$(mktemp -d)"
    arch="$(dpkg --print-architecture)"
    base="https://cli.doppler.com"
    q="os=linux&arch=$arch&format=deb&version=$VERSION"
    curl -fsSL --proto '=https' --tlsv1.2 -o "$tmp/doppler.deb" "$base/download?$q"
    curl -fsSL --proto '=https' --tlsv1.2 -o "$tmp/doppler.deb.sig" "$base/download/signature?$q"
    curl -fsSL --proto '=https' --tlsv1.2 -o "$tmp/key.gpg" "$base/keys/public"
    gpgv --keyring "$tmp/key.gpg" "$tmp/doppler.deb.sig" "$tmp/doppler.deb"
    dpkg -i "$tmp/doppler.deb" >/dev/null
    rm -rf "$tmp"
  fi
  mkdir -p "$HOME/.claude/skills"
  rm -rf "$HOME/.claude/skills/secrets"
  cp -r "$skill_src" "$HOME/.claude/skills/"
  # Placeholder, not a token: the proxy replaces the Authorization header.
  python3 - <<'PY'
import json, os
p = os.path.expanduser("~/.claude/settings.json")
os.makedirs(os.path.dirname(p), exist_ok=True)
d = json.load(open(p)) if os.path.exists(p) else {}
d.setdefault("env", {})["DOPPLER_TOKEN"] = "proxy-injected"
json.dump(d, open(p, "w"), indent=2)
PY
  grep -q 'DOPPLER_TOKEN=' "$HOME/.bashrc" 2>/dev/null || echo 'export DOPPLER_TOKEN=proxy-injected  # the network proxy adds the real token' >> "$HOME/.bashrc"
  # No analytics or update checks from platform agent machines.
  doppler analytics disable >/dev/null 2>&1 || true
}

"${1:?usage: $0 check|apply}"
