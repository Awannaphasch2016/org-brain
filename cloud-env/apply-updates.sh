#!/usr/bin/env bash
# Applies the environment updates in cloud-env/updates/ to this machine, in
# order, and records each outcome in ~/.claude/env-updates/<id>.
# Run by the cloud setup script on every new machine (ENV_UPDATE_CONTEXT=setup),
# by the session start hook (cloud-env/session-start.sh) when a machine lacks an
# update, and by `node scripts/agentctl.mjs env-apply` in a running session.
# Each line printed: <id> present|applied|missing|failed <detail>. Exit 1 if any
# failed, 3 if another run held the lock for too long (nothing applied).
#   apply-updates.sh [--only <id>] [--check]   --check applies nothing
set -uo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
state="$HOME/.claude/env-updates"
mkdir -p "$state"
only=""; check_only=0
while [ $# -gt 0 ]; do
  case "$1" in
    --only) [ $# -ge 2 ] || { echo "--only needs an update id" >&2; exit 2; }; only="$2"; shift 2 ;;
    --check) check_only=1; shift ;;
    *) echo "unknown option $1" >&2; exit 2 ;;
  esac
done

# CD-080, point 3: one run at a time. Two sessions that start together, or a session's start
# hook and `agentctl env-apply`, would otherwise install the same thing twice.
# A lock older than 30 minutes was left by a run that died, and is taken over.
# ENV_UPDATE_LOCK_WAIT: how many seconds to wait for another run (default 900).
if [ "$check_only" = 0 ]; then
  lock="$state/.lock"; waited=0
  while ! mkdir "$lock" 2>/dev/null; do
    if [ -n "$(find "$lock" -maxdepth 0 -mmin +30 2>/dev/null)" ]; then rmdir "$lock" 2>/dev/null; continue; fi
    if [ "$waited" -ge "${ENV_UPDATE_LOCK_WAIT:-900}" ]; then
      echo "another run of the environment updates holds $lock; nothing was applied" >&2
      exit 3
    fi
    sleep 1; waited=$((waited + 1))
  done
  trap 'rmdir "$lock" 2>/dev/null' EXIT
fi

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
