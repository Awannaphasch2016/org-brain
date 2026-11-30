# Defects: Task Tracker Lite (task-tracker-lite-7655)

The system tests in `tests/system/` were run against the approved build (implementation baseline `68e5150277938b76d17dfced77547ddfda8596af`). All 44 system tests passed, and so did the 86 unit tests of the build (130 in total).

No defects found.

One failure while the tests were being written came from the test itself, not the product, so it is not logged as a defect:

- In TC-031, a word pattern matched the `disabled={pending}` button attribute. The pattern was narrowed to account-disable wording.

Checks that need the deployed application (real browsers, phone width, Vercel Deployment Protection, a real Postgres and real deploys) did not run in the sandbox. They are listed in `docs/test-cases.md` under "Checks outside the sandbox" and tracked as OI-005 and OI-006. A defect found there will be logged here.
