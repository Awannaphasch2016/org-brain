<!-- sources: tor-reference, srs-reference -->
<!-- priority: 100 -->

# Implementation

Build the approved feature-issue plan one issue at a time, in dependency order, on one build branch.

## Rules

- Each feature issue is one commit on the build branch, made only when the project's tests pass. An issue is built only after every issue it depends on.
- Code lives under `projects/<id>/src/` and tests under `projects/<id>/tests/`. Tests check the issue's acceptance statement and run with the test command the architecture decided.
- `docs/implementation-report.md` lists each issue, the paths it changed, the requirements it delivers, and its test result.
- One build pull request holds every issue. It is opened only when every issue is built and the tests pass. The owner approves it on the Slack gate card, and the gate merges that exact commit.
- The test command is `node --test` with an optional path, `pnpm test`, or `npm test`, as the project's `ci.json` says. The project check's install command is a frozen-lockfile install, `pnpm install --frozen-lockfile` or `npm ci`. In the sandbox the build installs the project's packages, creating the lockfile on the first install, and may add a package by its registry name; the lockfile is committed with the issue. Commands that deploy, push, or fetch from anywhere else are refused.
- Do not edit the frozen TOR or earlier approved baselines.
- Do not implement excluded scope.
- Execute the install and the tests in the session sandbox, before the pull request. The sandbox has no network; an install opens only the registries of the project's stack, for that command only.
- A fixture is not a project baseline.
- The agent never merges and never deploys the application.
