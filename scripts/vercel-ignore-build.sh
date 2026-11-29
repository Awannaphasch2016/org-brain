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
if git diff --quiet HEAD^ HEAD -- . ':(exclude)projects/'; then
  echo "Only projects/ changed; skipping the ISO Workflows build."
  exit 0
fi
exit 1
