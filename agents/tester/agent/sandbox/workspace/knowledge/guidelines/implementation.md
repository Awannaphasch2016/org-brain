<!-- sources: tor-reference, srs-reference -->
<!-- priority: 100 -->

# Implementation

Build the approved feature-issue plan one issue at a time, in dependency order, on one build branch.

## Rules

- Each feature issue is one commit on the build branch, made only when the project's tests pass. An issue is built only after every issue it depends on.
- Code lives under `projects/<id>/src/` and tests under `projects/<id>/tests/`. Tests use Node's built-in test runner, with no dependencies, and check the issue's acceptance statement.
- `docs/implementation-report.md` lists each issue, the paths it changed, the requirements it delivers, and its test result.
- One build pull request holds every issue. It is opened only when every issue is built and the tests pass. The owner approves it on the Slack gate card, and the gate merges that exact commit.
- The test command is `node --test` with an optional path. Commands that deploy, push, or fetch from the network are refused.
- Do not edit the frozen TOR or earlier approved baselines.
- Do not implement excluded scope.
- Execute tests in the session sandbox. The sandbox network stays closed.
- A fixture is not a project baseline.
- The agent never merges and never deploys the application.
