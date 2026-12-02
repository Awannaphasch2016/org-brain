#!/usr/bin/env bash
# Vercel "Ignored Build Step": exit 0 skips this build, any other exit builds.
#
# projects/** holds the projects ISO Workflows manages: their documents and
# code. The ISO Workflows app reads them from GitHub, not from its bundle, so
# a commit that changed nothing outside projects/ needs no new build of the
# app, in production or as a preview. The gate does not wait for the app's
# preview on a project pull request; each project has its own check
# (.github/workflows/project-ci.yml).
# Anything unexpected (no parent commit, a git error) builds.
if ! git rev-parse --verify --quiet HEAD^ >/dev/null; then
  exit 1
fi
# Files the running platform never reads also need no build: Claude Code's
# instructions and skills (CLAUDE.md, AGENTS.md, .claude/) and the docs/ folder.
# A merge that changes only these does not redeploy production, so it cannot
# strand a running phase (L-101).
if git diff --quiet HEAD^ HEAD -- . ':(exclude)projects/' ':(exclude).claude/' ':(exclude)docs/' ':(exclude)CLAUDE.md' ':(exclude)AGENTS.md'; then
  echo "Only projects/, docs/, or Claude Code instructions changed; skipping the ISO Workflows build."
  exit 0
fi
exit 1
