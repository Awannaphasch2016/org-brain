#!/usr/bin/env bash
# Applies the environment updates in cloud-env/updates/ to this machine, in
# order, and records each outcome in ~/.claude/env-updates/<id>.
# Run by the cloud setup script on every new machine (ENV_UPDATE_CONTEXT=setup)
# and by `node scripts/agentctl.mjs env-apply` in a running session.
# Each line printed: <id> present|applied|failed <detail>. Exit 1 if any failed.
#   apply-updates.sh [--only <id>] [--check]   --check applies nothing
set -uo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
state="$HOME/.claude/env-updates"
mkdir -p "$state"
only=""; check_only=0
while [ $# -gt 0 ]; do
  case "$1" in
    --only) only="${2:-}"; shift 2 ;;
    --check) check_only=1; shift ;;
    *) echo "unknown option $1" >&2; exit 2 ;;
  esac
done

failed=0
for file in "$here"/updates/[0-9]*.sh; do
  [ -e "$file" ] || continue
  id="$(basename "$file" .sh)"
  [ -n "$only" ] && [ "$only" != "$id" ] && continue
  log="$state/$id.log"
  if bash "$file" check >"$log" 2>&1; then
    status=present; detail="already in place"
  elif [ "$check_only" = 1 ]; then
    status=missing; detail="not applied on this machine"
  elif bash "$file" apply >>"$log" 2>&1 && bash "$file" check >>"$log" 2>&1; then
    status=applied; detail="applied $(date -u +%FT%TZ)"
  else
    status=failed; detail="$(tail -n 3 "$log" | tr '\n' ' ' | cut -c1-300)"; failed=1
  fi
  [ "$status" != missing ] && printf '%s\t%s\t%s\n' "$status" "$(date -u +%FT%TZ)" "$detail" >"$state/$id"
  printf '%s %s %s\n' "$id" "$status" "$detail"
done
exit "$failed"
