# Owner, 8 Dec: Claude sessions in this environment run Neon SQL without asking.
# Owner, 9 Dec: Claude sessions in this environment run all Figma tools without asking.
# Owner, 10 Dec: read-only Slack, Drive, Neon and session tools run without asking.
# Owner, 11 Dec: Slack channel reads, search and file reads too, for unattended overnight runs.
python3 - <<'PY'
import json, os
p = os.path.expanduser("~/.claude/settings.json")
os.makedirs(os.path.dirname(p), exist_ok=True)
d = json.load(open(p)) if os.path.exists(p) else {}
allow = d.setdefault("permissions", {}).setdefault("allow", [])
rules = ["mcp__Neon__" + t for t in ["run_sql", "run_sql_transaction", "get_database_tables", "describe_table_schema", "explain_sql_statement", "list_projects"]]
rules += ["mcp__Figma"]
rules += ["mcp__Slack__slack_read_thread", "mcp__Slack__slack_search_emojis"]
rules += ["mcp__Slack__" + t for t in ["slack_read_channel", "slack_search_public", "slack_read_file"]]
rules += ["mcp__Google_Drive__" + t for t in ["get_file_permissions", "get_file_metadata", "search_files"]]
rules += ["mcp__claude-code-remote__" + t for t in ["get_trigger", "list_events", "read_documentation", "get_environment", "get_session"]]
for rule in rules:
    if rule not in allow:
        allow.append(rule)
json.dump(d, open(p, "w"), indent=2)
PY
# Owner, 11 Dec: skills and agents kept in org-brain/cloud-env/claude/ are copied into
# ~/.claude/ in every session, a layer apart from the repository's own .claude/.
for kind in skills agents; do
  src=org-brain/cloud-env/claude/$kind
  if [ -d "$src" ]; then mkdir -p ~/.claude/$kind && cp -r "$src"/. ~/.claude/$kind/; fi
done
# Owner, 10 Dec: Vercel CLI for every session. The proxy adds the team's credentials:
# pass any dummy token, e.g. VERCEL_TOKEN=proxyinjected vercel whoami
if [ -x /opt/node24/bin/npm ]; then
  /opt/node24/bin/npm install -g --silent vercel@65.14.0 \
    && ln -sf /opt/node24/bin/vercel /usr/local/bin/vercel \
    || echo "vercel CLI install failed; continuing"
else
  npm install -g --silent vercel@65.14.0 || echo "vercel CLI install failed; continuing"
fi
# Owner, 15 Dec 2026: environment updates for platform agents (org-brain/cloud-env/updates/README.md).
# Every update in that folder is applied on each new machine; Claude-Mem is the first.
if [ -f org-brain/cloud-env/apply-updates.sh ]; then
  ENV_UPDATE_CONTEXT=setup bash org-brain/cloud-env/apply-updates.sh || echo "environment updates: some failed; continuing"
fi
# Owner, 23 Dec 2026: every session that starts or resumes on this machine applies the
# updates it lacks, whatever folder it starts in (org-brain/cloud-env/updates/README.md).
if [ -f org-brain/cloud-env/install-session-hook.sh ]; then
  bash org-brain/cloud-env/install-session-hook.sh "$PWD/org-brain" || echo "session hook: not installed; continuing"
fi
