#!/usr/bin/env bash
# CD-080, point 2: the setup script registers a start hook in the machine's own
# settings, so it runs for a session in any folder.
# Puts one SessionStart hook into ~/.claude/settings.json, the settings every
# Claude Code session on this machine reads whatever folder it starts in. The
# hook runs cloud-env/session-start.sh, which applies the environment updates
# the machine lacks. Run by the cloud setup script (cloud-env/setup-script.sh).
# Safe to run again: it keeps one hook and only corrects its path.
#   install-session-hook.sh <absolute path of the org-brain checkout>
set -euo pipefail

root="${1:?usage: $0 <absolute path of the org-brain checkout>}"
case "$root" in /*) ;; *) echo "the path must be absolute: $root" >&2; exit 2 ;; esac
[ -f "$root/cloud-env/session-start.sh" ] || { echo "no cloud-env/session-start.sh under $root" >&2; exit 2; }

ROOT="$root" python3 - <<'PY'
import json, os
p = os.path.expanduser("~/.claude/settings.json")
os.makedirs(os.path.dirname(p), exist_ok=True)
d = json.load(open(p)) if os.path.exists(p) else {}
command = 'bash "%s/cloud-env/session-start.sh"' % os.environ["ROOT"]
groups = d.setdefault("hooks", {}).setdefault("SessionStart", [])
found = False
for group in groups:
    for hook in group.get("hooks", []):
        if "cloud-env/session-start.sh" in str(hook.get("command", "")):
            hook.update({"type": "command", "command": command, "timeout": 60})
            found = True
if not found:
    groups.append({"hooks": [{"type": "command", "command": command, "timeout": 60}]})
json.dump(d, open(p, "w"), indent=2)
PY
echo "session hook: in place ($root/cloud-env/session-start.sh)"
