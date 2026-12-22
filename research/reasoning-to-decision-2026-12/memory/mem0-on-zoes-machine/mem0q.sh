#!/usr/bin/env bash
# Runs Zoe's Mem0 command with the model key loaded from the key store for this
# one run. The key is never written to disk and never printed.
set -euo pipefail
key="$(curl -s -H "Authorization: Bearer proxyinjected" "https://api.doppler.com/v3/configs/config/secret?project=karant&config=platform-defaults&name=OPENROUTER_API_KEY" | jq -r .value.raw)"
[ -n "$key" ] && [ "$key" != "null" ] || { echo "mem0q: the model key could not be loaded" >&2; exit 1; }
# Notices about optional extras that are not installed are left out.
OPENROUTER_API_KEY="$key" MEM0_TELEMETRY=false MEM0_DIR="$HOME/.mem0" "$HOME/.mem0-venv/bin/python" "$HOME/.mem0/mem0q.py" "$@" 2>&1 | grep -v -E "spaCy|fastembed not installed|Warning|warnings.warn" || true
