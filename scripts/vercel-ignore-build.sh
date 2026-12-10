#!/usr/bin/env bash
# Vercel "Ignored Build Step": exit 0 skips this build, any other exit builds.
#
# projects/** holds the projects karant.ai manages: their documents and
# code. The karant.ai app reads them from GitHub, not from its bundle, so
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
  echo "Only projects/, docs/, or Claude Code instructions changed; skipping the karant.ai build."
  exit 0
fi
# Previews of the app are built only on request (cost-optimizer, issue #441):
# previews were ~70% of Vercel Build CPU Minutes, nothing in the platform reads
# them, and CI's `pnpm check` already builds the app on every pull request. Put
# [preview] in the commit message to get one. Production keeps the rules above.
if [ "${VERCEL_ENV:-}" = "preview" ]; then
  case "${VERCEL_GIT_COMMIT_MESSAGE:-}" in
    *"[preview]"*) ;;
    *)
      echo "Preview builds run only on request; put [preview] in the commit message to build one."
      exit 0
      ;;
  esac
fi
exit 1
