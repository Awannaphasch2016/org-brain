#!/usr/bin/env bash
# Vercel "Ignored Build Step": exit 0 skips this build, any other exit builds.
#
# Phase 5 writes product code under projects/<id>/, and every merge to main
# deploys production. A production build is skipped only when the merge
# changed nothing outside projects/: the deployed app reads project files
# from GitHub, not from its bundle. Preview builds always run, because the
# gate reads their commit status before it merges a pull request.
# Anything unexpected (no parent commit, a git error) builds.
if [ "${VERCEL_ENV:-}" != "production" ]; then
  exit 1
fi
if ! git rev-parse --verify --quiet HEAD^ >/dev/null; then
  exit 1
fi
if git diff --quiet HEAD^ HEAD -- . ':(exclude)projects/'; then
  echo "Only projects/ changed; skipping the production build."
  exit 0
fi
exit 1
