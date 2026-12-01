<!-- sources: tor-reference, srs-reference -->
<!-- priority: 100 -->

# Release

Verify a completed application and record acceptance. Agents never deploy: the platform deploys production when the person approves the release gate (company decisions CD-005, CD-022).

## Rules

- Evidence must show passing tests and an implementation baseline.
- The frozen TOR stays unchanged.
- The agent does not deploy. A tool approval consents to the release record, not to a live deploy. The production link, or the reason there is none, is recorded in the open-items register.
- A fixture is not a completed application and not a baseline.
- The agent never merges.
