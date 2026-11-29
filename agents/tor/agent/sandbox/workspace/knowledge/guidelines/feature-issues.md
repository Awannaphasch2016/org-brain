<!-- sources: tor-reference, srs-reference -->
<!-- priority: 100 -->

# Feature issues

Split an approved architecture into reviewable feature issues.

## Shape

Each issue has a stable `ISS-001` identifier, a title, a `Source` component id, a `Requirements` list of the `FR-nnn` or `NFR-nnn` ids it delivers, a `Depends` list, and an acceptance statement a later test can check.

## Rules

- Depend only on other issues in the same plan. The graph must be acyclic.
- Trace every issue to a component in the approved architecture and to the SRS requirements it delivers.
- Every component in the approved architecture is the source of at least one issue.
- Do not reintroduce frozen-TOR exclusions.
- The issue plan is reviewed in a pull request. The owner approves it on the Slack gate card, and the gate merges that exact commit. GitHub issues are created only after that merge.
- A fixture is not a baseline. Do not create live issues from one.
- The agent never merges.
