---
description: Implement one feature issue under src and tests, run the project's tests, and commit it on the build branch.
---

# Implement one issue

Read the issue acceptance statement. Write the smallest code and tests that satisfy it. Keep the change inside that issue.

Run the test command from `load_build_workspace` through `run_tests`. Do not use the shell to deploy, push, or reach the network. When the tests pass, add the issue to `docs/implementation-report.md` and call `commit_issue`. Open the build pull request with `create_build_pull_request` only after every issue is committed.
