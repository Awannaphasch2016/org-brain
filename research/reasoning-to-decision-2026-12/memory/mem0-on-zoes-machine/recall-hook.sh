#!/usr/bin/env bash
# UserPromptSubmit hook: shows the stored Mem0 items nearest to what the person
# just typed, so recall happens without Zoe having to remember to search.
# Never blocks: any failure prints nothing and exits 0.
set -uo pipefail
prompt="$(jq -r '.prompt // empty' 2>/dev/null | head -c 2000)"
[ "${#prompt}" -ge 20 ] || exit 0
out="$(MEM0_TOP_K=4 timeout 25 "$HOME/.local/bin/mem0q" search "$prompt" 2>/dev/null)" || exit 0
case "$out" in "0 item(s)"*|"") exit 0 ;; esac
printf 'Mem0 (open source, on this machine) recalls:\n%s\n' "$out"
exit 0
