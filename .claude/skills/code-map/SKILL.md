---
name: code-map
description: Optional lookup of what connects to what in this repository's code (who calls a function, what a file imports, how two things are linked), using a locally built map. Use when a question is about relationships across many files and a plain search would take several rounds. Not a replacement for searching or reading the code, and never needed for a small change.
---

# Code map (optional)

Graphify builds a map of the code on this machine: functions, files, imports and calls. Building it uses no model calls and no tokens. It is a lookup aid. The owner approved it on 14 Dec 2026 as optional only.

## Rules

- **The map is incomplete here. Confirm before you act on it.** In a trial on this repository it missed a caller that sits inside an object of command functions (`scripts/agentctl.mjs`), gave nothing for about 550 configuration-style TypeScript files, shows calls made inside test files only as "the test file imports it", and does not read the database functions in `docs/agent-bus/schema.sql`. An empty or short answer is not proof that nothing else exists: check with a search.
- **Never run `graphify install`, `graphify claude install` or `graphify hook install`.** They change Claude's configuration and make every search go through the map. That was not approved.
- **Do not commit the map.** It is written to `graphify-out/`, which is ignored by git.
- If installing fails (no Python 3.11.5 or newer, or no access to the package index), skip this skill and search as usual. Do not look for another way to install it.
- **Ignore the tips the build prints.** It suggests installing `graphifyy[sql]`, setting a Gemini or Google key, and running `/graphify --update`. Do none of them: they were not part of what was approved.

## Set up (once per session)

Checked in a cloud session on 14 Dec 2026 (Python 3.13): install and build took about 16 seconds together. It uses about 190 MB under `~/.cache` and 15 MB in `graphify-out/`.

Install it outside the repository, at the version that was trialled:

```bash
python3 -m venv "$HOME/.cache/graphify-venv"
"$HOME/.cache/graphify-venv/bin/python" -m pip install --quiet graphifyy==0.9.130
```

(On Windows the programs are under `Scripts\` instead of `bin/`.) The package is named `graphifyy` on the index; the command is `graphify`. Its source is https://github.com/Graphify-Labs/graphify.

Build the map from the repository root. This reads code only and calls no model:

```bash
"$HOME/.cache/graphify-venv/bin/graphify" update .
```

Run the same command again after you change code, to refresh it.

## Ask it

```bash
G="$HOME/.cache/graphify-venv/bin/graphify"
$G explain "publishWaiting"          # what it is, where, who calls it, what it calls
$G explain "publishWaiting" --all    # every connection, not only the 20 most connected
$G path "cardRetrier" "busSql"       # how two things are linked (add --undirected to ignore direction)
```

`graphify-out/GRAPH_REPORT.md` lists the most connected parts of the code; read its first screen for orientation, not the whole file.

## When it helps, and when it does not

- Helps: "who calls this", "what does this file depend on", "what sits between these two".
- Does not help: what a function does (read it), anything in SQL, anything about runtime behaviour, and small changes where you already know the files.
