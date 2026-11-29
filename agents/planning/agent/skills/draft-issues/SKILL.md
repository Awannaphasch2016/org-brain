---
description: Draft feature issues and their dependencies from an approved architecture. Use after that baseline is loaded.
---

# Draft feature issues

Write `docs/feature-issues.md`. Each issue is `## ISS-001` with lines `Title`, `Source` (`C-nnn` from the architecture), `Requirements` (the `FR-nnn` or `NFR-nnn` ids from the approved SRS it delivers), `Depends` (`none` or other `ISS-nnn` ids), and `Acceptance`. Every `### C-nnn` component in the architecture is the `Source` of at least one issue.

Dependencies must be acyclic. Do not add work the TOR or architecture excludes. Then call `validate_feature_issues`. Do not open a pull request or create GitHub issues from a fixture.
